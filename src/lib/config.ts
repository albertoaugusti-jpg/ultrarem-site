// Contenuti esterni della pagina "Conosci UltraRem".
// Lasciare vuoto finché non sono pronti: la pagina mostra un segnaposto.

// Indirizzo dell'avatar interattivo (pagina incorporabile del fornitore dell'avatar).
export const AVATAR_URL = "";

// Video: link a un file .mp4 (hosting proprio) oppure link di anteprima di Google Drive.
export const VIDEO_URL = "/video/ultrarem-il-senso.mp4";

// Indirizzo del backend (prove gratuite e avatar). In locale si imposta VITE_API_URL in
// .env.development.local (es. http://localhost:3000); se manca si usa il backend di produzione.
export const API_URL = import.meta.env.VITE_API_URL || "https://ultrarem-trial-api.onrender.com";