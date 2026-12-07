// Chiamate al backend per l'avatar della pagina "Il progetto" (backend/src/avatar/routes.ts).
import { API_URL } from "@/lib/config";

const BASE = `${API_URL}/api/avatar`;

export interface AvatarSession {
  sessionToken: string;
  livekitUrl: string;
  livekitToken: string;
  wsUrl: string;
  maxSessionSeconds: number;
  chatAfterSeconds: number; // tempo per continuare solo per iscritto, finito quello dell'avatar
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export type SpeakEvent =
  | { type: "text_delta"; delta: string }
  | { type: "audio"; audio: string }
  | { type: "done"; text: string }
  | { type: "error"; error: string };

async function errorMessage(res: Response): Promise<string> {
  const body = await res.json().catch(() => null);
  return body?.error ?? `Errore ${res.status}`;
}

// Avatar non disponibile (budget di utilizzo esaurito) o limite di domande raggiunto
// (risposta 429): il messaggio va mostrato così com'è.
export class AvatarUnavailableError extends Error {}

export async function startAvatarSession(): Promise<AvatarSession> {
  const res = await fetch(`${BASE}/session`, { method: "POST" });
  if (res.status === 429) throw new AvatarUnavailableError(await errorMessage(res));
  if (!res.ok) throw new Error(await errorMessage(res));
  return res.json();
}

// Alla chiusura della scheda si usa sendBeacon (testo semplice: niente preflight CORS),
// altrimenti fetch con keepalive, che sopravvive anche al cambio pagina.
export function stopAvatarSession(sessionToken: string, beacon = false): void {
  const body = JSON.stringify({ sessionToken });
  if (beacon && navigator.sendBeacon?.(`${BASE}/stop`, new Blob([body], { type: "text/plain" }))) return;
  fetch(`${BASE}/stop`, { method: "POST", headers: { "Content-Type": "text/plain" }, body, keepalive: true }).catch(
    () => {}
  );
}

// Una domanda: il backend risponde con uno stream SSE di eventi SpeakEvent. Con voice la
// risposta è anche parlata dall'avatar (/speak), altrimenti solo testo (/chat).
// Un evento "error" diventa un'eccezione.
export async function ask(
  voice: boolean,
  sessionToken: string,
  prompt: string,
  history: ChatMessage[],
  onEvent: (event: SpeakEvent) => void,
  signal: AbortSignal
): Promise<void> {
  const res = await fetch(`${BASE}/${voice ? "speak" : "chat"}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionToken, prompt, history }),
    signal,
  });
  if (res.status === 429) throw new AvatarUnavailableError(await errorMessage(res));
  if (!res.ok || !res.body) throw new Error(await errorMessage(res));

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let end: number;
    while ((end = buffer.indexOf("\n\n")) >= 0) {
      const line = buffer.slice(0, end);
      buffer = buffer.slice(end + 2);
      if (!line.startsWith("data: ")) continue;
      const event = JSON.parse(line.slice(6)) as SpeakEvent;
      if (event.type === "error") throw new Error(event.error);
      onEvent(event);
    }
  }
}
