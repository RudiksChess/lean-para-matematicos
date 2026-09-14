import { COMENTARIOS_ES } from '../../data/explorador/comentarios';

export type CodeToken = { text: string; comment: boolean };

/** Recognize Lean comments, including nested blocks, without changing strings. */
export function commentTokens(source: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let start = 0, i = 0;
  while (i < source.length) {
    if (source[i] === '"') {
      i++;
      while (i < source.length) {
        if (source[i] === '\\') { i += 2; continue; }
        if (source[i++] === '"') break;
      }
    } else if (source.startsWith('--', i) || source.startsWith('/-', i)) {
      if (i > start) tokens.push({ text: source.slice(start, i), comment: false });
      const begin = i;
      if (source.startsWith('--', i)) {
        while (i < source.length && source[i] !== '\n') i++;
      } else {
        let depth = 1;
        i += 2;
        while (i < source.length && depth) {
          if (source.startsWith('/-', i)) { depth++; i += 2; }
          else if (source.startsWith('-/', i)) { depth--; i += 2; }
          else i++;
        }
      }
      tokens.push({ text: source.slice(begin, i), comment: true });
      start = i;
    } else i++;
  }
  if (start < source.length) tokens.push({ text: source.slice(start), comment: false });
  return tokens;
}

export function localizedLeanLines(source: string): CodeToken[][] {
  const lines: CodeToken[][] = [[]];
  for (const token of commentTokens(source)) {
    const text = token.comment ? COMENTARIOS_ES[token.text] ?? token.text : token.text;
    if (text.split('\n').length !== token.text.split('\n').length) {
      throw new Error('La traducción de un comentario cambió sus líneas de origen');
    }
    text.split('\n').forEach((part, index) => {
      if (index) lines.push([]);
      if (part) lines.at(-1)!.push({ text: part, comment: token.comment });
    });
  }
  return lines;
}
