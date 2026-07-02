import { describe, expect, it } from 'vitest';
import {
  cotasDeSeparacion,
  esPermutacion,
  estaOrdenada,
  quicksort,
  quicksortArbol,
} from '@/lib/listas/quicksort';

describe('quicksort: la especificación completa (Perm ∧ Sorted)', () => {
  const CASOS = [
    [],
    [1],
    [3, 1, 2],
    [5, 5, 5],
    [9, 8, 7, 6, 5, 4, 3, 2, 1],
    [2, 7, 1, 8, 2, 8, 1, 8],
  ];
  for (const xs of CASOS) {
    it(`[${xs}]`, () => {
      const ys = quicksort(xs);
      expect(esPermutacion(xs, ys)).toBe(true);
      expect(estaOrdenada(ys)).toBe(true);
    });
  }

  it('deterministic pseudo-aleatorios: 50 listas', () => {
    // generador lineal congruente para no usar Math.random
    let semilla = 42;
    const rnd = () => (semilla = (semilla * 1103515245 + 12345) % 2147483648) % 10;
    for (let i = 0; i < 50; i++) {
      const xs = Array.from({ length: (i % 8) + 1 }, rnd);
      const ys = quicksort(xs);
      expect(esPermutacion(xs, ys)).toBe(true);
      expect(estaOrdenada(ys)).toBe(true);
    }
  });

  it('la medida decrece estrictamente en cada llamada', () => {
    function chequear(n: ReturnType<typeof quicksortArbol>) {
      if (n.pivote === undefined) return;
      expect(n.medida.izq).toBeLessThan(n.medida.entrada);
      expect(n.medida.der).toBeLessThan(n.medida.entrada);
      chequear(n.izquierda!);
      chequear(n.derecha!);
    }
    chequear(quicksortArbol([4, 1, 3, 2, 5, 2]));
  });

  it('cotas de separación en todos los nodos', () => {
    function chequear(n: ReturnType<typeof quicksortArbol>) {
      const { izqOk, derOk } = cotasDeSeparacion(n);
      expect(izqOk).toBe(true);
      expect(derOk).toBe(true);
      if (n.izquierda) chequear(n.izquierda);
      if (n.derecha) chequear(n.derecha);
    }
    chequear(quicksortArbol([3, 1, 4, 1, 5, 9, 2, 6]));
  });

  it('Perm exige multiconjuntos, no conjuntos', () => {
    expect(esPermutacion([1, 1, 2], [1, 2, 2])).toBe(false);
    expect(esPermutacion([1, 1, 2], [2, 1, 1])).toBe(true);
  });
});
