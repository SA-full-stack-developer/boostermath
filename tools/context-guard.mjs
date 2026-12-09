// UserPromptSubmit hook: when the conversation context grows past LIMIT tokens, tells Claude to
// remind the user to save, /clear and /resume-session. Every model call re-reads the whole context.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const LIMIT = 150_000;

/** Context size of the last assistant call in a transcript (JSONL text), or 0. */
export function contextTokens(jsonl) {
  const lines = jsonl.trimEnd().split('\n');
  for (let i = lines.length - 1; i >= 0; i--) {
    if (!lines[i].includes('"usage"')) continue;
    try {
      const usage = JSON.parse(lines[i]).message?.usage;
      if (usage)
        return (
          (usage.input_tokens ?? 0) +
          (usage.cache_read_input_tokens ?? 0) +
          (usage.cache_creation_input_tokens ?? 0)
        );
    } catch {
      // a partial last line while the transcript is being written
    }
  }
  return 0;
}

export function warning(tokens) {
  if (tokens < LIMIT) return '';
  const k = Math.round(tokens / 1000);
  return `[aviso de contexto] La conversación lleva unos ${k} k tokens y cada llamada los relee. Antes de seguir, dile al usuario en una línea: «Guarda con /save-session, escribe /clear y después /resume-session». Si estás a mitad de un paso, termínalo y escribe lo pendiente en progress/<slug>.md antes del aviso.`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { transcript_path } = JSON.parse(readFileSync(0, 'utf8'));
    const text = warning(contextTokens(readFileSync(transcript_path, 'utf8')));
    if (text) process.stdout.write(text);
  } catch {
    // a hook never breaks the session
  }
}
