/**
 * ReductorBeta — β-reducción interactiva paso a paso.
 * El lector elige el redex; cada contracción muestra la sustitución
 * M[x := N] y las advertencias de α-renombre, con la justificación siempre
 * a la vista (como en la tesis).
 */
import { useMemo, useState } from 'react';
import { parsear, ErrorDeParseo } from '../../lib/lambda/parser';
import { type Termino, aLatex, aTexto, esFormaNormal as _ } from '../../lib/lambda/terminos';
import {
  type Camino,
  contraer,
  esFormaNormal,
  redexAplicativo,
  redexNormal,
  redexes,
} from '../../lib/lambda/reduccion';
import { Mate } from './Mate';

const LIMITE_PASOS = 30;

interface Paso {
  termino: Termino;
  justificacion: string; // LaTeX o texto
  avisoAlfa?: string;
}

const PRESETS: { nombre: string; termino: string; nota: string }[] = [
  { nombre: '(λx. x) y', termino: '(\\x. x) y', nota: 'La identidad aplicada: un solo paso.' },
  {
    nombre: '(λx. λy. x y) y',
    termino: '(\\x. \\y. x y) y',
    nota: 'Obliga a un α-renombre: y está libre en el argumento.',
  },
  {
    nombre: 'Ω',
    termino: '(\\x. x x) (\\x. x x)',
    nota: 'El término sin forma normal: se reduce a sí mismo.',
  },
  {
    nombre: 'K I Ω',
    termino: '(\\x. \\y. x) (\\z. z) ((\\x. x x) (\\x. x x))',
    nota: 'La estrategia normal termina; la aplicativa no.',
  },
  {
    nombre: 'suc 1 (Church)',
    termino: '(\\n. \\f. \\x. f (n f x)) (\\f. \\x. f x)',
    nota: 'El sucesor sobre el numeral de Church 1: normaliza al numeral 2.',
  },
];

