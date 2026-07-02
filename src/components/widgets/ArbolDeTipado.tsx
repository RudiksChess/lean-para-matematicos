/**
 * ArbolDeTipado — derivaciones de tipado de λ→ exploradas desde la
 * conclusión hacia arriba, con las dos presentaciones de la tesis:
 * árbol de inferencia y notación de banderas.
 */
import { useMemo, useState } from 'react';
import { Mate } from './Mate';

interface NodoTipado {
  /** Juicio en LaTeX */
  juicio: string;
  regla?: 'variable' | 'aplicación' | 'abstracción';
  hijos?: NodoTipado[];
}

interface PasoBandera {
  num: string;
  tex: string;
  razon: string;
  nivel: number;
  bandera?: boolean;
}

interface JuicioCurado {
  id: string;
  titulo: string;
  arbol: NodoTipado;
  banderas: PasoBandera[];
}

const REGLAS: Record<string, string> = {
  variable: 'Si (x : σ) ∈ Γ, entonces Γ ⊢ x : σ.',
  aplicación: 'De Γ ⊢ M : σ→τ y Γ ⊢ N : σ se concluye Γ ⊢ M N : τ.',
  abstracción: 'De Γ, x:σ ⊢ M : τ se concluye Γ ⊢ λx:σ. M : σ→τ.',
};

const JUICIOS: JuicioCurado[] = [
  {
    id: 'identidad',
    titulo: 'La identidad: ⊢ λx:σ. x : σ→σ',
    arbol: {
      juicio: '\\vdash \\lambda x{:}\\sigma.\\, x \\;:\\; \\sigma \\to \\sigma',
      regla: 'abstracción',
      hijos: [
        {
          juicio: 'x{:}\\sigma \\vdash x : \\sigma',
          regla: 'variable',
          hijos: [],
        },
      ],
    },
    banderas: [
      { num: '(a)', tex: 'x : \\sigma', razon: '', nivel: 1, bandera: true },
      { num: '(1)', tex: 'x : \\sigma', razon: '(variable) en (a)', nivel: 1 },
      {
        num: '(2)',
        tex: '\\lambda x{:}\\sigma.\\, x \\;:\\; \\sigma \\to \\sigma',
        razon: '(abstracción) en (1)',
        nivel: 0,
      },
    ],
  },
  {
    id: 'composicion',
    titulo: 'El flagderiv de la tesis: ⊢ λy:α→β. λz:α. y z : (α→β)→α→β',
    arbol: {
      juicio:
        '\\vdash \\lambda y{:}\\alpha{\\to}\\beta.\\, \\lambda z{:}\\alpha.\\, y\\,z \\;:\\; (\\alpha{\\to}\\beta) \\to \\alpha \\to \\beta',
      regla: 'abstracción',
      hijos: [
        {
          juicio:
            'y{:}\\alpha{\\to}\\beta \\vdash \\lambda z{:}\\alpha.\\, y\\,z \\;:\\; \\alpha \\to \\beta',
          regla: 'abstracción',
          hijos: [
            {
              juicio: 'y{:}\\alpha{\\to}\\beta,\\, z{:}\\alpha \\vdash y\\,z : \\beta',
              regla: 'aplicación',
              hijos: [
                {
                  juicio:
                    'y{:}\\alpha{\\to}\\beta,\\, z{:}\\alpha \\vdash y : \\alpha \\to \\beta',
                  regla: 'variable',
                  hijos: [],
                },
                {
                  juicio: 'y{:}\\alpha{\\to}\\beta,\\, z{:}\\alpha \\vdash z : \\alpha',
                  regla: 'variable',
                  hijos: [],
                },
              ],
            },
          ],
        },
      ],
    },
    banderas: [
      { num: '(a)', tex: 'y : \\alpha \\to \\beta', razon: '', nivel: 1, bandera: true },
      { num: '(b)', tex: 'z : \\alpha', razon: '', nivel: 2, bandera: true },
      { num: '(1)', tex: 'y : \\alpha \\to \\beta', razon: '(variable) en (a)', nivel: 2 },
      { num: '(2)', tex: 'z : \\alpha', razon: '(variable) en (b)', nivel: 2 },
      { num: '(3)', tex: 'y\\,z : \\beta', razon: '(aplicación) en (1) y (2)', nivel: 2 },
      {
        num: '(4)',
        tex: '\\lambda z{:}\\alpha.\\, y\\,z \\;:\\; \\alpha \\to \\beta',
        razon: '(abstracción) en (3)',
        nivel: 1,
      },
      {
        num: '(5)',
        tex: '\\lambda y{:}\\alpha{\\to}\\beta.\\, \\lambda z{:}\\alpha.\\, y\\,z \\;:\\; (\\alpha{\\to}\\beta) \\to \\alpha \\to \\beta',
        razon: '(abstracción) en (4)',
        nivel: 0,
      },
    ],
  },
];

