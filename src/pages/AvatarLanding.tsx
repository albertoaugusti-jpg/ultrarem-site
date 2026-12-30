import { Stripes, useMagFonts, NARROW, V_RED, V_CREAM, V_GOLD, kicker } from "@/components/Mag";
import { useLang } from "@/lib/i18n";
import AvatarPiattaforma from "@/components/AvatarPiattaforma";
import Seo from "@/components/Seo";

// Landing per chi arriva dal QR code: niente menu né footer, solo l'avatar di Alberto.
const kick: Record<string, string> = {
  it: "L'avatar di Alberto Augusti",
  en: "Alberto Augusti's avatar",
  fr: "L'avatar d'Alberto Augusti",
  de: "Der Avatar von Alberto Augusti",
};

const title: Record<string, string> = {
  it: "Fagli una domanda difficile.",
  en: "Ask him a hard question.",
  fr: "Pose-lui une question difficile.",
  de: "Stell ihm eine schwierige Frage.",
};

const site: Record<string, string> = {
  it: "Vai al sito di UltraRem",
  en: "Go to the UltraRem website",
  fr: "Aller sur le site d'UltraRem",
  de: "Zur UltraRem-Website",
};

export default function AvatarLanding() {
  useMagFonts();
  const { lang } = useLang();

  return (
    <div style={{ minHeight: "100svh", background: V_RED, color: V_CREAM, fontFamily: NARROW }}>
      <Seo />
      <Stripes h={5} />
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px clamp(20px,4vw,48px) 0" }}>
        <a href="/"><img src="/img/rivista/logo.png" alt="UltraRem, Your memory is you" style={{ height: 46, width: "auto", display: "block" }} /></a>
      </header>
      <main style={{ padding: "clamp(6px, 3vw, 20px) clamp(20px,4vw,48px) 40px", maxWidth: 760, margin: "0 auto" }}>
        <div style={{ ...kicker(V_GOLD), textAlign: "center", margin: "16px 0 6px" }}>{kick[lang] ?? kick.it}</div>
        <h1 style={{ fontFamily: NARROW, fontWeight: 400, fontSize: "clamp(22px,4vw,32px)", textAlign: "center", color: V_CREAM, margin: "2px 0 16px" }}>
          {title[lang] ?? title.it}
        </h1>
        <img
          src="/img/rivista/avatar-landing-ritratto.png"
          alt="Alberto Augusti, fondatore di UltraRem"
          style={{ display: "block", margin: "0 auto 14px", maxWidth: 440, width: "100%", height: "auto", borderRadius: 2 }}
        />
        <div style={{ maxWidth: 760, margin: "0 auto", background: V_CREAM, border: "1px solid rgba(242,193,78,0.6)", borderRadius: 2, boxShadow: "0 10px 30px rgba(0,0,0,0.25)" }}>
          <AvatarPiattaforma />
        </div>
        <div style={{ maxWidth: 520, margin: "24px auto 0", textAlign: "center" }}>
          <a
            href="/"
            style={{ display: "inline-flex", alignItems: "center", gap: 10, minHeight: 44, padding: "6px 4px", fontFamily: NARROW, fontSize: 13, color: V_GOLD, textDecoration: "none", borderBottom: "1px solid rgba(242,193,78,0.5)" }}
          >
            <img src="/img/rivista/avatar-landing-vai-al-sito.png" alt="" style={{ height: 28, width: "auto" }} />
            {site[lang] ?? site.it}
          </a>
        </div>
      </main>
    </div>
  );
}
