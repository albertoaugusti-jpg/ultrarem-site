// Rotte dell'avatar della pagina "Il progetto", montate su /api/avatar.
//   POST /session  avvia una sessione LiveAvatar (max 2 minuti) e restituisce le credenziali
//                  LiveKit, il ws_url e il token di sessione cifrato.
//   POST /stop     chiude la sessione. Accetta anche text/plain, per navigator.sendBeacon
//                  alla chiusura della scheda.

import express, { type Request, type Response } from "express";
import { avatarConfig, missingSessionVars } from "./config";
import { startSession, stopSession } from "./liveavatar";
import { decryptSession, encryptSession } from "./session-token";

export const avatarRouter = express.Router();

function configMissing(res: Response): boolean {
  const missing = missingSessionVars();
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
