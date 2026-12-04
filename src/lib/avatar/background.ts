// Sfondo personalizzato dell'avatar con MediaPipe (selfie segmentation). Un chroma key sul
// fondo scuro "bucherebbe" anche i capelli scuri: il modello invece riconosce la persona.
//
// Per pesare il meno possibile tutto resta sulla GPU: MediaPipe e il compositing usano lo
// stesso contesto WebGL2 del canvas, quindi la maschera è già una texture e non torna mai
// alla CPU; si elabora solo quando il video ha un fotogramma nuovo.
// WebAssembly, modello e immagine sono serviti dal sito stesso e scaricati solo all'avvio
// della conversazione (questo modulo viene caricato con import()).
import { ImageSegmenter } from "@mediapipe/tasks-vision";
import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";
import backgroundUrl from "@/assets/avatar-background.webp";

const MODEL_URL = "/avatar/selfie_segmenter.tflite";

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
//   pixel sul fondo: la si media su 3x3 punti e la si restringe con soglie alte;
// - nella fascia di bordo resta il fondo originale quasi nero (luminosità misurata 0,04-0,07):
//   lì i pixel scuri diventano trasparenti. Dentro la persona non cambia nulla, capelli compresi.
const FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform sampler2D u_video;
uniform sampler2D u_mask;
uniform sampler2D u_background;
uniform vec2 u_texel;          // dimensione di un pixel
uniform vec4 u_backgroundRect; // scala (xy) e spostamento (zw) per l'effetto "cover"
in vec2 v_uv;
out vec4 outColor;
void main() {
  vec3 person = texture(u_video, v_uv).rgb;
  float m = 0.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) m += texture(u_mask, v_uv + vec2(float(x), float(y)) * u_texel * 2.0).r;
  }
  float alpha = smoothstep(0.5, 0.85, m / 9.0);
  float luma = dot(person, vec3(0.299, 0.587, 0.114));
  alpha *= mix(smoothstep(0.04, 0.1, luma), 1.0, step(0.999, alpha));
  vec3 background = texture(u_background, v_uv * u_backgroundRect.xy + u_backgroundRect.zw).rgb;
  outColor = vec4(mix(background, person, alpha), 1.0);
}`;

function createProgram(gl: WebGL2RenderingContext): WebGLProgram {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(`Shader: ${gl.getShaderInfoLog(shader)}`);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`WebGL: ${gl.getProgramInfoLog(program)}`);
  return program;
}

function createTexture(gl: WebGL2RenderingContext): WebGLTexture {
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindTexture(gl.TEXTURE_2D, null);
  return texture;
}

// Il WebAssembly di MediaPipe scrive in console i propri log di avvio ("I1203 … gl_context.cc",
// "Graph successfully started running."). Si filtrano solo quelli, durante l'avvio e il
// primo fotogramma; errori e altri messaggi passano invariati.
const MEDIAPIPE_LOG = /^[IW]\d{4} |^Graph successfully started running/;

function muteMediaPipeLogs(): () => void {
  const originals = { log: console.log, info: console.info, warn: console.warn };
  for (const level of ["log", "info", "warn"] as const) {
    console[level] = (...args: unknown[]) => {
      if (typeof args[0] !== "string" || !MEDIAPIPE_LOG.test(args[0])) originals[level].apply(console, args);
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
  private readonly rectUniform: WebGLUniformLocation | null;
  private readonly texelUniform: WebGLUniformLocation | null;
  // Senza questa estensione le texture float con filtro lineare risultano nere.
  private readonly floatLinear: boolean;

  private video: HTMLVideoElement | null = null;
  private frameHandle = 0;
  private lastTimestamp = 0;
  // Dimensioni del video già impostate su canvas e texture. Non si usano quelle del canvas:
  // MediaPipe lo ridimensiona da solo prima che si arrivi a disegnare.
  private videoSize = "";
  private onFirstFrame: (() => void) | null = null;

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly gl: WebGL2RenderingContext,
    private readonly segmenter: ImageSegmenter,
    private readonly background: HTMLImageElement,
    private restoreConsole: (() => void) | null
  ) {
    this.floatLinear = gl.getExtension("OES_texture_float_linear") !== null;
    this.program = createProgram(gl);
    this.vao = gl.createVertexArray()!;
    this.videoTexture = createTexture(gl);
    this.backgroundTexture = createTexture(gl);
    this.rectUniform = gl.getUniformLocation(this.program, "u_backgroundRect");
    this.texelUniform = gl.getUniformLocation(this.program, "u_texel");

    this.withCleanState(() => {
      gl.useProgram(this.program);
      ["u_video", "u_mask", "u_background"].forEach((name, unit) =>
        gl.uniform1i(gl.getUniformLocation(this.program, name), unit)
      );
      gl.bindTexture(gl.TEXTURE_2D, this.backgroundTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, background);
    });
  }

  // Il canvas viene usato da MediaPipe per il proprio contesto WebGL2: non va usato altrove.
  static async create(canvas: HTMLCanvasElement): Promise<BackgroundReplacer> {
    const restoreConsole = muteMediaPipeLogs();
    const segmenterReady = ImageSegmenter.createFromOptions(
      { wasmLoaderPath, wasmBinaryPath },
      {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
        runningMode: "VIDEO",
        outputConfidenceMasks: true,
        outputCategoryMask: false,
        canvas,
      }
    );
    try {
      const [segmenter, background] = await Promise.all([segmenterReady, loadImage(backgroundUrl)]);
      const gl = canvas.getContext("webgl2");
      if (!gl) throw new Error("WebGL2 non disponibile.");
      return new BackgroundReplacer(canvas, gl, segmenter, background, restoreConsole);
    } catch (e) {
      segmenterReady.then((segmenter) => segmenter.close(), () => {});
      restoreConsole();
      throw e;
    }
  }

  // onFirstFrame viene chiamata quando il canvas mostra il primo fotogramma elaborato.
  start(video: HTMLVideoElement, onFirstFrame: () => void): void {
    this.stop();
    this.video = video;
    this.onFirstFrame = onFirstFrame;
    this.frameHandle = video.requestVideoFrameCallback((now) => this.frame(now));
  }

  stop(): void {
    this.video?.cancelVideoFrameCallback(this.frameHandle);
    this.video = null;
  }

  close(): void {
    this.stop();
    this.restoreConsole?.();
    this.segmenter.close();
    const gl = this.gl;
    gl.deleteTexture(this.videoTexture);
    gl.deleteTexture(this.backgroundTexture);
    gl.deleteVertexArray(this.vao);
    gl.deleteProgram(this.program);
  }

  private frame(now: number): void {
    const video = this.video;
    if (!video) return;
    if (video.readyState >= 2 && video.videoWidth > 0) {
      // MediaPipe vuole timestamp strettamente crescenti.
      this.lastTimestamp = Math.max(now, this.lastTimestamp + 1);
      this.segmenter.segmentForVideo(video, this.lastTimestamp, (result) => {
        const mask = result.confidenceMasks?.[0];
        if (mask) this.draw(video, mask.getAsWebGLTexture());
      });
      this.restoreConsole?.();
      this.restoreConsole = null;
      this.onFirstFrame?.();
      this.onFirstFrame = null;
    }
    this.frameHandle = video.requestVideoFrameCallback((t) => this.frame(t));
  }

  private draw(video: HTMLVideoElement, maskTexture: WebGLTexture): void {
    const { gl, canvas } = this;
    const { videoWidth: width, videoHeight: height } = video;
    const resized = this.videoSize !== `${width}x${height}`;
    if (resized) {
      this.videoSize = `${width}x${height}`;
      canvas.width = width;
      canvas.height = height;
    }

    this.withCleanState(() => {
      gl.viewport(0, 0, width, height);
      gl.useProgram(this.program);
      gl.bindVertexArray(this.vao);
      if (resized) {
        gl.uniform4fv(this.rectUniform, this.coverRect(width / height));
        gl.uniform2f(this.texelUniform, 1 / width, 1 / height);
      }

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.videoTexture);
      if (resized) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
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
    const scale = Math.min(imageRatio, canvasRatio) / Math.max(imageRatio, canvasRatio);
    return imageRatio > canvasRatio
      ? new Float32Array([scale, 1, (1 - scale) / 2, 0])
      : new Float32Array([1, scale, 0, (1 - scale) / 2]);
  }

  // Il contesto è condiviso con MediaPipe: si parte da uno stato noto e lo si lascia pulito.
  private withCleanState(fn: () => void): void {
    const gl = this.gl;
    const flipY = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);
    const premultiply = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null);
    for (const cap of [gl.BLEND, gl.DEPTH_TEST, gl.STENCIL_TEST, gl.SCISSOR_TEST, gl.CULL_FACE]) gl.disable(cap);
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
