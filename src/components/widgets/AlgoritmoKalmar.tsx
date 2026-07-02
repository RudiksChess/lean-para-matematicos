/**
 * AlgoritmoKalmar — «la completitud como programa», ejecutada de verdad.
 * Etapa 1: la tabla de verdad de φ. Etapa 2: la derivación del lema de
 * Kalmár (bilateral) para cada valuación. Etapa 3: el árbol de descarga
 * que funde las 2^k ramas en ⊢ φ. Las derivaciones las construye el motor
 * (lib/logica/kalmar.ts) y cada una pasa un verificador de reglas.
 */
import { useMemo, useState } from 'react';
import {
  type Formula,
  ErrorDeFormula,
  aLatexFormula,
  aTextoFormula,
  atomos,
  parsearFormula,
} from '../../lib/logica/formulas';
import { esTautologia, evaluar, valuaciones } from '../../lib/logica/semantica';
import {
  type NodoDerivacion,
  completitud,
  contextoLiterales,
  enFragmento,
  lemaKalmar,
  seqALatex,
  verificarDerivacion,
} from '../../lib/logica/kalmar';
import { Mate } from './Mate';

const MAX_ATOMOS = 2;

const PRESETS = ['p -> p', '~~p -> p', '(p -> q) -> (~q -> ~p)', '((p -> q) -> p) -> p'];

/** Nombre Lean de cada etapa (módulo 07): se muestra como subtítulo. */
const ETIQUETAS_LEAN = {
  tabla: 'eval v φ',
  lema: 'kalmar_lemma',
  descarga: 'discharge / byCases',
};

function ArbolDeriv({ nodo, profundidadMax = 99 }: { nodo: NodoDerivacion; profundidadMax?: number }) {
  const tieneHijos = nodo.premisas.length > 0 && profundidadMax > 0;
  return (
    <span className="ap-nodo">
      {tieneHijos && (
        <span className="ap-premisas">
          {nodo.premisas.map((h, i) => (
            <ArbolDeriv key={i} nodo={h} profundidadMax={profundidadMax - 1} />
          ))}
        </span>
      )}
      {(tieneHijos || nodo.regla !== 'hipótesis') && (
        <span className="ap-inferencia">
          <span className="ap-linea" />
          <span className="ap-regla">{nodo.regla}</span>
        </span>
      )}
      <span className="ap-conclusion">
        <Mate tex={seqALatex(nodo.seq)} />
      </span>
    </span>
  );
}

