import { Link } from "wouter";
import { Stripes, useMagFonts, kicker, INK, RED, GREY, BODONI, NARROW, SERIF } from "@/components/Mag";
import { useLang } from "@/lib/i18n";
import AvatarChat from "@/components/AvatarChat";
import Seo from "@/components/Seo";

const copy = {
  it: {
    kicker: "Autobiografia interattiva",
    title: "Alberto Augusti ti racconta UltraRem.",
    lead: "Fagli le domande che vuoi: ti spiega il progetto, come funziona e perché è nato. Prima di parlare sai che è un'intelligenza artificiale, con voce sintetica; puoi fermarti quando vuoi.",
    more: "Vuoi vedere il sito completo di UltraRem?",
    moreLink: "Vai al sito →",
  },
  en: {
    kicker: "Interactive autobiography",
    title: "Alberto Augusti tells you about UltraRem.",
    lead: "Ask him anything: he explains the project, how it works and why it was born. Before you start, know that he is an artificial intelligence with a synthetic voice; you can stop whenever you like.",
    more: "Want to see the full UltraRem website?",
    moreLink: "Go to the site →",
  },
  fr: {
    kicker: "Autobiographie interactive",
    title: "Alberto Augusti vous raconte UltraRem.",
    lead: "Posez-lui toutes vos questions : il vous explique le projet, comment il fonctionne et pourquoi il est né. Avant de commencer, sachez qu'il s'agit d'une intelligence artificielle à la voix synthétique ; vous pouvez arrêter quand vous le souhaitez.",
    more: "Vous voulez voir le site complet d'UltraRem ?",
    moreLink: "Aller sur le site →",
  },
  de: {
    kicker: "Interaktive Autobiografie",
    title: "Alberto Augusti erzählt dir von UltraRem.",
    lead: "Stell ihm, was du willst: er erklärt das Projekt, wie es funktioniert und warum es entstanden ist. Bevor du beginnst: Es handelt sich um eine künstliche Intelligenz mit synthetischer Stimme; du kannst jederzeit aufhören.",
    more: "Möchtest du die vollständige UltraRem-Website sehen?",
    moreLink: "Zur Website →",
  },
};

export default function AvatarLanding() {
  useMagFonts();
  const { lang } = useLang();
  const t = copy[lang] ?? copy.it;

  return (
    <div style={{ minHeight: "100vh", background: "#fff", color: INK, fontFamily: SERIF, display: "flex", flexDirection: "column" }}>
      <Seo />
      <Stripes h={5} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "clamp(28px,6vw,56px) 20px", gap: 28 }}>
        <Link href="/" style={{ fontFamily: NARROW, fontWeight: 700, fontSize: 13, letterSpacing: "0.1em", textTransform: "uppercase", color: INK, textDecoration: "none" }}>
          UltraRem
        </Link>

        <div style={{ textAlign: "center", maxWidth: 640, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ ...kicker(), justifyContent: "center", display: "flex" }}>{t.kicker}</div>
          <h1 style={{ margin: 0, fontFamily: BODONI, fontWeight: 900, fontSize: "clamp(30px,6vw,46px)", lineHeight: 1.05, letterSpacing: -1 }}>
            {t.title}
          </h1>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: GREY }}>{t.lead}</p>
        </div>

        <div style={{ width: "100%", maxWidth: 720 }}>
          <AvatarChat hero />
        </div>

        <Link
          href="/il-progetto"
          style={{ fontFamily: NARROW, fontWeight: 700, fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", color: GREY, textDecoration: "none", marginTop: 8 }}
        >
          {t.more} <span style={{ color: RED }}>{t.moreLink}</span>
        </Link>
      </div>
    </div>
  );
}
