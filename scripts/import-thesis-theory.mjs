#!/usr/bin/env node
/**
 * Importa, verbatim, las demostraciones de los capítulos teóricos de la tesis
 * (7, 8 y 9; sin Lean) con el enunciado que cada una demuestra, a
 * src/data/explorador/generated/thesis-theory.json.
 *
 *   node scripts/import-thesis-theory.mjs /ruta/tesis-mate [commit]
 *
 * El texto se lee con `git show <commit>:<archivo>`; la numeración, las \ref y
 * las \cite salen de documento/main.aux, igual que en import-thesis-proofs.mjs.
 * No se guarda el capítulo completo (la tesis es privada): solo el TeX de cada
 * demostración y de su enunciado.
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, join } from 'node:path';
import { sha256 } from './explorer-contract.mjs';
import { renderTheory, group, THESIS_THEORY_FILES } from './thesis-renderer.mjs';
import { buildThesisLinks } from './thesis-links.mjs';

const root = resolve(import.meta.dirname, '..');
const thesis = process.argv[2];
if (!thesis) throw Error('Usage: node scripts/import-thesis-theory.mjs /path/to/tesis-mate [commit]');
const git = (...args) => execFileSync('git', args, { cwd: thesis, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const commit = git('rev-parse', process.argv[3] ?? 'origin/main').trim();

/**
 * Qué enunciado demuestra cada \begin{demostracion}. Los números son líneas del
 * archivo en el commit fijado; `proof` es la línea del \begin{demostracion} y sirve
 * de guarda: si la tesis cambia, la importación se detiene y esta tabla se revisa
 * leyendo de nuevo cada demostración en su contexto.
 *
 *  · { env, at }: el enunciado es el entorno \begin{env} de la línea `at`. Si la
 *    demostración está anidada dentro del entorno (corolarios 7-4 y 7-5, ejemplos
 *    8-1 y 8-2), el enunciado es el cuerpo del entorno hasta \begin{demostracion}.
 *  · { ranges, heading, within }: lo demostrado es prosa más una derivación de
 *    banderas, sin entorno propio. `ranges` son los tramos de líneas (inclusive)
 *    que lo forman, `heading` la línea del \subsubsection*{…} que le da título y
 *    `within` la línea del entorno numerado que lo contiene. Su kind es «Derivación».
 */
const LOCATORS = {
  // Capítulo 7 — 1_contextohistorico_matematico_2.tex
  'teoria-7-0': { proof: 177, env: 'lema', at: 170 },         // Sub es reflexiva y transitiva
  'teoria-7-1': { proof: 646, env: 'lema', at: 638 },         // Lema de Sustitución
  'teoria-7-2': { proof: 868, env: 'lema', at: 856 },         // ↠β extiende →β; reflexiva y transitiva
  'teoria-7-3': { proof: 911, env: 'lema', at: 896 },         // =β extiende ↠β; relación de equivalencia
  'teoria-7-4': { proof: 1116, env: 'corolario', at: 1113 },  // Church–Rosser para la conversión (demostración anidada)
  'teoria-7-5': { proof: 1124, env: 'corolario', at: 1121 },  // Unicidad de la forma normal (demostración anidada)
  'teoria-7-6': { proof: 1442, env: 'ejemplo', at: 1435 },    // «Demostrar el juicio» de la función constante
  'teoria-7-7': { proof: 1495, env: 'ejemplo', at: 1483 },    // «Demostrar el juicio» de λy.λz.yz
  'teoria-7-8': { proof: 1653, env: 'lema', at: 1644 },       // Variables libres
  // Capítulo 8 — 1_contextohistorico_matematico_3.tex
  'teoria-8-0': { proof: 186, env: 'ejemplo', at: 177 },      // Derivación formal de la identidad polimórfica
  'teoria-8-1': { proof: 383, env: 'ejemplo', at: 381 },      // «Demostrar α:*, x:α ⊢ x:α» (anidada; tras la nota de la regla de variable)
  'teoria-8-2': { proof: 446, env: 'ejemplo', at: 437 },      // «Demostrar (a)–(d)» con debilitamiento (anidada)
  // Las dos siguientes viven dentro del Ejemplo «Derivación abreviada» (línea 572) y
  // explican, paso a paso, la derivación de banderas que las precede.
  'teoria-8-3': { proof: 592, ranges: [[573, 573], [576, 590]], heading: 575, within: 572 }, // frase inicial del ejemplo + derivación formal completa (fdpoly)
  'teoria-8-4': { proof: 624, ranges: [[612, 622]], heading: 611, within: 572 },             // «La versión abreviada…» + derivación abreviada (fdabr)
  // Capítulo 9 — 2_linkeo.tex
  'teoria-9-0': { proof: 108, env: 'proposicion', at: 103 },  // p ∧ (q ∨ r) ⊢ (p ∧ q) ∨ (p ∧ r)
  'teoria-9-1': { proof: 162, env: 'proposicion', at: 158 },  // p → q ⊣⊢ ¬q → ¬p
};

