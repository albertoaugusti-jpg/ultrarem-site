import { useState, type FormEvent } from "react";
import { Page, Hero, Sec, Prose, btn, kicker, RED, INK, GREY, PALE } from "@/components/Mag";
import { Link } from "wouter";
import { TRIAL_API_URL } from "@/lib/config";
import type { ProvaContent } from "@/content/prova";

const inputStyle = {
  width: "100%",
  boxSizing: "border-box" as const,
  fontFamily: "'Source Serif 4', serif",
  fontSize: 17,
  padding: "10px 12px",
  border: `1px solid ${INK}`,
  background: "#fff",
  color: INK,
};

const labelStyle = {
  display: "block",
  fontFamily: "'Archivo Narrow', sans-serif",
  fontWeight: 700,
  fontSize: 13,
  letterSpacing: "0.06em",
  textTransform: "uppercase" as const,
  color: GREY,
  marginBottom: 6,
};

export function TrialForm({ product, t, backHref }: { product: "diario" | "marinai"; t: ProvaContent; backHref: string }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [anno, setAnno] = useState("");
  const [come, setCome] = useState("");
  const [consentDati, setConsentDati] = useState(false);
  const [consentContatto, setConsentContatto] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!nome.trim() || !email.trim() || !telefono.trim() || !anno.trim() || !come.trim() || !consentDati) {
      setError(t.requiredError);
      return;
    }
    const annoNum = parseInt(anno, 10);
    const currentYear = new Date().getFullYear();
    if (!annoNum || annoNum < 1900 || currentYear - annoNum < 18) {
      setError(t.ageError);
      return;
    }

    setStatus("submitting");
    try {
      const res = await fetch(`${TRIAL_API_URL}/api/trial/${product}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome,
          email,
          telefono,
          annoNascita: annoNum,
          comeConosciuto: come,
          consensoDati: consentDati,
          consensoContatto: consentContatto,
        }),
      });
      if (!res.ok) throw new Error("request failed");
      setStatus("success");
    } catch {
      setStatus("error");
      setError(t.errorText);
    }
  };

  if (status === "success") {
    return (
      <Sec k={t.formK} title={t.successTitle}>
        <Prose>
          <p>{t.successText}</p>
          <Link href={backHref}><span style={btn(INK, "#fff")}>{t.back}</span></Link>
        </Prose>
      </Sec>
    );
  }

  return (
    <Sec k={t.formK} title="">
      <form onSubmit={handleSubmit} style={{ maxWidth: 560, display: "flex", flexDirection: "column", gap: 18 }}>
        <div>
          <label style={labelStyle} htmlFor="nome">{t.nome}</label>
          <input id="nome" style={inputStyle} value={nome} onChange={e => setNome(e.target.value)} required />
        </div>
        <div>
          <label style={labelStyle} htmlFor="email">{t.email}</label>
          <input id="email" type="email" style={inputStyle} value={email} onChange={e => setEmail(e.target.value)} required />
        </div>
        <div>
          <label style={labelStyle} htmlFor="telefono">{t.telefono}</label>
          <input id="telefono" type="tel" style={inputStyle} value={telefono} onChange={e => setTelefono(e.target.value)} required />
        </div>
        <div>
          <label style={labelStyle} htmlFor="anno">{t.anno}</label>
          <input id="anno" type="number" inputMode="numeric" style={inputStyle} value={anno} onChange={e => setAnno(e.target.value)} required />
          <p style={{ margin: "6px 0 0", fontSize: 14, color: GREY, fontStyle: "italic" }}>{t.annoHelp}</p>
        </div>
        <div>
          <label style={labelStyle} htmlFor="come">{t.come}</label>
          <input id="come" style={inputStyle} placeholder={t.comePlaceholder} value={come} onChange={e => setCome(e.target.value)} required />
        </div>
        <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 15.5, lineHeight: 1.5 }}>
          <input type="checkbox" checked={consentDati} onChange={e => setConsentDati(e.target.checked)} required style={{ marginTop: 4 }} />
          <span>{t.consentDati}</span>
        </label>
        <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 15.5, lineHeight: 1.5 }}>
          <input type="checkbox" checked={consentContatto} onChange={e => setConsentContatto(e.target.checked)} style={{ marginTop: 4 }} />
          <span>{t.consentContatto}</span>
        </label>

        {error && <p style={{ margin: 0, color: RED, fontSize: 15 }}>{error}</p>}

        <div>
          <button type="submit" disabled={status === "submitting"} style={{ ...btn(RED, "#fff"), border: "none", opacity: status === "submitting" ? 0.7 : 1 }}>
            {status === "submitting" ? t.submitting : t.submit}
          </button>
        </div>
      </form>
    </Sec>
  );
}

export function ProvaPage({ product, t, backHref }: { product: "diario" | "marinai"; t: ProvaContent; backHref: string }) {
  return (
    <Page>
      <Hero k={t.k} title={t.title} lead={t.lead} />
      <Sec k="" title="" bg={PALE}>
        <Prose max={820}>
          <p style={{ margin: 0 }}>{t.note}</p>
        </Prose>
      </Sec>
      <TrialForm product={product} t={t} backHref={backHref} />
    </Page>
  );
}
