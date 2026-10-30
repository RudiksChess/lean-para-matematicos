import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { sha256 } from './explorer-contract.mjs';
import { renderThesis, group, THESIS_SOURCE_FILES } from './thesis-renderer.mjs';
import { buildThesisLinks } from './thesis-links.mjs';

const root = resolve(import.meta.dirname, '..');
const thesis = process.argv[2];
if (!thesis) throw Error('Usage: node scripts/import-thesis-proofs.mjs /path/to/tesis-mate [commit]');
const git = (...args) => execFileSync('git', args, { cwd: thesis, encoding: 'utf8' });
const commit = git('rev-parse', process.argv[3] ?? 'origin/main').trim();
// Chapters 11 and 12 plus Appendix A, which holds soundness, its corollaries and adequacy.
const sources = Object.fromEntries(THESIS_SOURCE_FILES.map(path => [path, git('show', `${commit}:${path}`)]));
// LaTeX's actual numbering, including definitions, examples and equation tags.
const aux = readFileSync(resolve(thesis,'documento/main.aux'),'utf8');
const refs = {};
for (const m of aux.matchAll(/\\newlabel\{([^}]+)\}\{\{/g)) {
  // Equation tags such as (R1) or ($F_{\in}$) arrive wrapped in an extra brace group.
  refs[m[1]] = group(aux, m.index + m[0].length - 1)[0].replace(/^\{([\s\S]*)\}$/, '$1');
}
for (const m of aux.matchAll(/\\bibcite\{([^}]+)\}\{/g)) {
  const body = group(aux,m.index + m[0].length - 1)[0];
  const first = body.indexOf('{');
  const [author,end] = group(body,first);
  const [,end2] = group(body,end);
  const [year] = group(body,end2);
  // apacite marks undated entries with \bibnodate and distinguishes them with \BCntND{n} (s. f.-a, s. f.-b, …).
  const when = year.replace(/\\APACyear\s*/g,'').replace(/[{}]/g,'').replace(/\\bibnodate\s*/g,'s. f.')
    .replace(/\s*\\APACexlab\s*\\BCntND\s*(\d+)/g, (_, n) => `-${String.fromCharCode(96 + Number(n))}`).trim();
  refs[`cite:${m[1]}`] = author.replace(/\\BBA\{\}/g,'y').replace(/\\ /g,' ').replace(/[{}]/g,'') + ', ' + when;
}
const metadata = readFileSync(resolve(root,'src/data/explorador/restantes.ts'),'utf8');
const catalog = [...metadata.matchAll(/proof\('([^']+)'\s*,\s*'[^']+'\s*,\s*'([^']+)'\s*,\s*'([^']+)'/g)]
  .map(([,id,,anchor]) => ({id, anchor}));
catalog.unshift({id:'weakening',anchor:'lem:weak'}, {id:'quicksort_perm',anchor:'thm:qs-perm'});
// Results the thesis keeps outside the compiled document (Foundation) are not published.
const reserved = JSON.parse(readFileSync(resolve(root,'src/data/explorador/visibilidad.ts'),'utf8').match(/PRUEBAS_RESERVADAS = (\[[^\]]*\])/)[1].replace(/'/g,'"'));
const links = buildThesisLinks(root);
const proofs = {};
for (const entry of catalog) {
  if (reserved.includes(entry.id)) continue;
  const { id, anchor } = entry;
  // The anchor decides the source file: results moved to the appendix keep their label.
  const path = THESIS_SOURCE_FILES.find(candidate => sources[candidate].includes(`\\label{${anchor}}`));
  if (!path) throw Error(`Missing thesis anchor ${anchor} (${id})`);
  const source = sources[path];
  const anchorIndex = source.indexOf(`\\label{${anchor}}`);
  const start = source.indexOf('\\begin{demostracion}', anchorIndex) + '\\begin{demostracion}'.length;
  const end = source.indexOf('\\end{demostracion}', start);
  const environment = [...source.slice(0,anchorIndex).matchAll(/\\begin\{(lema|teorema|corolario|proposicion)\}/g)].at(-1)?.[1];
  if (!environment) throw Error(`No theorem environment for ${id}`);
  const theoremEnd = source.indexOf(`\\end{${environment}}`,anchorIndex);
  const statement = source.slice(anchorIndex + `\\label{${anchor}}`.length,theoremEnd).trim();
  if (start < 0 || end < start) throw Error(`Missing proof ${id}`);
  const tex = source.slice(start, end).trim();
  try {
    proofs[id] = { path, anchor, startLine:source.slice(0,start).split('\n').length,
      endLine:source.slice(0,end).split('\n').length, statement, statementBlocks:renderThesis(statement,refs,links),
      tex, sha256:sha256(tex), blocks:renderThesis(tex,refs,links) };
  } catch (error) { throw Error(`${id}: ${error.message}`, {cause:error}); }
}
writeFileSync(resolve(root,'src/data/explorador/generated/thesis-proofs.json'), JSON.stringify({
  schemaVersion:1, commit, sources, sourceHashes:Object.fromEntries(Object.entries(sources).map(([p,s])=>[p,sha256(s)])), refs, proofs,
},null,2)+'\n');
console.log(`Imported ${Object.keys(proofs).length} verbatim thesis proofs from ${commit}`);
