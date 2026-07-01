/**
 * ExploradorDeduccion — derivaciones de deducción natural paso a paso.
 * Revelado progresivo con la regla de cada línea; el mismo argumento puede
 * verse en estilo Fitch (cajas) o como árbol (bussproofs), materializando
 * la equivalencia de ambas presentaciones.
 */
import { useMemo, useState } from 'react';
import { DERIVACIONES, type NodoArbol } from '../../lib/logica/nd';
import { Mate } from './Mate';

const REGLAS: Record<string, string> = {
  premisa: 'Las premisas del secuente se escriben sin justificación adicional.',
  suposición: 'Abre una caja: la fórmula se asume temporalmente y DEBERÁ descargarse.',
  hipótesis: 'Ax: si φ está en el contexto, entonces Γ, φ ⊢ φ.',
  '→i': 'Introducción de →: de una subprueba de Γ, φ ⊢ ψ se concluye Γ ⊢ φ → ψ, descargando φ.',
  '→e': 'Eliminación de → (modus ponens): de φ → ψ y φ se concluye ψ.',
  '¬i': 'Introducción de ¬: si suponer φ deriva ⊥, se concluye ¬φ, descargando φ.',
  '¬e': 'Eliminación de ¬: de φ y ¬φ se concluye ⊥.',
  RAA: 'Reducción al absurdo (regla CLÁSICA): si suponer ¬φ deriva ⊥, se concluye φ.',
};

function explicar(regla: string): string {
  for (const clave of Object.keys(REGLAS)) {
    if (regla.startsWith(clave)) return REGLAS[clave];
  }
  return '';
}

function contarNodos(n: NodoArbol): number {
  return 1 + (n.hijos ?? []).reduce((acc, h) => acc + contarNodos(h), 0);
}

/** Nodo del árbol con revelado: se muestran los primeros `visibles` nodos en postorden. */
function Arbol({
  nodo,
  visibles,
  contador = { n: 0 },
}: {
  nodo: NodoArbol;
  visibles: number;
  contador?: { n: number };
}) {
  // postorden: primero los hijos (premisas), luego la conclusión
  const hijos = (nodo.hijos ?? []).map((h, i) => (
    <Arbol key={i} nodo={h} visibles={visibles} contador={contador} />
  ));
  contador.n += 1;
  const visible = contador.n <= visibles;
  return (
    <span className="ap-nodo" style={{ opacity: visible ? 1 : 0.15 }}>
      {hijos.length > 0 && <span className="ap-premisas">{hijos}</span>}
      {(hijos.length > 0 || nodo.regla) && (
        <span className="ap-inferencia">
          <span className="ap-linea" />
          {nodo.regla && <span className="ap-regla">{visible ? nodo.regla : ''}</span>}
        </span>
      )}
      <span className="ap-conclusion">{visible ? <Mate tex={nodo.concl} /> : <Mate tex="\cdots" />}</span>
    </span>
  );
}

export default function ExploradorDeduccion({ id }: { id?: string }) {
  const [derivacionId, setDerivacionId] = useState(id ?? DERIVACIONES[0].id);
  const derivacion = useMemo(
    () => DERIVACIONES.find((d) => d.id === derivacionId) ?? DERIVACIONES[0],
    [derivacionId],
  );
  const [vista, setVista] = useState<'fitch' | 'arbol'>('fitch');
  const [paso, setPaso] = useState(1);

  const totalPasos = vista === 'fitch' ? derivacion.fitch.length : contarNodos(derivacion.arbol);
  const pasoActual = Math.min(paso, totalPasos);
  const lineaActiva = vista === 'fitch' ? derivacion.fitch[pasoActual - 1] : undefined;

  function cambiar(id: string) {
    setDerivacionId(id);
    setPaso(1);
  }

  return (
    <div className="my-6 rounded-md border border-gray-300 p-4 font-sans text-sm dark:border-gray-600">
      <p className="mb-2 font-bold">Explorador de deducción natural</p>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <select
          value={derivacionId}
          onChange={(e) => cambiar(e.target.value)}
          className="rounded border border-gray-300 px-2 py-1 dark:border-gray-600 dark:bg-gray-900"
          aria-label="Derivación"
        >
          {DERIVACIONES.map((d) => (
            <option key={d.id} value={d.id}>
              {d.titulo}
            </option>
          ))}
        </select>
        <div className="ml-auto flex rounded border border-gray-300 dark:border-gray-600">
          {(['fitch', 'arbol'] as const).map((v) => (
            <button
              key={v}
              onClick={() => {
                setVista(v);
                setPaso(1);
              }}
              className={`px-3 py-1 text-xs font-bold ${
                vista === v ? 'bg-blue-700 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {v === 'fitch' ? 'Fitch' : 'Árbol'}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-3">
        A demostrar: <Mate tex={derivacion.enunciado} />
      </p>

      {vista === 'fitch' ? (
        <table className="border-separate border-spacing-y-0.5">
          <tbody>
            {derivacion.fitch.slice(0, pasoActual).map((linea) => (
              <tr key={linea.num}>
                <td className="pr-3 align-top text-xs text-gray-500">{linea.num}</td>
                <td>
                  <span
                    style={{ paddingLeft: `${linea.nivel * 1.25}rem` }}
                    className="relative block"
                  >
                    {Array.from({ length: linea.nivel }).map((_, i) => (
                      <span
                        key={i}
                        className="absolute top-0 bottom-0 border-l border-gray-400"
                        style={{ left: `${i * 1.25 + 0.25}rem` }}
                      />
                    ))}
                    <span className={linea.abreCaja ? 'border-b border-gray-400 pb-0.5' : ''}>
                      <Mate tex={linea.formula} />
                    </span>
                  </span>
                </td>
                <td className="pl-4 align-top text-xs text-gray-500 italic">{linea.regla}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="arbol-prueba">
          <Arbol nodo={derivacion.arbol} visibles={pasoActual} />
        </div>
      )}

      <div className="mt-3 flex items-center gap-2">
        <button
          onClick={() => setPaso(Math.max(1, pasoActual - 1))}
          disabled={pasoActual <= 1}
          className="rounded border border-gray-400 px-2 py-1 text-xs disabled:opacity-40"
        >
          ← anterior
        </button>
        <button
          onClick={() => setPaso(Math.min(totalPasos, pasoActual + 1))}
          disabled={pasoActual >= totalPasos}
          className="rounded bg-blue-700 px-3 py-1 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-40"
        >
          siguiente paso →
        </button>
        <span className="text-xs text-gray-500">
          {pasoActual} / {totalPasos}
        </span>
      </div>

      <p className="mt-2 min-h-8 text-xs text-gray-500 italic">
        {vista === 'fitch' && lineaActiva
          ? `${lineaActiva.regla}: ${explicar(lineaActiva.regla)}`
          : derivacion.moraleja}
      </p>
    </div>
  );
}
