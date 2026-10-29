/**
 * Fórmulas del fragmento {¬, →} para las figuras de las definiciones del
 * Capítulo 11: sintaxis (Def. 11.3), evaluación (Def. 11.4), tautología (Def. 11.5),
 * átomos (Def. 11.12) y literales (Def. 11.13). Es una ayuda de dibujo; la
 * semántica verificada es la de `evaluar` en Syntax.lean.
 */
import type { NodoCaja } from './svg';

export type Formula = { k: 'atom'; s: string } | { k: 'neg'; p: Formula } | { k: 'imp'; p: Formula; q: Formula };
export type Valuacion = Record<string, boolean>;

/** Analiza «(P→Q)→(¬Q→¬P)»; → asocia a la derecha y ¬ liga más fuerte. */
export function leer(src: string): Formula {
  let i = 0;
  const s = src.replace(/\s+/g, '');
  const imp = (): Formula => {
    const izq = neg();
    if (s[i] === '→') { i++; return { k: 'imp', p: izq, q: imp() }; }
    return izq;
  };
  const neg = (): Formula => {
    if (s[i] === '¬') { i++; return { k: 'neg', p: neg() }; }
    if (s[i] === '(') { i++; const f = imp(); if (s[i] !== ')') throw Error(`Falta ) en ${src}`); i++; return f; }
    const m = s.slice(i).match(/^[A-Za-z][A-Za-z0-9₀₁₂]*/);
    if (!m) throw Error(`Fórmula inválida: ${src} en ${i}`);
    i += m[0].length;
    return { k: 'atom', s: m[0] };
  };
  const f = imp();
  if (i !== s.length) throw Error(`Sobra texto en ${src}`);
  return f;
}

export function mostrar(f: Formula, arriba = true): string {
  if (f.k === 'atom') return f.s;
  if (f.k === 'neg') return `¬${mostrar(f.p, false)}`;
  const cuerpo = `${mostrar(f.p, false)} → ${mostrar(f.q, false)}`;
  return arriba ? cuerpo : `(${cuerpo})`;
}

export function evaluar(f: Formula, v: Valuacion): boolean {
  if (f.k === 'atom') return !!v[f.s];
  if (f.k === 'neg') return !evaluar(f.p, v);
  return !evaluar(f.p, v) || evaluar(f.q, v);
}

/** atomos(φ): lista con repeticiones, como la Definición 11.12. */
export function atomos(f: Formula): string[] {
  if (f.k === 'atom') return [f.s];
  if (f.k === 'neg') return atomos(f.p);
  return [...atomos(f.p), ...atomos(f.q)];
}

export function dedup(xs: string[]): string[] {
  // Conserva la última aparición, como List.dedup.
  return xs.filter((x, i) => xs.indexOf(x, i + 1) === -1);
}

export function literal(v: Valuacion, p: string): string { return v[p] ? p : `¬${p}`; }

export function contextoLiterales(v: Valuacion, A: string[]): string[] {
  return A.map((p) => literal(v, p));
}

export function valuaciones(atoms: string[]): Valuacion[] {
  const n = atoms.length;
  const filas: Valuacion[] = [];
  for (let m = 0; m < 1 << n; m++) {
    const v: Valuacion = {};
    atoms.forEach((a, i) => { v[a] = !((m >> (n - 1 - i)) & 1); });
    filas.push(v);
  }
  return filas;
}

export const VF = (b: boolean) => (b ? 'V' : 'F');

/** Árbol sintáctico como nodos de cajas; con `v`, cada nodo muestra su valor. */
export function arbolFormula(f: Formula, v?: Valuacion): NodoCaja {
  const valor = v ? VF(evaluar(f, v)) : undefined;
  if (f.k === 'atom') return { etiqueta: f.s, forma: 'circulo', estilo: 'def', sub: valor && `${valor}` };
  if (f.k === 'neg') return { etiqueta: '¬', forma: 'circulo', estilo: valor === undefined ? 'res' : valor === 'V' ? 'ok' : 'mal', sub: valor, hijos: [arbolFormula(f.p, v)] };
  return { etiqueta: '→', forma: 'circulo', estilo: valor === undefined ? 'res' : valor === 'V' ? 'ok' : 'mal', sub: valor, hijos: [arbolFormula(f.p, v), arbolFormula(f.q, v)] };
}
