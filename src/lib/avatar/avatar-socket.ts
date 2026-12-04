// WebSocket di controllo della sessione LiveAvatar (ws_url), aperto dal browser come in
// avatar-hub. Serve a inviare l'audio della risposta (agent.speak), chiuderla
// (agent.speak_end) e interromperla (agent.interrupt).
// Eventi: https://docs.liveavatar.com/docs/lite-mode/events.md

// LiveAvatar accetta frame fino a 1 MB: i blocchi più lunghi vengono spezzati.
const MAX_FRAME_CHARS = 900_000;
const CONNECT_TIMEOUT_MS = 15_000;

export interface AvatarSocketEvent {
  type: string;
  [key: string]: unknown;
}

export class AvatarSocket {
  private ws: WebSocket | null = null;

  constructor(
    private readonly onEvent: (event: AvatarSocketEvent) => void,
    private readonly onUnexpectedClose: () => void
  ) {}

  connect(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(url);
      this.ws = ws;
      let settled = false;
      const timer = window.setTimeout(() => {
        if (settled) return;
        settled = true;
        ws.close();
        reject(new Error("Connessione all'avatar scaduta."));
      }, CONNECT_TIMEOUT_MS);

      ws.onopen = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        resolve();
      };
      ws.onerror = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        reject(new Error("Connessione all'avatar non riuscita."));
      };
      ws.onclose = () => {
        if (!settled) {
          settled = true;
          window.clearTimeout(timer);
          reject(new Error("Connessione all'avatar chiusa."));
          return;
        }
        if (this.ws === ws) this.onUnexpectedClose();
      };
      ws.onmessage = (message) => {
        try {
          this.onEvent(JSON.parse(String(message.data)));
        } catch {
          // messaggio non JSON: ignorato
        }
      };
    });
  }

  speak(eventId: string, audioBase64: string): void {
    for (let i = 0; i < audioBase64.length; i += MAX_FRAME_CHARS) {
      this.send({ type: "agent.speak", event_id: eventId, audio: audioBase64.slice(i, i + MAX_FRAME_CHARS) });
    }
  }

  speakEnd(eventId: string): void {
    this.send({ type: "agent.speak_end", event_id: eventId });
  }

  interrupt(): void {
    this.send({ type: "agent.interrupt", event_id: `interrupt-${Date.now()}` });
  }

  close(): void {
    const ws = this.ws;
    this.ws = null; // la chiusura voluta non deve risultare "inattesa"
    ws?.close();
  }

  private send(message: Record<string, unknown>): void {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(message));
  }
}

// 80 ms di silenzio PCM 16 bit a 24 kHz, inviati all'inizio di ogni risposta come in
// avatar-hub, così l'avatar non resta senza audio mentre arriva il primo blocco vero.
export function silencePcmBase64(durationMs = 80, sampleRate = 24_000): string {
  const bytes = new Uint8Array(Math.floor((durationMs / 1000) * sampleRate) * 2);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}
