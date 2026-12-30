// Carica backend/.env se presente (sviluppo locale). Su Render il file non esiste e le
// variabili arrivano dal pannello. Deve restare il primo import.
import "dotenv/config";
import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import { pool, ensureSchema, dbEnabled } from "./db";
import { sendEmail, NOTIFY_TO } from "./email";
import { avatarRouter } from "./avatar/routes";

const app = express();
app.use(express.json());

// CORS ristretto al sito pubblico (più localhost, utile in sviluppo, e il backend
// stesso: il pannello /admin gira su questo stesso indirizzo e chiama le sue API).
const ALLOWED_ORIGINS = [
  "https://ultrarem.eu",
  "https://www.ultrarem.eu",
  "http://localhost:5173",
  "https://ultrarem-trial-api.onrender.com",
];
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || ALLOWED_ORIGINS.includes(origin)) cb(null, true);
      else cb(new Error("Origine non consentita"));
    },
  })
);

// Avatar della pagina "Il progetto" (LiveAvatar + OpenAI + Inworld): vedi src/avatar/.
app.use("/api/avatar", avatarRouter);

// Limite di invii molto semplice, per IP, in memoria (si azzera a ogni riavvio del servizio).
const hits = new Map<string, { count: number; resetAt: number }>();
function rateLimit(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip ?? "unknown";
  const now = Date.now();
  const windowMs = 60 * 60 * 1000; // un'ora
  const max = 10;
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + windowMs });
    return next();
  }
  if (entry.count >= max) {
    return res.status(429).json({ error: "Troppe richieste. Riprova più tardi." });
  }
  entry.count += 1;
  next();
}

// Autenticazione di base per le rotte admin (pannello e pulsante di test).
function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return res.status(503).send("ADMIN_PASSWORD non configurata.");
  const header = req.headers.authorization || "";
  const [scheme, encoded] = header.split(" ");
  if (scheme !== "Basic" || !encoded) {
    res.set("WWW-Authenticate", 'Basic realm="UltraRem Admin"');
    return res.status(401).send("Accesso richiesto.");
  }
  const [, pass] = Buffer.from(encoded, "base64").toString("utf8").split(":");
  if (pass !== password) {
    res.set("WWW-Authenticate", 'Basic realm="UltraRem Admin"');
    return res.status(401).send("Credenziali non valide.");
  }
  next();
}

app.get("/", (_req, res) => res.json({ ok: true, service: "ultrarem-trial-backend" }));
app.get("/health", (_req, res) => res.json({ ok: true }));

interface TrialBody {
  nome?: string;
  email?: string;
  telefono?: string;
  annoNascita?: number;
  comeConosciuto?: string;
  consensoDati?: boolean;
  consensoContatto?: boolean;
}

function validateTrial(body: TrialBody): string | null {
  if (!body.nome?.trim()) return "Nome mancante.";
  if (!body.email?.trim()) return "Email mancante.";
  if (!body.telefono?.trim()) return "Telefono mancante.";
  if (!body.comeConosciuto?.trim()) return "Campo 'come ci hai conosciuto' mancante.";
  if (!body.consensoDati) return "Consenso obbligatorio mancante.";
  const anno = Number(body.annoNascita);
  const currentYear = new Date().getFullYear();
  if (!anno || anno < 1900 || currentYear - anno < 18) return "Servizio riservato ai maggiorenni.";
  return null;
}

const DB_DISABLED_MESSAGE = "Database non configurato (DATABASE_URL mancante).";

