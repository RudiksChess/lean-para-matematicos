/**
 * Comprobación sin red ni repositorio de la tesis de
 * src/data/explorador/generated/thesis-theory.json: esquema, huellas del TeX de
 * cada demostración y enunciado, y que el HTML guardado es exactamente el que
 * produce hoy el renderizador (sin errores de KaTeX).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { sha256 } from './explorer-contract.mjs';
import { renderTheory, THESIS_THEORY_FILES } from './thesis-renderer.mjs';
import { buildThesisLinks } from './thesis-links.mjs';

const root = resolve(import.meta.dirname, '..');
const read = name => JSON.parse(readFileSync(resolve(root, 'src/data/explorador/generated', name), 'utf8'));
const data = read('thesis-theory.json');
const links = buildThesisLinks(root);
const assert = (condition, message) => { if (!condition) throw Error(message); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

assert(data.schemaVersion === 1, 'Unknown thesis-theory schema');
assert(same(Object.keys(data).sort(), ['commit', 'proofs', 'refs', 'schemaVersion', 'sourceHashes']), 'Unexpected top-level fields (whole chapter sources must not be embedded)');
assert(/^[a-f0-9]{40}$/.test(data.commit), 'Invalid thesis commit');
assert(data.commit === read('thesis-proofs.json').commit && data.commit === read('sources.json').thesis.commit, 'Theory proofs and the other thesis imports refer to different thesis commits');
assert(same(Object.keys(data.sourceHashes).sort(), Object.keys(THESIS_THEORY_FILES).sort()), 'Theory source files differ from chapters 7, 8 and 9');
assert(Object.values(data.sourceHashes).every(hash => /^[a-f0-9]{64}$/.test(hash)), 'Invalid source hash');

// 9 + 5 + 2 demostraciones, numeradas desde 0 dentro de cada capítulo.
const expectedIds = Object.entries({ 7: 9, 8: 5, 9: 2 }).flatMap(([chapter, count]) => Array.from({ length: count }, (_, n) => `teoria-${chapter}-${n}`));
assert(same(Object.keys(data.proofs).sort(), [...expectedIds].sort()) && expectedIds.length === 16, 'Expected exactly the 16 theory proofs');

const KINDS = ['Lema', 'Teorema', 'Proposición', 'Corolario', 'Ejemplo', 'Definición', 'Nota', 'Derivación'];
const blocksOk = blocks => Array.isArray(blocks) && blocks.length > 0 && blocks.every(b =>
  typeof b.html === 'string' && b.html && !b.html.includes('katex-error') && Number.isInteger(b.depth) && b.depth >= 0 && typeof b.marker === 'string');
const linesOk = x => Number.isInteger(x.startLine) && Number.isInteger(x.endLine) && x.startLine >= 1 && x.endLine >= x.startLine;
const used = new Set();
const refs = new Proxy(data.refs, { get: (target, key) => { if (typeof key === 'string' && key in target) used.add(key); return target[key]; } });
const numbers = new Map();

for (const [id, proof] of Object.entries(data.proofs)) {
  const fail = message => { throw Error(`${id}: ${message}`); };
  const [, chapter] = id.match(/^teoria-(\d+)-(\d+)$/);
  if (proof.id !== id || proof.chapter !== Number(chapter) || THESIS_THEORY_FILES[proof.path] !== proof.chapter) fail('id, chapter and path disagree');
  if (!linesOk(proof) || !proof.tex.trim() || proof.tex !== proof.tex.trim()) fail('invalid proof range or text');
  if (/\\(begin|end)\{demostracion\}/.test(proof.tex)) fail('proof text crosses a demostracion boundary');
  if (proof.endLine - proof.startLine !== proof.tex.split('\n').length - 1) fail('line range does not match the proof text');
  if (sha256(proof.tex) !== proof.sha256) fail('rewritten proof text');
  if (!blocksOk(proof.blocks)) fail('invalid proof blocks');
  if (!same(renderTheory(proof.tex, refs, links), proof.blocks)) fail('rendered proof drift');

  const s = proof.statement;
  if (!s || !KINDS.includes(s.kind) || typeof s.title !== 'string' || s.title.includes('katex-error')) fail('invalid statement header');
  if (!linesOk(s) || s.endLine >= proof.startLine) fail('the statement must precede its proof');
  if (!s.tex.trim() || sha256(s.tex) !== s.sha256) fail('rewritten statement text');
  if (!blocksOk(s.blocks) || !same(renderTheory(s.tex, refs, links), s.blocks)) fail('rendered statement drift');
  if (s.kind === 'Derivación') {
    // Prosa más derivación de banderas dentro de un entorno numerado: sin número propio.
    if (s.number !== null || !s.tex.includes('\\begin{flagderiv}') || !s.blocks.some(b => b.html.includes('class="banderas"'))) fail('a «Derivación» is an unnumbered flag derivation');
    if (!s.within || !KINDS.includes(s.within.kind) || !new RegExp(`^${chapter}\\.\\d+$`).test(s.within.number)) fail('a «Derivación» records the numbered environment that contains it');
    if (!Array.isArray(s.ranges) || s.ranges[0][0] !== s.startLine || s.ranges.at(-1)[1] !== s.endLine) fail('invalid statement ranges');
    if (s.ranges.reduce((n, [from, to]) => n + to - from + 1, 0) + s.ranges.length - 1 !== s.tex.split('\n').length) fail('statement ranges do not match the statement text');
  } else {
    if (typeof s.number !== 'string' || !new RegExp(`^${chapter}\\.[1-9]\\d*$`).test(s.number)) fail('invalid statement number');
    if (s.endLine - s.startLine !== s.tex.split('\n').length - 1) fail('line range does not match the statement text');
    // Un mismo enunciado numerado no puede tener dos demostraciones.
    if (numbers.has(s.number)) fail(`statement ${s.number} is already proved by ${numbers.get(s.number)}`);
    numbers.set(s.number, id);
  }
}
// Las demostraciones de un capítulo aparecen en orden y sin solaparse.
for (const chapter of [7, 8, 9]) {
  const ordered = expectedIds.filter(id => id.startsWith(`teoria-${chapter}-`)).map(id => data.proofs[id]);
  ordered.forEach((proof, n) => { if (n && proof.startLine <= ordered[n - 1].endLine) throw Error(`${proof.id}: proofs out of order`); });
}
// La numeración de los enunciados crece con la posición en el archivo.
for (const chapter of [7, 8, 9]) {
  const order = [...numbers].filter(([number]) => number.startsWith(`${chapter}.`)).map(([number, id]) => [Number(number.split('.')[1]), data.proofs[id].startLine]);
  order.forEach(([number, line], n) => { if (n && (number <= order[n - 1][0] || line <= order[n - 1][1])) throw Error(`Chapter ${chapter}: statement numbers are not increasing`); });
}
assert(same([...used].sort(), Object.keys(data.refs).sort()), 'Stored references differ from the ones the texts use');
console.log(`Verified ${Object.keys(data.proofs).length} verbatim theory proofs (${data.commit.slice(0, 7)}).`);