/** Entornos que comparten el contador «teorema» (\newtheorem{…}[teorema]{…}); se comprueba abajo contra el preámbulo. */
const KINDS = { teorema: 'Teorema', lema: 'Lema', corolario: 'Corolario', proposicion: 'Proposición', definicion: 'Definición', ejemplo: 'Ejemplo', nota: 'Nota' };

// ── Numeración real de LaTeX: main.aux (igual que import-thesis-proofs.mjs) ──
const aux = readFileSync(resolve(thesis, 'documento/main.aux'), 'utf8');
const allRefs = {};
for (const m of aux.matchAll(/\\newlabel\{([^}]+)\}\{\{/g)) {
  allRefs[m[1]] = group(aux, m.index + m[0].length - 1)[0].replace(/^\{([\s\S]*)\}$/, '$1');
}
for (const m of aux.matchAll(/\\bibcite\{([^}]+)\}\{/g)) {
  const body = group(aux, m.index + m[0].length - 1)[0];
  const first = body.indexOf('{');
  const [author, end] = group(body, first);
  const [, end2] = group(body, end);
  const [year] = group(body, end2);
  const when = year.replace(/\\APACyear\s*/g, '').replace(/[{}]/g, '').replace(/\\bibnodate\s*/g, 's. f.')
    .replace(/\s*\\APACexlab\s*\\BCntND\s*(\d+)/g, (_, n) => `-${String.fromCharCode(96 + Number(n))}`).trim();
  allRefs[`cite:${m[1]}`] = author.replace(/\\BBA\{\}/g, 'y').replace(/\\ /g, ' ').replace(/[{}]/g, '') + ', ' + when;
}
// Solo se guardan las referencias que estas demostraciones usan de verdad.
const used = new Set();
const refs = new Proxy(allRefs, {
  has: (target, key) => key in target,
  get: (target, key) => { if (typeof key === 'string' && key in target) used.add(key); return target[key]; },
});

// ── El contador «teorema» se reinicia por capítulo y lo comparten los siete entornos ──
const preamble = git('show', `${commit}:documento/paquetes_y_comandos_usuario.tex`);
if (!/\\newtheorem\{teorema\}\{Teorema\}\[chapter\]/.test(preamble)) throw Error('The teorema counter is no longer reset per chapter');
for (const [env, kind] of Object.entries(KINDS)) {
  if (env !== 'teorema' && !preamble.includes(`\\newtheorem{${env}}[teorema]{${kind}}`)) throw Error(`\\newtheorem{${env}} no longer shares the teorema counter`);
}
if ([...preamble.matchAll(/\\newtheorem\{/g)].length !== Object.keys(KINDS).length) throw Error('The preamble defines other theorem-like environments');
// Los capítulos se numeran en el orden de capitulos.tex; el archivo de cada uno debe ser el primero que incluye.
const chapters = git('show', `${commit}:documento/capitulos.tex`).replace(/(?<!\\)%[^\n]*/g, '');
const inputs = [...chapters.matchAll(/\\chapter\{[\s\S]*?\\input\{([^}]+)\}/g)].map(m => `documento/${m[1]}`);
const firstChapter = Math.min(...Object.values(THESIS_THEORY_FILES)) - inputs.indexOf(Object.keys(THESIS_THEORY_FILES)[0]);
for (const [path, chapter] of Object.entries(THESIS_THEORY_FILES)) {
  if (inputs.indexOf(path) + firstChapter !== chapter) throw Error(`${path} is no longer chapter ${chapter}`);
}

const links = buildThesisLinks(root);
const lineOf = (source, offset) => source.slice(0, offset).split('\n').length;
const offsetOfLine = (source, line) => { let offset = 0; for (let n = 1; n < line; n++) offset = source.indexOf('\n', offset) + 1; return offset; };
/** Título de un entorno o encabezado: una sola línea de prosa con matemática, ya en HTML ('' si no hay). */
function title(tex) {
  const blocks = tex ? renderTheory(tex, refs, links) : [];
  if (blocks.length > 1 || blocks[0]?.depth || blocks[0]?.marker) throw Error(`Title is not a single line: ${tex}`);
  return blocks[0]?.html ?? '';
}
/** Recorta espacios y devuelve el texto con sus líneas inicial y final. */
function cut(source, start, end) {
  const raw = source.slice(start, end), tex = raw.trim();
  if (!tex) throw Error('Empty fragment');
  const first = start + raw.indexOf(tex);
  return { tex, startLine: lineOf(source, first), endLine: lineOf(source, first + tex.length - 1) };
}

const sourceHashes = {}, proofs = {}, validated = [];
for (const [path, chapter] of Object.entries(THESIS_THEORY_FILES)) {
  const source = git('show', `${commit}:${path}`);
  sourceHashes[path] = sha256(source);
  // Los comentarios se borran conservando las posiciones, para no contar entornos comentados.
  const visible = source.replace(/(?<!\\)%[^\n]*/g, m => ' '.repeat(m.length));
  if (/\\begin\{(comment|foundationreservada|kripkereservada)\}|\\setcounter\{teorema\}|\\chapter\b/.test(visible)) throw Error(`${path}: excluded material or counter changes need a new numbering replay`);

  // Reproducción del contador: cada entorno numerado, en orden de aparición.
  const environments = [];
  for (const m of visible.matchAll(/\\begin\{(teorema|lema|corolario|proposicion|definicion|ejemplo|nota)\}/g)) {
    let bodyStart = m.index + m[0].length, title = '';
    if (visible[bodyStart] === '[') {
      // El título opcional puede contener corchetes dentro de matemática o de llaves.
      let depth = 0, i = bodyStart + 1;
      for (; i < visible.length; i++) {
        if (visible[i] === '\\') { i++; continue; }
        if (visible[i] === '{') depth++; else if (visible[i] === '}') depth--;
        else if (visible[i] === ']' && depth === 0) break;
      }
      title = source.slice(bodyStart + 1, i).trim(); bodyStart = i + 1;
    }
    const close = visible.indexOf(`\\end{${m[1]}}`, bodyStart);
    if (close < 0) throw Error(`${path}: unclosed ${m[1]}`);
    // Una \label inicial no es texto del enunciado: el cuerpo empieza después de ella.
    const labelled = visible.slice(bodyStart).match(/^\s*\\label\{([^}]+)\}/);
    const label = labelled?.[1];
    if (labelled) bodyStart += labelled[0].length;
    const number = `${chapter}.${environments.length + 1}`;
    environments.push({ env: m[1], kind: KINDS[m[1]], number, title, begin: m.index, line: lineOf(source, m.index), bodyStart, close, label });
    // Validación: todo entorno etiquetado debe tener en main.aux el número reproducido.
    if (label) {
      if (allRefs[label] === undefined) throw Error(`${path}: \\label{${label}} is missing from main.aux; recompile the thesis`);
      if (allRefs[label] !== number) throw Error(`${path}: counter replay gives ${number} for ${label}, main.aux says ${allRefs[label]}`);
      validated.push(label);
    }
  }

  const begins = [...visible.matchAll(/\\begin\{demostracion\}/g)];
  begins.forEach((m, index) => {
    const id = `teoria-${chapter}-${index}`;
    const locator = LOCATORS[id];
    try {
      if (!locator) throw Error('No statement locator');
      if (lineOf(source, m.index) !== locator.proof) throw Error(`\\begin{demostracion} moved from line ${locator.proof} to ${lineOf(source, m.index)}; revise LOCATORS`);
      const end = visible.indexOf('\\end{demostracion}', m.index);
      if (end < 0 || (begins[index + 1] && begins[index + 1].index < end)) throw Error('Unclosed proof');
      const proof = cut(source, m.index + m[0].length, end);
      const environmentAt = line => {
        const found = environments.find(e => e.line === line);
        if (!found) throw Error(`No numbered environment begins at line ${line}; revise LOCATORS`);
        return found;
      };
      let statement;
      if (locator.env) {
        const e = environmentAt(locator.at);
        if (e.env !== locator.env) throw Error(`Line ${locator.at} begins ${e.env}, not ${locator.env}`);
        const nested = m.index > e.bodyStart && m.index < e.close;
        if (!nested && visible.slice(e.close + `\\end{${e.env}}`.length, m.index).trim()) throw Error('There is text between the statement and its proof; revise LOCATORS');
        const body = cut(source, e.bodyStart, nested ? m.index : e.close);
        statement = { kind: e.kind, number: e.number, title: title(e.title), ...body };
      } else {
        const lines = source.split('\n');
        const heading = lines[locator.heading - 1].match(/^\s*\\subsubsection\*\{(.*)\}\s*$/)?.[1];
        if (!heading) throw Error(`Line ${locator.heading} is not a \\subsubsection* heading`);
        const parent = environmentAt(locator.within);
        const pieces = locator.ranges.map(([from, to]) => {
          const start = offsetOfLine(source, from), stop = offsetOfLine(source, to + 1);
          if (!(parent.bodyStart <= start && stop <= m.index)) throw Error('Statement range lies outside its environment or after the proof');
          // Los comentarios de la derivación no son texto de la tesis impresa, pero se conservan: el renderizador los omite.
          return cut(source, start, stop);
        });
        const derivations = pieces.filter(piece => piece.tex.includes('\\begin{flagderiv}')).length;
        if (derivations !== 1) throw Error('A «Derivación» statement must contain exactly one flagderiv');
        statement = { kind: 'Derivación', number: null, title: title(heading),
          startLine: pieces[0].startLine, endLine: pieces.at(-1).endLine, tex: pieces.map(piece => piece.tex).join('\n\n'),
          ranges: pieces.map(piece => [piece.startLine, piece.endLine]),
          within: { kind: parent.kind, number: parent.number, title: title(parent.title) } };
      }
      const { kind, number, title: titleHtml, startLine, endLine, tex, ...rest } = statement;
      proofs[id] = { id, chapter, path, startLine: proof.startLine, endLine: proof.endLine, tex: proof.tex, sha256: sha256(proof.tex),
        blocks: renderTheory(proof.tex, refs, links),
        statement: { kind, number, title: titleHtml, startLine, endLine, tex, sha256: sha256(tex), blocks: renderTheory(tex, refs, links), ...rest } };
    } catch (error) { throw Error(`${id}: ${error.message}`, { cause: error }); }
  });
  const expected = Object.keys(LOCATORS).filter(id => id.startsWith(`teoria-${chapter}-`)).length;
  if (begins.length !== expected) throw Error(`${path}: ${begins.length} proofs, ${expected} locators`);
}
// La reproducción debe quedar anclada por resultados etiquetados de los tres capítulos.
for (const [label, number] of [['thm:church_rosser', '7.37'], ['cor:cr_conversion', '7.43'], ['ej:distributividad', '9.6'], ['ejemplo:derivacion_identidad_polimorfica', '8.5']]) {
  if (!validated.includes(label) || allRefs[label] !== number) throw Error(`Numbering anchor ${label} = ${number} was not confirmed`);
}

// Segunda comprobación, solo informativa: los números que las lecciones copian de la tesis.
const lessons = {};
const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.mdx') ? [join(dir, e.name)] : []);
for (const file of walk(resolve(root, 'src/content/modulos'))) {
  for (const m of readFileSync(file, 'utf8').matchAll(/<(Teorema|Lema|Corolario|Proposicion|Definicion|Ejemplo|Nota)\b[^>]*?\bnum="([^"]+)"/g)) (lessons[m[2]] ??= []).push(m[1]);
}
const plain = kind => kind.normalize('NFD').replace(/\p{M}/gu, '');
const disagreements = Object.values(proofs).map(p => p.statement.within ?? p.statement)
  .filter(s => s.number && lessons[s.number] && !lessons[s.number].includes(plain(s.kind)))
  .map(s => `${s.kind} ${s.number} (lecciones: ${lessons[s.number].join(', ')} ${s.number})`);

writeFileSync(resolve(root, 'src/data/explorador/generated/thesis-theory.json'), JSON.stringify({
  schemaVersion: 1, commit, sourceHashes,
  refs: Object.fromEntries([...used].sort().map(key => [key, allRefs[key]])),
  proofs,
}, null, 2) + '\n');
console.log(`Imported ${Object.keys(proofs).length} verbatim theory proofs from ${commit.slice(0, 7)}; numbering validated against ${validated.length} labelled environments in main.aux.`);
if (disagreements.length) console.warn(`Lessons carry a different number for: ${[...new Set(disagreements)].join('; ')}`);
