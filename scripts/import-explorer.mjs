#!/usr/bin/env node
/** Explicit, local source update. Review the resulting diff before committing. */
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { resolve, relative, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { sha256, validateProofDocument } from './explorer-contract.mjs';

const root = resolve(import.meta.dirname, '..');
const [leanArg, thesisArg, thesisRef = 'HEAD', leanRef = 'HEAD'] = process.argv.slice(2);
if (!leanArg || !thesisArg) throw new Error('Usage: npm run explorer:import -- /absolute/lean_execution /absolute/tesis-mate [thesisRef] [leanRef]');
const lean = resolve(leanArg), thesis = resolve(thesisArg);
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
// The Lean artifact is read at an explicit revision so that a thesis-only
// update can keep the published Lean pins untouched.
const leanCommit = git(lean, 'rev-parse', leanRef).trim();
const raw = git(lean, 'show', `${leanCommit}:artifacts/explorer/proofs.json`);
const doc = validateProofDocument(JSON.parse(raw));
const thesisCommit = git(thesis, 'rev-parse', thesisRef).trim();
const sourceFiles = {};
for (const proof of doc.proofs) {
  const s = proof.source;
  const original = git(lean, 'show', `${s.commit}:${s.path}`);
  if (sha256(original) !== s.sha256) throw new Error(`Source hash mismatch: ${s.path}`);
  const excerpt = original.split('\n').slice(s.startLine - 1, s.endLine).join('\n');
  if (excerpt.trimEnd() !== s.code.trimEnd()) throw new Error(`Source excerpt mismatch: ${proof.id}`);
  sourceFiles[s.path] = { commit: s.commit, sha256: s.sha256 };
}
const thesisFiles = git(thesis, 'ls-tree', '-r', '--name-only', thesisCommit, 'documento')
  .trim().split('\n').filter(path => /\.(tex|bib)$/.test(path));
const thesisHashes = Object.fromEntries(thesisFiles.map(path => {
  const committed = git(thesis, 'show', `${thesisCommit}:${path}`);
  if (committed !== readFileSync(join(thesis, path), 'utf8')) throw new Error(`Uncommitted thesis source: ${path}`);
  return [path, sha256(committed)];
}));
for (const path of ['documento/capitulos/4_practica.tex', 'documento/capitulos/5_practica.tex', 'documento/capitulos/apendice_correccion.tex']) {
  if (!thesisHashes[path]) throw new Error(`The thesis revision lacks ${path}`);
}
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    if (entry.name === 'generated') return [];
    return entry.isDirectory() ? files(path) : [path];
  });
}
const editorialPaths = [
  ...files(join(root, 'src/data/explorador')),
  ...files(join(root, 'src/content/modulos')),
  ...['glosario.ts', 'referencias.ts', 'simbolos.ts', 'reglas.ts'].map(p => join(root, 'src/data', p)),
];
const editorial = Object.fromEntries(editorialPaths.map(path => [relative(root, path), sha256(readFileSync(path))]));
const dir = join(root, 'src/data/explorador/generated');
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'proofs.json'), raw);
writeFileSync(join(dir, 'sources.json'), JSON.stringify({
  schemaVersion: 1,
  artifactSha256: sha256(raw),
  lean: { repository: 'RudiksChess/lean_execution', artifactCommit: leanCommit, files: sourceFiles },
  thesis: { repository: 'RudiksChess/tesis-mate', commit: thesisCommit, files: thesisHashes },
  editorial,
}, null, 2) + '\n');
console.log(`Imported ${doc.proofs.length} real Lean declarations (${leanCommit.slice(0, 7)}) against thesis ${thesisCommit.slice(0, 7)}; review ${editorialPaths.length} editorial hashes before committing.`);
