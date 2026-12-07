// Limiti sulle domande di una conversazione, tra avatar (/speak) e chat scritta (/chat):
// una domanda alla volta e al massimo MAX_QUESTIONS in tutto. Lo stato è in memoria: il
// backend gira su un'istanza sola, e ogni voce si cancella alla scadenza della conversazione.

const MAX_QUESTIONS = 20;

interface QuestionState {
  count: number; // domande accettate finora
  current: number; // numero della domanda in corso, 0 se nessuna
  until: number; // scadenza della conversazione (ms epoch), poi la voce si cancella
}

const conversations = new Map<string, QuestionState>();

// Registra una nuova domanda e restituisce il suo numero, da passare a endQuestion; se la
// domanda non può partire restituisce lo stato HTTP e il messaggio da mostrare.
export function startQuestion(
  sessionId: string,
  until: number
): { ticket: number } | { status: number; error: string } {
  const now = Date.now();
  for (const [id, state] of conversations) if (state.until < now) conversations.delete(id);

  const state = conversations.get(sessionId) ?? { count: 0, current: 0, until };
  if (state.current) return { status: 409, error: "Attendi la fine della risposta precedente." };
  if (state.count >= MAX_QUESTIONS) {
    return { status: 429, error: `Hai raggiunto il limite di ${MAX_QUESTIONS} domande per questa conversazione.` };
  }
  state.count += 1;
  state.current = state.count;
  conversations.set(sessionId, state);
  return { ticket: state.count };
}

// Fine della domanda (risposta completata, errore o browser che chiude lo stream). Si può
// chiamare più volte: libera la conversazione solo se è ancora quella domanda in corso.
export function endQuestion(sessionId: string, ticket: number): void {
  const state = conversations.get(sessionId);
  if (state?.current === ticket) state.current = 0;
}
