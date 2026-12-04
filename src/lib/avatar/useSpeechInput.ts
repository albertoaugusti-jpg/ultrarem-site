// Domande a voce con la Web Speech API del browser, come in avatar-hub: si preme per
// parlare, si preme di nuovo per inviare. Supportata da Chrome, Edge e Safari; non da
// Firefox (supported = false, e il pulsante non va mostrato).
import { useCallback, useEffect, useRef, useState } from "react";

// La Web Speech API non è nei tipi DOM di TypeScript: tipizzazione minima.
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

function recognitionCtor(): (new () => Recognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as any;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

interface Options {
  lang?: string;
  onInterim: (text: string) => void; // testo trascritto finora (per mostrarlo nel campo)
  onFinal: (text: string) => void; // testo da inviare quando l'utente ha finito
  onError: (message: string) => void;
}

export function useSpeechInput({ lang = "it-IT", onInterim, onFinal, onError }: Options) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<Recognition | null>(null);
  const listeningRef = useRef(false);
  const sendAfterStopRef = useRef(false);
  const finalRef = useRef("");
  const textRef = useRef("");
  const callbacks = useRef({ onInterim, onFinal, onError });
  callbacks.current = { onInterim, onFinal, onError };

  useEffect(() => {
    setSupported(recognitionCtor() !== null);
    return () => {
      listeningRef.current = false;
      recognitionRef.current?.abort();
    };
  }, []);

  const start = useCallback(() => {
    const Ctor = recognitionCtor();
    if (!Ctor || listeningRef.current) return;
    if (!recognitionRef.current) {
      const rec = new Ctor();
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (e) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const piece: string = e.results[i][0]?.transcript ?? "";
          if (e.results[i].isFinal) finalRef.current = `${finalRef.current} ${piece.trim()}`.trim();
          else interim += piece;
        }
        textRef.current = `${finalRef.current} ${interim.trim()}`.trim();
        callbacks.current.onInterim(textRef.current);
      };
      rec.onerror = (e) => {
        if (e.error === "no-speech" || e.error === "aborted") return;
        listeningRef.current = false;
        sendAfterStopRef.current = false;
        callbacks.current.onError(
          e.error === "not-allowed" ? "Il microfono non è autorizzato: puoi scrivere la domanda." : "Il microfono non ha funzionato: puoi scrivere la domanda."
        );
      };
      rec.onend = () => {
        // Il riconoscimento si ferma da solo dopo qualche secondo di silenzio: si riavvia
        // finché l'utente non preme di nuovo il pulsante.
        if (listeningRef.current) return rec.start();
        setListening(false);
        if (sendAfterStopRef.current) {
          sendAfterStopRef.current = false;
          const text = textRef.current.trim();
          if (text) callbacks.current.onFinal(text);
        }
      };
      recognitionRef.current = rec;
    }
    recognitionRef.current.lang = lang;
    finalRef.current = "";
    textRef.current = "";
    sendAfterStopRef.current = false;
    listeningRef.current = true;
    setListening(true);
    recognitionRef.current.start();
  }, [lang]);

  // send = true: invia quanto trascritto; false: annulla.
  const stop = useCallback((send: boolean) => {
    if (!listeningRef.current) return;
    listeningRef.current = false;
    sendAfterStopRef.current = send;
    recognitionRef.current?.stop();
  }, []);

  return { supported, listening, start, stop };
}
