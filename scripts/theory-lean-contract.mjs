/**
 * Contrato compartido por el importador y el verificador de la formalización
 * Lean de los capítulos teóricos: lectura del catálogo editorial
 * (src/data/explorador/teoria-lean.ts) y recorte de declaraciones de un módulo.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** Entradas del catálogo: id, módulo y nombres de declaraciones por papel. */
export function loadTheoryLeanCatalog(root) {
  const source = readFileSync(resolve(root, 'src/data/explorador/teoria-lean.ts'), 'utf8');
  const constants = Object.fromEntries([...source.matchAll(/^const ([A-Z_]+) = '(Thesis\/[^']+\.lean)';$/gm)].map(m => [m[1], m[2]]));
  const names = list => [...list.matchAll(/'([^']+)'/g)].map(m => m[1]);
  const entries = [...source.matchAll(/id: '(teoria-\d+-\d+)', modulo: ([A-Z_]+),\s*principal: \[([^\]]*)\],\s*pasos: \[([^\]]*)\],\s*definiciones: \[([^\]]*)\]/g)]
    .map(([, id, modulo, principal, pasos, definiciones]) => {
      if (!constants[modulo]) throw Error(`${id}: unknown module constant ${modulo}`);
      return { id, modulo: constants[modulo], principal: names(principal), pasos: names(pasos), definiciones: names(definiciones) };
    });
  if (entries.length !== (source.match(/id: 'teoria-/g) ?? []).length) throw Error('teoria-lean.ts: an entry does not follow the expected field order (id, modulo, principal, pasos, definiciones)');
  return entries;
}

const START = /^(?:(?:private|protected|noncomputable)\s+)*(theorem|lemma|def|inductive|abbrev|structure|instance|example)\b\s*([^\s:({\[]*)/;
const BREAK = /^(theorem|lemma|def|inductive|abbrev|structure|instance|example|namespace|end|section|open|variable|notation|infixr?|infixl|prefix|postfix|#print|import|set_option|attribute|private|protected|noncomputable|@\[)/;

/**
 * Declaraciones de primer nivel de un módulo Lean, con su comentario de
 * documentación. El nombre es relativo al espacio de nombres del módulo
 * (el primer `namespace`), p. ej. `Lambda2.Deriva` o `Cadena.concatenar`.
 */
export function leanDeclarations(file) {
  const lines = file.split('\n');
  const stack = []; const declarations = {};
  let comment = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Los comentarios de bloque pueden contener líneas que parecen declaraciones.
    if (comment) { if (line.includes('-/')) comment = false; continue; }
    if (/^\/-/.test(line) && !line.includes('-/')) { comment = true; continue; }
    const scope = line.match(/^(namespace|section)\s*(\S*)/);
    if (scope) { stack.push({ kind: scope[1], name: scope[2] }); continue; }
    if (/^end\b/.test(line)) { stack.pop(); continue; }
    const start = line.match(START);
    if (!start || !start[2]) continue;
    // Cabecera: las líneas contiguas anteriores (documentación, `variable … in`, atributos).
    // Un comentario de documentación puede contener líneas en blanco: se sube hasta su `/-`.
    const header = at => at > 0 && lines[at - 1].trim() !== '' && !START.test(lines[at - 1]) && !/^(namespace|section|end|open|#print|import)\b/.test(lines[at - 1]);
    let from = i;
    while (header(from)) from--;
    if (from > 0 && !/^\/-/.test(lines[from]) && lines.slice(from, i).some(l => l.trimEnd().endsWith('-/')) && !lines.slice(from, i).some(l => /^\/-/.test(l))) {
      while (from > 0 && !/^\/-/.test(lines[from])) from--;
      while (header(from)) from--;
    }
    // Cuerpo: hasta la siguiente línea de primer nivel que abre otra cosa.
    let to = i + 1;
    while (to < lines.length && !BREAK.test(lines[to]) && !/^\/-/.test(lines[to]) && !/^-- /.test(lines[to])) to++;
    while (to > i + 1 && lines[to - 1].trim() === '') to--;
    const scopes = stack.filter(s => s.kind === 'namespace').slice(1).map(s => s.name);
    const name = [...scopes, start[2]].join('.');
    if (declarations[name]) throw Error(`Duplicate Lean declaration ${name}`);
    declarations[name] = { name, keyword: start[1], startLine: from + 1, endLine: to, code: lines.slice(from, to).join('\n') };
  }
  return declarations;
}

/** Espacio de nombres del módulo: el primer `namespace` del archivo. */
export const moduleNamespace = file => file.match(/^namespace (\S+)/m)?.[1];