function Nodo({
  nodo,
  expandidos,
  alternar,
  ruta,
  setRegla,
}: {
  nodo: NodoTipado;
  expandidos: Set<string>;
  alternar: (ruta: string) => void;
  ruta: string;
  setRegla: (r: string | null) => void;
}) {
  const abierto = expandidos.has(ruta);
  const esHoja = (nodo.hijos?.length ?? 0) === 0;
  return (
    <span className="ap-nodo">
      {abierto && !esHoja && (
        <span className="ap-premisas">
          {nodo.hijos!.map((h, i) => (
            <Nodo
              key={i}
              nodo={h}
              expandidos={expandidos}
              alternar={alternar}
              ruta={`${ruta}.${i}`}
              setRegla={setRegla}
            />
          ))}
        </span>
      )}
      {nodo.regla && (abierto || esHoja) ? (
        <span className="ap-inferencia">
          <span className="ap-linea" />
          <button
            className="ap-regla cursor-help underline decoration-dotted"
            onMouseEnter={() => setRegla(nodo.regla!)}
            onMouseLeave={() => setRegla(null)}
          >
            ({nodo.regla})
          </button>
        </span>
      ) : null}
      <span className="ap-conclusion">
        {!esHoja && (
          <button
            onClick={() => alternar(ruta)}
            className="mr-1 rounded border border-gray-300 px-1 text-xs text-gray-500 dark:border-gray-600"
            title={abierto ? 'contraer premisas' : '¿de dónde sale este juicio?'}
          >
            {abierto ? '−' : '+'}
          </button>
        )}
        <Mate tex={nodo.juicio} />
      </span>
    </span>
  );
}

export default function ArbolDeTipado() {
  const [id, setId] = useState(JUICIOS[0].id);
  const juicio = useMemo(() => JUICIOS.find((j) => j.id === id) ?? JUICIOS[0], [id]);
  const [vista, setVista] = useState<'arbol' | 'banderas'>('arbol');
  const [expandidos, setExpandidos] = useState<Set<string>>(new Set());
  const [regla, setRegla] = useState<string | null>(null);

  function alternar(ruta: string) {
    const s = new Set(expandidos);
    s.has(ruta) ? s.delete(ruta) : s.add(ruta);
    setExpandidos(s);
  }

  return (
    <div className="my-6 rounded-md border border-gray-300 p-4 font-sans text-sm dark:border-gray-600">
      <p className="mb-2 font-bold">Explorador de derivaciones de tipado (λ→)</p>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <select
          value={id}
          onChange={(e) => {
            setId(e.target.value);
            setExpandidos(new Set());
          }}
          className="rounded border border-gray-300 px-2 py-1 dark:border-gray-600 dark:bg-gray-900"
        >
          {JUICIOS.map((j) => (
            <option key={j.id} value={j.id}>
              {j.titulo}
            </option>
          ))}
        </select>
        <div className="ml-auto flex rounded border border-gray-300 dark:border-gray-600">
          {(['arbol', 'banderas'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setVista(v)}
              className={`px-3 py-1 text-xs font-bold ${
                vista === v ? 'bg-blue-700 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {v === 'arbol' ? 'Árbol' : 'Banderas'}
            </button>
          ))}
        </div>
      </div>

      {vista === 'arbol' ? (
        <>
          <p className="mb-2 text-xs text-gray-500">
            Se parte de la conclusión; pulsa «+» para preguntar de dónde sale cada juicio
            (leyendo las reglas de abajo hacia arriba).
          </p>
          <div className="arbol-prueba">
            <Nodo
              nodo={juicio.arbol}
              expandidos={expandidos}
              alternar={alternar}
              ruta="r"
              setRegla={setRegla}
            />
          </div>
        </>
      ) : (
        <div className="banderas">
          <table>
            <tbody>
              {juicio.banderas.map((p) => (
                <tr key={p.num}>
                  <td className="bandera-num">{p.num}</td>
                  <td>
                    {Array.from({ length: p.nivel }).reduce<React.ReactNode>(
                      (interior) => <span className="bandera-caja">{interior}</span>,
                      p.bandera ? (
                        <span className="bandera-intro">
                          <Mate tex={p.tex} />
                        </span>
                      ) : (
                        <Mate tex={p.tex} />
                      ),
                    )}
                  </td>
                  <td className="bandera-razon">{p.razon}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-2 min-h-5 text-xs text-gray-500 italic">
        {regla
          ? `(${regla}): ${REGLAS[regla]}`
          : 'Pasa el cursor por el nombre de una regla para ver su esquema. Las dos vistas presentan la MISMA derivación.'}
      </p>
    </div>
  );
}
