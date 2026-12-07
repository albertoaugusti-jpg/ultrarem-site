# Backend registrazioni prova gratuita — UltraRem

Servizio minimo (Node/Express + Postgres) che riceve le registrazioni per le due prove gratuite
(Diario di bordo e I marinai del tempo), le salva e invia una notifica email.

## Variabili d'ambiente richieste

- `DATABASE_URL` — stringa di connessione Postgres (fornita automaticamente da Render se il
  database viene collegato a questo servizio).
- `RESEND_API_KEY` — chiave API di [Resend](https://resend.com).
- `MAIL_FROM` — mittente verificato, es. `UltraRem <notifiche@ultrarem.eu>`. Richiede di
  verificare il dominio `ultrarem.eu` su Resend (record DNS forniti dal loro pannello).
- `ADMIN_PASSWORD` — password per `/admin` e per il pulsante di test email (autenticazione
  HTTP Basic, utente vuoto).
- `PORT` — impostata automaticamente da Render.

Per l'avatar della pagina "Il progetto" (rotte `/api/avatar/*`; se mancano, solo queste
rotte rispondono 503):

- `LIVEAVATAR_API_KEY`, `LIVEAVATAR_AVATAR_ID` — account e avatar LiveAvatar (HeyGen).
- `OPENAI_API_KEY`, `OPENAI_INSTRUCTIONS` (prompt di sistema, fuori dal repository che è
  pubblico), `OPENAI_VECTOR_STORE_ID` (facoltativa, documentazione per la file search).
- `INWORLD_API_KEY`, `INWORLD_VOICE_ID` — voce Inworld.
- `SESSION_SECRET` — stringa casuale lunga, cifra il token di sessione dato al browser.
- Facoltative: `OPENAI_MODEL` (predefinito `gpt-6-luna`), `AVATAR_MAX_SESSION_SECONDS`
  (durata con l'avatar, predefinito e massimo 240) e `AVATAR_CHAT_AFTER_SECONDS` (tempo per
  continuare solo per iscritto, predefinito e massimo 300).
- Facoltative, budget complessivo delle ore di avatar: `AVATAR_BUDGET_URL` (indirizzo di
  `avatar-budget.php`, es. `https://hdt.qbt.ch/ultrarem/avatar-budget.php`) e
  `AVATAR_BUDGET_KEY` (chiave condivisa con il servizio). Prima di ogni sessione il backend
  prenota sul servizio la durata massima; se il budget è esaurito, o il servizio non risponde
  entro 5 secondi, la sessione non parte (risposta 429). Alla chiusura (`/stop`) la
  prenotazione viene rilasciata e il servizio conta solo il tempo effettivo; se la chiusura
  non arriva resta contata la durata massima. Senza URL il controllo è spento.

Node 22 (campo `engines` del `package.json`).

## Sviluppo locale

```bash
cd backend
npm install
cp .env.example .env   # poi compilare i valori
npm run dev            # http://localhost:3000, si riavvia a ogni salvataggio
```

- Le variabili si leggono da `backend/.env` (escluso da git) tramite `dotenv`.
- Senza `DATABASE_URL` il servizio parte lo stesso: le rotte delle prove gratuite e
  `/admin/registrazioni` rispondono 503. Postgres serve solo per lavorare su quelle rotte.
- Lasciare vuote `RESEND_API_KEY` e `MAIL_FROM`: le notifiche vanno a indirizzi reali.
- `npm run dev` non controlla i tipi: prima di un commit eseguire `npm run build`.

## Endpoint

- `POST /api/trial/diario` — registrazione prova Diario di bordo.
- `POST /api/trial/marinai` — registrazione prova I marinai del tempo.
- `POST /api/trial/test-email` (richiede autenticazione admin) — invia una email di test a
  a.augusti@energelia.it e a.castagnaro@energelia.it.
- `GET /admin` (richiede autenticazione admin) — pagina minima con il pulsante di test email.

## Distribuzione su Render

1. Creare un nuovo Web Service puntando a questo repository, con **Root Directory**
   impostata su `backend`.
2. Build command: `npm install && npm run build`. Start command: `npm start`.
3. Creare un database Postgres (piano Starter: il piano gratuito scade dopo 30 giorni) e
   collegarlo al servizio: Render imposta `DATABASE_URL` automaticamente.
4. Impostare `RESEND_API_KEY`, `MAIL_FROM`, `ADMIN_PASSWORD` tra le variabili d'ambiente.
5. Una volta ottenuto l'indirizzo pubblico del servizio (es. `https://ultrarem-trial-api.onrender.com`),
   impostarlo come `TRIAL_API_URL` in `src/lib/config.ts` nel sito frontend.

## Limiti noti

- Nessuna interfaccia admin per consultare le registrazioni: si interrogano direttamente con
  una query SQL (via Render Shell o `psql`), ad es.:
  `SELECT * FROM trial_registrations ORDER BY created_at DESC;`
- Nessuna cancellazione automatica dei dati delle prove non acquistate: il periodo non è stato
  ancora definito. Quando sarà deciso, si può aggiungere un Render Cron Job che esegue una query
  di cancellazione sulle righe più vecchie di quel periodo con `status = 'in_prova'` e
  `consenso_contatto = false` (cancellando il racconto, non il contatto se c'è consenso).
- Limite di invii per IP molto semplice, in memoria: si azzera a ogni riavvio del servizio.
