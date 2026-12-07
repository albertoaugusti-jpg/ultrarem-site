// Budget complessivo delle ore di avatar, tenuto da un servizio esterno (avatar-budget.php):
// prima di ogni sessione si prenota la sua durata massima, e il servizio risponde se c'è
// ancora budget. Senza AVATAR_BUDGET_URL il controllo è spento.

import { avatarConfig } from "./config";

const TIMEOUT_MS = 5_000;
const LOG_INTERVAL_MS = 60_000;

// Al massimo una riga al minuto: con il budget esaurito ogni tentativo di avvio verrebbe
// rifiutato e scritto nei log.
let lastLog = 0;
function logThrottled(message: string, detail?: unknown) {
  if (Date.now() - lastLog < LOG_INTERVAL_MS) return;
  lastLog = Date.now();
  console.warn(`[avatar] ${message}`, detail ?? "");
}

// true se la sessione può partire. Se il servizio non risponde, o risponde in modo
// inatteso, la sessione non parte: meglio l'avatar fermo che crediti consumati senza controllo.
export async function reserveBudget(seconds: number): Promise<boolean> {
  const { url, apiKey } = avatarConfig.budget;
  if (!url) return true;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Api-Key": apiKey },
      body: JSON.stringify({ seconds }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const body = (await res.json().catch(() => null)) as { allowed?: unknown; error?: string } | null;
    if (res.ok && typeof body?.allowed === "boolean") {
      if (!body.allowed) logThrottled("budget di utilizzo esaurito: nuove sessioni rifiutate");
      return body.allowed;
    }
    logThrottled(`servizio budget: risposta ${res.status}`, body?.error);
  } catch (e) {
    logThrottled("servizio budget non raggiungibile:", e instanceof Error ? e.message : e);
  }
  return false;
}
