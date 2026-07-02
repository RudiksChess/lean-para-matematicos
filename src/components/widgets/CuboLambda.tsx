/**
 * CuboLambda — el cubo de Barendregt interactivo.
 * Hover sobre un eje: qué dependencia añade, con su par (s₁, s₂).
 * Click en un vértice: sus pares permitidos, un habitante canónico y,
 * donde aplica, la forma en Lean.
 */
import { useState } from 'react';
import { Mate } from './Mate';

interface Sistema {
  id: string;
  nombre: string;
  /** posición 3D lógica: [λ2, λω̲, λP] ∈ {0,1}³ */
  pos: [number, number, number];
  pares: string;
  habitante: string;
  notas: string;
  lean?: string;
}

const SISTEMAS: Sistema[] = [
  {
    id: 'l_flecha', nombre: '\\lambda{\\to}', pos: [0, 0, 0],
    pares: '(*, *)',
    habitante: '\\lambda x{:}\\sigma.\\, x \\;:\\; \\sigma \\to \\sigma',
    notas: 'El cálculo simplemente tipado: términos que dependen de términos.',
  },
  {
    id: 'l2', nombre: '\\lambda 2', pos: [1, 0, 0],
    pares: '(*, *), (\\square, *)',
    habitante: '\\Lambda \\alpha{:}*.\\, \\lambda x{:}\\alpha.\\, x \\;:\\; \\Pi \\alpha{:}*.\\, \\alpha \\to \\alpha',
    notas: 'Polimorfismo (Sistema F): términos que dependen de tipos.',
    lean: 'def id {α : Type} (x : α) : α := x',
  },
  {
    id: 'lw', nombre: '\\lambda \\underline{\\omega}', pos: [0, 1, 0],
    pares: '(*, *), (\\square, \\square)',
    habitante: '\\lambda \\alpha{:}*.\\, \\alpha \\to \\alpha \\;:\\; * \\to *',
    notas: 'Constructores de tipos: tipos que dependen de tipos (kinds).',
    lean: 'def F (α : Type) : Type := α → α',
  },
  {
    id: 'lp', nombre: '\\lambda P', pos: [0, 0, 1],
    pares: '(*, *), (*, \\square)',
    habitante: 'Q : S \\to S \\to * \\quad\\text{(un predicado)}',
    notas: 'Tipos dependientes: tipos que dependen de términos. Codifica la lógica de predicados (PAT).',
    lean: 'def Q (x y : S) : Prop := …',
  },
  {
    id: 'lw2', nombre: '\\lambda \\omega', pos: [1, 1, 0],
    pares: '(*, *), (\\square, *), (\\square, \\square)',
    habitante: '\\text{polimorfismo} + \\text{constructores}',
    notas: 'λ2 + λω̲: la base teórica del sistema de tipos de Haskell.',
  },
  {
    id: 'lp2', nombre: '\\lambda P2', pos: [1, 0, 1],
    pares: '(*, *), (\\square, *), (*, \\square)',
    habitante: '\\text{polimorfismo} + \\text{dependencia}',
    notas: 'Lógica de predicados de segundo orden.',
  },
  {
    id: 'lpw', nombre: '\\lambda P\\underline{\\omega}', pos: [0, 1, 1],
    pares: '(*, *), (\\square, \\square), (*, \\square)',
    habitante: '\\texttt{Vec} : * \\to \\texttt{nat} \\to *',
    notas: 'Constructores + dependencia: familias de tipos totalmente genéricas.',
  },
  {
    id: 'lc', nombre: '\\lambda C = \\text{CoC}', pos: [1, 1, 1],
    pares: '(*, *), (\\square, *), (\\square, \\square), (*, \\square)',
    habitante: '\\text{las cuatro dependencias a la vez}',
    notas: 'El Cálculo de Construcciones (Coquand–Huet): vértice opuesto a λ→. Con tipos inductivos (la «I») es el CIC, el motor de Lean.',
    lean: 'theorem propiedad {S : Type} (Q : S → S → Prop) : (∀ x y, Q x y) → ∀ u, Q u u := fun h u => h u u',
  },
];

