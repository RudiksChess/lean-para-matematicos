#!/usr/bin/env node
/**
 * Importa el texto verbatim de las definiciones, notas y preliminares de la
 * tesis (catálogo en src/data/explorador/definiciones.ts) y la declaración Lean
 * fijada de cada una, a src/data/explorador/generated/thesis-definitions.json.
 *
 *   node scripts/import-thesis-definitions.mjs /ruta/tesis-mate <commitTesis> /ruta/lean_execution
 *
 * Las fuentes Lean se leen en el commit fijado por sources.json para cada módulo;
 * el texto de la tesis se toma de thesis-proofs.json (misma revisión), de modo que
 * ambos archivos generados describen el mismo commit.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { sha256 } from './explorer-contract.mjs';
import { renderThesis, group } from './thesis-renderer.mjs';
import { loadDefinitionCatalog, cutFragment, leanExcerpt } from './thesis-definitions-contract.mjs';
import { buildThesisLinks } from './thesis-links.mjs';

const root = resolve(import.meta.dirname, '..');
const [thesis, ref, lean] = process.argv.slice(2);
if (!thesis || !lean) throw Error('Usage: node scripts/import-thesis-definitions.mjs /path/to/tesis-mate <commit> /path/to/lean_execution');
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const commit = git(thesis, 'rev-parse', ref ?? 'origin/main').trim();
const proofs = JSON.parse(readFileSync(resolve(root, 'src/data/explorador/generated/thesis-proofs.json'), 'utf8'));
if (proofs.commit !== commit) throw Error(`thesis-proofs.json is at ${proofs.commit.slice(0, 7)}, not ${commit.slice(0, 7)}; import the proofs first`);
const sources = JSON.parse(readFileSync(resolve(root, 'src/data/explorador/generated/sources.json'), 'utf8'));
// Modules without exported proof states (Syntax.lean) use the revision pinned for the lesson listings.
const snippets = JSON.parse(readFileSync(resolve(root, 'docs/lean-snippets.json'), 'utf8'));
const catalog = loadDefinitionCatalog(root);
const links = buildThesisLinks(root);
const entries = {};
for (const entry of catalog) {
  const source = proofs.sources[entry.path];
  if (!source) throw Error(`${entry.id}: thesis file ${entry.path} is not imported`);
  const cut = cutFragment(source, entry.texto);
  let leanCode;
  if (entry.lean) {
    const pinned = sources.lean.files[entry.lean.path];
    const leanCommit = pinned?.commit ?? snippets.source.revision;
    const file = git(lean, 'show', `${leanCommit}:${entry.lean.path}`);
    if (pinned && sha256(file) !== pinned.sha256) throw Error(`${entry.id}: Lean source hash mismatch for ${entry.lean.path}`);
    leanCode = { path: entry.lean.path, anchor: entry.lean.anchor, commit: leanCommit, sha256: sha256(file), code: leanExcerpt(file, entry.lean.anchor) };
  }
  try {
    entries[entry.id] = { path: entry.path, startLine: source.slice(0, cut.start).split('\n').length, endLine: source.slice(0, cut.end).split('\n').length,
      tex: cut.tex, sha256: sha256(cut.tex), blocks: renderThesis(cut.tex, proofs.refs, links), lean: leanCode };
  } catch (error) { throw Error(`${entry.id}: ${error.message}`, { cause: error }); }
}
writeFileSync(resolve(root, 'src/data/explorador/generated/thesis-definitions.json'), JSON.stringify({ schemaVersion: 1, commit, entries }, null, 2) + '\n');
console.log(`Imported ${Object.keys(entries).length} verbatim thesis definitions and notes from ${commit.slice(0, 7)}`);
void group;
