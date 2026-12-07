// Risposta di OpenAI in streaming (Responses API), testo a pezzi verso la voce.
// Configurazione: gpt-6-luna, reasoning e verbosity "low", file search sul vector store
// di documentazione. store: false: le conversazioni non restano salvate presso OpenAI;
// lo storico (breve, al massimo 20 messaggi) arriva dal browser a ogni domanda.

import OpenAI from "openai";
import { avatarConfig } from "./config";

// Rimuove dal testo in streaming i marcatori di citazione che file search inserisce nelle
// risposte (non devono essere letti dalla voce). Copiato da avatar-hub (openai-text.ts).
function createFileCitationFilter(): (chunk: string, final?: boolean) => string {
  let pending = "";
  return (chunk, final = false) => {
    const text = (pending + chunk).replace(/filecite[^]*|【[^】]*】/gu, "");
    // Una citazione può arrivare spezzata su più delta: la si trattiene finché non si chiude.
    const unfinished = text.match(/(?:[^]*|【[^】]*)$/u);
    pending = final ? "" : (unfinished?.[0] ?? "");
    return unfinished ? text.slice(0, unfinished.index) : text;
  };
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

let client: OpenAI | null = null;
function openai(): OpenAI {
  client ??= new OpenAI({ apiKey: avatarConfig.openai.apiKey, timeout: 30_000, maxRetries: 1 });
  return client;
}

export async function streamAnswer(
  history: ChatMessage[],
  prompt: string,
  onDelta: (text: string) => Promise<void>,
  signal: AbortSignal
): Promise<string> {
  const { model, instructions, vectorStoreId } = avatarConfig.openai;
  const stream = await openai().responses.create(
    {
      model,
      instructions,
      input: [...history, { role: "user", content: prompt }],
      tools: vectorStoreId ? [{ type: "file_search", vector_store_ids: [vectorStoreId] }] : undefined,
      reasoning: { effort: "low" },
      text: { verbosity: "low" },
      store: false,
      stream: true,
    },
    { signal }
  );

  const filter = createFileCitationFilter();
  let answer = "";
  const emit = async (text: string) => {
    if (!text) return;
    answer += text;
    await onDelta(text);
  };

  for await (const event of stream) {
    if (event.type === "response.output_text.delta") {
      await emit(filter(event.delta));
    } else if (event.type === "response.failed") {
      throw new Error(`Risposta OpenAI fallita: ${event.response.error?.message ?? "motivo sconosciuto"}`);
    } else if (event.type === "error") {
      throw new Error(`Errore OpenAI nello stream: ${event.message}`);
    } else if (event.type === "response.incomplete") {
      console.warn("[avatar] risposta OpenAI incompleta:", event.response.incomplete_details?.reason);
    }
  }
  await emit(filter("", true));
  return answer.trim();
}
