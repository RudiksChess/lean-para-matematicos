#!/usr/bin/env node
/**
 * Muestra, para redactar los enlaces de `src/data/explorador/enlaces-teoria/`,
 * los bloques numerados de una demostración teórica y el código Lean de su
 * página con números de línea:
 *
 *   node scripts/mostrar-teoria.mjs teoria-7-0
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = name => JSON.parse(readFileSync(resolve(root, 'src/data/explorador/generated', name), 'utf8'));
const id = process.argv[2];
const proof = read('thesis-theory.json').proofs[id];
const lean = read('theory-lean.json').proofs[id];
if (!proof || !lean) throw Error(`Unknown theory proof: ${id}`);
const short = tex => tex.replace(/\s+/g, ' ').trim();
console.log(`== ${id} · enunciado`);
proof.statement.blocks.forEach(b => console.log(`   ${short(b.tex ?? '')}`));
console.log(`\n== ${id} · bloques de la demostración (índice · sangría · TeX)`);
proof.blocks.forEach((b, i) => console.log(`[${String(i).padStart(2)}] ${'  '.repeat(b.depth)}${b.marker ? b.marker + ' ' : ''}${short(b.tex ?? '')}`));
console.log(`\n== ${id} · ${lean.path}`);
for (const d of lean.declarations.filter(d => d.role !== 'definicion')) {
  console.log(`\n-- ${d.role} ${d.name} (líneas ${d.startLine}–${d.endLine}; ${d.steps?.length ?? 0} pasos en las líneas ${[...new Set((d.steps ?? []).map(s => s.startLine === s.endLine ? s.startLine : `${s.startLine}-${s.endLine}`))].join(', ')})`);
  d.code.split('\n').forEach((line, i) => console.log(`${String(d.startLine + i).padStart(4)}  ${line}`));
}
