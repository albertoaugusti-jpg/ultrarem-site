// Rotte dell'avatar della pagina "Il progetto", montate su /api/avatar.
//   POST /session  avvia una sessione LiveAvatar (max 4 minuti) e restituisce le credenziali
//                  LiveKit, il ws_url e il token di sessione cifrato. Prima prenota la durata
//                  sul servizio del budget (budget.ts): senza budget risponde 429.
//                  Alla chiusura (/stop) la prenotazione viene rilasciata: conta il tempo effettivo.
//   POST /speak    (SSE) domanda dell'utente → OpenAI in streaming → voce Inworld. Invia al
//                  browser gli eventi text_delta, audio (PCM 24 kHz base64), done, error,
//                  come avatar-hub; il browser inoltra l'audio all'avatar sul ws_url.
//                  Richiede un token di sessione valido e non scaduto.
//   POST /chat     (SSE) come /speak ma solo testo (text_delta, done, error): finito il tempo
//                  dell'avatar la conversazione può continuare per iscritto per altri 5 minuti.
//                  /speak e /chat accettano una domanda alla volta (altrimenti 409) e al
//                  massimo 20 per conversazione (poi 429), vedi questions.ts.
//   POST /stop     chiude la sessione. Accetta anche text/plain, per navigator.sendBeacon
//                  alla chiusura della scheda.
//   POST /text     (SSE) prova rapida solo testo, senza LiveAvatar né budget: serve solo
//                  OpenAI. Pensata per correggere il contenuto del corpus prima di vestirlo
//                  di voce e volto. Un identificativo libero (sessionId) nel corpo basta a
//                  contare le domande per conversazione, non serve un token cifrato.

import express, { type Request, type Response } from "express";
import { avatarConfig, missingVars } from "./config";
import { releaseBudget, reserveBudget } from "./budget";
import { startSession, stopSession } from "./liveavatar";
import { decryptSession, encryptSession } from "./session-token";
import { streamAnswer, type ChatMessage } from "./llm";
import { InworldStreamingTts } from "./inworld-tts";
import { endQuestion, startQuestion } from "./questions";

export const avatarRouter = express.Router();

const MAX_PROMPT_CHARS = 1000;
const MAX_HISTORY_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 4000;
// Margine per la latenza: il conto alla rovescia del browser parte poco dopo quello del backend.
const CHAT_GRACE_MS = 15_000;

function configMissing(res: Response, speak = false): boolean {
  const missing = missingVars(speak);
  if (missing.length === 0) return false;
  res.status(503).json({ error: `Avatar non configurato: mancano ${missing.join(", ")}.` });
  return true;
}

