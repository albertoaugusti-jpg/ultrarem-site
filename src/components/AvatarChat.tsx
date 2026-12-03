// Conversazione con l'avatar di Alberto (pagina "Il progetto"), sullo schema di avatar-hub:
// - il backend avvia la sessione LiveAvatar (max 2 minuti) e restituisce le credenziali;
// - il browser guarda l'avatar nella stanza LiveKit e tiene il WebSocket di controllo;
// - ogni domanda (scritta o a voce) va a /api/avatar/speak, che risponde in streaming con
//   testo e audio; l'audio viene inoltrato all'avatar con agent.speak;
// - lo sfondo del video viene sostituito nel browser con MediaPipe (lib/avatar/background.ts).
// livekit-client e MediaPipe vengono caricati solo all'avvio: la pagina viene anche generata
// lato server.
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { Room } from "livekit-client";
import { Photo, btn, kicker, INK, RED, GREY, PALE, NARROW } from "@/components/Mag";
import { speak, startAvatarSession, stopAvatarSession, type AvatarSession, type ChatMessage } from "@/lib/avatar/api";
import { AvatarSocket, silencePcmBase64 } from "@/lib/avatar/avatar-socket";
import { useSpeechInput } from "@/lib/avatar/useSpeechInput";
import type { BackgroundReplacer } from "@/lib/avatar/background";

type Phase = "idle" | "connecting" | "active";
type EndReason = "user" | "expired" | "disconnected" | "error" | "leave";

interface Line {
  role: "user" | "assistant";
  text: string;
}

const MAX_HISTORY = 20;

const END_NOTICES: Record<EndReason, string> = {
  user: "Conversazione terminata.",
  expired: "Il tempo a disposizione è terminato.",
  disconnected: "La connessione con l'avatar si è interrotta.",
  error: "",
  leave: "",
};

