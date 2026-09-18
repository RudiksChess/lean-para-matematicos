import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { sha256 } from './explorer-contract.mjs';
import { renderThesis, group } from './thesis-renderer.mjs';

const root = resolve(import.meta.dirname, '..');
const thesis = process.argv[2];
if (!thesis) throw Error('Usage: node scripts/import-thesis-proofs.mjs /path/to/tesis-mate [commit]');
const git = (...args) => execFileSync('git', args, { cwd: thesis, encoding: 'utf8' });
const commit = git('rev-parse', process.argv[3] ?? 'origin/main').trim();
const sources = Object.fromEntries(['4','5'].map(n => {
  const path = `documento/capitulos/${n}_practica.tex`;
  return [path, git('show', `${commit}:${path}`)];
}));
// LaTeX's actual numbering, including definitions, examples and equation tags.
const aux = readFileSync(resolve(thesis,'documento/main.aux'),'utf8');
const refs = {};
for (const m of aux.matchAll(/\\newlabel\{([^}]+)\}\{\{/g)) refs[m[1]] = group(aux, m.index + m[0].length - 1)[0];
for (const m of aux.matchAll(/\\bibcite\{([^}]+)\}\{/g)) {
  const body = group(aux,m.index + m[0].length - 1)[0];
  const first = body.indexOf('{');
  const [author,end] = group(body,first);
  const [,end2] = group(body,end);
  const [year] = group(body,end2);
  refs[`cite:${m[1]}`] = author.replace(/\\BBA\{\}/g,'y').replace(/\\ /g,' ').replace(/[{}]/g,'') + ', ' + year.replace(/\\APACyear\s*/g,'').replace(/[{}]/g,'');
}
const metadata = readFileSync(resolve(root,'src/data/explorador/restantes.ts'),'utf8');
const catalog = [...metadata.matchAll(/proof\('([^']+)'\s*,\s*'[^']+'\s*,\s*'([^']+)'\s*,\s*'([^']+)'/g)]
  .map(([,id,label,anchor]) => ({id, anchor, path:`documento/capitulos/${label.includes('12.') ? '5' : '4'}_practica.tex`}));
catalog.unshift({id:'weakening',anchor:'lem:weak',path:'documento/capitulos/4_practica.tex'}, {id:'quicksort_perm',anchor:'thm:qs-perm',path:'documento/capitulos/5_practica.tex'});
const proofs = {};
for (const entry of catalog) {
  const { id, path } = entry;
  const anchor = ({dni:'lem:dni',soundness:'thm:soundness',discharge:'lem:discharge'})[id] ?? entry.anchor;
  const source = sources[path]; let start, end, statement = '';
  if (id === 'provable_tr_of_tautology') {
    start = source.indexOf('Al combinar el lema de preservación semántica');
    end = source.indexOf('\\begin{lstlisting}', start);
  } else {
    const anchorIndex = source.indexOf(`\\label{${anchor}}`);
    if (anchorIndex < 0) throw Error(`Missing thesis anchor ${anchor}`);
    start = source.indexOf('\\begin{demostracion}', anchorIndex) + '\\begin{demostracion}'.length;
    end = source.indexOf('\\end{demostracion}', start);
    const environment = [...source.slice(0,anchorIndex).matchAll(/\\begin\{(lema|teorema|corolario|proposicion)\}/g)].at(-1)?.[1];
    if (!environment) throw Error(`No theorem environment for ${id}`);
    const theoremEnd = source.indexOf(`\\end{${environment}}`,anchorIndex);
    statement = source.slice(anchorIndex + `\\label{${anchor}}`.length,theoremEnd).trim();
  }
  if (start < 0 || end < start) throw Error(`Missing proof ${id}`);
  const tex = source.slice(start, end).trim();
  try {
    proofs[id] = { path, anchor, startLine:source.slice(0,start).split('\n').length,
      endLine:source.slice(0,end).split('\n').length, statement, statementBlocks:renderThesis(statement,refs),
      tex, sha256:sha256(tex), blocks:renderThesis(tex,refs) };
  } catch (error) { throw Error(`${id}: ${error.message}`, {cause:error}); }
}
writeFileSync(resolve(root,'src/data/explorador/generated/thesis-proofs.json'), JSON.stringify({
  schemaVersion:1, commit, sources, sourceHashes:Object.fromEntries(Object.entries(sources).map(([p,s])=>[p,sha256(s)])), refs, proofs,
},null,2)+'\n');
console.log(`Imported ${Object.keys(proofs).length} verbatim thesis proofs from ${commit}`);
