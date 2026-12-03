// Sostituzione dello sfondo del video dell'avatar con MediaPipe (selfie segmentation).
// Un chroma key sul fondo scuro rischierebbe di "bucare" anche i capelli scuri: il modello
// invece riconosce la persona e restituisce una maschera di confidenza.
//
// Per pesare il meno possibile, tutto resta sulla GPU: MediaPipe e il compositing usano lo
// stesso contesto WebGL2 del canvas, quindi la maschera è già una texture e non torna mai
// alla CPU. Si elabora solo quando il video ha un fotogramma nuovo
// (requestVideoFrameCallback), non a ogni refresh dello schermo.
import { ImageSegmenter } from "@mediapipe/tasks-vision";

// Percorsi dei file WebAssembly di MediaPipe (il tipo non è esportato dal pacchetto).
export interface WasmFileset {
  wasmLoaderPath: string;
  wasmBinaryPath: string;
}

export interface BackgroundOptions {
  wasm: WasmFileset;
  modelUrl: string;
  backgroundUrl: string;
  // Bordo morbido della maschera: sotto edge[0] è sfondo, sopra edge[1] è persona.
  edge?: [number, number];
  // Nella fascia di bordo, i pixel con luminosità sotto dark[0] sono fondo originale.
  dark?: [number, number];
}

// Triangolo che copre tutto il canvas, senza buffer di vertici.
const VERTEX_SHADER = `#version 300 es
out vec2 v_uv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  v_uv = vec2(p.x, 1.0 - p.y); // le texture del video hanno la prima riga in alto
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

// Il bordo scuro intorno alla persona ha due cause, corrette qui:
// - la maschera nasce a 256x256 e viene ingrandita, quindi è a gradini e sconfina di qualche
//   pixel sul fondo: la si media su 3x3 punti e la si restringe con soglie alte (u_edge);
// - nella fascia di bordo resta il fondo originale quasi nero: lì i pixel scuri diventano
//   trasparenti (u_dark). Dentro la persona (alpha = 1) non cambia nulla, capelli compresi.
const FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform sampler2D u_video;
uniform sampler2D u_mask;
uniform sampler2D u_background;
uniform float u_invert;     // 1 se la maschera indica lo sfondo invece della persona
uniform vec2 u_edge;
uniform vec2 u_dark;        // luminosità sotto cui un pixel di bordo è fondo originale
uniform vec2 u_texel;       // dimensione di un pixel
uniform vec4 u_backgroundRect; // scala (xy) e spostamento (zw) per l'effetto "cover"
in vec2 v_uv;
out vec4 outColor;
float personAt(vec2 uv) {
  float m = texture(u_mask, uv).r;
  return mix(m, 1.0 - m, u_invert);
}
void main() {
  vec3 person = texture(u_video, v_uv).rgb;
  float m = 0.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) m += personAt(v_uv + vec2(float(x), float(y)) * u_texel * 2.0);
  }
  float alpha = smoothstep(u_edge.x, u_edge.y, m / 9.0);
  float luma = dot(person, vec3(0.299, 0.587, 0.114));
  alpha *= mix(smoothstep(u_dark.x, u_dark.y, luma), 1.0, step(0.999, alpha));
  vec3 background = texture(u_background, v_uv * u_backgroundRect.xy + u_backgroundRect.zw).rgb;
  outColor = vec4(mix(background, person, alpha), 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(`Shader non compilato: ${gl.getShaderInfoLog(shader)}`);
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext): WebGLProgram {
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Programma WebGL non valido: ${gl.getProgramInfoLog(program)}`);
  }
  return program;
}

function createTexture(gl: WebGL2RenderingContext): WebGLTexture {
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindTexture(gl.TEXTURE_2D, null);
  return texture;
}

// Il WebAssembly di MediaPipe scrive in console i propri log interni di avvio ("I1203 …
// gl_context.cc …", "Graph successfully started running."). Si filtrano solo quelli, durante
// l'avvio e il primo fotogramma; errori e altri messaggi passano invariati.
const MEDIAPIPE_LOG = /^[IW]\d{4} |^Graph successfully started running/;