const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function AvatarChat() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [notice, setNotice] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState("");
  const [answering, setAnswering] = useState(false); // risposta in arrivo dal backend
  const [speaking, setSpeaking] = useState(false); // l'avatar sta parlando
  const [remaining, setRemaining] = useState(0);
  const [micError, setMicError] = useState("");
  const [backgroundOn, setBackgroundOn] = useState(false); // il canvas mostra il video con lo sfondo nuovo

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const backgroundRef = useRef<Promise<BackgroundReplacer | null> | null>(null);
  const sessionRef = useRef<AvatarSession | null>(null);
  const roomRef = useRef<Room | null>(null);
  const socketRef = useRef<AvatarSocket | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const historyRef = useRef<ChatMessage[]>([]);
  const answeringRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const primerRef = useRef("");

  // Chiude tutto: stream in corso, WebSocket, stanza LiveKit e sessione LiveAvatar.
  const teardown = useCallback((beacon: boolean) => {
    const session = sessionRef.current;
    sessionRef.current = null;
    abortRef.current?.abort();
    abortRef.current = null;
    socketRef.current?.close();
    socketRef.current = null;
    void roomRef.current?.disconnect();
    roomRef.current = null;
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    void backgroundRef.current?.then((bg) => bg?.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    answeringRef.current = false;
    if (session) stopAvatarSession(session.sessionToken, beacon);
  }, []);

  const end = useCallback(
    (reason: EndReason, message?: string) => {
      if (!sessionRef.current && reason !== "error") return;
      teardown(reason === "leave");
      setPhase("idle");
      setAnswering(false);
      setSpeaking(false);
      setBackgroundOn(false);
      setNotice(message ?? END_NOTICES[reason]);
    },
    [teardown]
  );

  // Chiusura della scheda o cambio pagina: la sessione non deve restare aperta a consumare crediti.
  useEffect(() => {
    const onPageHide = () => teardown(true);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      teardown(true);
      void backgroundRef.current?.then((bg) => bg?.close());
      backgroundRef.current = null;
    };
  }, [teardown]);

  const updateLastAnswer = (text: string) =>
    setLines((l) => [...l.slice(0, -1), { role: "assistant", text }]);

  const ask = useCallback(async (raw: string) => {
    const text = raw.trim();
    const session = sessionRef.current;
    const socket = socketRef.current;
    if (!text || !session || !socket || answeringRef.current) return;

    answeringRef.current = true;
    setAnswering(true);
    setInput("");
    setLines((l) => [...l, { role: "user", text }, { role: "assistant", text: "" }]);

    const eventId = `speak-${Date.now()}`;
    socket.speak(eventId, primerRef.current);
    const abort = new AbortController();
    abortRef.current = abort;
    let answer = "";
    try {
      await speak(
        session.sessionToken,
        text,
        historyRef.current,
        (event) => {
          if (event.type === "text_delta") {
            answer += event.delta;
            updateLastAnswer(answer);
          } else if (event.type === "audio") {
            socket.speak(eventId, event.audio);
          }
        },
        abort.signal
      );
      historyRef.current = [
        ...historyRef.current,
        { role: "user" as const, content: text },
        { role: "assistant" as const, content: answer },
      ].slice(-MAX_HISTORY);
    } catch (e) {
      if (!abort.signal.aborted) {
        updateLastAnswer(answer || (e instanceof Error ? e.message : "L'avatar non è riuscito a rispondere."));
      }
    } finally {
      socket.speakEnd(eventId);
      if (abortRef.current === abort) abortRef.current = null;
      answeringRef.current = false;
      setAnswering(false);
    }
  }, []);

  const speech = useSpeechInput({
    onInterim: setInput,
    onFinal: (text) => void ask(text),
    onError: setMicError,
  });

  // Se la sessione finisce da sola (tempo scaduto, connessione persa) il microfono si spegne.
  const { listening: micOn, stop: stopMic } = speech;
  useEffect(() => {
    if (phase !== "active" && micOn) stopMic(false);
  }, [phase, micOn, stopMic]);

  // Caricato alla prima conversazione, in parallelo all'avvio della sessione. Se non funziona
  // (niente WebGL2, modello non scaricato) resta visibile il video originale.
  const loadBackground = () => {
    backgroundRef.current ??= (async () => {
      const { backgroundModeFromUrl, createAvatarBackground } = await import("@/lib/avatar/background");
      const mode = backgroundModeFromUrl();
      if (mode === "no" || !canvasRef.current) return null;
      return createAvatarBackground(canvasRef.current, mode);
    })().catch((e) => {
      console.warn("Sfondo personalizzato non disponibile", e);
      return null;
    });
    return backgroundRef.current;
  };

  const start = async () => {
    setPhase("connecting");
    setNotice("");
    setLines([]);
    setMicError("");
    historyRef.current = [];
    primerRef.current ||= silencePcmBase64();
    const background = loadBackground();
    try {
      const session = await startAvatarSession();
      sessionRef.current = session;

      const { Room, RoomEvent, setLogLevel } = await import("livekit-client");
      setLogLevel("warn");
      const room = new Room();
      roomRef.current = room;
      const stream = new MediaStream();
      room.on(RoomEvent.TrackSubscribed, (track) => {
        stream.addTrack(track.mediaStreamTrack);
        const video = videoRef.current;
        if (video && video.srcObject !== stream) {
          video.srcObject = stream;
          void video.play().catch(() => {});
        }
        if (track.mediaStreamTrack.kind === "video") {
          void background.then((bg) => {
            if (bg && roomRef.current === room && videoRef.current) bg.start(videoRef.current, () => setBackgroundOn(true));
          });
        }
      });
      room.on(RoomEvent.Disconnected, () => {
        if (roomRef.current === room) end("disconnected");
      });
      await room.connect(session.livekitUrl, session.livekitToken);

      const socket = new AvatarSocket(
        (event) => {
          if (event.type === "agent.speak_started") setSpeaking(true);
          else if (event.type === "agent.speak_ended" || event.type === "agent.speak_interrupted") setSpeaking(false);
        },
        () => end("disconnected")
      );
      socketRef.current = socket;
      await socket.connect(session.wsUrl);

      // Conto alla rovescia locale: allo scadere si chiude prima che lo faccia LiveAvatar.
      const deadline = Date.now() + session.maxSessionSeconds * 1000;
      setRemaining(session.maxSessionSeconds);
      timerRef.current = window.setInterval(() => {
        const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        setRemaining(left);
        if (left === 0) end("expired");
      }, 1000);
      setPhase("active");
    } catch (e) {
      console.error("Avvio avatar fallito", e);
      end("error", "Non è stato possibile avviare l'avatar. Riprova più tardi.");
    }
  };

  const interrupt = () => {
    socketRef.current?.interrupt();
    abortRef.current?.abort();
    setSpeaking(false);
  };

  const stopByUser = () => {
    speech.stop(false);
    end("user");
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void ask(input);
  };

  const busy = answering || speaking;
  const active = phase === "active";

  return (
    <div style={{ maxWidth: 960, border: `2px solid ${INK}`, background: "#fff" }}>
      <div style={{ position: "relative", aspectRatio: "16 / 9", background: INK, overflow: "hidden" }}>
        <video ref={videoRef} playsInline autoPlay style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        {/* Sopra il video: lo stesso fotogramma con lo sfondo sostituito. */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: backgroundOn ? "block" : "none" }}
        />

        {active && (
          <>
            <div style={{ ...kicker("#fff"), position: "absolute", top: 12, left: 12, background: "rgba(0,0,0,0.55)", padding: "6px 10px" }}>
              Avatar IA · voce sintetica
            </div>
            <div aria-label="Tempo rimanente" style={{ ...kicker("#fff"), position: "absolute", top: 12, right: 12, background: RED, padding: "6px 10px" }}>
              {formatTime(remaining)}
            </div>
          </>
        )}

        {!active && (
          <div style={{ position: "absolute", inset: 0 }}>
            <Photo name="riempitivo2" ar="16 / 9" />
            <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: 24, textAlign: "center", color: "#fff" }}>
              {phase === "connecting" ? (
                <div style={kicker("#fff")} role="status">Connessione all'avatar in corso…</div>
              ) : (
                <>
                  {notice && <div style={{ fontSize: 16 }} role="status">{notice}</div>}
                  <div style={kicker("#fff")}>Avatar IA · voce sintetica</div>
                  <p style={{ margin: 0, maxWidth: 520, fontSize: 15, lineHeight: 1.5 }}>
                    Una conversazione dura al massimo 2 minuti. Puoi scrivere le domande o farle a voce.
                  </p>
                  <button type="button" onClick={start} style={btn(RED, "#fff")}>
                    Avvia la conversazione
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {active && (
        <form onSubmit={onSubmit} style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: 12, borderTop: `2px solid ${INK}` }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={speech.listening ? "Ti ascolto…" : "Scrivi una domanda"}
            aria-label="Domanda per l'avatar"
            maxLength={1000}
            disabled={busy || speech.listening}
            style={{ flex: "1 1 240px", minHeight: 44, padding: "10px 12px", border: `1px solid ${INK}`, fontSize: 16, boxSizing: "border-box" }}
          />
          {speech.supported && (
            <button
              type="button"
              onClick={() => (speech.listening ? speech.stop(true) : (setMicError(""), speech.start()))}
              disabled={busy}
              aria-pressed={speech.listening}
              style={{ ...btn(speech.listening ? RED : "#fff", speech.listening ? "#fff" : INK, `1px solid ${INK}`), opacity: busy ? 0.4 : 1 }}
            >
              {speech.listening ? "Invia" : "Parla"}
            </button>
          )}
          <button type="submit" disabled={busy || speech.listening || !input.trim()} style={{ ...btn(INK, "#fff"), opacity: busy || speech.listening || !input.trim() ? 0.4 : 1 }}>
            Chiedi
          </button>
          <button type="button" onClick={interrupt} disabled={!busy} style={{ ...btn("#fff", INK, `1px solid ${INK}`), opacity: busy ? 1 : 0.4 }}>
            Interrompi
          </button>
          <button type="button" onClick={stopByUser} style={btn("#fff", RED, `1px solid ${RED}`)}>
            Termina
          </button>
          {micError && <div style={{ flexBasis: "100%", fontSize: 14, color: RED }}>{micError}</div>}
        </form>
      )}

      {lines.length > 0 && (
        <div aria-live="polite" style={{ maxHeight: 240, overflowY: "auto", padding: "12px 14px", borderTop: `1px solid ${INK}`, background: PALE, display: "flex", flexDirection: "column", gap: 10 }}>
          {lines.map((line, i) => (
            <div key={i} style={{ fontSize: 15, lineHeight: 1.5 }}>
              <span style={{ fontFamily: NARROW, fontWeight: 700, color: line.role === "user" ? GREY : RED, marginRight: 6 }}>
                {line.role === "user" ? "Tu:" : "Avatar:"}
              </span>
              {line.text || (answering && i === lines.length - 1 ? "…" : "")}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
