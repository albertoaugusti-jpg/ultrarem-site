import type { CSSProperties } from "react";
import { Link } from "wouter";
import { Page, Sec, Wrap, Photo, Quote, kicker, btn, RED, INK, GREY, PALE, BODONI, STRIPES } from "@/components/Mag";
import { useLang } from "@/lib/i18n";
import { imprese, MAIL_IMPRESE } from "@/content/imprese";

const GREEN = STRIPES[0];
const grid = (min: number, gap = 24): CSSProperties => ({ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(min(${min}px, 100%), 1fr))`, gap });
const h2: CSSProperties = { margin: "0 0 20px", fontFamily: BODONI, fontWeight: 900, fontSize: "clamp(28px,3.8vw,42px)", lineHeight: 1.08, letterSpacing: -1 };
const h3: CSSProperties = { fontFamily: BODONI, fontWeight: 900, fontSize: 23, lineHeight: 1.15, margin: "0 0 8px" };
const small: CSSProperties = { margin: 0, fontSize: 16.5, lineHeight: 1.6 };
const prose: CSSProperties = { maxWidth: 780, display: "flex", flexDirection: "column", gap: 16 };
const paras = (ps: string[]) => ps.map(p => <p key={p} style={{ margin: 0 }}>{p}</p>);

export default function Imprese() {
  const { lang } = useLang();
  const c = imprese[lang] ?? imprese.it;

  return (
    <Page>
      {/* Apertura: il claim */}
      <section style={{ background: INK, color: "#fff", borderBottom: `3px solid ${INK}`, padding: "clamp(40px,6vw,72px) 0" }}>
        <Wrap>
          <div style={grid(360, 40)}>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <div style={{ ...kicker("#ff3b52"), marginBottom: 14 }}>{c.hero.k}</div>
              <h1 style={{ margin: 0, fontFamily: BODONI, fontWeight: 900, fontSize: "clamp(38px,5.4vw,66px)", lineHeight: 1.04, letterSpacing: -1.5 }}>{c.hero.t}</h1>
              <p style={{ margin: "20px 0 0", fontSize: "clamp(18px,2vw,21px)", lineHeight: 1.6, color: "rgba(255,255,255,0.85)", maxWidth: 620 }}>{c.hero.lead}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 26 }}>
                <a href={MAIL_IMPRESE} style={{ textDecoration: "none" }}><span style={btn(RED, "#fff")}>{c.hero.cta}</span></a>
                <a href="#come" style={{ textDecoration: "none" }}><span style={btn("transparent", "#fff", "2px solid #fff")}>{c.hero.cta2}</span></a>
              </div>
            </div>
            <Photo name="imprese-imprenditori" ar="16 / 9" alt="Due imprenditori nel loro stabilimento metalmeccanico" />
          </div>
        </Wrap>
      </section>

      {/* L'anima di ciò che fai */}
      <Sec k={c.soul.k} title={c.soul.t}>
        <div style={prose}>{paras(c.soul.p)}</div>
      </Sec>

      {/* L'esperienza di chi ha ideato UltraRem */}
      <Sec dark>
        <div style={grid(340, 40)}>
          <Photo name="imprese-alberto" ar="1576 / 998" alt="Alberto Augusti, ideatore di UltraRem" />
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <div style={{ ...kicker("#ff3b52"), marginBottom: 8 }}>{c.me.k}</div>
            <h2 style={h2}>{c.me.t}</h2>
            <p style={{ margin: 0, color: "rgba(255,255,255,0.88)" }}>{c.me.p}</p>
            <div style={{ ...kicker("rgba(255,255,255,0.6)"), marginTop: 14 }}>{c.me.sign}</div>
            <div style={{ marginTop: 20 }}><Link href="/il-progetto#avatar"><span style={btn("transparent", "#fff", "2px solid #fff")}>{c.me.cta}</span></Link></div>
          </div>
        </div>
      </Sec>

      {/* Perché uno psicologo */}
      <Sec k={c.psy.k} title={c.psy.t} bg={PALE}>
        <div style={grid(340, 40)}>
          <div style={prose}>{paras(c.psy.p.slice(0, 2))}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <Photo name="imprese-fabbrica" ar="16 / 9" alt="Un imprenditore nel suo stabilimento" />
            <Quote>{c.psy.p[2]}</Quote>
          </div>
        </div>
      </Sec>

      {/* Una celebrazione del successo */}
      <Sec>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: 40, alignItems: "center" }}>
          <div style={{ maxWidth: 420 }}><Photo name="imprese-1986" ar="1055 / 1491" alt="Due cofondatori nel loro ufficio a Milano, 1986" /></div>
          <div>
            <div style={{ ...kicker(), marginBottom: 8 }}>{c.success.k}</div>
            <h2 style={h2}>{c.success.t}</h2>
            <p style={{ margin: 0, maxWidth: 640 }}>{c.success.p}</p>
          </div>
        </div>
      </Sec>

      {/* Scalabile per natura */}
      <Sec k={c.scale.k} title={c.scale.t} bg={PALE}>
        <p style={{ margin: "0 0 28px", maxWidth: 780 }}>{c.scale.p}</p>
        <div style={grid(240, 28)}>
          {c.scale.items.map(u => (
            <div key={u.t} style={{ borderTop: `4px solid ${GREEN}`, paddingTop: 14 }}>
              <div style={h3}>{u.t}</div>
              <p style={small}>{u.p}</p>
            </div>
          ))}
        </div>
      </Sec>

      {/* Come funziona */}
      <Sec id="come" k={c.how.k} title={c.how.t}>
        <div style={grid(240, 20)}>
          {c.how.items.map((s, i) => (
            <div key={s.t} style={{ border: `2px solid ${INK}`, padding: 22 }}>
              <div style={{ fontFamily: BODONI, fontWeight: 900, fontSize: 40, color: RED, lineHeight: 1 }}>{String(i + 1).padStart(2, "0")}</div>
              <div style={{ ...h3, marginTop: 10 }}>{s.t}</div>
              <p style={small}>{s.p}</p>
            </div>
          ))}
        </div>
      </Sec>

      {/* Proposta su misura */}
      <section style={{ padding: "clamp(36px,6vw,64px) 0", background: RED, color: "#fff", borderBottom: `3px solid ${INK}` }}>
        <Wrap>
          <h2 style={{ ...h2, margin: "0 0 10px" }}>{c.offer.t}</h2>
          <p style={{ margin: "0 0 22px", maxWidth: 720 }}>{c.offer.p}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <a href={MAIL_IMPRESE} style={{ textDecoration: "none" }}><span style={btn("#fff", RED)}>{c.offer.cta}</span></a>
            <Link href="/contatti"><span style={btn("transparent", "#fff", "2px solid #fff")}>{c.offer.cta2}</span></Link>
          </div>
          <p style={{ margin: "26px 0 0", fontSize: 14, color: "rgba(255,255,255,0.75)" }}>{c.offer.credits}</p>
        </Wrap>
      </section>
    </Page>
  );
}
