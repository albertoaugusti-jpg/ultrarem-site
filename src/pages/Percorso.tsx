import { Link, useRoute } from "wouter";
import { Page, Hero, Sec, Prose, Cols, Photo, CtaBand, btn, RED, INK, GREY, PALE } from "@/components/Mag";
import { useHome, SLUGS } from "@/content/useHome";
import { useLang } from "@/lib/i18n";
import { percorso } from "@/content/percorso";
import { GuideBox } from "@/components/GuideBox";

const GUIDE_PER_PERCORSO = [
  ["come-raccontare-la-propria-vita", "regalo-genitori-anziani-natale"],
  ["domande-da-fare-ai-nonni", "domande-ricordi-genitori"],
  ["raccontare-vita-professionale", "come-raccontare-la-propria-vita"],
];

export default function Percorso() {
  const [, params] = useRoute("/percorsi/:slug");
  const { ladder } = useHome();
  const { lang } = useLang();
  const t = percorso[lang] ?? percorso.it;
  const i = SLUGS.indexOf(params?.slug ?? "");
  if (i < 0) {
    return <Page><Hero k="UltraRem" title={t.notFound} lead="" /><Sec k="" title=""><Link href="/percorsi"><span style={btn(RED, "#fff")}>{t.all}</span></Link></Sec></Page>;
  }
  const s = ladder.steps[i];
  const next = ladder.steps[i + 1];
  const certified = i > 0;
  return (
    <Page>
      <Hero k={s.tag} title={s.name} lead={s.lead} />

      {t.body[i]?.length > 0 && (
        <Sec k={t.whyK} title={t.whyT}>
          <Prose>{t.body[i].map((x, n) => <p key={n}>{x}</p>)}</Prose>
        </Sec>
      )}

      <Sec k={t.includes} title={s.price} bg={t.body[i]?.length > 0 ? PALE : "#fff"}>
        <Cols gap={40}>
          <div style={{ flex: "1 1 320px" }}>
            <div style={{ fontSize: 15, color: GREY, marginBottom: 12 }}>{s.sub}</div>
            <ul style={{ margin: 0, paddingLeft: 20, fontSize: 17, lineHeight: 1.6 }}>{s.items.map(x => <li key={x}>{x}</li>)}</ul>
            <p style={{ margin: "16px 0 0", fontSize: 15, fontStyle: "italic" }}>{s.note}</p>
          </div>
          <div style={{ flex: "1 1 320px", maxWidth: 520 }}><Photo name={s.img} ar="16 / 10" /></div>
        </Cols>
      </Sec>

      {certified && (
        <Sec k={t.feeK} title="" bg={PALE}>
          <p style={{ margin: 0, maxWidth: 820, fontSize: 16, lineHeight: 1.6 }}>{ladder.fee}</p>
        </Sec>
      )}

      {next && (
        <Sec k={t.next} title={next.name}>
          <p style={{ margin: "0 0 18px", maxWidth: 720, fontSize: 17, lineHeight: 1.6 }}>{next.lead}</p>
          <Link href={`/percorsi/${SLUGS[i + 1]}`}><span style={btn(INK, "#fff")}>{t.nextBtn} {next.name}</span></Link>
        </Sec>
      )}

      <GuideBox slugs={GUIDE_PER_PERCORSO[i] ?? []} />

      {i === 0
        ? <CtaBand title={t.startT} text={t.startX} a={{ href: "/prova/diario-di-bordo", label: t.startL }} b={{ href: "/il-progetto#avatar", label: t.ctaL2 }} />
        : i === 1
        ? <CtaBand title={t.ctaMarinaiT} text={t.ctaMarinaiX} a={{ href: "/prova/i-marinai-del-tempo", label: t.ctaMarinaiL }} b={{ href: "/il-progetto#avatar", label: t.ctaL2 }} />
        : <CtaBand title={t.ctaT} text={t.ctaX} a={{ href: "/contatti", label: t.ctaL }} b={{ href: "/il-progetto#avatar", label: t.ctaL2 }} />}
    </Page>
  );
}
