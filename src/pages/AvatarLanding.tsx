import { Link } from "wouter";
import { Stripes, useMagFonts, NARROW, SERIF } from "@/components/Mag";
import { useLang } from "@/lib/i18n";
import AvatarPiattaforma from "@/components/AvatarPiattaforma";
import Seo from "@/components/Seo";

// Landing per chi arriva dal QR code: niente menu né footer, solo l'avatar di Alberto.
const site: Record<string, string> = {
  it: "Vai al sito di UltraRem →",
  en: "Go to the UltraRem website →",
  fr: "Aller sur le site d'UltraRem →",
  de: "Zur UltraRem-Website →",
};

export default function AvatarLanding() {
  useMagFonts();
  const { lang } = useLang();

  return (
    <div style={{ minHeight: "100svh", background: "#fffaf0", color: "#271b17", fontFamily: SERIF }}>
      <Seo />
      <Stripes h={5} />
      <main style={{ padding: "clamp(0px, 2vw, 20px) 0 22px" }}>
        <AvatarPiattaforma />
        <div style={{ maxWidth: 520, margin: "0 auto" }}>
          <Link
            href="/"
            style={{ display: "inline-flex", alignItems: "center", minHeight: 44, margin: "6px 19px 0", fontFamily: NARROW, fontSize: 13, color: "#68564d", textUnderlineOffset: 3 }}
          >
            {site[lang] ?? site.it}
          </Link>
        </div>
      </main>
    </div>
  );
}
