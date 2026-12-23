// Conversazione con l'avatar di Alberto (pagina "Il progetto"), sullo schema di avatar-hub:
// - il backend avvia la sessione LiveAvatar (max 4 minuti) e restituisce le credenziali;
// - il browser guarda l'avatar nella stanza LiveKit e tiene il WebSocket di controllo;
// - ogni domanda (scritta o a voce) va a /api/avatar/speak, che risponde in streaming con
//   testo e audio; l'audio viene inoltrato all'avatar con agent.speak;
// - finito il tempo dell'avatar la sessione LiveAvatar si chiude, ma la conversazione può
//   continuare per iscritto per qualche minuto (/api/avatar/chat, solo testo);
// - lo sfondo del video viene sostituito nel browser con MediaPipe (lib/avatar/background.ts).
// livekit-client e MediaPipe vengono caricati solo all'avvio: la pagina viene anche generata
// lato server.
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { Room } from "livekit-client";
import { Photo, btn, kicker, INK, RED, GREY, PALE, NARROW, BODONI } from "@/components/Mag";
import {
  AvatarUnavailableError,
  ask as askBackend,
  startAvatarSession,
  stopAvatarSession,
  type AvatarSession,
  type ChatMessage,
} from "@/lib/avatar/api";
import { AvatarSocket, silencePcmBase64 } from "@/lib/avatar/avatar-socket";
import { useSpeechInput } from "@/lib/avatar/useSpeechInput";
import type { BackgroundReplacer } from "@/lib/avatar/background";

// active: avatar in video; chat: tempo dell'avatar finito, si continua per iscritto.
type Phase = "idle" | "connecting" | "active" | "chat";

const MAX_HISTORY = 20;
const DISCONNECTED = "La connessione con l'avatar si è interrotta.";
const TIME_UP = "Il tempo a disposizione è terminato.";
// LiveAvatar chiude la stanza da sé allo scadere, a volte poco prima del conto alla rovescia
// locale: una disconnessione così vicina alla fine vale come fine del tempo.
const END_TOLERANCE_MS = 15_000;

const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const dim = (disabled: boolean) => ({ opacity: disabled ? 0.4 : 1 });
const badge = (background: string) => ({ ...kicker("#fff"), position: "absolute" as const, top: 12, background, padding: "6px 10px" });

// Variante hero (landing /avatar del QR): testi della schermata d'attesa, nella lingua della pagina.
export type HeroCopy = {
  disclosure: string;
  title: string;
  emph: string;
  byline: string;
  line: string;
  start: string;
  promptsLabel: string;
  prompts: { label: string; question: string }[];
};
const HERO_INK = "#271b17", HERO_MUTED = "#68564d", HERO_PAPER = "#fffaf0", HERO_WINE = "#9c1730";
// In attesa, su mobile il ritratto ha altezza compatta per lasciare in vista il pulsante.
const HERO_CSS = `
.ur-qr-stage[data-phase="idle"] { height: clamp(280px, 49svh, 510px); }
@media (min-width: 800px) { .ur-qr-stage[data-phase="idle"] { height: auto; aspect-ratio: 4 / 5; } }
.ur-qr-prompt:hover { color: ${HERO_WINE}; }
`;

