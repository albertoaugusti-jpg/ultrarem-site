// Voce Inworld via WebSocket bidirezionale: riceve il testo dell'LLM a pezzi e restituisce
// audio PCM 16 bit, 24 kHz, mono in base64, il formato richiesto da LiveAvatar (LITE).
// Con autoMode + SENTENCE_BOUNDARY è Inworld a capire dove finiscono le frasi, quindi non
// serve lo spezzatore di frasi usato con Cartesia in avatar-hub.
// Protocollo: https://docs.inworld.ai/api-reference/ttsAPI/texttospeech/synthesize-speech-websocket.md
// (nomi dei messaggi in snake_case come nell'esempio ufficiale inworld-api-examples).

import { randomUUID } from "node:crypto";
import WebSocket from "ws";

const WS_URL = "wss://api.inworld.ai/tts/v1/voice:streamBidirectional";
const MODEL_ID = "inworld-tts-2";
const SAMPLE_RATE = 24_000;
const FINISH_TIMEOUT_MS = 30_000;

export interface InworldTtsConfig {
  apiKey: string;
  voiceId: string;
  language: string;
}

export interface InworldTtsCallbacks {
  onAudio: (audioBase64: string) => void;
  onError: (message: string) => void;
}

export class InworldStreamingTts {
  private ws: WebSocket | null = null;
  private connectPromise: Promise<void> | null = null;
  private readonly contextId = randomUUID();
  private readonly contextClosed: Promise<void>;
  private resolveContextClosed: () => void = () => {};
  private failed = false;
  private closed = false;

  constructor(
    private readonly config: InworldTtsConfig,
    private readonly callbacks: InworldTtsCallbacks
  ) {
    this.contextClosed = new Promise((resolve) => (this.resolveContextClosed = resolve));
  }

  /** Apre la connessione e crea il contesto. Idempotente: si può chiamare in anticipo. */
  connect(): Promise<void> {
    this.connectPromise ??= new Promise((resolve, reject) => {
      const ws = new WebSocket(WS_URL, { headers: { Authorization: `Basic ${this.config.apiKey}` } });
      this.ws = ws;
      let opened = false;
      ws.once("open", () => {
        opened = true;
        this.send({
          context_id: this.contextId,
          create: {
            voice_id: this.config.voiceId,
            model_id: MODEL_ID,
            language: this.config.language,
            autoMode: true,
            autoModeStrategy: "SENTENCE_BOUNDARY",
            audio_config: { audio_encoding: "PCM", sample_rate_hertz: SAMPLE_RATE },
          },
        });
        resolve();
      });
      ws.on("message", (data) => this.handleMessage(data.toString()));
      ws.on("error", (err) => {
        if (!opened) reject(err);
        else this.fail(`WebSocket Inworld: ${err.message}`);
      });
      ws.on("close", () => this.resolveContextClosed());
    });
    return this.connectPromise;
  }

  async pushText(text: string): Promise<void> {
    if (!text || this.failed || this.closed) return;
    await this.connect();
    this.send({ context_id: this.contextId, send_text: { text } });
  }

  /** Segnala la fine del testo e attende che arrivi tutto l'audio. */
  async finish(): Promise<void> {
    if (this.failed || this.closed) return;
    await this.connect();
    this.send({ context_id: this.contextId, close_context: {} });
    await Promise.race([
      this.contextClosed,
      new Promise((resolve) => setTimeout(resolve, FINISH_TIMEOUT_MS).unref()),
    ]);
  }

  /** Interruzione: scarta il testo non ancora sintetizzato (non viene fatturato). */
  cancel(): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.send({ context_id: this.contextId, cancel_context: {} });
    }
  }

  close(): void {
    this.closed = true;
    this.resolveContextClosed();
    this.ws?.close();
    this.ws = null;
  }

  private send(message: unknown): void {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(message));
  }

  private fail(message: string): void {
    if (this.failed || this.closed) return;
    this.failed = true;
    this.callbacks.onError(message);
    this.resolveContextClosed();
  }

  private handleMessage(raw: string): void {
    let msg: any;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    if (msg.error) return this.fail(`Inworld: ${msg.error.message ?? JSON.stringify(msg.error)}`);
    const result = msg.result;
    if (!result) return;
    // status segue i codici gRPC: 0 = OK.
    if (result.status?.code) return this.fail(`Inworld (${result.status.code}): ${result.status.message ?? ""}`);
    const chunk = result.audioChunk;
    const audio = chunk?.audioContent ?? result.audioContent;
    if (audio && !this.closed) this.callbacks.onAudio(audio);
    if (result.contextClosed) this.resolveContextClosed();
  }
}