avatarRouter.post("/session", async (_req: Request, res: Response) => {
  if (configMissing(res)) return;
  const { maxSessionSeconds, chatAfterSeconds } = avatarConfig;
  const budgetId = await reserveBudget(maxSessionSeconds);
  if (budgetId === false) {
    return res.status(429).json({ error: "L'avatar non è disponibile in questo momento. Riprova più tardi." });
  }
  try {
    const session = await startSession(maxSessionSeconds);
    const expiresAt = Date.now() + maxSessionSeconds * 1000;
    console.log(`[avatar] sessione avviata ${session.sessionId} (${maxSessionSeconds}s)`);
    res.json({
      sessionToken: encryptSession({
        sessionId: session.sessionId,
        sessionToken: session.sessionToken,
        expiresAt,
        budgetId: budgetId || undefined,
      }),
      livekitUrl: session.livekitUrl,
      livekitToken: session.livekitClientToken,
      wsUrl: session.wsUrl,
      maxSessionSeconds,
      chatAfterSeconds,
      expiresAt,
    });
  } catch (e) {
    console.error("[avatar] avvio sessione fallito:", e);
    void releaseBudget(budgetId); // la sessione non è partita: si restituisce la prenotazione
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

// Domanda e storico dal corpo della richiesta; se non sono validi risponde 400 e restituisce null.
function readQuestion(req: Request, res: Response): { prompt: string; history: ChatMessage[] } | null {
  const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
  if (!prompt || prompt.length > MAX_PROMPT_CHARS) {
    res.status(400).json({ error: prompt ? "Domanda troppo lunga." : "Domanda mancante." });
    return null;
  }
  return { prompt, history: sanitizeHistory(req.body?.history) };
}

// Una domanda alla volta e al massimo 20 per conversazione (questions.ts). Se la domanda non
// può partire risponde con l'errore e restituisce false; altrimenti la conversazione torna
// libera quando la risposta si chiude (completata, fallita o interrotta dal browser).
function claimQuestion(res: Response, sessionId: string, expiresAt: number): boolean {
  const until = expiresAt + avatarConfig.chatAfterSeconds * 1000 + CHAT_GRACE_MS;
  const result = startQuestion(sessionId, until);
  if ("error" in result) {
    res.status(result.status).json({ error: result.error });
    return false;
  }
  res.on("close", () => endQuestion(sessionId, result.ticket));
  return true;
}

// Apre lo stream SSE verso il browser e restituisce la funzione per inviare gli eventi.
function openEventStream(res: Response) {
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();
  return (payload: Record<string, unknown>) => {
    if (!res.writableEnded && !res.destroyed) res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };
}

avatarRouter.post("/speak", async (req: Request, res: Response) => {
  const claims = decryptSession(req.body?.sessionToken);
  if (!claims) return res.status(401).json({ error: "Sessione scaduta o non valida." });
  if (configMissing(res, true)) return;
  const question = readQuestion(req, res);
  if (!question || !claimQuestion(res, claims.sessionId, claims.expiresAt)) return;
  const send = openEventStream(res);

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
      question.history,
      question.prompt,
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

avatarRouter.post("/chat", async (req: Request, res: Response) => {
  const claims = decryptSession(req.body?.sessionToken, false);
  const chatEndsAt = (claims?.expiresAt ?? 0) + avatarConfig.chatAfterSeconds * 1000 + CHAT_GRACE_MS;
  if (!claims || Date.now() > chatEndsAt) return res.status(401).json({ error: "Conversazione scaduta." });
  if (configMissing(res, true)) return;
  const question = readQuestion(req, res);
  if (!question || !claimQuestion(res, claims.sessionId, claims.expiresAt)) return;
  const send = openEventStream(res);

  const abort = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) abort.abort();
  });

  try {
    const answer = await streamAnswer(
      question.history,
      question.prompt,
      async (delta) => send({ type: "text_delta", delta }),
      abort.signal
    );
    send({ type: "done", text: answer });
  } catch (e) {
    if (!abort.signal.aborted) {
      console.error(`[avatar] risposta scritta fallita ${claims.sessionId}:`, e);
      send({ type: "error", error: "Non è stato possibile rispondere. Riprova." });
    }
  } finally {
    if (!res.writableEnded) res.end();
  }
});

function textConfigMissing(res: Response): boolean {
  const missing = ["OPENAI_API_KEY", "OPENAI_INSTRUCTIONS"].filter((k) => !process.env[k]?.trim());
  if (missing.length === 0) return false;
  res.status(503).json({ error: `Avatar non configurato: mancano ${missing.join(", ")}.` });
  return true;
}

avatarRouter.post("/text", async (req: Request, res: Response) => {
  if (textConfigMissing(res)) return;
  const sessionId = typeof req.body?.sessionId === "string" && req.body.sessionId ? req.body.sessionId : "anon";
  const question = readQuestion(req, res);
  if (!question) return;
  const result = startQuestion(sessionId, Date.now() + 10 * 60 * 1000);
  if ("error" in result) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.on("close", () => endQuestion(sessionId, result.ticket));
  const send = openEventStream(res);

  const abort = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) abort.abort();
  });

  try {
    const answer = await streamAnswer(
      question.history,
      question.prompt,
      async (delta) => send({ type: "text_delta", delta }),
      abort.signal
    );
    send({ type: "done", text: answer });
  } catch (e) {
    if (!abort.signal.aborted) {
      console.error(`[avatar] risposta di prova fallita (${sessionId}):`, e);
      send({ type: "error", error: "Non è stato possibile rispondere. Riprova." });
    }
  } finally {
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
    // Solo dopo una chiusura riuscita: il servizio del budget conta il tempo effettivo.
    // Se la chiusura fallisce (es. sessione già finita da sola) resta la durata massima.
    await releaseBudget(claims.budgetId);
  } catch (e) {
    // Succede anche se la sessione era già terminata da sola (durata massima raggiunta).
    console.warn(`[avatar] stop remoto fallito per ${claims.sessionId}:`, e);
  }
  res.json({ ok: true });
});
