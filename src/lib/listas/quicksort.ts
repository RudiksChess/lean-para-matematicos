/**
 * Quicksort funcional instrumentado, siguiendo el capítulo de la tesis:
 *   qs []      = []
 *   qs (p::xs) = qs (filter (≤ p) xs) ++ [p] ++ qs (filter (> p) xs)
 * Se construye el árbol de recursión completo, y en cada nodo se registran
 * los tres ingredientes de la corrección:
 *   - terminación: |filter …| ≤ |xs| < |p::xs| (la medida decrece);
 *   - permutación: la salida es permutación de la entrada (multiconjuntos);
 *   - ordenamiento: todo lo de la izquierda es ≤ p y lo de la derecha > p,
 *     de modo que Sorted se ensambla en la concatenación.
 */

export interface NodoQs {
  entrada: number[];
  pivote?: number;
  izquierda?: NodoQs;
  derecha?: NodoQs;
  salida: number[];
  /** medidas para la terminación */
  medida: { entrada: number; izq: number; der: number };
}

export function quicksortArbol(xs: number[]): NodoQs {
  if (xs.length === 0) {
    return { entrada: [], salida: [], medida: { entrada: 0, izq: 0, der: 0 } };
  }
  const [p, ...resto] = xs;
  const menores = resto.filter((x) => x <= p);
  const mayores = resto.filter((x) => x > p);
  const izquierda = quicksortArbol(menores);
  const derecha = quicksortArbol(mayores);
  return {
    entrada: xs,
    pivote: p,
    izquierda,
    derecha,
    salida: [...izquierda.salida, p, ...derecha.salida],
    medida: { entrada: xs.length, izq: menores.length, der: mayores.length },
  };
}

export function quicksort(xs: number[]): number[] {
  return quicksortArbol(xs).salida;
}

/** Perm(xs, ys): igualdad de multiconjuntos. */
export function esPermutacion(xs: number[], ys: number[]): boolean {
  if (xs.length !== ys.length) return false;
  const cuenta = new Map<number, number>();
  for (const x of xs) cuenta.set(x, (cuenta.get(x) ?? 0) + 1);
  for (const y of ys) {
    const c = cuenta.get(y);
    if (!c) return false;
    cuenta.set(y, c - 1);
  }
  return true;
}

/** Sorted(xs): no decreciente. */
export function estaOrdenada(xs: number[]): boolean {
  return xs.every((x, i) => i === 0 || xs[i - 1] <= x);
}

/** Verificación de las cotas de separación en un nodo (para el widget). */
export function cotasDeSeparacion(n: NodoQs): {
  izqOk: boolean;
  derOk: boolean;
} {
  if (n.pivote === undefined) return { izqOk: true, derOk: true };
  return {
    izqOk: (n.izquierda?.salida ?? []).every((x) => x <= n.pivote!),
    derOk: (n.derecha?.salida ?? []).every((x) => x > n.pivote!),
  };
}
