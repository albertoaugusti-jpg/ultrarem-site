// Pagina di prova per il contenuto dell'avatar personale: solo testo, niente voce né volto.
// Chiama /api/avatar/text sul nostro backend (nessuna piattaforma esterna coinvolta), serve
// a correggere il corpus prima di vestirlo di voce. Non è linkata dal menu: si raggiunge
// scrivendo l'indirizzo a mano.

import { useRef, useState } from "react";
import { TRIAL_API_URL } from "@/lib/config";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

export default function ProvaAvatar() {
  const [messaggi, setMessaggi] = useState<Msg[]>([]);
  const [testo, setTesto] = useState("");
  const [inCorso, setInCorso] = useState(false);
  const sessionId = useRef(crypto.randomUUID()).current;

  async function invia() {
    const prompt = testo.trim();
    if (!prompt || inCorso) return;
    setTesto("");
    const storico = messaggi;
    setMessaggi((m) => [...m, { role: "user", content: prompt }, { role: "assistant", content: "" }]);
    setInCorso(true);

    try {
      const res = await fetch(`${TRIAL_API_URL}/api/avatar/text`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, history: storico, sessionId }),
      });
      if (!res.body) throw new Error("Nessuna risposta dal server.");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parti = buffer.split("\n\n");
        buffer = parti.pop() ?? "";
        for (const parte of parti) {
          const riga = parte.split("\n").find((r) => r.startsWith("data: "));
          if (!riga) continue;
          const evento = JSON.parse(riga.slice(6));
          if (evento.type === "text_delta") {
            setMessaggi((m) => {
              const copia = [...m];
              copia[copia.length - 1] = { role: "assistant", content: copia[copia.length - 1].content + evento.delta };
              return copia;
            });
          } else if (evento.type === "error") {
            setMessaggi((m) => {
              const copia = [...m];
              copia[copia.length - 1] = { role: "assistant", content: `[errore: ${evento.error}]` };
              return copia;
            });
          }
        }
      }
    } catch (e) {
      setMessaggi((m) => {
        const copia = [...m];
        copia[copia.length - 1] = { role: "assistant", content: `[errore: ${e instanceof Error ? e.message : e}]` };
        return copia;
      });
    } finally {
      setInCorso(false);
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: "40px auto", padding: "0 16px", fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ fontSize: 20 }}>Prova avatar (solo testo, uso interno)</h1>
      <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 16, minHeight: 300, marginBottom: 16 }}>
        {messaggi.length === 0 && <p style={{ color: "#888" }}>Scrivi una domanda qui sotto per cominciare.</p>}
        {messaggi.map((m, i) => (
          <div key={i} style={{ margin: "12px 0" }}>
            <strong>{m.role === "user" ? "Tu" : "Avatar"}:</strong> {m.content}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          value={testo}
          onChange={(e) => setTesto(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && invia()}
          placeholder="Scrivi una domanda..."
          style={{ flex: 1, padding: 8, border: "1px solid #ccc", borderRadius: 6 }}
        />
        <button onClick={invia} disabled={inCorso} style={{ padding: "8px 16px" }}>
          {inCorso ? "..." : "Invia"}
        </button>
      </div>
    </div>
  );
}
