#!/usr/bin/env node
/**
 * Importa la formalización Lean de las demostraciones de los capítulos
 * teóricos (catálogo en src/data/explorador/teoria-lean.ts) a
 * src/data/explorador/generated/theory-lean.json:
 *
 *   node scripts/import-theory-lean.mjs /ruta/lean_execution <commitFuentes> <commitArtefacto>
 *
 * - El código de cada declaración se recorta del módulo en el commit indicado
 *   (por defecto origin/main) y se fija con la huella del archivo.
 * - Los axiomas no se escriben a mano: se ejecuta `#print axioms` en ese
 *   checkout (que debe estar en el mismo árbol y tener `Thesis.Teoria`
 *   compilado con `lake build Thesis.Teoria`) y se guarda la salida de Lean.
 * - Los estados de prueba se toman de `artifacts/explorer/theory.json` en
 *   <commitArtefacto> (generado por `make proof-explorer-theory`), que debe
 *   fijar esas mismas fuentes; no se editan ni se completan a mano.
 */
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { sha256 } from './explorer-contract.mjs';
import { loadTheoryLeanCatalog, leanDeclarations, moduleNamespace } from './theory-lean-contract.mjs';

const root = resolve(import.meta.dirname, '..');
const [lean, ref, artifactRef] = process.argv.slice(2);
if (!lean || !ref || !artifactRef) throw Error('Usage: node scripts/import-theory-lean.mjs /path/to/lean_execution <sourceCommit> <artifactCommit>');
const git = (...args) => execFileSync('git', args, { cwd: lean, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const commit = git('rev-parse', ref).trim();
const artifactCommit = git('rev-parse', artifactRef).trim();
const ARTIFACT = 'artifacts/explorer/theory.json';
const artifactRaw = git('show', `${artifactCommit}:${ARTIFACT}`);
const artifact = JSON.parse(artifactRaw);
if (artifact.provenance.repositoryCommit !== commit) throw Error(`The artifact pins ${artifact.provenance.repositoryCommit.slice(0, 7)}, not ${commit.slice(0, 7)}`);
const exported = Object.fromEntries(artifact.proofs.map(p => [p.declaration, p]));
const catalog = loadTheoryLeanCatalog(root);
const theory = JSON.parse(readFileSync(resolve(root, 'src/data/explorador/generated/thesis-theory.json'), 'utf8'));
const ids = Object.keys(theory.proofs).sort();
if (JSON.stringify(catalog.map(e => e.id).sort()) !== JSON.stringify(ids)) throw Error('teoria-lean.ts and thesis-theory.json list different proofs');

// Los axiomas se leen de la compilación local: el árbol de trabajo debe coincidir con el commit fijado.
const paths = [...new Set(catalog.map(e => e.modulo))].sort();
for (const path of paths) {
  if (sha256(readFileSync(resolve(lean, path), 'utf8')) !== sha256(git('show', `${commit}:${path}`))) throw Error(`${path}: the working tree differs from ${commit.slice(0, 7)}; check out that commit before importing`);
}
const files = {}; const declarations = {};
for (const path of paths) {
  const file = git('show', `${commit}:${path}`);
  const namespace = moduleNamespace(file);
  if (!namespace) throw Error(`${path}: no module namespace`);
  files[path] = { sha256: sha256(file), namespace, lines: file.split('\n').length };
  declarations[path] = leanDeclarations(file);
}
const find = (entry, name) => {
  const found = declarations[entry.modulo][name];
  if (!found) throw Error(`${entry.id}: ${entry.modulo} has no declaration ${name}`);
  return found;
};
// Una sola ejecución de Lean para todos los teoremas citados.
const isTheorem = d => d.keyword === 'theorem' || d.keyword === 'lemma';
const audited = [...new Set(catalog.flatMap(entry => [...entry.principal, ...entry.pasos].map(name => find(entry, name)).filter(isTheorem)
  .map(d => `${files[entry.modulo].namespace}.${d.name}`)))];
const scratch = mkdtempSync(join(tmpdir(), 'theory-lean-'));
let transcript;
try {
  const audit = join(scratch, 'Auditoria.lean');
  writeFileSync(audit, `import Thesis.Teoria\n${audited.map(name => `#print axioms ${name}`).join('\n')}\n`);
  transcript = execFileSync('lake', ['env', 'lean', audit], { cwd: lean, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
} finally { rmSync(scratch, { recursive: true, force: true }); }
const axioms = {};
for (const line of transcript.split('\n')) {
  const none = line.match(/^'([^']+)' does not depend on any axioms$/);
  const some = line.match(/^'([^']+)' depends on axioms: \[([^\]]*)\]$/);
  if (none) axioms[none[1]] = [];
  else if (some) axioms[some[1]] = some[2].split(',').map(s => s.trim()).filter(Boolean);
  else if (line.trim()) throw Error(`Unexpected Lean output: ${line}`);
}
const forbidden = Object.entries(axioms).filter(([, list]) => list.some(a => !['propext', 'Classical.choice', 'Quot.sound'].includes(a)));
if (forbidden.length) throw Error(`Non-standard axioms (sorry or postulates): ${JSON.stringify(forbidden)}`);

const proofs = {};
for (const entry of catalog) {
  const namespace = files[entry.modulo].namespace;
  const pick = role => name => {
    const d = find(entry, name); const fullName = `${namespace}.${d.name}`;
    if (isTheorem(d) && !(fullName in axioms)) throw Error(`${entry.id}: Lean printed no axioms for ${fullName}`);
    let steps;
    if (isTheorem(d)) {
      // Estados reales del elaborador: el artefacto debe describir exactamente este recorte.
      const states = exported[fullName];
      if (!states) throw Error(`${entry.id}: the artifact has no states for ${fullName}`);
      if (states.source.sha256 !== files[entry.modulo].sha256 || states.source.startLine !== d.startLine || states.source.endLine !== d.endLine) throw Error(`${entry.id}: the artifact describes another revision of ${fullName}`);
      steps = states.steps.map(({ id, kind, label, startLine, endLine, before, after }) => ({ id, kind, label, startLine, endLine, before, after }));
    }
    return { name: d.name, fullName, role, keyword: d.keyword, startLine: d.startLine, endLine: d.endLine, code: d.code, ...(isTheorem(d) ? { axioms: axioms[fullName], steps } : {}) };
  };
  proofs[entry.id] = { path: entry.modulo, declarations: [...entry.principal.map(pick('principal')), ...entry.pasos.map(pick('paso')), ...entry.definiciones.map(pick('definicion'))] };
}
writeFileSync(resolve(root, 'src/data/explorador/generated/theory-lean.json'), JSON.stringify({
  schemaVersion: 2, repository: 'RudiksChess/lean_execution', commit,
  states: { path: ARTIFACT, commit: artifactCommit, sha256: sha256(artifactRaw), subversoRevision: artifact.provenance.subversoRevision }, leanVersion: git('show', `${commit}:lean-toolchain`).trim().replace(/^.*:v?/, ''), files, proofs,
}, null, 2) + '\n');
console.log(`Imported Lean for ${catalog.length} theory proofs (${audited.length} audited theorems) from ${commit.slice(0, 7)}`);
