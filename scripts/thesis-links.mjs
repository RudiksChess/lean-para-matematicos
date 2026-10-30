import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadDefinitionCatalog } from './thesis-definitions-contract.mjs';

/**
 * Destino en el sitio de cada etiqueta de la tesis que las demostraciones citan:
 * resultados (por su \label), definiciones y preliminares (catálogo de
 * definiciones.ts), reglas (R1)–(R17) y etiquetas de ecuaciones (L), (F), …
 * El renderizador convierte \ref y \eqref en enlaces con esta tabla; los
 * verificadores la reconstruyen igual, así que es parte del contrato.
 */
export function buildThesisLinks(root) {
  const links = {
    'nota:reglas-lean': '/reglas',
    'rem:two-levels': '/explorador/nota-dos-niveles',
    'sec:nd-convenios': '/explorador/convenios-del-juicio',
    'sec:nd': '/modulos/07-completitud/03-deduccion',
    'sec:completeness-lists': '/explorador/notacion-de-listas',
    'sec:completeness-nodup': '/explorador/listas-sin-repeticiones',
    'sec:completeness-dedup': '/explorador/eliminacion-de-repeticiones',
    'sec:qs-preliminares': '/explorador/preliminares-quicksort',
    'eq:qs-strict-order': '/modulos/08-quicksort/01-especificacion#nota-orden-lineal',
    'eq:qs-list-operations': '/modulos/08-quicksort/01-especificacion#nota-listas-qs',
    'eq:qs-count-def': '/modulos/08-quicksort/01-especificacion#nota-listas-qs',
    'eq:qs-pairwise-def': '/modulos/08-quicksort/01-especificacion#nota-pairwise',
    'eq:qs-filter-def': '/modulos/08-quicksort/01-especificacion#nota-filtro',
    'eq:qs-filter-membership': '/modulos/08-quicksort/01-especificacion#nota-filtro',
    'eq:qs-decide': '/modulos/08-quicksort/01-especificacion#nota-filtro',
    'chap:completeness': '/modulos/07-completitud/01-panorama',
    'chap:quicksort': '/modulos/08-quicksort/01-especificacion',
    'chap:logic-foundations': '/modulos/03-logica-y-deduccion/01-demostrabilidad',
    'chap:cic-foundations': '/modulos/06-cic-y-lean/01-coc-puro',
    'ap:correccion': '/modulos/07-completitud/05-correccion',
    'def:bhk': '/modulos/03-logica-y-deduccion/05-bhk-y-nj',
  };
  for (const n of Array.from({ length: 17 }, (_, i) => i + 1)) {
    const key = ['impI','impE','andI','andE','orI','orE','iffI','iffE','ra','negE','botE','raa','lem','dne','allI','allE','subst'][n - 1];
    links[`r:${key}`] = `/reglas#R${n}`;
  }
  // Pruebas publicadas: anchor → ruta del explorador.
  const restantes = readFileSync(resolve(root, 'src/data/explorador/restantes.ts'), 'utf8');
  for (const m of restantes.matchAll(/proof\('([^']+)'\s*,\s*'([^']+)'\s*,\s*'[^']+'\s*,\s*'([^']+)'/g)) {
    links[m[3]] ??= `/explorador/${m[2]}`;
  }
  links['lem:weak'] = '/explorador/debilitamiento';
  links['thm:qs-perm'] = '/explorador/permutacion-quicksort';
  // El Lema 11.16 y la Proposición 12.6 tienen dos páginas; la primera basta como destino.
  // Definiciones: anchor → ruta de su página.
  const routes = Object.fromEntries([...readFileSync(resolve(root, 'src/data/explorador/definiciones.ts'), 'utf8')
    .matchAll(/id:\s*'([^']+)',\s*route:\s*'([^']+)'/g)].map(m => [m[1], m[2]]));
  for (const entry of loadDefinitionCatalog(root)) {
    if ('anchor' in entry.texto && routes[entry.id]) links[entry.texto.anchor] ??= `/explorador/${routes[entry.id]}`;
  }
  return links;
}
