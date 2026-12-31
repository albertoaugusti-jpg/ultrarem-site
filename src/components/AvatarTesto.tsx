// L'avatar di Alberto, di solo testo, servito dal nostro backend (non dalla piattaforma di
// QBT): corpus e istruzioni gestiti da noi, autonomi. Chiama /api/avatar/text.
import { useRef, useState } from "react";
import { TRIAL_API_URL } from "@/lib/config";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

export default function AvatarTesto() {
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
              copia[copia.length - 1] = { role: "assistant", content: `(${evento.error})` };
              return copia;
            });
          }
        }
      }
    } catch (e) {
      setMessaggi((m) => {
        const copia = [...m];
        copia[copia.length - 1] = { role: "assistant", content: `(errore: ${e instanceof Error ? e.message : e})` };
        return copia;
      });
    } finally {
      setInCorso(false);
    }
  }

  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 8, maxWidth: 720 }}>
      <div style={{ padding: 20, minHeight: 220, maxHeight: 420, overflowY: "auto" }}>
        {messaggi.length === 0 && <p style={{ color: "#888", margin: 0 }}>Scrivi una domanda ad Alberto qui sotto.</p>}
        {messaggi.map((m, i) => (
          <p key={i} style={{ margin: "0 0 14px" }}>
            <strong>{m.role === "user" ? "Tu" : "Alberto"}:</strong> {m.content}
          </p>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, padding: "0 16px 16px" }}>
        <input
          value={testo}
          onChange={(e) => setTesto(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && invia()}
          placeholder="Scrivi una domanda..."
          style={{ flex: 1, padding: 10, border: "1px solid #ccc", borderRadius: 6, fontSize: 16 }}
        />
        <button onClick={invia} disabled={inCorso} style={{ padding: "10px 20px" }}>
          {inCorso ? "…" : "Invia"}
        </button>
      </div>
    </div>
  );
}
