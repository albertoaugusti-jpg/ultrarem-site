// Budget complessivo delle ore di avatar, tenuto da un servizio esterno (avatar-budget.php).
// Prima di ogni sessione si prenota la sua durata massima; alla chiusura la prenotazione si
// rilascia e il servizio conta solo il tempo effettivo. Senza AVATAR_BUDGET_URL il controllo
// è spento.

import { randomUUID } from "node:crypto";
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

async function callBudget(payload: Record<string, unknown>): Promise<Record<string, unknown> | null> {
  const { url, apiKey } = avatarConfig.budget;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Api-Key": apiKey },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const body = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    if (res.ok && body) return body;
    logThrottled(`servizio budget: risposta ${res.status}`, body?.error);
  } catch (e) {
    logThrottled("servizio budget non raggiungibile:", e instanceof Error ? e.message : e);
  }
  return null;
}

// Restituisce il codice della prenotazione ("" se il controllo è spento), oppure false se la
// sessione non può partire. Se il servizio non risponde, o risponde in modo inatteso, la
// sessione non parte: meglio l'avatar fermo che crediti consumati senza controllo.
export async function reserveBudget(seconds: number): Promise<string | false> {
  if (!avatarConfig.budget.url) return "";
  const id = randomUUID();
  const body = await callBudget({ action: "reserve", id, seconds });
  if (body?.allowed === true) return id;
  if (body?.allowed === false) logThrottled("budget di utilizzo esaurito: nuove sessioni rifiutate");
  return false;
}

// Rilascia la prenotazione: il servizio restituisce i secondi non usati. Se non riesce resta
// contata la durata massima.
export async function releaseBudget(id: string | undefined): Promise<void> {
  if (!avatarConfig.budget.url || !id) return;
  await callBudget({ action: "release", id });
}
