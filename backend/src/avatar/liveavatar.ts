// Client minimo per le API di sessione LiveAvatar, modalità LITE (audio fornito da noi).
// Stessa sequenza di avatar-hub (api.php): token → start, e stop alla chiusura.
// Documentazione: https://docs.liveavatar.com/docs/lite-mode/lifecycle.md

import { avatarConfig } from "./config";

const REQUEST_TIMEOUT_MS = 15_000;

export interface StartedSession {
  sessionId: string;
  sessionToken: string;
  livekitUrl: string;
  livekitClientToken: string;
  wsUrl: string;
}

async function liveavatarRequest(path: string, headers: Record<string, string>, body: unknown) {
  const res = await fetch(`${avatarConfig.liveavatar.baseUrl}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  const text = await res.text();
  let json: any = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    // risposta non JSON: resta null, il testo finisce nel messaggio d'errore
  }
  if (!res.ok) {
    const detail = json?.message ?? json?.detail ?? text.slice(0, 300);
    throw new Error(`LiveAvatar ${path} ha risposto ${res.status}: ${detail}`);
  }
  return json;
}

export async function startSession(maxSessionSeconds: number): Promise<StartedSession> {
  const { apiKey, avatarId, videoQuality, videoEncoding } = avatarConfig.liveavatar;

  const tokenJson = await liveavatarRequest(
    "/v1/sessions/token",
    { "X-API-KEY": apiKey },
    {
      mode: "LITE",
      avatar_id: avatarId,
      is_sandbox: false,
      video_settings: { quality: videoQuality, encoding: videoEncoding },
      max_session_duration: maxSessionSeconds,
    }
  );
  const sessionToken: string = tokenJson?.data?.session_token ?? "";
  const tokenSessionId: string = tokenJson?.data?.session_id ?? "";
  if (!sessionToken) throw new Error("LiveAvatar non ha restituito session_token.");

  const startJson = await liveavatarRequest(
    "/v1/sessions/start",
    { Authorization: `Bearer ${sessionToken}` },
    tokenSessionId ? { session_id: tokenSessionId } : {}
  );
  const data = startJson?.data ?? {};
  const session: StartedSession = {
    sessionId: data.session_id ?? tokenSessionId,
    sessionToken,
    livekitUrl: data.livekit_url ?? "",
    livekitClientToken: data.livekit_client_token ?? "",
    wsUrl: data.ws_url ?? "",
  };
  if (!session.sessionId || !session.livekitUrl || !session.livekitClientToken || !session.wsUrl) {
    // La sessione è partita ma è inutilizzabile: va chiusa per non consumare crediti.
    if (session.sessionId) await stopSession(session.sessionId, sessionToken).catch(() => {});
    throw new Error("LiveAvatar ha restituito dati di sessione incompleti.");
  }
  return session;
}

export async function stopSession(sessionId: string, sessionToken: string): Promise<void> {
  await liveavatarRequest(
    "/v1/sessions/stop",
    { Authorization: `Bearer ${sessionToken}` },
    { session_id: sessionId, reason: "USER_CLOSED" }
  );
}
