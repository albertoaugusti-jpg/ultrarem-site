import { Pool } from "pg";

// Richiede DATABASE_URL (fornita automaticamente da Render se il database Postgres
// è collegato a questo servizio come variabile d'ambiente).
// In locale può mancare: il servizio parte lo stesso e le rotte che usano il database
// rispondono 503 (vedi index.ts).
export const dbEnabled = Boolean(process.env.DATABASE_URL);

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes("localhost") ? false : { rejectUnauthorized: false },
});

// Crea la tabella se non esiste ancora. Viene chiamata una volta all'avvio.
export async function ensureSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS trial_registrations (
      id SERIAL PRIMARY KEY,
      product TEXT NOT NULL CHECK (product IN ('diario', 'marinai')),
      nome TEXT NOT NULL,
      email TEXT NOT NULL,
      telefono TEXT NOT NULL,
      anno_nascita INTEGER NOT NULL,
      come_conosciuto TEXT NOT NULL,
      consenso_dati BOOLEAN NOT NULL DEFAULT FALSE,
      consenso_contatto BOOLEAN NOT NULL DEFAULT FALSE,
      status TEXT NOT NULL DEFAULT 'in_prova' CHECK (status IN ('in_prova', 'acquistato', 'cancellato')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}
