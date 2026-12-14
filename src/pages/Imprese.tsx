import type { CSSProperties } from "react";
import { Link } from "wouter";
import { Page, Sec, Wrap, Photo, kicker, btn, RED, INK, GREY, PALE, BODONI, NARROW, STRIPES } from "@/components/Mag";
import { useLang } from "@/lib/i18n";
import { imprese, MAIL_IMPRESE } from "@/content/imprese";

const GREEN = STRIPES[0];
const grid = (min: number, gap = 24): CSSProperties => ({ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(min(${min}px, 100%), 1fr))`, gap });
const h3: CSSProperties = { fontFamily: BODONI, fontWeight: 900, fontSize: 24, lineHeight: 1.15, margin: "0 0 8px" };
const small: CSSProperties = { margin: 0, fontSize: 16, lineHeight: 1.6 };

export default function Imprese() {
  const { lang } = useLang();
  const c = imprese[lang] ?? imprese.it;

  return (
    <Page>
      {/* Apertura */}
      <section style={{ background: INK, color: "#fff", borderBottom: `3px solid ${INK}`, padding: "clamp(40px,6vw,72px) 0" }}>
        <Wrap>
          <div style={grid(360, 40)}>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <div style={{ ...kicker("#ff3b52"), marginBottom: 14 }}>{c.hero.k}</div>
              <h1 style={{ margin: 0, fontFamily: BODONI, fontWeight: 900, fontSize: "clamp(36px,5.2vw,64px)", lineHeight: 1.04, letterSpacing: -1.5 }}>{c.hero.t}</h1>
              <p style={{ margin: "20px 0 0", fontSize: "clamp(18px,2vw,21px)", lineHeight: 1.6, color: "rgba(255,255,255,0.85)", maxWidth: 620 }}>{c.hero.lead}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 26 }}>
                <a href={MAIL_IMPRESE} style={{ textDecoration: "none" }}><span style={btn(RED, "#fff")}>{c.hero.cta}</span></a>
                <a href="#soluzioni" style={{ textDecoration: "none" }}><span style={btn("transparent", "#fff", "2px solid #fff")}>{c.hero.cta2}</span></a>
              </div>
            </div>
            <Photo name="imprese-fondatore" ar="16 / 9" alt="Il fondatore di un'azienda metalmeccanica nel suo stabilimento" />
          </div>
        </Wrap>
      </section>

      {/* Il perché */}
      <Sec>
        <div style={grid(340, 40)}>
          <Photo name="bussola" ar="7 / 4" alt="Bussola su una carta nautica" />
          <div>
            <div style={{ ...kicker(), marginBottom: 8 }}>{c.why.k}</div>
            <h2 style={{ margin: "0 0 18px", fontFamily: BODONI, fontWeight: 900, fontSize: "clamp(28px,3.6vw,40px)", lineHeight: 1.08 }}>{c.why.t}</h2>
            {c.why.p.map(p => <p key={p} style={{ margin: "0 0 14px" }}>{p}</p>)}
          </div>
        </div>
      </Sec>

      {/* Come lavoriamo */}
      <Sec k={c.steps.k} title={c.steps.t} bg={PALE}>
        <div style={grid(240, 20)}>
          {c.steps.items.map((s, i) => (
            <div key={s.t} style={{ background: "#fff", border: `2px solid ${INK}`, padding: 22 }}>
              <div style={{ fontFamily: BODONI, fontWeight: 900, fontSize: 40, color: RED, lineHeight: 1 }}>{String(i + 1).padStart(2, "0")}</div>
              <div style={{ ...h3, marginTop: 10 }}>{s.t}</div>
              <p style={small}>{s.p}</p>
            </div>
          ))}
        </div>
      </Sec>

      {/* Impieghi */}
      <Sec k={c.uses.k} title={c.uses.t}>
        <div style={grid(280, 28)}>
          {c.uses.items.map(u => (
            <div key={u.t} style={{ borderTop: `4px solid ${GREEN}`, paddingTop: 14 }}>
              <div style={h3}>{u.t}</div>
              <p style={small}>{u.p}</p>
            </div>
          ))}
        </div>
      </Sec>

      {/* Metodo */}
      <Sec k={c.method.k} title={c.method.t} dark>
        <div style={grid(280, 28)}>
          {c.method.items.map(m => (
            <div key={m.t} style={{ borderTop: "4px solid #ff3b52", paddingTop: 14 }}>
              <div style={h3}>{m.t}</div>
              <p style={{ ...small, color: "rgba(255,255,255,0.85)" }}>{m.p}</p>
            </div>
          ))}
        </div>
      </Sec>

      {/* Livelli */}
      <Sec id="soluzioni" k={c.tiers.k} title={c.tiers.t}>
        <p style={{ margin: "0 0 26px", maxWidth: 760 }}>{c.tiers.intro}</p>
        <div style={grid(280, 20)}>
          {c.tiers.items.map((t, i) => {
            const dark = i === 2;
            return (
              <div key={t.name} style={{ border: `2px solid ${INK}`, background: dark ? INK : "#fff", color: dark ? "#fff" : INK, display: "flex", flexDirection: "column" }}>
                <div style={{ height: 6, background: STRIPES[i + 1] }} />
                <div style={{ padding: 24 }}>
                  <div style={{ fontFamily: NARROW, fontWeight: 700, fontSize: 30, letterSpacing: "0.04em", textTransform: "uppercase" }}>{t.name}</div>
                  <div style={{ ...kicker(dark ? "#ff3b52" : RED), marginTop: 4, marginBottom: 16 }}>{t.sub}</div>
                  <ul style={{ margin: 0, padding: "0 0 0 18px", display: "flex", flexDirection: "column", gap: 8, fontSize: 16, lineHeight: 1.5 }}>
                    {t.list.map(l => <li key={l}>{l}</li>)}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 28, border: `2px solid ${GREEN}`, padding: 22, maxWidth: 900 }}>
          <div style={{ ...kicker(GREEN), marginBottom: 6 }}>{c.tiers.techT}</div>
          <p style={{ ...small, marginBottom: 10 }}>{c.tiers.techP}</p>
          <p style={{ ...small, fontWeight: 600 }}>{c.tiers.techRule}</p>
        </div>
      </Sec>

      {/* Regole */}
      <Sec k={c.rules.k} title={c.rules.t} bg={PALE}>
        <div style={grid(240, 24)}>
          {c.rules.items.map(r => (
            <div key={r.t}>
              <div style={{ ...h3, fontSize: 21 }}>{r.t}</div>
              <p style={small}>{r.p}</p>
            </div>
          ))}
        </div>
      </Sec>

      {/* Chi c'è dietro */}
      <Sec k={c.team.k}>
        <div style={grid(220, 16)}>
          {c.team.items.map(x => (
            <div key={x} style={{ borderLeft: `4px solid ${RED}`, padding: "4px 0 4px 14px", fontSize: 16, lineHeight: 1.5, color: GREY }}>{x}</div>
          ))}
        </div>
      </Sec>

      {/* Contatto */}
      <section style={{ padding: "clamp(36px,6vw,64px) 0", background: RED, color: "#fff", borderBottom: `3px solid ${INK}` }}>
        <Wrap>
          <h2 style={{ margin: "0 0 10px", fontFamily: BODONI, fontWeight: 900, fontSize: "clamp(30px,4vw,44px)", lineHeight: 1.08 }}>{c.offer.t}</h2>
          <p style={{ margin: "0 0 22px", maxWidth: 680 }}>{c.offer.p}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <a href={MAIL_IMPRESE} style={{ textDecoration: "none" }}><span style={btn("#fff", RED)}>{c.offer.cta}</span></a>
            <Link href="/contatti"><span style={btn("transparent", "#fff", "2px solid #fff")}>{c.offer.cta2}</span></Link>
          </div>
        </Wrap>
      </section>
    </Page>
  );
}