export default function ReductorBeta() {
  const [entrada, setEntrada] = useState(PRESETS[1].termino);
  const [error, setError] = useState<string | null>(null);
  const [historia, setHistoria] = useState<Paso[] | null>(null);

  const actual = historia?.at(-1)?.termino ?? null;
  const listaRedexes = useMemo(() => (actual ? redexes(actual) : []), [actual]);
  const enFormaNormal = actual !== null && listaRedexes.length === 0;
  const limiteAlcanzado = (historia?.length ?? 0) > LIMITE_PASOS;

  function cargar(texto: string) {
    setEntrada(texto);
    setError(null);
    try {
      const t = parsear(texto);
      setHistoria([{ termino: t, justificacion: 'término inicial' }]);
    } catch (e) {
      setError(e instanceof ErrorDeParseo ? e.message : String(e));
      setHistoria(null);
    }
  }

  function reducirEn(camino: Camino) {
    if (!actual || limiteAlcanzado) return;
    const paso = contraer(actual, camino);
    const avisoAlfa =
      paso.renombramientos.length > 0
        ? paso.renombramientos
            .map((r) => `${r.de} ↦ ${r.a} (porque ${r.de} ∈ FV(N): renombrar evita la captura)`)
            .join('; ')
        : undefined;
    const justificacion = `(\\lambda ${paso.parametro}.\\, ${aLatex(paso.cuerpo)})\\, ${aLatex(
      paso.argumento,
    )} \\to_\\beta ${aLatex(paso.cuerpo)}[${paso.parametro} := ${aLatex(paso.argumento)}]`;
    setHistoria([...historia!, { termino: paso.resultado, justificacion, avisoAlfa }]);
  }

  function pasoEstrategia(estrategia: 'normal' | 'aplicativa') {
    if (!actual) return;
    const r = estrategia === 'normal' ? redexNormal(actual) : redexAplicativo(actual);
    if (r) reducirEn(r.camino);
  }

  // resaltar los redexes en el término actual (por índice)
  return (
    <div className="my-6 rounded-md border border-gray-300 p-4 font-sans text-sm dark:border-gray-600">
      <p className="mb-2 font-bold">Reductor β interactivo</p>

      <div className="mb-3 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.nombre}
            onClick={() => cargar(p.termino)}
            title={p.nota}
            className="rounded border border-gray-300 px-2 py-1 font-mono text-xs hover:bg-blue-50 dark:border-gray-600 dark:hover:bg-blue-950"
          >
            {p.nombre}
          </button>
        ))}
      </div>

      <div className="mb-3 flex gap-2">
        <input
          value={entrada}
          onChange={(e) => setEntrada(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && cargar(entrada)}
          placeholder="Escribe un término: (\x. x x) y   —   \ o λ"
          className="min-w-0 flex-1 rounded border border-gray-300 px-2 py-1 font-mono dark:border-gray-600 dark:bg-gray-900"
          aria-label="Término lambda"
        />
        <button
          onClick={() => cargar(entrada)}
          className="rounded bg-blue-700 px-3 py-1 font-bold text-white hover:bg-blue-800"
        >
          Cargar
        </button>
      </div>

      {error && <p className="mb-2 text-red-600">⚠ {error}</p>}

      {historia && (
        <>
          <ol className="mb-3 space-y-1 border-l-2 border-gray-200 pl-3 dark:border-gray-700">
            {historia.map((p, i) => (
              <li key={i}>
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <span className="text-xs text-gray-500">{i === 0 ? 'M₀' : `→β`}</span>
                  <span className="font-mono">
                    <Mate tex={aLatex(p.termino)} />
                  </span>
                </div>
                {i > 0 && (
                  <div className="pl-6 text-xs text-gray-500">
                    <Mate tex={p.justificacion} />
                  </div>
                )}
                {p.avisoAlfa && (
                  <div className="pl-6 text-xs font-semibold text-amber-700 dark:text-amber-400">
                    α: {p.avisoAlfa}
                  </div>
                )}
              </li>
            ))}
          </ol>

          {enFormaNormal ? (
            <p className="font-bold text-green-700 dark:text-green-400">
              ✓ Forma normal alcanzada: no quedan redexes.
            </p>
          ) : limiteAlcanzado ? (
            <p className="font-bold text-amber-700 dark:text-amber-400">
              ⚠ {LIMITE_PASOS} pasos sin alcanzar forma normal. Este término puede no tener
              ninguna (como Ω): no toda ruta de reducción termina.
            </p>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-gray-500">
                Elige un redex ({listaRedexes.length} disponible
                {listaRedexes.length === 1 ? '' : 's'}) o usa una estrategia:
              </p>
              <div className="flex flex-wrap gap-2">
                {listaRedexes.map((r, i) => (
                  <button
                    key={i}
                    onClick={() => reducirEn(r.camino)}
                    className="rounded border border-blue-300 bg-blue-50 px-2 py-1 font-mono text-xs hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950 dark:hover:bg-blue-900"
                  >
                    redex {i + 1}: λ{r.parametro}
                  </button>
                ))}
                <button
                  onClick={() => pasoEstrategia('normal')}
                  className="rounded border border-gray-400 px-2 py-1 text-xs hover:bg-gray-100 dark:hover:bg-gray-800"
                  title="El redex más a la izquierda, más externo"
                >
                  paso normal
                </button>
                <button
                  onClick={() => pasoEstrategia('aplicativa')}
                  className="rounded border border-gray-400 px-2 py-1 text-xs hover:bg-gray-100 dark:hover:bg-gray-800"
                  title="El redex más interno (argumentos primero)"
                >
                  paso aplicativo
                </button>
              </div>
            </div>
          )}
        </>
      )}
      <p className="mt-3 text-xs text-gray-400">
        La sustitución sigue la Definición del texto: (λy. P)[x := N] ≡ λz. (P{'^{y→z}'}[x := N])
        con z ∉ FV(N) ∪ {'{x}'}; el renombre se muestra cuando ocurre.
      </p>
    </div>
  );
}
