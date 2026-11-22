/**
 * Comprobación sin red ni Lean de src/data/explorador/generated/theory-lean.json:
 * esquema, correspondencia exacta con el catálogo editorial (teoria-lean.ts) y
 * con las demostraciones importadas (thesis-theory.json), y que ningún teorema
 * depende de axiomas fuera de los tres estándar. Con `--remote` descarga los
 * módulos del commit público fijado y comprueba su huella y cada recorte.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { sha256 } from './explorer-contract.mjs';
import { loadTheoryLeanCatalog, leanDeclarations } from './theory-lean-contract.mjs';

const root = resolve(import.meta.dirname, '..');
const read = name => JSON.parse(readFileSync(resolve(root, 'src/data/explorador/generated', name), 'utf8'));
const data = read('theory-lean.json');
const assert = (condition, message) => { if (!condition) throw Error(message); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const STANDARD = ['propext', 'Classical.choice', 'Quot.sound'];

assert(data.schemaVersion === 1, 'Unknown theory-lean schema');
assert(/^[a-f0-9]{40}$/.test(data.commit), 'Invalid Lean commit');
assert(data.repository === read('sources.json').lean.repository, 'Theory Lean comes from a different repository than the other pins');
const catalog = loadTheoryLeanCatalog(root);
assert(same(catalog.map(e => e.id).sort(), Object.keys(data.proofs).sort()), 'Catalog and imported Lean list different proofs');
assert(same(Object.keys(data.proofs).sort(), Object.keys(read('thesis-theory.json').proofs).sort()), 'Imported Lean and thesis-theory.json list different proofs');
let theorems = 0;
for (const entry of catalog) {
  const proof = data.proofs[entry.id];
  assert(proof.path === entry.modulo && data.files[proof.path], `${entry.id}: module mismatch`);
  const expected = [...entry.principal.map(n => [n, 'principal']), ...entry.pasos.map(n => [n, 'paso']), ...entry.definiciones.map(n => [n, 'definicion'])];
  assert(same(proof.declarations.map(d => [d.name, d.role]), expected), `${entry.id}: declarations differ from the catalog`);
  assert(entry.principal.length > 0, `${entry.id}: no main theorem`);
  for (const d of proof.declarations) {
    assert(d.fullName === `${data.files[proof.path].namespace}.${d.name}`, `${entry.id}: bad full name ${d.fullName}`);
    assert(d.code.split('\n').length === d.endLine - d.startLine + 1 && d.code.trim(), `${entry.id}: bad excerpt for ${d.name}`);
    assert(!/\b(sorry|admit|native_decide)\b/.test(d.code.replace(/--.*$/gm, '').replace(/\/-[\s\S]*?-\//g, '')), `${entry.id}: ${d.name} is not a complete proof`);
    const theorem = d.keyword === 'theorem' || d.keyword === 'lemma';
    assert(theorem === Array.isArray(d.axioms), `${entry.id}: ${d.name} must ${theorem ? '' : 'not '}carry Lean's axiom output`);
    if (theorem) { theorems++; assert(d.axioms.every(a => STANDARD.includes(a)), `${entry.id}: ${d.name} depends on non-standard axioms`); }
    if (d.role === 'principal') assert(theorem, `${entry.id}: main declaration ${d.name} is not a theorem`);
  }
}
if (process.argv.includes('--remote')) {
  for (const [path, pinned] of Object.entries(data.files)) {
    const response = await fetch(`https://raw.githubusercontent.com/${data.repository}/${data.commit}/${path}`);
    const file = await response.text();
    assert(response.ok && sha256(file) === pinned.sha256, `Pinned Lean module does not match: ${path}`);
    const declarations = leanDeclarations(file);
    for (const proof of Object.values(data.proofs)) if (proof.path === path) for (const d of proof.declarations) {
      assert(declarations[d.name]?.code === d.code && declarations[d.name].startLine === d.startLine, `Excerpt differs from the pinned source: ${d.fullName}`);
    }
  }
}
console.log(`Verified Lean for ${catalog.length} theory proofs: ${theorems} theorem excerpts, standard axioms only (${data.commit.slice(0, 7)}).`);
