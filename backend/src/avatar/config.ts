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
};

// Variabili necessarie per avviare e chiudere una sessione.
const SESSION_VARS = {
  LIVEAVATAR_API_KEY: avatarConfig.liveavatar.apiKey,
  LIVEAVATAR_AVATAR_ID: avatarConfig.liveavatar.avatarId,
  SESSION_SECRET: avatarConfig.sessionSecret,
};

export function missingSessionVars(): string[] {
  return Object.entries(SESSION_VARS)
    .filter(([, value]) => value === "")
    .map(([name]) => name);
}