export default function AlgoritmoKalmar({ conNombresLean = false }: { conNombresLean?: boolean }) {
  const [entrada, setEntrada] = useState(PRESETS[0]);
  const [texto, setTexto] = useState(entrada);
  const [filaAbierta, setFilaAbierta] = useState<number | null>(0);

  const analisis = useMemo(() => {
    try {
      const g: Formula = parsearFormula(texto);
      if (!enFragmento(g))
        return { error: 'El algoritmo opera sobre el fragmento {¬, →}: usa solo ~, -> y átomos.' };
      const ats = atomos(g);
      if (ats.length > MAX_ATOMOS)
        return { error: `Máximo ${MAX_ATOMOS} átomos para que las derivaciones quepan en pantalla.` };
      if (!esTautologia(g))
        return {
          error: `«${aTextoFormula(g)}» no es tautología: el algoritmo requiere que toda fila sea verdadera (así lo exige el Paso 2).`,
        };
      const filas = valuaciones(g);
      const porFila = filas.map((v) => ({
        v,
        derivacion: lemaKalmar(g, v, contextoLiterales(v, ats)),
      }));
      const total = completitud(g);
      const erroresVerif = [
        ...porFila.flatMap((x) => verificarDerivacion(x.derivacion)),
        ...verificarDerivacion(total),
      ];
      return { g, ats, filas, porFila, total, erroresVerif };
    } catch (e) {
      return { error: e instanceof ErrorDeFormula ? e.message : String(e) };
    }
  }, [texto]);

  return (
    <div className="my-6 rounded-md border border-gray-300 p-4 font-sans text-sm dark:border-gray-600">
      <p className="mb-1 font-bold">El algoritmo de Kalmár, ejecutable</p>
      <p className="mb-3 text-xs text-gray-500">
        De la tabla de verdad a la derivación: el contenido constructivo del teorema de
        completitud.
      </p>

      <div className="mb-2 flex flex-wrap gap-2 text-xs">
        {PRESETS.map((e) => (
          <button
            key={e}
            onClick={() => {
              setEntrada(e);
              setTexto(e);
              setFilaAbierta(0);
            }}
            className="rounded border border-gray-300 px-2 py-0.5 font-mono hover:bg-blue-50 dark:border-gray-600 dark:hover:bg-blue-950"
          >
            {e}
          </button>
        ))}
      </div>
      <div className="mb-4 flex gap-2">
        <input
          value={entrada}
          onChange={(e) => setEntrada(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && setTexto(entrada)}
          className="min-w-0 flex-1 rounded border border-gray-300 px-2 py-1 font-mono dark:border-gray-600 dark:bg-gray-900"
          aria-label="Tautología del fragmento {¬,→}"
        />
        <button
          onClick={() => {
            setTexto(entrada);
            setFilaAbierta(0);
          }}
          className="rounded bg-blue-700 px-3 py-1 font-bold text-white hover:bg-blue-800"
        >
          Ejecutar
        </button>
      </div>

      {'error' in analisis ? (
        <p className="text-red-600">⚠ {analisis.error}</p>
      ) : (
        <>
          {/* Etapa 1: tabla */}
          <h4 className="mt-2 mb-1 font-bold">
            Etapa 1 · La tabla de verdad{' '}
            {conNombresLean && <code className="font-normal text-gray-500">({ETIQUETAS_LEAN.tabla})</code>}
          </h4>
          <div className="overflow-x-auto">
            <table className="border-collapse text-center">
              <thead>
                <tr>
                  {analisis.ats.map((a) => (
                    <th key={a} className="border border-gray-300 px-3 py-1 dark:border-gray-600">
                      <Mate tex={a} />
                    </th>
                  ))}
                  <th className="border border-gray-300 bg-blue-50 px-3 py-1 dark:border-gray-600 dark:bg-blue-950">
                    <Mate tex={aLatexFormula(analisis.g)} />
                  </th>
                  <th className="border border-gray-300 px-3 py-1 text-xs dark:border-gray-600">
                    derivación de la fila
                  </th>
                </tr>
              </thead>
              <tbody>
                {analisis.filas.map((v, i) => (
                  <tr key={i}>
                    {analisis.ats.map((a) => (
                      <td key={a} className="border border-gray-300 px-3 py-0.5 font-mono dark:border-gray-600">
                        {v[a] ? 'T' : 'F'}
                      </td>
                    ))}
                    <td className="border border-gray-300 px-3 py-0.5 font-mono dark:border-gray-600">
                      {evaluar(analisis.g, v) ? 'T' : 'F'}
                    </td>
                    <td className="border border-gray-300 px-2 py-0.5 dark:border-gray-600">
                      <button
                        onClick={() => setFilaAbierta(filaAbierta === i ? null : i)}
                        className="text-xs text-blue-700 underline dark:text-blue-400"
                      >
                        {filaAbierta === i ? 'ocultar' : 'ver'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Etapa 2: lema por fila */}
          {filaAbierta !== null && (
            <>
              <h4 className="mt-4 mb-1 font-bold">
                Etapa 2 · El lema de Kalmár en la fila {filaAbierta + 1}{' '}
                {conNombresLean && <code className="font-normal text-gray-500">({ETIQUETAS_LEAN.lema})</code>}
              </h4>
              <p className="mb-1 text-xs text-gray-500">
                El contexto de literales de la fila deriva la fórmula (bilateral: derivaría su
                negación si la fila la falsara). Cada paso lleva su regla.
              </p>
              <div className="arbol-prueba">
                <ArbolDeriv nodo={analisis.porFila[filaAbierta].derivacion} />
              </div>
            </>
          )}

          {/* Etapa 3: descarga */}
          <h4 className="mt-4 mb-1 font-bold">
            Etapa 3 · Descarga de los átomos{' '}
            {conNombresLean && <code className="font-normal text-gray-500">({ETIQUETAS_LEAN.descarga})</code>}
          </h4>
          <p className="mb-1 text-xs text-gray-500">
            El análisis por casos clásico (byCases, vía RAA) funde las {analisis.filas.length}{' '}
            ramas en una derivación sin hipótesis. (Se muestran los últimos niveles; las hojas
            son las derivaciones de la Etapa 2.)
          </p>
          <div className="arbol-prueba">
            <ArbolDeriv nodo={analisis.total} profundidadMax={analisis.ats.length} />
          </div>

          <p className="mt-3 text-xs font-semibold text-green-700 dark:text-green-400">
            ✓ Verificador independiente: {analisis.erroresVerif.length === 0
              ? `las ${analisis.filas.length + 1} derivaciones construidas son instancias correctas de las reglas.`
              : `ERRORES: ${analisis.erroresVerif.join('; ')}`}
          </p>
        </>
      )}
    </div>
  );
}
