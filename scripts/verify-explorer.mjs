#!/usr/bin/env node
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, join, relative } from 'node:path';
import { sha256, validateProofDocument } from './explorer-contract.mjs';

const root = resolve(import.meta.dirname, '..');
const dir = join(root, 'src/data/explorador/generated');
const raw = readFileSync(join(dir, 'proofs.json'), 'utf8');
const sources = JSON.parse(readFileSync(join(dir, 'sources.json'), 'utf8'));
const doc = validateProofDocument(JSON.parse(raw));
if (sources.artifactSha256 !== sha256(raw)) throw new Error('Generated artifact changed without source review');
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(e => e.name === 'generated' ? []
    : e.isDirectory() ? files(join(dir, e.name)) : [relative(root, join(dir, e.name))]);
}
const editorialPaths = [...files(join(root, 'src/data/explorador')), ...files(join(root, 'src/content/modulos')),
  ...['glosario.ts', 'referencias.ts', 'simbolos.ts', 'reglas.ts'].map(p => `src/data/${p}`)].sort();
if (JSON.stringify(editorialPaths) !== JSON.stringify(Object.keys(sources.editorial).sort())) throw new Error('New/removed editorial files require source review');
for (const [path, hash] of Object.entries(sources.editorial)) {
  if (sha256(readFileSync(join(root, path))) !== hash) throw new Error(`Editorial/source correspondence requires review: ${path}`);
}
for (const proof of doc.proofs) {
  const pinned = sources.lean.files[proof.source.path];
  if (pinned?.commit !== proof.source.commit || pinned.sha256 !== proof.source.sha256) throw new Error(`Source pin mismatch: ${proof.id}`);
}
if (process.argv.includes('--remote')) {
  const url = `https://raw.githubusercontent.com/${sources.lean.repository}/${sources.lean.artifactCommit}/artifacts/explorer/proofs.json`;
  const response = await fetch(url);
  if (!response.ok || sha256(await response.text()) !== sources.artifactSha256) throw new Error('Pinned public Lean artifact does not match');
  for (const [path, entry] of Object.entries(sources.lean.files)) {
    const res = await fetch(`https://raw.githubusercontent.com/${sources.lean.repository}/${entry.commit}/${path}`);
    if (!res.ok || sha256(await res.text()) !== entry.sha256) throw new Error(`Pinned Lean module does not match: ${path}`);
  }
}
console.log(`Verified ${doc.proofs.length} Lean declarations and ${Object.keys(sources.editorial).length} reviewed editorial files.`);
