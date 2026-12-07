// Token di sessione consegnato al browser, come in avatar-hub (encryption.php): i dati della
// sessione LiveAvatar viaggiano cifrati con AES-256-GCM, così il backend non deve tenerli
// in memoria e il browser non può leggerli né modificarli.

import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { avatarConfig } from "./config";

export interface SessionClaims {
  sessionId: string;
  sessionToken: string; // token LiveAvatar della sessione (Bearer per stop)
  expiresAt: number; // millisecondi epoch
  budgetId?: string; // prenotazione sul servizio del budget, da rilasciare alla chiusura
}

const IV_LENGTH = 12;
const TAG_LENGTH = 16;

function key(): Buffer {
  return createHash("sha256").update(avatarConfig.sessionSecret).digest();
}

export function encryptSession(claims: SessionClaims): string {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(claims), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString("base64url");
}

// Restituisce null se il token è malformato, manomesso o (con checkExpiry) scaduto.
export function decryptSession(token: unknown, checkExpiry = true): SessionClaims | null {
  if (typeof token !== "string" || token === "") return null;
  try {
    const data = Buffer.from(token, "base64url");
    if (data.length <= IV_LENGTH + TAG_LENGTH) return null;
    const decipher = createDecipheriv("aes-256-gcm", key(), data.subarray(0, IV_LENGTH));
    decipher.setAuthTag(data.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH));
    const json = Buffer.concat([decipher.update(data.subarray(IV_LENGTH + TAG_LENGTH)), decipher.final()]);
    const claims = JSON.parse(json.toString("utf8")) as SessionClaims;
    if (checkExpiry && Date.now() > claims.expiresAt) return null;
    return claims;
  } catch {
    return null;
  }
}
