import { Link } from "wouter";
import { Sec, Cols, RED, INK, BODONI } from "@/components/Mag";
import { guides } from "@/content/guides";
import { useLang } from "@/lib/i18n";

// Riquadro "Per cominciare": porta dalle pagine principali alle guide (solo in italiano, come le guide).
export function GuideBox({ slugs, title = "Qualche idea per cominciare a raccontarsi", bg }: { slugs: string[]; title?: string; bg?: string }) {
  const { lang } = useLang();
  const list = slugs.map(s => guides.find(g => g.slug === s)).filter((g): g is (typeof guides)[number] => Boolean(g));
  if (lang !== "it" || list.length === 0) return null;
  return <Sec k="Per cominciare · le guide" title={title} bg={bg}>
    <Cols gap={24}>{list.map(g => <div key={g.slug} style={{ flex: "1 1 260px" }}>
      <h3 style={{ fontFamily: BODONI, fontSize: 23, margin: "0 0 8px" }}><Link href={"/guide/" + g.slug} style={{ color: INK }}>{g.title}</Link></h3>
      <p style={{ margin: "0 0 10px", fontSize: 16, lineHeight: 1.55 }}>{g.description}</p>
      <Link href={"/guide/" + g.slug} style={{ color: RED }}>Leggi la guida →</Link>
    </div>)}</Cols>
    <p style={{ margin: "24px 0 0" }}><Link href="/storie" style={{ color: RED }}>Tutte le storie e le guide</Link></p>
  </Sec>;
}
