/**
 * VisorDeMetas — una reconstrucción pedagógica y estática del infoview de
 * Lean. Para un guion táctico curado muestra estados ya descritos en los
 * datos locales; no abre Lean ni ejecuta tácticas.
 */
import { useMemo, useState } from 'react';
import { GUIONES } from '../../lib/lean/guiones';

export default function VisorDeMetas() {
  const [id, setId] = useState(GUIONES[0].id);
  const guion = useMemo(() => GUIONES.find((g) => g.id === id) ?? GUIONES[0], [id]);
  const [paso, setPaso] = useState(0);
  const actual = guion.pasos[Math.min(paso, guion.pasos.length - 1)];

  return (
    <div className="my-6 rounded-md border border-gray-300 p-4 font-sans text-sm dark:border-gray-600">
      <p className="mb-2 font-bold">Visor de metas (el «infoview» de Lean)</p>
      <p className="mb-3 text-xs text-gray-500">
        Simulación didáctica de guiones curados: los estados se muestran aquí, pero Lean no se
        ejecuta en el navegador. La comprobación formal ocurre al compilar el archivo Lean.
      </p>
      <select
        value={id}
        onChange={(e) => {
          setId(e.target.value);
          setPaso(0);
        }}
        className="mb-3 rounded border border-gray-300 px-2 py-1 dark:border-gray-600 dark:bg-gray-900"
        aria-label="Guion táctico"
      >
        {GUIONES.map((g) => (
          <option key={g.id} value={g.id}>
            {g.titulo}
          </option>
        ))}
      </select>

      <pre className="mb-3 overflow-x-auto rounded bg-gray-100 p-2 font-mono text-xs dark:bg-gray-800">
        {guion.enunciado}
        {'\n'}
        {guion.pasos
          .slice(1, paso + 1)
          .map((s) => '  ' + s.tactica)
          .join('\n')}
      </pre>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded border border-gray-200 p-2 dark:border-gray-700">
          <p className="mb-1 text-xs font-bold tracking-wide text-gray-500 uppercase">
            Estado de la meta
          </p>
          {actual.metas.length === 0 ? (
            <p className="font-mono text-green-700 dark:text-green-400">No goals 🎉</p>
          ) : (
            actual.metas.map((m, i) => (
              <div key={i} className="font-mono text-xs leading-relaxed">
                {m.hipotesis.map((h) => (
                  <div key={h.nombre}>
                    <span className="text-blue-700 dark:text-blue-400">{h.nombre}</span> : {h.tipo}
                  </div>
                ))}
                <div className="mt-1 border-t border-gray-300 pt-1 dark:border-gray-600">
                  <span className="font-bold">⊢</span> {m.objetivo}
                </div>
              </div>
            ))
          )}
        </div>
        <div className="rounded border border-gray-200 p-2 dark:border-gray-700">
          <p className="mb-1 text-xs font-bold tracking-wide text-gray-500 uppercase">
            Término en construcción
          </p>
          <p className="font-mono text-xs">{actual.terminoParcial}</p>
          <p className="mt-2 text-xs text-gray-500 italic">{actual.explicacion}</p>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          onClick={() => setPaso(Math.max(0, paso - 1))}
          disabled={paso <= 0}
          className="rounded border border-gray-400 px-2 py-1 text-xs disabled:opacity-40"
        >
          ← anterior
        </button>
        <button
          onClick={() => setPaso(Math.min(guion.pasos.length - 1, paso + 1))}
          disabled={paso >= guion.pasos.length - 1}
          className="rounded bg-blue-700 px-3 py-1 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-40"
        >
          {paso + 1 < guion.pasos.length ? `ejecutar: ${guion.pasos[paso + 1].tactica}` : 'fin'}
        </button>
        <span className="text-xs text-gray-500">
          paso {paso} / {guion.pasos.length - 1}
        </span>
      </div>
    </div>
  );
}
