// L'avatar di Alberto, servito dalla piattaforma (repository ultrarem-piattaforma): volto, spezzoni,
// testi e domande si cambiano dal pannello, non qui. La piattaforma comunica l'altezza del riquadro.
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/i18n";
import { AVATAR_URL } from "@/lib/config";

export default function AvatarPiattaforma({ larga = false }: { larga?: boolean }) {
  const { lang } = useLang();
  const ref = useRef<HTMLIFrameElement>(null);
  const [finestra, setFinestra] = useState(""); // nota solo nel browser: la pagina è generata prima
  const [altezza, setAltezza] = useState(larga ? 620 : 900);
  const [schermo, setSchermo] = useState(false); // sul telefono la conversazione è a tutto schermo

  useEffect(() => {
    setFinestra(`${window.innerWidth}x${window.innerHeight}`);
    const ascolta = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow) return;
      const h = Number(e.data?.ultraremAltezza);
      if (h > 0) setAltezza(h);
      if (typeof e.data?.ultraremSchermo === "boolean") setSchermo(e.data.ultraremSchermo);
    };
    window.addEventListener("message", ascolta);
    return () => window.removeEventListener("message", ascolta);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = schermo ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [schermo]);

  return (
    <iframe
      ref={ref}
      title="Avatar di Alberto Augusti"
      allow="microphone; autoplay"
      src={finestra ? `${AVATAR_URL}?dentro=1&lang=${lang}&finestra=${finestra}${larga ? "&forma=larga" : ""}` : undefined}
      style={schermo ? { position: "fixed", inset: 0, zIndex: 9999, width: "100%", height: "100dvh", border: 0 } : { display: "block", width: "100%", maxWidth: 960, margin: larga ? undefined : "0 auto", height: altezza, border: 0 }}
    />
  );
}
