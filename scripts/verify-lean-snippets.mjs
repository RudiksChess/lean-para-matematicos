#!/usr/bin/env node
/** Verify source-anchored Lean listings without treating pedagogical fences as source code. */
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const manifest = JSON.parse(readFileSync(join(root, 'docs/lean-snippets.json'), 'utf8'));
const args = process.argv.slice(2);
const value = (flag) => {
  const index = args.indexOf(flag);
  return index === -1 ? undefined : args[index + 1];
};
const leanRoot = value('--lean');
const remote = args.includes('--remote');
if (!leanRoot && !remote) throw new Error('Uso: node scripts/verify-lean-snippets.mjs --lean /ruta/a/lean_execution o --remote');
if (!/^[a-f0-9]{40}$/.test(manifest.source.revision)) throw new Error('La revisión debe ser inmutable');
const sourceCache = new Map();
async function sourceAtRevision(path) {
  if (!sourceCache.has(path)) {
    if (remote) {
      const repository = manifest.source.remote.replace('https://github.com/', '').replace(/\.git$/, '');
      const response = await fetch(`https://raw.githubusercontent.com/${repository}/${manifest.source.revision}/${path}`);
      if (!response.ok) throw new Error(`No se pudo obtener ${path}: ${response.status}`);
      sourceCache.set(path, await response.text());
    } else sourceCache.set(path, execFileSync('git', ['show', `${manifest.source.revision}:${path}`], { cwd: leanRoot, encoding: 'utf8' }));
  }
  return sourceCache.get(path);
}

function normalize(text) {
  return text
    .replace(/^\s*-- ANCHOR:[^\n]*\n?/gm, '')
    .replace(/^\s*-- ANCHOREND:[^\n]*\n?/gm, '')
    .replace(/^\/--[\s\S]*?-\/\s*\n?/gm, '')
    .split('\n').filter((line) => line.trim() !== '').join('\n').trim();
}
function anchored(source, name) {
  const match = source.match(new RegExp(`-- ANCHOR:\\s*${name}\\n([\\s\\S]*?)-- ANCHOREND:\\s*${name}`));
  if (!match) throw new Error(`No se encontró ANCHOR:${name}`);
  return match[1];
}
function fences(page) {
  return [...readFileSync(join(root, 'src/content/modulos', page), 'utf8').matchAll(/```lean\n([\s\S]*?)```/g)].map((m) => m[1]);
}

let matched = 0;
const covered = new Set();
for (const item of [...manifest.snippets, ...manifest.excluded]) {
  const key = `${item.page}:${item.fence}`;
  if (covered.has(key) || !fences(item.page)[item.fence - 1]) throw new Error(`Cobertura inválida: ${key}`);
  covered.add(key);
}
for (const module of ['07-completitud', '08-quicksort']) {
  for (const file of readdirSync(join(root, 'src/content/modulos', module)).filter(file => file.endsWith('.mdx'))) {
    const page = `${module}/${file}`;
    fences(page).forEach((_, index) => {
      if (!covered.has(`${page}:${index + 1}`)) throw new Error(`Listado nuevo sin auditoría: ${page}:${index + 1}`);
    });
  }
}
for (const item of manifest.snippets) {
  const source = await sourceAtRevision(item.source);
  const expected = item.mode === 'whole' ? source : anchored(source, item.anchor);
  const actual = fences(item.page)[item.fence - 1];
  if (!actual) throw new Error(`${item.page}: no existe el bloque ${item.fence}`);
  if (normalize(actual) !== normalize(expected)) {
    throw new Error(`${item.page}: el bloque ${item.fence} no coincide con ${item.source}${item.anchor ? `#${item.anchor}` : ''}`);
  }
  matched += 1;
}
console.log(`✓ ${matched} listados Lean anclados coinciden con ${manifest.source.revision.slice(0, 7)}; ${manifest.excluded.length} bloques pedagógicos/salidas excluidos explícitamente.`);