export default function AvatarChat({ hero = false, heroCopy }: { hero?: boolean; heroCopy?: HeroCopy } = {}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [notice, setNotice] = useState("");
  const [lines, setLines] = useState<ChatMessage[]>([]); // trascrizione mostrata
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
  const chatTokenRef = useRef(""); // token della conversazione che continua per iscritto
  const roomRef = useRef<Room | null>(null);
  const socketRef = useRef<AvatarSocket | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const historyRef = useRef<ChatMessage[]>([]); // storico inviato al backend
  const answeringRef = useRef(false);
  const timerRef = useRef<number | undefined>(undefined);
  const primerRef = useRef("");
  const inputRef = useRef<HTMLInputElement>(null);
  const prefilledRef = useRef(false); // domanda suggerita scelta prima dell'avvio

  // Chiude tutto: stream in corso, WebSocket, stanza LiveKit e sessione LiveAvatar.
  const teardown = useCallback((beacon: boolean) => {
    const session = sessionRef.current;
    sessionRef.current = null;
    abortRef.current?.abort();
    socketRef.current?.close();
    socketRef.current = null;
    void roomRef.current?.disconnect();
    roomRef.current = null;
    window.clearInterval(timerRef.current);
    void backgroundRef.current?.then((bg) => bg?.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    answeringRef.current = false;
    if (session) stopAvatarSession(session.sessionToken, beacon);
  }, []);

  const resetActivity = () => {
    setAnswering(false);
    setSpeaking(false);
    setBackgroundOn(false);
  };

  const end = useCallback(
    (message: string) => {
      teardown(false);
      chatTokenRef.current = "";
      setPhase("idle");
      resetActivity();
      setNotice(message);
    },
    [teardown]
  );

  // Conto alla rovescia fino a deadline (ms epoch), poi onEnd.
  const countdown = (deadline: number, onEnd: () => void) => {
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) onEnd();
    };
    window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(tick, 1000);
    tick();
  };

  // Fine del tempo dell'avatar: la sessione LiveAvatar si chiude, la conversazione resta e
  // continua per iscritto fino a chatDeadline.
  const continueInWriting = (sessionToken: string, chatDeadline: number) => {
    teardown(false);
    if (chatDeadline <= Date.now()) return end(TIME_UP);
    chatTokenRef.current = sessionToken;
    setPhase("chat");
    resetActivity();
    countdown(chatDeadline, () => end(TIME_UP));
  };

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

  const updateLastAnswer = (content: string) => setLines((l) => [...l.slice(0, -1), { role: "assistant", content }]);

  // Con l'avatar attivo la risposta è anche parlata; nella fase scritta arriva solo il testo.
  const ask = useCallback(async (raw: string) => {
    const text = raw.trim();
    const socket = socketRef.current;
    const token = sessionRef.current?.sessionToken ?? chatTokenRef.current;
    if (!text || !token || answeringRef.current) return;

    answeringRef.current = true;
    setAnswering(true);
    setInput("");
    setLines((l) => [...l, { role: "user", content: text }, { role: "assistant", content: "" }]);

    const eventId = `speak-${Date.now()}`;
    socket?.speak(eventId, primerRef.current);
    const abort = new AbortController();
    abortRef.current = abort;
    let answer = "";
    try {
      await askBackend(
        socket !== null,
        token,
        text,
        historyRef.current,
        (event) => {
          if (event.type === "text_delta") updateLastAnswer((answer += event.delta));
          else if (event.type === "audio") socket?.speak(eventId, event.audio);
        },
        abort.signal
      );
      const turn: ChatMessage[] = [
        { role: "user", content: text },
        { role: "assistant", content: answer },
      ];
      historyRef.current = [...historyRef.current, ...turn].slice(-MAX_HISTORY);
    } catch (e) {
      if (e instanceof AvatarUnavailableError) {
        // Limite di domande raggiunto: la conversazione finisce (e con lei la sessione avatar).
        updateLastAnswer(e.message);
        end(e.message);
      } else if (!abort.signal.aborted) {
        updateLastAnswer(answer || (e instanceof Error ? e.message : "L'avatar non è riuscito a rispondere."));
      }
    } finally {
      socket?.speakEnd(eventId);
      // Se nel frattempo è partita un'altra domanda (fine del tempo durante la risposta),
      // lo stato appartiene a quella.
      if (abortRef.current === abort) {
        abortRef.current = null;
        answeringRef.current = false;
        setAnswering(false);
      }
    }
  }, [end]);

  const speech = useSpeechInput({ onInterim: setInput, onFinal: (text) => void ask(text), onError: setMicError });

  // Se la conversazione finisce da sola (tempo scaduto, connessione persa) il microfono si spegne.
  const { listening: micOn, stop: stopMic } = speech;
  const open = phase === "active" || phase === "chat";
  useEffect(() => {
    if (!open && micOn) stopMic(false);
  }, [open, micOn, stopMic]);

  // Hero: all'avvio il focus va al campo Domanda, ma su touch solo se si è scelta una domanda
  // suggerita (il tap su Avvia non deve aprire la tastiera da solo).
  useEffect(() => {
    if (!hero || phase !== "active") return;
    const finePointer = window.matchMedia?.("(pointer: fine)").matches;
    if (prefilledRef.current || finePointer) inputRef.current?.focus();
    prefilledRef.current = false;
  }, [hero, phase]);

  // Caricato alla prima conversazione, in parallelo all'avvio della sessione. Se non funziona
  // (niente WebGL2, modello non scaricato) resta visibile il video originale.
  const loadBackground = () =>
    (backgroundRef.current ??= import("@/lib/avatar/background")
      .then(({ BackgroundReplacer }) => BackgroundReplacer.create(canvasRef.current!))
      .catch((e) => {
        console.warn("Sfondo personalizzato non disponibile", e);
        return null;
      }));

  const start = async () => {
    setPhase("connecting");
    setNotice("");
    setLines([]);
    setMicError("");
    historyRef.current = [];
    chatTokenRef.current = "";
    primerRef.current ||= silencePcmBase64();
    const background = loadBackground();
    try {
      const session = await startAvatarSession();
      sessionRef.current = session;

      // Scadenze locali, misurate dall'arrivo della sessione: alla prima si chiude l'avatar
      // (prima che lo faccia LiveAvatar), alla seconda anche la parte scritta.
      const avatarDeadline = Date.now() + session.maxSessionSeconds * 1000;
      const chatDeadline = avatarDeadline + (session.chatAfterSeconds ?? 0) * 1000;
      const timeUp = () => continueInWriting(session.sessionToken, chatDeadline);
      const lost = () => (Date.now() > avatarDeadline - END_TOLERANCE_MS ? timeUp() : end(DISCONNECTED));

      const { Room, RoomEvent, setLogLevel } = await import("livekit-client");
      setLogLevel("warn");
      const room = new Room();
      roomRef.current = room;
      const stream = new MediaStream();
      room.on(RoomEvent.TrackSubscribed, (track) => {
        stream.addTrack(track.mediaStreamTrack);
        const video = videoRef.current;
        if (!video) return;
        if (video.srcObject !== stream) {
          video.srcObject = stream;
          void video.play().catch(() => {});
        }
        if (track.mediaStreamTrack.kind === "video") {
          void background.then((bg) => roomRef.current === room && bg?.start(video, () => setBackgroundOn(true)));
        }
      });
      room.on(RoomEvent.Disconnected, () => roomRef.current === room && lost());
      await room.connect(session.livekitUrl, session.livekitToken);

      const socket = new AvatarSocket((event) => {
        if (event.type === "agent.speak_started") setSpeaking(true);
        else if (event.type === "agent.speak_ended" || event.type === "agent.speak_interrupted") setSpeaking(false);
      }, lost);
      socketRef.current = socket;
      await socket.connect(session.wsUrl);

      if (sessionRef.current !== session) return; // chiusa durante la connessione
      countdown(avatarDeadline, timeUp);
      setPhase("active");
    } catch (e) {
      if (e instanceof AvatarUnavailableError) return end(e.message);
      console.error("Avvio avatar fallito", e);
      end("Non è stato possibile avviare l'avatar. Riprova più tardi.");
    }
  };

  const interrupt = () => {
    socketRef.current?.interrupt();
    abortRef.current?.abort();
    setSpeaking(false);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void ask(input);
  };

  // Domanda suggerita: precompila il campo senza inviarla e avvia la conversazione.
  const pickPrompt = (question: string) => {
    setInput(question);
    prefilledRef.current = true;
    void start();
  };

  const heroIdle = hero && heroCopy !== undefined && phase === "idle";
  const disclosure = heroCopy?.disclosure ?? "Avatar IA · voce sintetica";
  const stageSize = phase === "chat" ? { height: 170 } : heroIdle ? {} : { aspectRatio: hero ? "4 / 5" : "16 / 9" };

  const busy = answering || speaking;
  const cannotAsk = busy || speech.listening || !input.trim();

  return (
    <div style={hero ? { maxWidth: 520, margin: "0 auto" } : { maxWidth: 960, border: `2px solid ${INK}`, background: "#fff" }}>
      {hero && <style>{HERO_CSS}</style>}
      {/* Nella fase scritta il riquadro si riduce a una fascia, per lasciare spazio alla chat. */}
      <div
        className={hero ? "ur-qr-stage" : undefined}
        data-phase={phase}
        style={{ position: "relative", ...stageSize, background: heroIdle ? "#e7d8c6" : INK, overflow: "hidden" }}
      >
        <video ref={videoRef} playsInline autoPlay style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        {/* Sopra il video: lo stesso fotogramma con lo sfondo sostituito. */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: backgroundOn ? "block" : "none" }}
        />

        {phase === "active" ? (
          <>
            <div style={{ ...badge("rgba(0,0,0,0.55)"), left: 12 }}>{disclosure}</div>
            <div aria-label="Tempo rimanente" style={{ ...badge(RED), right: 12 }}>
              {formatTime(remaining)}
            </div>
          </>
        ) : heroIdle ? (
          <>
            <img
              src="/img/rivista/riempitivo2.jpg"
              alt="Alberto Augusti"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top", display: "block" }}
            />
            <div style={{ position: "absolute", left: 16, top: 10, fontFamily: BODONI, fontWeight: 700, fontSize: 24, lineHeight: 1, padding: "4px 7px", color: HERO_INK, background: HERO_PAPER }}>
              UltraRem
            </div>
            <div style={{ ...kicker(HERO_INK), position: "absolute", top: 14, right: 12, fontSize: 11, padding: "7px 9px", background: HERO_PAPER }}>
              {disclosure}
            </div>
          </>
        ) : (
          <div style={{ position: "absolute", inset: 0 }}>
            <Photo name="riempitivo2" ar="16 / 9" />
            <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: 24, textAlign: "center", color: "#fff" }}>
              {phase === "connecting" ? (
                <div style={kicker("#fff")} role="status">Connessione all'avatar in corso…</div>
              ) : phase === "chat" ? (
                <>
                  <div aria-label="Tempo rimanente" style={{ ...badge(RED), right: 12 }}>
                    {formatTime(remaining)}
                  </div>
                  <div style={kicker("#fff")} role="status">Il tempo con l'avatar è terminato</div>
                  <p style={{ margin: 0, maxWidth: 520, fontSize: 15, lineHeight: 1.5 }}>
                    Puoi continuare la conversazione per iscritto: le risposte arrivano solo come testo, qui sotto.
                  </p>
                </>
              ) : (
                <>
                  {notice && <div style={{ fontSize: hero ? 18 : 16 }} role="status">{notice}</div>}
                  <div style={kicker("#fff")}>Avatar IA · voce sintetica</div>
                  <p style={{ margin: 0, maxWidth: hero ? 560 : 520, fontSize: hero ? 17 : 15, lineHeight: 1.5 }}>
                    Puoi parlare con l'avatar per 4 minuti e poi continuare per iscritto per altri 5. Puoi scrivere le
                    domande o farle a voce.
                  </p>
                  <button type="button" onClick={start} style={hero ? { ...btn(RED, "#fff"), fontSize: 15, padding: "16px 30px" } : btn(RED, "#fff")}>
                    Avvia la conversazione
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {heroIdle && heroCopy && (
        <>
          <div style={{ padding: "14px 19px 16px", color: HERO_INK }}>
            {notice && <div role="status" style={{ marginBottom: 10, fontSize: 15, color: RED }}>{notice}</div>}
            <h1 style={{ margin: 0, fontFamily: BODONI, fontWeight: 700, fontSize: "clamp(32px, 9.5vw, 55px)", lineHeight: 0.96, letterSpacing: "-0.045em" }}>
              {heroCopy.title} <em style={{ fontStyle: "italic", fontWeight: 500, color: HERO_WINE }}>{heroCopy.emph}</em>
            </h1>
            <p style={{ margin: "6px 0 3px", fontSize: 13, color: HERO_MUTED }}>{heroCopy.byline}</p>
            <p style={{ margin: "0 0 8px", fontSize: 14 }}>{heroCopy.line}</p>
            <button type="button" onClick={start} style={{ ...btn(RED, "#fff"), width: "100%", minHeight: 48, justifyContent: "center" }}>
              {heroCopy.start} <span aria-hidden="true" style={{ paddingLeft: 6 }}>↗</span>
            </button>
          </div>
          <div aria-label={heroCopy.promptsLabel} style={{ padding: "0 19px", display: "flex", flexWrap: "wrap", gap: 6, color: HERO_INK }}>
            <p style={{ flexBasis: "100%", margin: "0 0 2px", fontSize: 13, color: HERO_MUTED }}>{heroCopy.promptsLabel}</p>
            {heroCopy.prompts.map((p) => (
              <button
                key={p.question}
                type="button"
                className="ur-qr-prompt"
                onClick={() => pickPrompt(p.question)}
                style={{ minHeight: 44, padding: "10px 12px", fontSize: 15, color: "inherit", background: "transparent", border: "1px solid #9c8073", borderRadius: 99, cursor: "pointer" }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </>
      )}

      {open && (
        <form
          onSubmit={onSubmit}
          style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: 12, ...(hero ? { background: "#f3eadb" } : { borderTop: `2px solid ${INK}` }) }}
        >
          <input
            ref={inputRef}
            value={input}
            // Hero su mobile: quando compare la tastiera il campo resta in vista.
            onFocus={hero ? (e) => { const el = e.currentTarget; window.setTimeout(() => el.scrollIntoView({ block: "nearest" }), 300); } : undefined}
            onChange={(e) => setInput(e.target.value)}
            placeholder={speech.listening ? "Ti ascolto…" : "Scrivi una domanda"}
            aria-label={phase === "chat" ? "Domanda" : "Domanda per l'avatar"}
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
              style={{ ...btn(speech.listening ? RED : "#fff", speech.listening ? "#fff" : INK, `1px solid ${INK}`), ...dim(busy) }}
            >
              {speech.listening ? "Invia" : "Parla"}
            </button>
          )}
          <button type="submit" disabled={cannotAsk} style={{ ...btn(INK, "#fff"), ...dim(cannotAsk) }}>
            Chiedi
          </button>
          <button type="button" onClick={interrupt} disabled={!busy} style={{ ...btn("#fff", INK, `1px solid ${INK}`), ...dim(!busy) }}>
            Interrompi
          </button>
          <button type="button" onClick={() => end("Conversazione terminata.")} style={btn("#fff", RED, `1px solid ${RED}`)}>
            Termina
          </button>
          {micError && <div style={{ flexBasis: "100%", fontSize: 14, color: RED }}>{micError}</div>}
        </form>
      )}

      {lines.length > 0 && (
        <div aria-live="polite" style={{ maxHeight: phase === "chat" ? 360 : 240, overflowY: "auto", padding: "12px 14px", borderTop: `1px solid ${INK}`, background: PALE, display: "flex", flexDirection: "column", gap: 10 }}>
          {lines.map((line, i) => (
            <div key={i} style={{ fontSize: 15, lineHeight: 1.5 }}>
              <span style={{ fontFamily: NARROW, fontWeight: 700, color: line.role === "user" ? GREY : RED, marginRight: 6 }}>
                {line.role === "user" ? "Tu:" : "Avatar:"}
              </span>
              {line.content || (answering && i === lines.length - 1 ? "…" : "")}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