function muteMediaPipeLogs(): () => void {
  const originals = { log: console.log, info: console.info, warn: console.warn };
  for (const level of ["log", "info", "warn"] as const) {
    console[level] = (...args: unknown[]) => {
      if (typeof args[0] === "string" && MEDIAPIPE_LOG.test(args[0])) return;
      originals[level].apply(console, args);
    };
  }
  return () => Object.assign(console, originals);
}

async function loadImage(url: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

export class BackgroundReplacer {
  private readonly program: WebGLProgram;
  private readonly vao: WebGLVertexArrayObject;
  private readonly videoTexture: WebGLTexture;
  private readonly backgroundTexture: WebGLTexture;
  private readonly uniforms: Record<"backgroundRect" | "texel", WebGLUniformLocation | null>;
  // Senza questa estensione le texture float con filtro lineare risultano nere.
  private readonly floatLinear: boolean;

  private video: HTMLVideoElement | null = null;
  private running = false;
  private frameHandle = 0;
  private lastTimestamp = 0;
  private videoSize = "";
  private onFirstFrame: (() => void) | null = null;

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly gl: WebGL2RenderingContext,
    private readonly segmenter: ImageSegmenter,
    private readonly background: HTMLImageElement,
    private readonly maskIndex: number,
    invert: boolean,
    edge: [number, number],
    dark: [number, number],
    private restoreConsole: (() => void) | null
  ) {
    this.floatLinear = gl.getExtension("OES_texture_float_linear") !== null;
    this.program = createProgram(gl);
    this.vao = gl.createVertexArray()!;
    this.videoTexture = createTexture(gl);
    this.backgroundTexture = createTexture(gl);

    gl.useProgram(this.program);
    gl.uniform1i(gl.getUniformLocation(this.program, "u_video"), 0);
    gl.uniform1i(gl.getUniformLocation(this.program, "u_mask"), 1);
    gl.uniform1i(gl.getUniformLocation(this.program, "u_background"), 2);
    gl.uniform1f(gl.getUniformLocation(this.program, "u_invert"), invert ? 1 : 0);
    gl.uniform2f(gl.getUniformLocation(this.program, "u_edge"), edge[0], edge[1]);
    gl.uniform2f(gl.getUniformLocation(this.program, "u_dark"), dark[0], dark[1]);
    this.uniforms = {
      backgroundRect: gl.getUniformLocation(this.program, "u_backgroundRect"),
      texel: gl.getUniformLocation(this.program, "u_texel"),
    };
    gl.useProgram(null);

    this.withCleanState(() => {
      gl.bindTexture(gl.TEXTURE_2D, this.backgroundTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, background);
    });
  }

  // Il canvas viene usato da MediaPipe per il proprio contesto WebGL2: non va usato altrove.
  static async create(canvas: HTMLCanvasElement, options: BackgroundOptions): Promise<BackgroundReplacer> {
    const restoreConsole = muteMediaPipeLogs();
    const segmenterReady = ImageSegmenter.createFromOptions(options.wasm, {
      baseOptions: { modelAssetPath: options.modelUrl, delegate: "GPU" },
      runningMode: "VIDEO",
      outputConfidenceMasks: true,
      outputCategoryMask: false,
      canvas,
    });
    try {
      const [segmenter, background] = await Promise.all([segmenterReady, loadImage(options.backgroundUrl)]);
      const gl = canvas.getContext("webgl2");
      if (!gl) throw new Error("WebGL2 non disponibile.");
      // selfie_segmenter ha una sola etichetta ("selfie": la persona); il modello multiclasse
      // ha "background" in posizione 0, e la persona è tutto il resto.
      const backgroundIndex = segmenter.getLabels().findIndex((l) => l.toLowerCase() === "background");
      return new BackgroundReplacer(
        canvas,
        gl,
        segmenter,
        background,
        Math.max(0, backgroundIndex),
        backgroundIndex >= 0,
        options.edge ?? [0.5, 0.85],
        options.dark ?? [0.04, 0.1],
        restoreConsole
      );
    } catch (e) {
      segmenterReady.then((segmenter) => segmenter.close(), () => {});
      restoreConsole();
      throw e;
    }
  }

  // onFirstFrame viene chiamata quando il canvas mostra il primo fotogramma elaborato.
  start(video: HTMLVideoElement, onFirstFrame?: () => void): void {
    this.stop();
    this.video = video;
    this.running = true;
    this.onFirstFrame = onFirstFrame ?? null;
    this.schedule();
  }

  stop(): void {
    this.running = false;
    if (this.video && "cancelVideoFrameCallback" in this.video) this.video.cancelVideoFrameCallback(this.frameHandle);
    else cancelAnimationFrame(this.frameHandle);
    this.video = null;
  }

  close(): void {
    this.stop();
    this.restoreConsole?.();
    this.restoreConsole = null;
    this.segmenter.close();
    const gl = this.gl;
    gl.deleteTexture(this.videoTexture);
    gl.deleteTexture(this.backgroundTexture);
    gl.deleteVertexArray(this.vao);
    gl.deleteProgram(this.program);
  }

  private schedule(): void {
    const video = this.video;
    if (!this.running || !video) return;
    const tick = (now: number) => this.frame(now);
    this.frameHandle =
      "requestVideoFrameCallback" in video ? video.requestVideoFrameCallback(tick) : requestAnimationFrame(tick);
  }

  private frame(now: number): void {
    const video = this.video;
    if (!this.running || !video) return;
    if (video.readyState >= 2 && video.videoWidth > 0) {
      // MediaPipe vuole timestamp strettamente crescenti.
      const timestamp = Math.max(now, this.lastTimestamp + 1);
      this.lastTimestamp = timestamp;
      this.segmenter.segmentForVideo(video, timestamp, (result) => {
        const mask = result.confidenceMasks?.[this.maskIndex];
        if (mask) this.draw(video, mask.getAsWebGLTexture());
      });
      this.restoreConsole?.();
      this.restoreConsole = null;
      if (this.onFirstFrame) {
        this.onFirstFrame();
        this.onFirstFrame = null;
      }
    }
    this.schedule();
  }

  private draw(video: HTMLVideoElement, maskTexture: WebGLTexture): void {
    const gl = this.gl;
    const { videoWidth: width, videoHeight: height } = video;
    const sizeChanged = this.videoSize !== `${width}x${height}`;
    if (sizeChanged) {
      this.videoSize = `${width}x${height}`;
      this.canvas.width = width;
      this.canvas.height = height;
    }

    this.withCleanState(() => {
      gl.viewport(0, 0, width, height);
      gl.useProgram(this.program);
      gl.bindVertexArray(this.vao);
      if (sizeChanged) {
        gl.uniform4fv(this.uniforms.backgroundRect, this.coverRect(width / height));
        gl.uniform2f(this.uniforms.texel, 1 / width, 1 / height);
      }

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.videoTexture);
      if (sizeChanged) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, video);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, maskTexture);
      if (!this.floatLinear) {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      }

      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, this.backgroundTexture);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
  }

  // Lo sfondo copre tutto il canvas senza deformarsi, come object-fit: cover.
  private coverRect(canvasRatio: number): Float32Array {
    const imageRatio = this.background.naturalWidth / this.background.naturalHeight;
    if (imageRatio > canvasRatio) {
      const scale = canvasRatio / imageRatio;
      return new Float32Array([scale, 1, (1 - scale) / 2, 0]);
    }
    const scale = imageRatio / canvasRatio;
    return new Float32Array([1, scale, 0, (1 - scale) / 2]);
  }

  // Il contesto è condiviso con MediaPipe: si parte da uno stato noto e lo si lascia pulito.
  private withCleanState(fn: () => void): void {
    const gl = this.gl;
    const flipY = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);
    const premultiply = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.STENCIL_TEST);
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.CULL_FACE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    try {
      fn();
    } finally {
      for (const unit of [gl.TEXTURE2, gl.TEXTURE1, gl.TEXTURE0]) {
        gl.activeTexture(unit);
        gl.bindTexture(gl.TEXTURE_2D, null);
      }
      gl.bindVertexArray(null);
      gl.useProgram(null);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flipY);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
    }
  }
}
