// Rotte dell'avatar della pagina "Il progetto", montate su /api/avatar.
//   POST /session  avvia una sessione LiveAvatar (max 2 minuti) e restituisce le credenziali
//                  LiveKit, il ws_url e il token di sessione cifrato.
//   POST /speak    (SSE) domanda dell'utente → OpenAI in streaming → voce Inworld. Invia al
//                  browser gli eventi text_delta, audio (PCM 24 kHz base64), done, error,
//                  come avatar-hub; il browser inoltra l'audio all'avatar sul ws_url.
//                  Richiede un token di sessione valido e non scaduto.
//   POST /stop     chiude la sessione. Accetta anche text/plain, per navigator.sendBeacon
//                  alla chiusura della scheda.

import express, { type Request, type Response } from "express";
import { avatarConfig, missingSessionVars, missingSpeakVars } from "./config";
import { startSession, stopSession } from "./liveavatar";
import { decryptSession, encryptSession } from "./session-token";
import { streamAnswer, type ChatMessage } from "./llm";
import { InworldStreamingTts } from "./inworld-tts";

export const avatarRouter = express.Router();

const MAX_PROMPT_CHARS = 1000;
const MAX_HISTORY_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 4000;

function configMissing(res: Response, check = missingSessionVars): boolean {
  const missing = check();
  if (missing.length === 0) return false;
  res.status(503).json({ error: `Avatar non configurato: mancano ${missing.join(", ")}.` });
  return true;
}

avatarRouter.post("/session", async (_req: Request, res: Response) => {
  if (configMissing(res)) return;
  try {
    const maxSessionSeconds = avatarConfig.maxSessionSeconds;
    const session = await startSession(maxSessionSeconds);
    const expiresAt = Date.now() + maxSessionSeconds * 1000;
    console.log(`[avatar] sessione avviata ${session.sessionId} (${maxSessionSeconds}s)`);
    res.json({
      sessionToken: encryptSession({
        sessionId: session.sessionId,
        sessionToken: session.sessionToken,
        expiresAt,
      }),
      livekitUrl: session.livekitUrl,
      livekitToken: session.livekitClientToken,
      wsUrl: session.wsUrl,
      maxSessionSeconds,
      expiresAt,
    });
  } catch (e) {
    console.error("[avatar] avvio sessione fallito:", e);
    res.status(502).json({ error: "Non è stato possibile avviare l'avatar. Riprova più tardi." });
  }
});

function sanitizeHistory(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (m): m is ChatMessage =>
        (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim() !== ""
    )
    .slice(-MAX_HISTORY_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_MESSAGE_CHARS) }));
}

avatarRouter.post("/speak", async (req: Request, res: Response) => {
  const claims = decryptSession(req.body?.sessionToken);
  if (!claims) return res.status(401).json({ error: "Sessione scaduta o non valida." });
  if (configMissing(res, missingSpeakVars)) return;
  const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
  if (!prompt) return res.status(400).json({ error: "Domanda mancante." });
  if (prompt.length > MAX_PROMPT_CHARS) return res.status(400).json({ error: "Domanda troppo lunga." });
  const history = sanitizeHistory(req.body?.history);

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();
  const send = (payload: Record<string, unknown>) => {
    if (!res.writableEnded && !res.destroyed) res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  let ttsError = "";
  let clientGone = false;
  const abort = new AbortController();

  const tts = new InworldStreamingTts(
    { apiKey: avatarConfig.inworld.apiKey, voiceId: avatarConfig.inworld.voiceId, language: "it-IT" },
    {
      onAudio(audio) {
        send({ type: "audio", audio });
      },
      onError(message) {
        ttsError = message;
        abort.abort(); // senza voce non ha senso continuare a generare testo
      },
    }
  );

  // Il browser ha chiuso lo stream (interruzione o fine sessione): si ferma tutto.
  res.on("close", () => {
    if (res.writableEnded) return;
    clientGone = true;
    abort.abort();
    tts.cancel();
    tts.close();
  });

  // La connessione a Inworld si apre mentre si aspetta OpenAI, come in avatar-hub.
  tts.connect().catch((e) => {
    ttsError = `connessione Inworld fallita: ${e instanceof Error ? e.message : e}`;
    abort.abort();
  });

  try {
    const answer = await streamAnswer(
      history,
      prompt,
      async (delta) => {
        send({ type: "text_delta", delta });
        await tts.pushText(delta);
      },
      abort.signal
    );
    await tts.finish();
    if (ttsError) throw new Error(ttsError);
    send({ type: "done", text: answer });
  } catch (e) {
    if (!clientGone) {
      console.error(`[avatar] risposta fallita ${claims.sessionId}:`, ttsError || e);
      send({ type: "error", error: "L'avatar non è riuscito a rispondere. Riprova." });
    }
  } finally {
    tts.close();
    if (!res.writableEnded) res.end();
  }
});

avatarRouter.post("/stop", express.text({ type: "text/plain" }), async (req: Request, res: Response) => {
  if (configMissing(res)) return;
  let body: { sessionToken?: unknown } = {};
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body ?? {});
  } catch {
    // corpo non valido: trattato come token mancante
  }
  // Nessun controllo di scadenza: una sessione scaduta si può (e si deve) comunque chiudere.
  const claims = decryptSession(body.sessionToken, false);
  if (!claims) return res.status(400).json({ error: "Token di sessione mancante o non valido." });

  try {
    await stopSession(claims.sessionId, claims.sessionToken);
    console.log(`[avatar] sessione chiusa ${claims.sessionId}`);
  } catch (e) {
    // Succede anche se la sessione era già terminata da sola (durata massima raggiunta).
    console.warn(`[avatar] stop remoto fallito per ${claims.sessionId}:`, e);
  }
  res.json({ ok: true });
});
