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

  useEffect(() => {
    setFinestra(`${window.innerWidth}x${window.innerHeight}`);
    const ascolta = (e: MessageEvent) => {
      const h = Number(e.data?.ultraremAltezza);
      if (e.source === ref.current?.contentWindow && h > 0) setAltezza(h);
    };
    window.addEventListener("message", ascolta);
    return () => window.removeEventListener("message", ascolta);
  }, []);

  return (
    <iframe
      ref={ref}
      title="Avatar di Alberto Augusti"
      allow="microphone; autoplay"
      src={finestra ? `${AVATAR_URL}?dentro=1&lang=${lang}&finestra=${finestra}${larga ? "&forma=larga" : ""}` : undefined}
      style={{ display: "block", width: "100%", maxWidth: 960, margin: larga ? undefined : "0 auto", height: altezza, border: 0 }}
    />
  );
}
