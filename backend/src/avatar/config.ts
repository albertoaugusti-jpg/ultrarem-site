// Configurazione dell'avatar della pagina "Il progetto", letta dalle variabili d'ambiente
// (backend/.env in locale, pannello di Render in produzione).

const env = (name: string) => process.env[name]?.trim() ?? "";

// Le sessioni durano al massimo 2 minuti: il valore in .env può solo ridurre questo limite.
const MAX_SESSION_SECONDS_CAP = 120;

const requestedSeconds = Number(env("AVATAR_MAX_SESSION_SECONDS")) || MAX_SESSION_SECONDS_CAP;

export const avatarConfig = {
  liveavatar: {
    baseUrl: "https://api.liveavatar.com",
    apiKey: env("LIVEAVATAR_API_KEY"),
    avatarId: env("LIVEAVATAR_AVATAR_ID"),
    // Stesse impostazioni video usate in avatar-hub.
    videoQuality: "high",
    videoEncoding: "H264",
  },
  maxSessionSeconds: Math.min(Math.max(requestedSeconds, 1), MAX_SESSION_SECONDS_CAP),
  sessionSecret: env("SESSION_SECRET"),
  openai: {
    apiKey: env("OPENAI_API_KEY"),
    model: env("OPENAI_MODEL") || "gpt-6-luna",
    instructions: process.env.OPENAI_INSTRUCTIONS ?? "",
    vectorStoreId: env("OPENAI_VECTOR_STORE_ID"),
  },
  inworld: {
    apiKey: env("INWORLD_API_KEY"),
    voiceId: env("INWORLD_VOICE_ID"),
  },
};

// Variabili necessarie per avviare e chiudere una sessione.
const SESSION_VARS = {
  LIVEAVATAR_API_KEY: avatarConfig.liveavatar.apiKey,
  LIVEAVATAR_AVATAR_ID: avatarConfig.liveavatar.avatarId,
  SESSION_SECRET: avatarConfig.sessionSecret,
};

// Variabili necessarie in più per far parlare l'avatar (/speak).
const SPEAK_VARS = {
  ...SESSION_VARS,
  OPENAI_API_KEY: avatarConfig.openai.apiKey,
  OPENAI_INSTRUCTIONS: avatarConfig.openai.instructions.trim(),
  INWORLD_API_KEY: avatarConfig.inworld.apiKey,
  INWORLD_VOICE_ID: avatarConfig.inworld.voiceId,
};

const missing = (vars: Record<string, string>) =>
  Object.entries(vars)
    .filter(([, value]) => value === "")
    .map(([name]) => name);

export const missingSessionVars = () => missing(SESSION_VARS);
export const missingSpeakVars = () => missing(SPEAK_VARS);
