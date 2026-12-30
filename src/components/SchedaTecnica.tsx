import { useState, type FormEvent } from "react";
import { kicker, btn, RED, INK, PALE, NARROW } from "@/components/Mag";
import { useLang } from "@/lib/i18n";
import { TRIAL_API_URL } from "@/lib/config";

// Riquadro condiviso "richiedi la scheda tecnica": usato in Come funziona e nelle pagine
// dei tre gradini certificati (Percorso.tsx). Il PDF si scarica sempre, subito; la mail è
// facoltativa e serve solo a UltraRem per poter ricontattare chi la lascia.

const PDF_URL = "/scheda-tecnica-percorso-personale.pdf";

const T: Record<string, {
  kicker: string; title: string; lead: string; download: string;
  placeholder: string; send: string; sending: string; thanks: string; error: string;
}> = {
  it: {
    kicker: "Scheda tecnica",
    title: "Costi e impegni, scritti per bene.",
    lead: "Un piccolo PDF con la scala dei tre gradini, i pagamenti e gli impegni reciproci: niente prezzi detti a voce, tutto messo nero su bianco.",
    download: "Scarica la scheda tecnica",
    placeholder: "La tua mail (facoltativa)",
    send: "Lasciaci la mail",
    sending: "Invio…",
    thanks: "Grazie, ti abbiamo registrato: ti ricontattiamo noi.",
    error: "Non siamo riusciti a registrarla: riprova, o scrivici direttamente.",
  },
  en: {
    kicker: "Technical sheet",
    title: "Costs and commitments, in writing.",
    lead: "A short PDF with the three-step scale, payments and mutual commitments: no prices said out loud, everything in writing.",
    download: "Download the technical sheet",
    placeholder: "Your email (optional)",
    send: "Leave your email",
    sending: "Sending…",
    thanks: "Thank you, we've noted it: we'll get in touch.",
    error: "We couldn't register it: please try again, or write to us directly.",
  },
  fr: {
    kicker: "Fiche technique",
    title: "Coûts et engagements, par écrit.",
    lead: "Un court PDF avec l'échelle des trois paliers, les paiements et les engagements réciproques : aucun prix dit à voix haute, tout est écrit.",
    download: "Télécharger la fiche technique",
    placeholder: "Votre e-mail (facultatif)",
    send: "Laissez votre e-mail",
    sending: "Envoi…",
    thanks: "Merci, nous l'avons noté : nous vous recontactons.",
    error: "Nous n'avons pas pu l'enregistrer : réessayez, ou écrivez-nous directement.",
  },
  de: {
    kicker: "Datenblatt",
    title: "Kosten und Verpflichtungen, schriftlich.",
    lead: "Ein kurzes PDF mit der Stufenleiter, den Zahlungen und den gegenseitigen Verpflichtungen: keine laut genannten Preise, alles schriftlich.",
    download: "Datenblatt herunterladen",
    placeholder: "Deine E-Mail (optional)",
    send: "E-Mail hinterlassen",
    sending: "Wird gesendet…",
    thanks: "Danke, wir haben es notiert: wir melden uns bei dir.",
    error: "Das hat nicht geklappt: versuch es noch einmal oder schreib uns direkt.",
  },
};

export default function SchedaTecnicaBox({ pagina }: { pagina?: string }) {
  const { lang } = useLang();
  const t = T[lang] ?? T.it;
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("sending");
    try {
      const res = await fetch(`${TRIAL_API_URL}/api/scheda-tecnica`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, pagina }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div style={{ border: `1px solid ${RED}`, background: PALE, padding: "24px clamp(20px,4vw,32px)", borderRadius: 2, maxWidth: 760 }}>
      <div style={kicker(RED)}>{t.kicker}</div>
      <h3 style={{ fontFamily: NARROW, fontWeight: 700, fontSize: 22, margin: "8px 0 6px", color: INK }}>{t.title}</h3>
      <p style={{ margin: "0 0 16px", fontSize: 15.5, lineHeight: 1.55, color: INK }}>{t.lead}</p>

      <a href={PDF_URL} download style={{ ...btn(RED, "#fff"), marginBottom: 16 }}>{t.download}</a>

      <form onSubmit={onSubmit} style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 4 }}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t.placeholder}
          style={{ flex: "1 1 220px", minHeight: 44, padding: "0 14px", fontFamily: NARROW, fontSize: 14, border: "1px solid #ccc", borderRadius: 2, boxSizing: "border-box" }}
        />
        <button type="submit" disabled={status === "sending" || !email.trim()} style={{ ...btn(INK, "#fff"), opacity: status === "sending" ? 0.6 : 1 }}>
          {status === "sending" ? t.sending : t.send}
        </button>
      </form>
      {status === "sent" && <p style={{ margin: "10px 0 0", fontSize: 14, color: RED, fontWeight: 700 }}>{t.thanks}</p>}
      {status === "error" && <p style={{ margin: "10px 0 0", fontSize: 14, color: RED }}>{t.error}</p>}
    </div>
  );
}
