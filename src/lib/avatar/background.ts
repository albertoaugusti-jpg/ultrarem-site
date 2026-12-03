// Sfondo personalizzato dell'avatar: configurazione di background-replacer.ts.
// I file WebAssembly di MediaPipe e il modello sono serviti dal sito stesso (nessuna CDN).
//
// Per le prove si può scegliere il modello dall'indirizzo della pagina:
//   ?sfondo=no          video originale, senza sostituzione
//   ?sfondo=multiclasse modello multiclasse (16 MB, scaricato da Google): ritaglio più
//                       preciso ma circa 10 volte più pesante
import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";
import { BackgroundReplacer } from "./background-replacer";

export const AVATAR_BACKGROUND_URL = "/img/avatar_background.png";

const MODELS = {
  selfie: "/avatar/selfie_segmenter.tflite",
  multiclasse:
    "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite",
};

export type BackgroundMode = keyof typeof MODELS | "no";

export function backgroundModeFromUrl(): BackgroundMode {
  const value = new URLSearchParams(window.location.search).get("sfondo");
  return value === "no" || value === "multiclasse" ? value : "selfie";
}

export function createAvatarBackground(canvas: HTMLCanvasElement, mode: keyof typeof MODELS): Promise<BackgroundReplacer> {
  return BackgroundReplacer.create(canvas, {
    wasm: { wasmLoaderPath, wasmBinaryPath },
    modelUrl: MODELS[mode],
    backgroundUrl: AVATAR_BACKGROUND_URL,
  });
}

export type { BackgroundReplacer };