async function handleTrial(product: "diario" | "marinai", req: Request, res: Response) {
  if (!dbEnabled) return res.status(503).json({ error: DB_DISABLED_MESSAGE });
  const body = req.body as TrialBody;
  const error = validateTrial(body);
  if (error) return res.status(400).json({ error });

  const { nome, email, telefono, annoNascita, comeConosciuto, consensoDati, consensoContatto } = body;

  try {
    await pool.query(
      `INSERT INTO trial_registrations (product, nome, email, telefono, anno_nascita, come_conosciuto, consenso_dati, consenso_contatto)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [product, nome, email, telefono, annoNascita, comeConosciuto, !!consensoDati, !!consensoContatto]
    );
  } catch (e) {
    console.error("Errore salvataggio registrazione prova:", e);
    return res.status(500).json({ error: "Errore interno. Riprova più tardi." });
  }

  const productLabel = product === "diario" ? "Diario di bordo" : "I marinai del tempo";
  try {
    await sendEmail(
      `Nuova prenotazione prova gratuita — ${productLabel}`,
      `<h2>Nuova prenotazione: ${productLabel}</h2>
       <p><b>Nome:</b> ${nome}</p>
       <p><b>Email:</b> ${email}</p>
       <p><b>Telefono:</b> ${telefono}</p>
       <p><b>Anno di nascita:</b> ${annoNascita}</p>
       <p><b>Come ci ha conosciuto:</b> ${comeConosciuto}</p>
       <p><b>Consenso a ricontattare:</b> ${consensoContatto ? "sì" : "no"}</p>`
    );
  } catch (e) {
    // La registrazione è comunque salvata: l'email è solo una notifica, non blocca la richiesta.
    console.error("Errore invio email di notifica:", e);
  }

  res.json({ ok: true });
}

app.post("/api/trial/diario", rateLimit, (req, res) => handleTrial("diario", req, res));
app.post("/api/trial/marinai", rateLimit, (req, res) => handleTrial("marinai", req, res));

// Richiesta della scheda tecnica (PDF del percorso personale): il PDF si scarica comunque
// (è servito come file statico dal sito), questa rotta registra soltanto la mail facoltativa
// di chi vuole lasciarla, e avvisa UltraRem. Nessun campo è obbligatorio oltre, al più, la mail
// stessa se presente deve avere un formato plausibile.
interface SchedaTecnicaBody {
  email?: string;
  pagina?: string;
}

app.post("/api/scheda-tecnica", rateLimit, async (req, res) => {
  if (!dbEnabled) return res.status(503).json({ error: DB_DISABLED_MESSAGE });
  const { email, pagina } = req.body as SchedaTecnicaBody;
  const trimmedEmail = email?.trim();
  if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return res.status(400).json({ error: "Email non valida." });
  }
  try {
    await pool.query(
      `INSERT INTO scheda_tecnica_richieste (email, pagina) VALUES ($1, $2)`,
      [trimmedEmail || null, pagina?.trim() || null]
    );
  } catch (e) {
    console.error("Errore salvataggio richiesta scheda tecnica:", e);
    return res.status(500).json({ error: "Errore interno. Riprova più tardi." });
  }
  if (trimmedEmail) {
    try {
      await sendEmail(
        "Richiesta scheda tecnica — percorso personale",
        `<p>Qualcuno ha scaricato la scheda tecnica e ha lasciato la sua mail.</p>
         <p><b>Email:</b> ${trimmedEmail}</p>
         <p><b>Pagina:</b> ${pagina || "non indicata"}</p>`
      );
    } catch (e) {
      console.error("Errore invio email di notifica (scheda tecnica):", e);
    }
  }
  res.json({ ok: true });
});

// Pulsante di test richiesto: invia una email di prova ai due indirizzi, senza toccare il database.
app.post("/api/trial/test-email", requireAdmin, async (_req, res) => {
  try {
    await sendEmail(
      "Email di test — UltraRem registrazioni prova",
      `<p>Questa è una email di test del backend di registrazione delle prove gratuite UltraRem.</p>
       <p>Se la ricevi, l'invio funziona correttamente.</p>`
    );
    res.json({ ok: true, to: NOTIFY_TO });
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
});

// Pannello minimo: un bottone che chiama il test email qui sopra, più il link all'elenco registrazioni.
// Protetto dalla stessa autenticazione.
app.get("/admin", requireAdmin, (_req, res) => {
  res.type("html").send(`<!doctype html>
<html lang="it"><head><meta charset="utf-8"><title>UltraRem — Admin</title></head>
<body style="font-family: sans-serif; max-width: 480px; margin: 60px auto;">
  <h1>UltraRem — Pannello minimo</h1>
  <p>Invia una email di test a ${NOTIFY_TO.join(" e ")}.</p>
  <button id="btn" style="padding: 10px 18px; font-size: 16px; cursor: pointer;">Invia email di test</button>
  <p id="out"></p>
  <p><a href="/admin/registrazioni">Vedi le registrazioni alle prove gratuite &rarr;</a></p>
  <p><a href="/admin/scheda-tecnica">Vedi le richieste della scheda tecnica &rarr;</a></p>
  <script>
    document.getElementById('btn').addEventListener('click', async () => {
      const out = document.getElementById('out');
      out.textContent = 'Invio in corso…';
      try {
        const res = await fetch('/api/trial/test-email', { method: 'POST' });
        const data = await res.json();
        out.textContent = res.ok ? 'Email di test inviata.' : ('Errore: ' + (data.error || res.status));
      } catch (e) {
        out.textContent = 'Errore di rete: ' + e;
      }
    });
  </script>
</body></html>`);
});

// Elenco di sola lettura delle registrazioni alle prove gratuite. Protetto come sopra.
const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

