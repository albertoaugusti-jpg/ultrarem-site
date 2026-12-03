// Rimuove dal testo in streaming i marcatori di citazione che file search inserisce nelle
// risposte (non devono essere letti dalla voce). Copiato da avatar-hub (openai-text.ts).

export function createFileCitationFilter(): (chunk: string, final?: boolean) => string {
  let pending = "";
  return (chunk, final = false) => {
    const text = (pending + chunk).replace(/filecite[^]*|【[^】]*】/gu, "");
    // Una citazione può arrivare spezzata su più delta: la si trattiene finché non si chiude.
    const unfinished = text.match(/(?:[^]*|【[^】]*)$/u);
    pending = final ? "" : (unfinished?.[0] ?? "");
    return unfinished ? text.slice(0, unfinished.index) : text;
  };
}
