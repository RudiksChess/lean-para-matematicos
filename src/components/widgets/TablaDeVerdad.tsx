/**
 * TablaDeVerdad — constructor interactivo de tablas de verdad.
 * Una columna por subfórmula (la semántica composicional a la vista);
 * al pasar el cursor por una columna se muestra la cláusula semántica
 * que la justifica. Veredicto: tautología / contradicción / contingencia.
 */
import { useMemo, useState } from 'react';
import {
  type Formula,
  ErrorDeFormula,
  aLatexFormula,
  aTextoFormula,
  atomos,
  parsearFormula,
  subformulas,
} from '../../lib/logica/formulas';
import { clasificar, evaluar, valuaciones } from '../../lib/logica/semantica';
import { Mate } from './Mate';

const MAX_ATOMOS = 4;

const CLAUSULAS: Record<Formula['tipo'], string> = {
  atomo: 'v(p): el valor lo asigna la valuación.',
  no: '⟦¬φ⟧ = T si y solo si ⟦φ⟧ = F.',
  y: '⟦φ∧ψ⟧ = T si y solo si ⟦φ⟧ = T y ⟦ψ⟧ = T.',
  o: '⟦φ∨ψ⟧ = T si y solo si ⟦φ⟧ = T o ⟦ψ⟧ = T (inclusivo).',
  implica: '⟦φ→ψ⟧ = F únicamente cuando ⟦φ⟧ = T y ⟦ψ⟧ = F (implicación material).',
  sii: '⟦φ↔ψ⟧ = T si y solo si ⟦φ⟧ y ⟦ψ⟧ coinciden.',
};

const EJEMPLOS = ['p -> p', 'p | ~p', '(p -> q) <-> (~q -> ~p)', 'p & ~p', '(p -> q) -> p'];

export default function TablaDeVerdad() {
  const [entrada, setEntrada] = useState('(p -> q) <-> (~q -> ~p)');
  const [texto, setTexto] = useState(entrada);
  const [colActiva, setColActiva] = useState<number | null>(null);

  const analisis = useMemo(() => {
    try {
      const f = parsearFormula(texto);
      const ats = atomos(f);
      if (ats.length > MAX_ATOMOS)
        return { error: `Máximo ${MAX_ATOMOS} átomos (esta fórmula tiene ${ats.length}).` };
      if (ats.length === 0) return { error: 'La fórmula necesita al menos un átomo.' };
      return { f, ats, subs: subformulas(f), filas: valuaciones(f), veredicto: clasificar(f) };
    } catch (e) {
      return { error: e instanceof ErrorDeFormula ? e.message : String(e) };
    }
  }, [texto]);

  function insertar(simbolo: string) {
    setEntrada((prev) => prev + simbolo);
  }

  return (
    <div className="my-6 rounded-md border border-gray-300 p-4 font-sans text-sm dark:border-gray-600">
      <p className="mb-2 font-bold">Constructor de tablas de verdad</p>

      <div className="mb-2 flex flex-wrap gap-1">
        {['¬', '∧', '∨', '→', '↔', '(', ')'].map((s) => (
          <button
            key={s}
            onClick={() => insertar(s === '¬' ? '~' : s)}
            className="rounded border border-gray-300 px-2 py-0.5 font-mono hover:bg-blue-50 dark:border-gray-600 dark:hover:bg-blue-950"
          >
            {s}
          </button>
        ))}
        <span className="ml-2 self-center text-xs text-gray-400">
          (o en ASCII: ~ &amp; | -&gt; &lt;-&gt;)
        </span>
      </div>

      <div className="mb-3 flex gap-2">
        <input
          value={entrada}
          onChange={(e) => setEntrada(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && setTexto(entrada)}
          className="min-w-0 flex-1 rounded border border-gray-300 px-2 py-1 font-mono dark:border-gray-600 dark:bg-gray-900"
          aria-label="Fórmula proposicional"
        />
        <button
          onClick={() => setTexto(entrada)}
          className="rounded bg-blue-700 px-3 py-1 font-bold text-white hover:bg-blue-800"
        >
          Evaluar
        </button>
      </div>

      <div className="mb-3 flex flex-wrap gap-2 text-xs">
        {EJEMPLOS.map((e) => (
          <button
            key={e}
            onClick={() => {
              setEntrada(e);
              setTexto(e);
            }}
            className="rounded border border-gray-300 px-2 py-0.5 font-mono hover:bg-blue-50 dark:border-gray-600 dark:hover:bg-blue-950"
          >
            {e}
          </button>
        ))}
      </div>

      {'error' in analisis ? (
        <p className="text-red-600">⚠ {analisis.error}</p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="mx-auto border-collapse text-center">
              <thead>
                <tr>
                  {analisis.ats.map((a) => (
                    <th
                      key={a}
                      className="border border-gray-300 bg-gray-50 px-3 py-1 dark:border-gray-600 dark:bg-gray-800"
                    >
                      <Mate tex={a} />
                    </th>
                  ))}
                  {analisis.subs.map((s, i) => (
                    <th
                      key={i}
                      onMouseEnter={() => setColActiva(i)}
                      onMouseLeave={() => setColActiva(null)}
                      className={`border border-gray-300 px-3 py-1 dark:border-gray-600 ${
                        colActiva === i
                          ? 'bg-blue-100 dark:bg-blue-900'
                          : 'bg-blue-50 dark:bg-blue-950'
                      }`}
                    >
                      <Mate tex={aLatexFormula(s)} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {analisis.filas.map((v, fi) => {
                  const valorFinal = evaluar(analisis.f, v);
                  return (
                    <tr key={fi} className={valorFinal ? '' : 'bg-red-50 dark:bg-red-950/40'}>
                      {analisis.ats.map((a) => (
                        <td
                          key={a}
                          className="border border-gray-300 px-3 py-0.5 font-mono dark:border-gray-600"
                        >
                          {v[a] ? 'T' : 'F'}
                        </td>
                      ))}
                      {analisis.subs.map((s, i) => (
                        <td
                          key={i}
                          className={`border border-gray-300 px-3 py-0.5 font-mono dark:border-gray-600 ${
                            colActiva === i ? 'bg-blue-100 dark:bg-blue-900' : ''
                          }`}
                        >
                          {evaluar(s, v) ? 'T' : 'F'}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="mt-2 min-h-5 text-xs text-gray-500 italic">
            {colActiva !== null
              ? `Justificación de la columna «${aTextoFormula(analisis.subs[colActiva])}»: ${
                  CLAUSULAS[analisis.subs[colActiva].tipo]
                }`
              : 'Pasa el cursor por una columna para ver la cláusula semántica que la justifica.'}
          </p>

          <p className="mt-2">
            Veredicto:{' '}
            <strong
              className={
                analisis.veredicto === 'tautología'
                  ? 'text-green-700 dark:text-green-400'
                  : analisis.veredicto === 'contradicción'
                    ? 'text-red-700 dark:text-red-400'
                    : 'text-amber-700 dark:text-amber-400'
              }
            >
              {analisis.veredicto}
            </strong>
            {analisis.veredicto === 'tautología' &&
              ' — verdadera bajo TODA valuación: por el teorema de completitud, existe una derivación de ella.'}
            {analisis.veredicto === 'contingencia' &&
              ' — las filas resaltadas son las valuaciones que la falsan.'}
          </p>
        </>
      )}
    </div>
  );
}
