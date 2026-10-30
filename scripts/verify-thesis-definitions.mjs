import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { sha256 } from './explorer-contract.mjs';
import { renderThesis } from './thesis-renderer.mjs';
import { loadDefinitionCatalog, cutFragment } from './thesis-definitions-contract.mjs';
import { buildThesisLinks } from './thesis-links.mjs';
const root = resolve(import.meta.dirname, '..');
const data = JSON.parse(readFileSync(resolve(root, 'src/data/explorador/generated/thesis-definitions.json'), 'utf8'));
const proofs = JSON.parse(readFileSync(resolve(root, 'src/data/explorador/generated/thesis-proofs.json'), 'utf8'));
const sources = JSON.parse(readFileSync(resolve(root, 'src/data/explorador/generated/sources.json'), 'utf8'));
const snippets = JSON.parse(readFileSync(resolve(root, 'docs/lean-snippets.json'), 'utf8'));
if (data.commit !== proofs.commit || data.commit !== sources.thesis.commit) throw Error('Definitions, proofs and manifest refer to different thesis commits');
const catalog = loadDefinitionCatalog(root);
const links = buildThesisLinks(root);
if (JSON.stringify(catalog.map(e => e.id).sort()) !== JSON.stringify(Object.keys(data.entries).sort())) throw Error('Definition catalog and generated entries differ');
for (const entry of catalog) {
  const generated = data.entries[entry.id];
  const source = proofs.sources[entry.path];
  const cut = cutFragment(source, entry.texto);
  if (cut.tex !== generated.tex || sha256(cut.tex) !== generated.sha256) throw Error(`Rewritten or substituted thesis text: ${entry.id}`);
  const span = source.split('\n').slice(generated.startLine - 1, generated.endLine).join('\n');
  if (!span.includes(generated.tex)) throw Error(`Invalid source range: ${entry.id}`);
  if (JSON.stringify(renderThesis(generated.tex, proofs.refs, links)) !== JSON.stringify(generated.blocks)) throw Error(`Rendered definition drift: ${entry.id}`);
  if (entry.lean) {
    const pinned = sources.lean.files[entry.lean.path];
    if (!generated.lean || generated.lean.commit !== (pinned?.commit ?? snippets.source.revision) || (pinned && generated.lean.sha256 !== pinned.sha256)) throw Error(`Lean pin mismatch: ${entry.id}`);
    if (!/^[a-f0-9]{40}$/.test(generated.lean.commit) || !/^[a-f0-9]{64}$/.test(generated.lean.sha256)) throw Error(`Invalid Lean provenance: ${entry.id}`);
    if (!generated.lean.code.trim()) throw Error(`Empty Lean excerpt: ${entry.id}`);
  } else if (generated.lean) throw Error(`Unexpected Lean excerpt: ${entry.id}`);
}
console.log(`Verified ${catalog.length} verbatim thesis definitions and notes (${data.commit.slice(0, 7)}).`);