app.get("/admin/registrazioni", requireAdmin, async (_req, res) => {
  if (!dbEnabled) return res.status(503).send(DB_DISABLED_MESSAGE);
  try {
    const { rows } = await pool.query(
      `SELECT id, product, nome, email, telefono, anno_nascita, come_conosciuto,
              consenso_dati, consenso_contatto, status, created_at
       FROM trial_registrations ORDER BY created_at DESC LIMIT 500`
    );
    const productLabel = (p: string) => (p === "diario" ? "Diario di bordo" : "I marinai del tempo");
    const righe = rows
      .map(
        (r) => `<tr>
          <td>${new Date(r.created_at).toLocaleString("it-IT")}</td>
          <td>${escapeHtml(productLabel(r.product))}</td>
          <td>${escapeHtml(r.nome)}</td>
          <td>${escapeHtml(r.email)}</td>
          <td>${escapeHtml(r.telefono)}</td>
          <td>${r.anno_nascita}</td>
          <td>${escapeHtml(r.come_conosciuto)}</td>
          <td>${r.consenso_contatto ? "sì" : "no"}</td>
          <td>${escapeHtml(r.status)}</td>
        </tr>`
      )
      .join("");
    res.type("html").send(`<!doctype html>
<html lang="it"><head><meta charset="utf-8"><title>UltraRem — Registrazioni prova</title>
<style>
  body { font-family: sans-serif; margin: 40px; }
  table { border-collapse: collapse; width: 100%; font-size: 14px; }
  th, td { border: 1px solid #ccc; padding: 6px 10px; text-align: left; vertical-align: top; }
  th { background: #f2f2f2; }
</style></head>
<body>
  <p><a href="/admin">&larr; Pannello</a></p>
  <h1>Registrazioni prove gratuite (${rows.length})</h1>
  <table>
    <thead><tr>
      <th>Data</th><th>Prova</th><th>Nome</th><th>Email</th><th>Telefono</th>
      <th>Anno nascita</th><th>Come conosciuto</th><th>Consenso contatto</th><th>Stato</th>
    </tr></thead>
    <tbody>${righe || `<tr><td colspan="9">Nessuna registrazione ancora.</td></tr>`}</tbody>
  </table>
</body></html>`);
  } catch (e) {
    res.status(500).send("Errore nel leggere le registrazioni: " + String(e));
  }
});

// Elenco di sola lettura delle richieste della scheda tecnica. Protetto come sopra.
app.get("/admin/scheda-tecnica", requireAdmin, async (_req, res) => {
  if (!dbEnabled) return res.status(503).send(DB_DISABLED_MESSAGE);
  try {
    const { rows } = await pool.query(
      `SELECT id, email, pagina, created_at FROM scheda_tecnica_richieste ORDER BY created_at DESC LIMIT 500`
    );
    const righe = rows
      .map(
        (r) => `<tr>
          <td>${new Date(r.created_at).toLocaleString("it-IT")}</td>
          <td>${r.email ? escapeHtml(r.email) : "(nessuna)"}</td>
          <td>${r.pagina ? escapeHtml(r.pagina) : ""}</td>
        </tr>`
      )
      .join("");
    res.type("html").send(`<!doctype html>
<html lang="it"><head><meta charset="utf-8"><title>UltraRem — Richieste scheda tecnica</title>
<style>
  body { font-family: sans-serif; margin: 40px; }
  table { border-collapse: collapse; width: 100%; font-size: 14px; }
  th, td { border: 1px solid #ccc; padding: 6px 10px; text-align: left; vertical-align: top; }
  th { background: #f2f2f2; }
</style></head>
<body>
  <p><a href="/admin">&larr; Pannello</a></p>
  <h1>Richieste scheda tecnica (${rows.length})</h1>
  <table>
    <thead><tr><th>Data</th><th>Email</th><th>Pagina</th></tr></thead>
    <tbody>${righe || `<tr><td colspan="3">Nessuna richiesta ancora.</td></tr>`}</tbody>
  </table>
</body></html>`);
  } catch (e) {
    res.status(500).send("Errore nel leggere le richieste: " + String(e));
  }
});

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

const startServer = () =>
  app.listen(PORT, () => console.log(`ultrarem-trial-backend in ascolto sulla porta ${PORT}`));

if (dbEnabled) {
  ensureSchema()
    .then(startServer)
    .catch((e) => {
      console.error("Errore inizializzazione schema database:", e);
      process.exit(1);
    });
} else {
  console.warn(`${DB_DISABLED_MESSAGE} Le rotte delle prove gratuite risponderanno 503.`);
  startServer();
}
