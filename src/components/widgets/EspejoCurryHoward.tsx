/**
 * EspejoCurryHoward — la misma estructura vista dos veces: a la izquierda,
 * la derivación en NJ (fragmento →); a la derecha, la derivación de tipado
 * del λ-término. Pasar el cursor por un nodo resalta su contraparte.
 * El preset «desvío» permite además ver la normalización: eliminar una
 * introducción seguida de su eliminación ES β-reducir el término.
 */
import { useState } from 'react';
import { Mate } from './Mate';

interface NodoPar {
  /** clave compartida entre los dos lados */
  clave: string;
  logica: string; // juicio NJ en LaTeX
  tipado: string; // juicio de tipado en LaTeX
  regla: { logica: string; tipado: string };
  hijos?: NodoPar[];
}

interface Preset {
  id: string;
  titulo: string;
  arbol: NodoPar;
  /** para el preset con desvío: el árbol tras normalizar */
  normalizado?: NodoPar;
  moraleja: string;
}

const PRESETS: Preset[] = [
  {
    id: 'k',
    titulo: 'K: p → (q → p)',
    moraleja:
      'Cada regla lógica es un constructor de términos: →I es una abstracción λ; la hipótesis es una variable.',
    arbol: {
      clave: 'r',
      logica: '\\vdash p \\to (q \\to p)',
      tipado: '\\vdash \\lambda x{:}p.\\, \\lambda y{:}q.\\, x \\;:\\; p \\to (q \\to p)',
      regla: { logica: '→I', tipado: 'abstracción' },
      hijos: [
        {
          clave: 'r.0',
          logica: 'p \\vdash q \\to p',
          tipado: 'x{:}p \\vdash \\lambda y{:}q.\\, x \\;:\\; q \\to p',
          regla: { logica: '→I', tipado: 'abstracción' },
          hijos: [
            {
              clave: 'r.0.0',
              logica: 'p,\\, q \\vdash p',
              tipado: 'x{:}p,\\, y{:}q \\vdash x : p',
              regla: { logica: 'Ax', tipado: 'variable' },
            },
          ],
        },
      ],
    },
  },
  {
    id: 'desvio',
    titulo: 'Un desvío: (λx:p. x) aplicado a una prueba de p',
    moraleja:
      'Una →I seguida de su →E es un rodeo. Eliminarlo (normalizar la prueba) ES β-reducir el término: la dinámica de las pruebas y la de los programas coinciden.',
    arbol: {
      clave: 'r',
      logica: 'p \\vdash p',
      tipado: 'z{:}p \\vdash (\\lambda x{:}p.\\, x)\\, z : p',
      regla: { logica: '→E', tipado: 'aplicación' },
      hijos: [
        {
          clave: 'r.0',
          logica: 'p \\vdash p \\to p',
          tipado: 'z{:}p \\vdash \\lambda x{:}p.\\, x \\;:\\; p \\to p',
          regla: { logica: '→I', tipado: 'abstracción' },
          hijos: [
            {
              clave: 'r.0.0',
              logica: 'p,\\, p \\vdash p',
              tipado: 'z{:}p,\\, x{:}p \\vdash x : p',
              regla: { logica: 'Ax', tipado: 'variable' },
            },
          ],
        },
        {
          clave: 'r.1',
          logica: 'p \\vdash p',
          tipado: 'z{:}p \\vdash z : p',
          regla: { logica: 'Ax', tipado: 'variable' },
        },
      ],
    },
    normalizado: {
      clave: 'r',
      logica: 'p \\vdash p',
      tipado: 'z{:}p \\vdash z : p',
      regla: { logica: 'Ax', tipado: 'variable' },
    },
  },
];

function Lado({
  nodo,
  lado,
  activo,
  setActivo,
}: {
  nodo: NodoPar;
  lado: 'logica' | 'tipado';
  activo: string | null;
  setActivo: (c: string | null) => void;
}) {
  const esActivo = activo === nodo.clave;
  return (
    <span className="ap-nodo">
      {nodo.hijos && nodo.hijos.length > 0 && (
        <span className="ap-premisas">
          {nodo.hijos.map((h) => (
            <Lado key={h.clave} nodo={h} lado={lado} activo={activo} setActivo={setActivo} />
          ))}
        </span>
      )}
      <span className="ap-inferencia">
        <span className="ap-linea" />
        <span className="ap-regla">{nodo.regla[lado]}</span>
      </span>
      <span
        className="ap-conclusion rounded"
        style={esActivo ? { background: 'rgba(29,78,216,0.18)' } : undefined}
        onMouseEnter={() => setActivo(nodo.clave)}
        onMouseLeave={() => setActivo(null)}
      >
        <Mate tex={nodo[lado]} />
      </span>
    </span>
  );
}

export default function EspejoCurryHoward() {
  const [id, setId] = useState(PRESETS[0].id);
  const preset = PRESETS.find((p) => p.id === id) ?? PRESETS[0];
  const [activo, setActivo] = useState<string | null>(null);
  const [normalizado, setNormalizado] = useState(false);

  const arbol = normalizado && preset.normalizado ? preset.normalizado : preset.arbol;

  return (
    <div className="my-6 rounded-md border border-gray-300 p-4 font-sans text-sm dark:border-gray-600">
      <p className="mb-2 font-bold">El espejo de Curry–Howard</p>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <select
          value={id}
          onChange={(e) => {
            setId(e.target.value);
            setNormalizado(false);
          }}
          className="rounded border border-gray-300 px-2 py-1 dark:border-gray-600 dark:bg-gray-900"
        >
          {PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.titulo}
            </option>
          ))}
        </select>
        {preset.normalizado && (
          <button
            onClick={() => setNormalizado(!normalizado)}
            className="rounded bg-blue-700 px-3 py-1 text-xs font-bold text-white hover:bg-blue-800"
          >
            {normalizado ? '↩ deshacer' : 'normalizar = β-reducir'}
          </button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <p className="mb-1 text-center text-xs font-bold tracking-wide text-gray-500 uppercase">
            Prueba (NJ)
          </p>
          <div className="arbol-prueba">
            <Lado nodo={arbol} lado="logica" activo={activo} setActivo={setActivo} />
          </div>
        </div>
        <div>
          <p className="mb-1 text-center text-xs font-bold tracking-wide text-gray-500 uppercase">
            Programa (λ→)
          </p>
          <div className="arbol-prueba">
            <Lado nodo={arbol} lado="tipado" activo={activo} setActivo={setActivo} />
          </div>
        </div>
      </div>

      <p className="mt-2 text-xs text-gray-500 italic">
        {activo
          ? 'Los nodos resaltados son el MISMO nodo: borrar los términos del lado derecho da el izquierdo.'
          : preset.moraleja}
      </p>
    </div>
  );
}
