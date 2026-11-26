import { describe, expect, it } from 'vitest';
import { esPermutacion, estaOrdenada, quicksort } from '@/lib/listas/quicksort';
import {
  cadenaDeLongitudes,
  contarComparaciones,
  leerLista,
  ordenVisible,
  promedioDeComparaciones,
  trazar,
  vistaEn,
} from '@/lib/listas/pasos';

const valores = (xs: { valor: number }[]) => xs.map((x) => x.valor);

describe('trazar: la traza reproduce la Definición 12.4', () => {
  const CASOS = [[], [7], [3, 1, 2, 5, 4, 9], [5, 5, 1, 4, 1, 3], [1, 2, 3, 4, 5, 6], [6, 5, 4, 3, 2, 1], [2, 2, 2]];

  for (const xs of CASOS) {
    it(`[${xs}] da la misma salida que quicksort`, () => {
      const traza = trazar(xs);
      expect(valores(traza.salida)).toEqual(quicksort(xs));
      expect(esPermutacion(xs, valores(traza.salida))).toBe(true);
      expect(estaOrdenada(valores(traza.salida))).toBe(true);
    });
  }

  it('el ejemplo de la tesis parte [3,1,2,5,4,9] en [1,2], 3 y [5,4,9]', () => {
    const raiz = trazar([3, 1, 2, 5, 4, 9]).llamadas[0];
    expect(raiz.pivote?.valor).toBe(3);
    expect(valores(raiz.menores)).toEqual([1, 2]);
    expect(valores(raiz.mayores)).toEqual([5, 4, 9]);
  });

  it('empieza en «inicio», termina en «fin» y cuenta una comparación por elemento de cada cola', () => {
    const traza = trazar([3, 1, 2, 5, 4, 9]);
    expect(traza.pasos[0].fase).toBe('inicio');
    expect(traza.pasos.at(-1)?.fase).toBe('fin');
    expect(traza.pasos.filter((p) => p.fase === 'comparar')).toHaveLength(traza.comparaciones);
    expect(traza.comparaciones).toBe(contarComparaciones([3, 1, 2, 5, 4, 9]));
  });

  it('cada llamada recursiva recibe una lista estrictamente más corta', () => {
    const traza = trazar([4, 1, 3, 2, 5, 2, 9, 0]);
    for (const n of traza.llamadas) {
      if (n.padre === null) continue;
      expect(n.entrada.length).toBeLessThan(traza.llamadas[n.padre].entrada.length);
    }
    const hoja = traza.llamadas.at(-1)!;
    const cadena = cadenaDeLongitudes(traza, hoja.id);
    expect(cadena[0]).toBe(8);
    for (let i = 1; i < cadena.length; i++) expect(cadena[i]).toBeLessThan(cadena[i - 1]);
  });

  it('cada llamada ocupa las columnas de su salida en el resultado final', () => {
    const traza = trazar([5, 5, 1, 4, 1, 3]);
    for (const n of traza.llamadas) {
      expect(n.salida).toEqual(traza.salida.slice(n.columna, n.columna + n.entrada.length));
    }
  });

  it('una lista ya ordenada degenera: un nivel por elemento y n(n−1)/2 comparaciones', () => {
    const traza = trazar([1, 2, 3, 4, 5, 6]);
    expect(traza.comparaciones).toBe(15);
    expect(traza.niveles).toBe(7);
  });

  it('los empates quedan antes del pivote: el orden de entrada entre iguales no se conserva', () => {
    expect(trazar([2, 2, 1]).salida.map((x) => x.id)).toEqual([2, 1, 0]);
  });
});

describe('vistaEn y ordenVisible', () => {
  const traza = trazar([3, 1, 2, 5, 4, 9]);
  const ultimo = traza.pasos.length - 1;

  it('al inicio no hay ninguna llamada abierta y al final todas han devuelto', () => {
    expect(vistaEn(traza, 0).every((v) => !v.abierta)).toBe(true);
    expect(vistaEn(traza, ultimo).every((v) => v.abierta && v.devuelta)).toBe(true);
  });

  it('la llamada inicial muestra entrada, partición y salida, en ese orden', () => {
    const raiz = traza.llamadas[0];
    const partir = traza.pasos.findIndex((p) => p.fase === 'partir');
    expect(valores(ordenVisible(raiz, vistaEn(traza, 1)[0]))).toEqual([3, 1, 2, 5, 4, 9]);
    expect(vistaEn(traza, 3)[0].clasificados).toBe(2);
    expect(valores(ordenVisible(raiz, vistaEn(traza, partir)[0]))).toEqual([1, 2, 3, 5, 4, 9]);
    expect(valores(ordenVisible(raiz, vistaEn(traza, ultimo)[0]))).toEqual([1, 2, 3, 4, 5, 9]);
  });

  it('tolera índices fuera de rango', () => {
    expect(vistaEn(traza, -5)).toEqual(vistaEn(traza, 0));
    expect(vistaEn(traza, 9999)).toEqual(vistaEn(traza, ultimo));
  });
});

describe('leerLista', () => {
  it('acepta comas, espacios y corchetes', () => {
    expect(leerLista('[3, 1 2,5]', 10)).toEqual({ valores: [3, 1, 2, 5] });
    expect(leerLista('  ', 10)).toEqual({ valores: [] });
    expect(leerLista('-4, 0', 10)).toEqual({ valores: [-4, 0] });
  });

  it('rechaza lo que no son enteros pequeños o listas demasiado largas', () => {
    expect(leerLista('1, a', 10)).toHaveProperty('error');
    expect(leerLista('1.5', 10)).toHaveProperty('error');
    expect(leerLista('100', 10)).toHaveProperty('error');
    expect(leerLista('1 2 3', 2)).toHaveProperty('error');
  });
});

describe('conteo de comparaciones', () => {
  it('lista ordenada o invertida: exactamente n(n−1)/2', () => {
    for (const n of [1, 2, 5, 12, 30]) {
      const ordenada = Array.from({ length: n }, (_, i) => i + 1);
      expect(contarComparaciones(ordenada)).toBe((n * (n - 1)) / 2);
      expect(contarComparaciones([...ordenada].reverse())).toBe((n * (n - 1)) / 2);
    }
  });

  it('el promedio es reproducible y queda por debajo del peor caso', () => {
    const a = promedioDeComparaciones(20);
    expect(a).toBe(promedioDeComparaciones(20));
    expect(a).toBeLessThan((20 * 19) / 2);
    expect(a).toBeGreaterThan(20);
  });
});
