// Invio email tramite l'API REST di Resend (https://resend.com), senza SDK aggiuntivo.
// Richiede le variabili d'ambiente RESEND_API_KEY e MAIL_FROM (es. "UltraRem <notifiche@ultrarem.eu>",
// dominio da verificare su Resend prima dell'uso).

const RESEND_API_URL = "https://api.resend.com/emails";

export const NOTIFY_TO = ["a.augusti@energelia.it", "a.castagnaro@energelia.it"];

export async function sendEmail(subject: string, html: string, to: string[] = NOTIFY_TO) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!apiKey || !from) {
    throw new Error("RESEND_API_KEY o MAIL_FROM non configurati: email non inviata.");
  }
  const res = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to, subject, html }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Invio email fallito (${res.status}): ${body}`);
  }
}