const EJES = [
  {
    id: 'x', nombre: 'λ2: términos ← tipos', par: '(\\square, *)',
    explica: 'Añade la abstracción de tipo Λα:*. M: funciones polimórficas, que toman un tipo y devuelven un término.',
  },
  {
    id: 'y', nombre: 'λω̲: tipos ← tipos', par: '(\\square, \\square)',
    explica: 'Añade los constructores de tipos λα:*. A y sus kinds (*→*): funciones en el nivel de los tipos.',
  },
  {
    id: 'z', nombre: 'λP: tipos ← términos', par: '(*, \\square)',
    explica: 'Añade los productos dependientes Πx:A. B con kinds dependientes (S→*): predicados y cuantificación. La regla de formación generalizada elige qué pares (s₁,s₂) se permiten.',
  },
];

/** proyección isométrica simple de {0,1}³ a 2D */
function proyectar([x, y, z]: [number, number, number]): [number, number] {
  const px = 70 + x * 150 + y * 55;
  const py = 205 - z * 130 - y * 48;
  return [px, py];
}

export default function CuboLambda() {
  const [vertice, setVertice] = useState<Sistema>(SISTEMAS[7]);
  const [eje, setEje] = useState<(typeof EJES)[number] | null>(null);

  /** arista pertenece al eje e si los extremos difieren exactamente en esa coordenada */
  const aristas: { a: Sistema; b: Sistema; eje: string }[] = [];
  for (const a of SISTEMAS)
    for (const b of SISTEMAS) {
      const d = [0, 1, 2].filter((i) => a.pos[i] !== b.pos[i]);
      if (d.length === 1 && a.pos[d[0]] === 0) {
        aristas.push({ a, b, eje: ['x', 'y', 'z'][d[0]] });
      }
    }

  return (
    <div className="my-6 rounded-md border border-gray-300 p-4 font-sans text-sm dark:border-gray-600">
      <p className="mb-2 font-bold">El cubo-λ interactivo</p>
      <div className="flex flex-wrap gap-6">
        <svg viewBox="0 0 340 260" className="max-w-full" width="340" height="260" role="img" aria-label="Cubo lambda de Barendregt">
          {aristas.map(({ a, b, eje: e }, i) => {
            const [x1, y1] = proyectar(a.pos);
            const [x2, y2] = proyectar(b.pos);
            const activo = eje?.id === e;
            return (
              <line
                key={i}
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke={activo ? '#1d4ed8' : '#9ca3af'}
                strokeWidth={activo ? 3 : 1.5}
                onMouseEnter={() => setEje(EJES.find((x) => x.id === e)!)}
                onMouseLeave={() => setEje(null)}
                style={{ cursor: 'help' }}
              />
            );
          })}
          {SISTEMAS.map((s) => {
            const [x, y] = proyectar(s.pos);
            const activo = vertice.id === s.id;
            return (
              <g key={s.id} onClick={() => setVertice(s)} style={{ cursor: 'pointer' }}>
                <circle cx={x} cy={y} r={activo ? 9 : 6} fill={activo ? '#1d4ed8' : '#6b7280'} />
                <foreignObject x={x - 34} y={s.pos[2] === 1 && s.pos[1] === 0 ? y - 34 : y + 8} width="72" height="26">
                  <div style={{ textAlign: 'center', fontSize: '13px' }}>
                    <Mate tex={s.nombre} />
                  </div>
                </foreignObject>
              </g>
            );
          })}
        </svg>

        <div className="min-w-56 flex-1">
          {eje ? (
            <>
              <p className="font-bold">{eje.nombre}</p>
              <p className="my-1">
                Par de la regla de formación: <Mate tex={eje.par} />
              </p>
              <p className="text-gray-600 dark:text-gray-300">{eje.explica}</p>
            </>
          ) : (
            <>
              <p className="font-bold">
                <Mate tex={vertice.nombre} />
              </p>
              <p className="my-1">
                Pares permitidos: <Mate tex={`\\{${vertice.pares}\\}`} />
              </p>
              <p className="my-1">
                <Mate tex={vertice.habitante} />
              </p>
              <p className="text-gray-600 dark:text-gray-300">{vertice.notas}</p>
              {vertice.lean && (
                <pre className="mt-2 overflow-x-auto rounded bg-gray-100 p-2 font-mono text-xs dark:bg-gray-800">
                  {vertice.lean}
                </pre>
              )}
            </>
          )}
          <p className="mt-3 text-xs text-gray-400">
            Pasa el cursor por una arista (eje = dependencia añadida) y pulsa un vértice (sistema).
          </p>
        </div>
      </div>
    </div>
  );
}
