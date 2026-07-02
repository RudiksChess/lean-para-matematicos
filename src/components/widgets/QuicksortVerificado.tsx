/**
 * QuicksortVerificado — el árbol de recursión de quicksort, revelado nivel
 * a nivel, mostrando en cada nodo los tres ingredientes de la corrección:
 * la medida que decrece (terminación), Perm (permutación) y las cotas de
 * separación que ensamblan Sorted en la concatenación.
 */
import { useMemo, useState } from 'react';
import {
  type NodoQs,
  cotasDeSeparacion,
  esPermutacion,
  estaOrdenada,
  quicksortArbol,
} from '../../lib/listas/quicksort';

const MAX = 8;

function Lista({ xs, resaltar }: { xs: number[]; resaltar?: 'izq' | 'der' | 'pivote' }) {
  const color =
    resaltar === 'izq'
      ? 'bg-blue-100 dark:bg-blue-900'
      : resaltar === 'der'
        ? 'bg-amber-100 dark:bg-amber-900'
        : resaltar === 'pivote'
          ? 'bg-green-100 dark:bg-green-900'
          : 'bg-gray-100 dark:bg-gray-800';
  return (
    <span className={`inline-flex gap-0.5 rounded px-1 py-0.5 font-mono text-xs ${color}`}>
      {xs.length === 0 ? '∅' : xs.map((x, i) => <span key={i}>{x}{i < xs.length - 1 ? ',' : ''}</span>)}
    </span>
  );
}

function Nodo({ n, nivel, maxNivel }: { n: NodoQs; nivel: number; maxNivel: number }) {
  if (nivel > maxNivel) {
    return <span className="font-mono text-xs text-gray-400">…</span>;
  }
  if (n.pivote === undefined) {
    return (
      <div className="rounded border border-gray-200 px-2 py-1 text-xs dark:border-gray-700">
        <span className="font-mono">qs(∅) = ∅</span>
        <span className="ml-2 text-gray-400">(caso base)</span>
      </div>
    );
  }
  const { izqOk, derOk } = cotasDeSeparacion(n);
  const perm = esPermutacion(n.entrada, n.salida);
  return (
    <div className="rounded border border-gray-300 p-2 text-xs dark:border-gray-600">
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <span>
          qs(<Lista xs={n.entrada} />)
        </span>
        <span className="text-gray-400">pivote</span>
        <Lista xs={[n.pivote]} resaltar="pivote" />
        <span className="text-gray-400">⟶</span>
        <Lista xs={n.izquierda!.entrada} resaltar="izq" />
        <span className="font-mono">++ [{n.pivote}] ++</span>
        <Lista xs={n.derecha!.entrada} resaltar="der" />
      </div>
      <div className="mb-1 flex flex-wrap gap-x-4 gap-y-0.5 text-[11px]">
        <span className={n.medida.izq < n.medida.entrada ? 'text-green-700 dark:text-green-400' : 'text-red-600'}>
          ✓ terminación: |{n.medida.izq}| y |{n.medida.der}| &lt; |{n.medida.entrada}|
        </span>
        <span className={perm ? 'text-green-700 dark:text-green-400' : 'text-red-600'}>
          ✓ Perm(entrada, salida)
        </span>
        <span className={izqOk && derOk ? 'text-green-700 dark:text-green-400' : 'text-red-600'}>
          ✓ separación: izq ≤ {n.pivote} &lt; der
        </span>
      </div>
      <div className="mb-1">
        <span className="text-gray-400">salida: </span>
        <Lista xs={n.salida} />
        <span className="ml-2 text-gray-400">
          (Sorted: las cotas garantizan que la concatenación queda ordenada)
        </span>
      </div>
      {nivel < maxNivel && (n.izquierda!.entrada.length > 0 || n.derecha!.entrada.length > 0) && (
        <div className="mt-1 flex flex-wrap gap-2 border-t border-dashed border-gray-200 pt-1 dark:border-gray-700">
          <Nodo n={n.izquierda!} nivel={nivel + 1} maxNivel={maxNivel} />
          <Nodo n={n.derecha!} nivel={nivel + 1} maxNivel={maxNivel} />
        </div>
      )}
    </div>
  );
}

function profundidad(n: NodoQs): number {
  if (n.pivote === undefined) return 0;
  return 1 + Math.max(profundidad(n.izquierda!), profundidad(n.derecha!));
}

export default function QuicksortVerificado() {
  const [entrada, setEntrada] = useState('3, 1, 4, 1, 5, 9, 2, 6');
  const [texto, setTexto] = useState(entrada);
  const [nivel, setNivel] = useState(1);

  const analisis = useMemo(() => {
    const xs = texto
      .split(/[,\s]+/)
      .filter(Boolean)
      .map(Number);
    if (xs.some((x) => !Number.isFinite(x))) return { error: 'Solo números separados por comas.' };
    if (xs.length > MAX) return { error: `Máximo ${MAX} elementos.` };
    const arbol = quicksortArbol(xs);
    return { arbol, prof: profundidad(arbol), xs };
  }, [texto]);

  return (
    <div className="my-6 rounded-md border border-gray-300 p-4 font-sans text-sm dark:border-gray-600">
      <p className="mb-1 font-bold">Quicksort verificado, paso a paso</p>
      <p className="mb-3 text-xs text-gray-500">
        Los tres ingredientes de la corrección (terminación, permutación, cotas de separación)
        comprobados en cada nodo del árbol de recursión.
      </p>
      <div className="mb-3 flex gap-2">
        <input
          value={entrada}
          onChange={(e) => setEntrada(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (setTexto(entrada), setNivel(1))}
          className="min-w-0 flex-1 rounded border border-gray-300 px-2 py-1 font-mono dark:border-gray-600 dark:bg-gray-900"
          aria-label="Lista de números"
        />
        <button
          onClick={() => {
            setTexto(entrada);
            setNivel(1);
          }}
          className="rounded bg-blue-700 px-3 py-1 font-bold text-white hover:bg-blue-800"
        >
          Ordenar
        </button>
      </div>

      {'error' in analisis ? (
        <p className="text-red-600">⚠ {analisis.error}</p>
      ) : (
        <>
          <Nodo n={analisis.arbol} nivel={1} maxNivel={nivel} />
          <div className="mt-2 flex items-center gap-2">
            <button
              onClick={() => setNivel(Math.max(1, nivel - 1))}
              disabled={nivel <= 1}
              className="rounded border border-gray-400 px-2 py-1 text-xs disabled:opacity-40"
            >
              − nivel
            </button>
            <button
              onClick={() => setNivel(Math.min(analisis.prof, nivel + 1))}
              disabled={nivel >= analisis.prof}
              className="rounded bg-blue-700 px-3 py-1 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-40"
            >
              + desplegar un nivel
            </button>
            <span className="text-xs text-gray-500">
              nivel {nivel} / {Math.max(analisis.prof, 1)}
            </span>
            <span className="ml-auto text-xs font-semibold text-green-700 dark:text-green-400">
              {estaOrdenada(analisis.arbol.salida) && esPermutacion(analisis.xs, analisis.arbol.salida)
                ? '✓ Perm ∧ Sorted: la especificación completa se cumple'
                : '✗ ¡la especificación falla!'}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
