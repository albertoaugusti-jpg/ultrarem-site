// Configurazione dell'avatar della pagina "Il progetto", letta dalle variabili d'ambiente
// (backend/.env in locale, pannello di Render in produzione).

const env = (name: string) => process.env[name]?.trim() ?? "";

// Una conversazione dura al massimo 4 minuti con l'avatar, poi altri 5 solo per iscritto
// (testo OpenAI, senza avatar né voce). I valori in .env possono solo ridurre questi limiti.
const MAX_SESSION_SECONDS = 240;
const MAX_CHAT_AFTER_SECONDS = 300;
const seconds = (name: string, max: number) => Math.min(Math.max(Number(env(name)) || max, 1), max);

export const avatarConfig = {
  liveavatar: {
    baseUrl: "https://api.liveavatar.com",
    apiKey: env("LIVEAVATAR_API_KEY"),
    avatarId: env("LIVEAVATAR_AVATAR_ID"),
    // Stesse impostazioni video usate in avatar-hub.
    videoQuality: "high",
    videoEncoding: "H264",
  },
  maxSessionSeconds: seconds("AVATAR_MAX_SESSION_SECONDS", MAX_SESSION_SECONDS),
  chatAfterSeconds: seconds("AVATAR_CHAT_AFTER_SECONDS", MAX_CHAT_AFTER_SECONDS),
  sessionSecret: env("SESSION_SECRET"),
  openai: {
    apiKey: env("OPENAI_API_KEY"),
    model: env("OPENAI_MODEL") || "gpt-6-luna",
    instructions: env("OPENAI_INSTRUCTIONS"),
    vectorStoreId: env("OPENAI_VECTOR_STORE_ID"),
  },
  inworld: {
    apiKey: env("INWORLD_API_KEY"),
    voiceId: env("INWORLD_VOICE_ID"),
  },
  // Servizio esterno con il budget complessivo delle ore di avatar (budget.ts). Senza URL
  // il controllo è spento.
  budget: {
    url: env("AVATAR_BUDGET_URL"),
    apiKey: env("AVATAR_BUDGET_KEY"),
  },
};

// Variabili obbligatorie per avviare e chiudere una sessione, e in più per farla parlare.
const SESSION_VARS = ["LIVEAVATAR_API_KEY", "LIVEAVATAR_AVATAR_ID", "SESSION_SECRET"];
const SPEAK_VARS = [...SESSION_VARS, "OPENAI_API_KEY", "OPENAI_INSTRUCTIONS", "INWORLD_API_KEY", "INWORLD_VOICE_ID"];

export const missingVars = (speak = false) => (speak ? SPEAK_VARS : SESSION_VARS).filter((name) => !env(name));
