import { Link } from "wouter";
import { Stripes, useMagFonts, NARROW, SERIF } from "@/components/Mag";
import { useLang } from "@/lib/i18n";
import AvatarChat, { type HeroCopy } from "@/components/AvatarChat";
import Seo from "@/components/Seo";

// Landing per chi arriva dal QR code: niente menu né footer, solo l'avatar di Alberto.
const copy: Record<string, { hero: HeroCopy; site: string }> = {
  it: {
    hero: {
      disclosure: "Avatar IA · voce sintetica",
      title: "Ti racconto",
      emph: "la mia storia.",
      byline: "Alberto Augusti, fondatore di UltraRem",
      line: "Fammi una domanda e partiamo da lì.",
      start: "Avvia la conversazione",
      promptsLabel: "Da dove vuoi cominciare?",
      prompts: [
        { label: "Cos'è UltraRem?", question: "Cos'è UltraRem?" },
        { label: "Come funziona?", question: "Come funziona?" },
        { label: "Perché l'hai creata?", question: "Perché hai creato UltraRem?" },
      ],
    },
    site: "Vai al sito di UltraRem →",
  },
  en: {
    hero: {
      disclosure: "AI avatar · synthetic voice",
      title: "Let me tell you",
      emph: "my story.",
      byline: "Alberto Augusti, founder of UltraRem",
      line: "Ask me a question and we'll start from there.",
      start: "Start the conversation",
      promptsLabel: "Where would you like to start?",
      prompts: [
        { label: "What is UltraRem?", question: "What is UltraRem?" },
        { label: "How does it work?", question: "How does it work?" },
        { label: "Why did you create it?", question: "Why did you create UltraRem?" },
      ],
    },
    site: "Go to the UltraRem website →",
  },
  fr: {
    hero: {
      disclosure: "Avatar IA · voix de synthèse",
      title: "Je vous raconte",
      emph: "mon histoire.",
      byline: "Alberto Augusti, fondateur d'UltraRem",
      line: "Posez-moi une question et partons de là.",
      start: "Lancer la conversation",
      promptsLabel: "Par où voulez-vous commencer ?",
      prompts: [
        { label: "Qu'est-ce qu'UltraRem ?", question: "Qu'est-ce qu'UltraRem ?" },
        { label: "Comment ça marche ?", question: "Comment ça marche ?" },
        { label: "Pourquoi l'avez-vous créée ?", question: "Pourquoi avez-vous créé UltraRem ?" },
      ],
    },
    site: "Aller sur le site d'UltraRem →",
  },
  de: {
    hero: {
      disclosure: "KI-Avatar · synthetische Stimme",
      title: "Ich erzähle dir",
      emph: "meine Geschichte.",
      byline: "Alberto Augusti, Gründer von UltraRem",
      line: "Stell mir eine Frage, und wir fangen dort an.",
      start: "Gespräch starten",
      promptsLabel: "Womit möchtest du anfangen?",
      prompts: [
        { label: "Was ist UltraRem?", question: "Was ist UltraRem?" },
        { label: "Wie funktioniert es?", question: "Wie funktioniert es?" },
        { label: "Warum hast du es gegründet?", question: "Warum hast du UltraRem gegründet?" },
      ],
    },
    site: "Zur UltraRem-Website →",
  },
};

export default function AvatarLanding() {
  useMagFonts();
  const { lang } = useLang();
  const t = copy[lang] ?? copy.it;

  return (
    <div style={{ minHeight: "100svh", background: "#fffaf0", color: "#271b17", fontFamily: SERIF }}>
      <Seo />
      <Stripes h={5} />
      <main style={{ width: "min(100%, 520px)", margin: "0 auto", padding: "clamp(0px, 2vw, 20px) 0 22px" }}>
        <AvatarChat hero heroCopy={t.hero} />
        <Link
          href="/"
          style={{ display: "inline-flex", alignItems: "center", minHeight: 44, margin: "6px 19px 0", fontFamily: NARROW, fontSize: 13, color: "#68564d", textUnderlineOffset: 3 }}
        >
          {t.site}
        </Link>
      </main>
    </div>
  );
}
