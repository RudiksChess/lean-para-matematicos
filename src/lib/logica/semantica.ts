/**
 * Semántica clásica de tablas de verdad (valores {T, F}), cláusula por
 * cláusula como en la Definición de la tesis.
 */
import { type Formula, atomos } from './formulas';

export type Valuacion = Record<string, boolean>;

export function evaluar(f: Formula, v: Valuacion): boolean {
  switch (f.tipo) {
    case 'atomo': {
      const val = v[f.nombre];
      if (val === undefined) throw new Error(`La valuación no asigna valor al átomo ${f.nombre}`);
      return val;
    }
    case 'no':
      return !evaluar(f.sub, v);
    case 'y':
      return evaluar(f.izq, v) && evaluar(f.der, v);
    case 'o':
      return evaluar(f.izq, v) || evaluar(f.der, v);
    case 'implica':
      return !evaluar(f.izq, v) || evaluar(f.der, v);
    case 'sii':
      return evaluar(f.izq, v) === evaluar(f.der, v);
  }
}

/** Las 2^k valuaciones sobre los átomos de φ (T primero, como en la tesis). */
export function valuaciones(f: Formula): Valuacion[] {
  const ats = atomos(f);
  const total = 1 << ats.length;
  const filas: Valuacion[] = [];
  for (let i = 0; i < total; i++) {
    const v: Valuacion = {};
    ats.forEach((a, j) => {
      // bit más significativo = primer átomo; T (true) primero
      v[a] = ((i >> (ats.length - 1 - j)) & 1) === 0;
    });
    filas.push(v);
  }
  return filas;
}

export type Veredicto = 'tautología' | 'contradicción' | 'contingencia';

export function clasificar(f: Formula): Veredicto {
  const resultados = valuaciones(f).map((v) => evaluar(f, v));
  if (resultados.every(Boolean)) return 'tautología';
  if (resultados.every((r) => !r)) return 'contradicción';
  return 'contingencia';
}

export function esTautologia(f: Formula): boolean {
  return clasificar(f) === 'tautología';
}
