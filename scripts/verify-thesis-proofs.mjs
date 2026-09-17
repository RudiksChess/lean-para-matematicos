import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { sha256 } from './explorer-contract.mjs';
import { renderThesis } from './thesis-renderer.mjs';
const root = resolve(import.meta.dirname, '..');
const data = JSON.parse(readFileSync(resolve(root,'src/data/explorador/generated/thesis-proofs.json'),'utf8'));
const sources = JSON.parse(readFileSync(resolve(root,'src/data/explorador/generated/sources.json'),'utf8'));
if (sources.thesis.commit !== data.commit) throw Error('Written proofs and source manifest refer to different thesis commits');
for (const [path,source] of Object.entries(data.sources)) {
  if (sha256(source) !== data.sourceHashes[path] || data.sourceHashes[path] !== sources.thesis.files[path]) throw Error(`Thesis source drift: ${path}`);
}
for (const [id,proof] of Object.entries(data.proofs)) {
  const source = data.sources[proof.path];
  const start = id === 'provable_tr_of_tautology'
    ? source.indexOf('Al combinar el lema de preservación semántica')
    : source.indexOf('\\begin{demostracion}', source.indexOf(`\\label{${proof.anchor}}`)) + '\\begin{demostracion}'.length;
  const end = source.indexOf(id === 'provable_tr_of_tautology' ? '\\begin{lstlisting}' : '\\end{demostracion}',start);
  if (source.slice(start,end).trim() !== proof.tex) throw Error(`Truncated or substituted thesis proof: ${id}`);
  if (!source.includes(proof.tex) || !source.includes(proof.statement) || sha256(proof.tex) !== proof.sha256) throw Error(`Rewritten or incomplete thesis proof: ${id}`);
  const span=source.split('\n').slice(proof.startLine-1,proof.endLine).join('\n');
  if (!span.includes(proof.tex)) throw Error(`Invalid source range: ${id}`);
  if (JSON.stringify(renderThesis(proof.tex,data.refs)) !== JSON.stringify(proof.blocks)) throw Error(`Rendered proof drift: ${id}`);
  if (JSON.stringify(renderThesis(proof.statement,data.refs)) !== JSON.stringify(proof.statementBlocks)) throw Error(`Rendered statement drift: ${id}`);
}
console.log(`Verified ${Object.keys(data.proofs).length} verbatim thesis proofs (${data.commit.slice(0,7)}).`);
