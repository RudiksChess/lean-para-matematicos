import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** Reads the TypeScript catalog without a TS loader: only the fields the scripts need. */
export function loadDefinitionCatalog(root) {
  const text = readFileSync(resolve(root, 'src/data/explorador/definiciones.ts'), 'utf8');
  const entries = [];
  // Each entry is an object literal starting with `{ id: '…'`; fields are quoted with single quotes
  // and may contain escaped quotes (\').
  const value = (body, name) => {
    const m = body.match(new RegExp(`\\b${name}:\\s*'((?:\\\\.|[^'\\\\])*)'`));
    return m ? m[1].replace(/\\'/g, "'").replace(/\\\\/g, '\\').replace(/\\n/g, '\n') : undefined;
  };
  for (const m of text.matchAll(/\{\s*id:\s*'([^']+)'[\s\S]*?resumen:\s*'(?:\\.|[^'\\])*'\s*\}/g)) {
    const body = m[0];
    const constant = body.match(/\bpath:\s*(C11|C12)\b/)?.[1];
    const path = constant === 'C11' ? 'documento/capitulos/4_practica.tex' : constant === 'C12' ? 'documento/capitulos/5_practica.tex' : value(body.slice(0, body.indexOf('texto:')), 'path');
    const texto = objectAfter(body, 'texto:');
    const recorte = texto.includes('desde') ? { desde: value(texto, 'desde'), hasta: value(texto, 'hasta') }
      : texto.includes('titulo') ? { entorno: value(texto, 'entorno'), titulo: value(texto, 'titulo') }
      : { entorno: value(texto, 'entorno'), anchor: value(texto, 'anchor') };
    const leanBody = body.includes('lean:') ? objectAfter(body, 'lean:') : undefined;
    const lean = leanBody ? { path: value(leanBody, 'path'), anchor: value(leanBody, 'anchor') } : undefined;
    entries.push({ id: m[1], path, texto: recorte, lean });
  }
  if (!entries.length) throw Error('No definition entries found in definiciones.ts');
  return entries;
}

/** The body of the `{ … }` object literal that follows `key`, respecting quoted strings and nested braces. */
function objectAfter(body, key) {
  const start = body.indexOf('{', body.indexOf(key));
  let depth = 0, quoted = false;
  for (let i = start; i < body.length; i++) {
    const ch = body[i];
    if (quoted) { if (ch === '\\') i++; else if (ch === "'") quoted = false; continue; }
    if (ch === "'") quoted = true;
    else if (ch === '{') depth++;
    else if (ch === '}') { depth--; if (depth === 0) return body.slice(start + 1, i); }
  }
  throw Error(`Unbalanced object after ${key}`);
}

/** Locates the verbatim fragment of `source` described by the catalog entry. */
export function cutFragment(source, texto) {
  if ('desde' in texto) {
    const start = source.indexOf(texto.desde);
    if (start < 0) throw Error(`Missing fragment start: ${texto.desde}`);
    const from = start + texto.desde.length;
    const end = source.indexOf(texto.hasta, from);
    if (end < 0) throw Error(`Missing fragment end: ${texto.hasta}`);
    return trim(source, from, end);
  }
  const open = `\\begin{${texto.entorno}}`;
  let anchorIndex;
  if ('anchor' in texto) {
    anchorIndex = source.indexOf(`\\label{${texto.anchor}}`);
    if (anchorIndex < 0) throw Error(`Missing thesis anchor ${texto.anchor}`);
  } else {
    anchorIndex = source.indexOf(`${open}[${texto.titulo}]`);
    if (anchorIndex < 0) throw Error(`Missing ${texto.entorno} titled ${texto.titulo}`);
  }
  const begin = source.lastIndexOf(open, anchorIndex);
  if (begin < 0) throw Error(`No ${texto.entorno} environment before the anchor`);
  let from = begin + open.length;
  if (source[from] === '[') from = group(source, from, '[', ']');
  const end = source.indexOf(`\\end{${texto.entorno}}`, from);
  if (end < 0) throw Error(`Unclosed ${texto.entorno}`);
  return trim(source, from, end);
}

function group(s, start, open, close) {
  let depth = 0, i = start;
  for (; i < s.length; i++) {
    if (s[i] === '\\') { i++; continue; }
    if (s[i] === open) depth++;
    if (s[i] === close) { depth--; if (depth === 0) return i + 1; }
  }
  throw Error('Unclosed bracket group');
}

function trim(source, from, end) {
  const raw = source.slice(from, end);
  const lead = raw.length - raw.trimStart().length;
  const trail = raw.length - raw.trimEnd().length;
  return { start: from + lead, end: end - trail, tex: raw.trim() };
}

/** The anchored excerpt of a Lean module, as docs/lean-snippets.json defines anchors. */
export function leanExcerpt(file, anchor) {
  const strip = (text) => text.replace(/^\s*-- ANCHOR:[^\n]*\n?/gm, '').replace(/^\s*-- ANCHOREND:[^\n]*\n?/gm, '').trimEnd();
  if (anchor === 'whole') return strip(file);
  const match = file.match(new RegExp(`-- ANCHOR:\\s*${anchor}\\n([\\s\\S]*?)-- ANCHOREND:\\s*${anchor}`));
  if (!match) throw Error(`Missing ANCHOR:${anchor}`);
  return strip(match[1]);
}
