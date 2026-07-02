/**
 * LaboratorioLean — un Lean en miniatura: escribe una expresión y ve
 * (a) su tipo inferido CON la derivación paso a paso (#check),
 * (b) su valor (#eval), y (c) errores en español que espejan los de Lean.
 * Es el ciclo real del asistente: elaborar → verificar tipos → reducir.
 */
import { useMemo, useState } from 'react';
import { parsearExpr, ErrorDeParseo } from '../../lib/lean/parser';
import { tipoALatex, tipoATexto } from '../../lib/lean/sintaxis';
import { type Derivacion, inferir, ErrorDeTipo } from '../../lib/lean/tipado';
import { evaluar, mostrarEval, ErrorDeEvaluacion } from '../../lib/lean/evaluador';
import { Mate } from './Mate';

const EXPLICACION_REGLA: Record<Derivacion['regla'], string> = {
  literal: 'Los literales llevan su tipo consigo: 2 es un Nat, true es un Bool.',
  variable: 'El tipo de una variable se lee del contexto Γ (donde fue declarada).',
  abstracción: 'fun (x : σ) => e tiene tipo σ → τ cuando e tiene tipo τ suponiendo x : σ.',
  aplicación: 'Si f : σ → τ y a : σ, entonces f a : τ (la flecha se consume).',
  ascripción: '(e : T) exige comprobar e contra T; es la forma de DAR el tipo esperado.',
  condicional: 'La condición debe ser Bool y las dos ramas deben tener el MISMO tipo.',
  let: 'let x := e; c tipa e, extiende el contexto con x y tipa c.',
  operador: 'Los operadores aritméticos exigen Nat en ambos lados y devuelven Nat.',
  comparación: 'Las comparaciones exigen Nat en ambos lados y devuelven Bool.',
};

const PRESETS_TODOS: { texto: string; nota?: string }[] = [
  { texto: '2 + 2' },
  { texto: '(2 + 2 : Nat)' },
  { texto: '2 - 5', nota: '¡resta truncada de Nat!' },
  { texto: '2 + 2 == 5' },
  { texto: 'fun (x : Nat) => x + 1' },
  { texto: '(fun (x : Nat) => x + 1) 41' },
  { texto: '(fun (x : Nat) (y : Nat) => x + y) 2', nota: 'aplicación parcial' },
  { texto: 'let doble := fun (x : Nat) => x * 2; doble (doble 3)' },
  { texto: 'if 2 ≤ 3 then 10 else 20' },
  { texto: '(fun (x : Nat) => x + 1) true', nota: 'error a propósito' },
];

function Arbol({
  d,
  setRegla,
}: {
  d: Derivacion;
  setRegla: (r: Derivacion['regla'] | null) => void;
}) {
  return (
    <span className="ap-nodo">
      {d.hijos.length > 0 && (
        <span className="ap-premisas">
          {d.hijos.map((h, i) => (
            <Arbol key={i} d={h} setRegla={setRegla} />
          ))}
        </span>
      )}
      <span className="ap-inferencia">
        <span className="ap-linea" />
        <button
          className="ap-regla cursor-help underline decoration-dotted"
          onMouseEnter={() => setRegla(d.regla)}
          onMouseLeave={() => setRegla(null)}
        >
          {d.regla}
        </button>
      </span>
      <span className="ap-conclusion">
        <Mate tex={d.juicio} />
      </span>
    </span>
  );
}

export default function LaboratorioLean({
  presets,
  soloCheck = false,
}: {
  /** índices (0-based) de PRESETS_TODOS a mostrar; por defecto, todos */
  presets?: number[];
  soloCheck?: boolean;
}) {
  const visibles = presets ? presets.map((i) => PRESETS_TODOS[i]) : PRESETS_TODOS;
  const [entrada, setEntrada] = useState(visibles[0].texto);
  const [texto, setTexto] = useState(entrada);
  const [regla, setRegla] = useState<Derivacion['regla'] | null>(null);
  const [mostrarArbol, setMostrarArbol] = useState(false);

  const analisis = useMemo(() => {
    try {
      const expr = parsearExpr(texto);
      const { tipo, derivacion } = inferir(expr);
      let evalTexto: { ok: boolean; texto: string } | null = null;
      if (!soloCheck) {
        try {
          evalTexto = mostrarEval(evaluar(expr));
        } catch (e) {
          evalTexto = { ok: false, texto: e instanceof ErrorDeEvaluacion ? e.message : String(e) };
        }
      }
      return { tipo, derivacion, evalTexto };
    } catch (e) {
      if (e instanceof ErrorDeParseo) return { error: `Error de sintaxis: ${e.message}` };
      if (e instanceof ErrorDeTipo) return { error: `Error de tipo: ${e.message}` };
      return { error: String(e) };
    }
  }, [texto, soloCheck]);

  return (
    <div className="my-6 rounded-md border border-gray-300 p-4 font-sans text-sm dark:border-gray-600">
      <p className="mb-1 font-bold">Laboratorio Lean</p>
      <p className="mb-3 text-xs text-gray-500">
        Un Lean en miniatura: cada expresión pasa por el mismo ciclo que en el asistente real,
        primero el tipo (#check), después el valor (#eval).
      </p>

      <div className="mb-2 flex flex-wrap gap-2 text-xs">
        {visibles.map((pr) => (
          <button
            key={pr.texto}
            onClick={() => {
              setEntrada(pr.texto);
              setTexto(pr.texto);
            }}
            title={pr.nota}
            className="rounded border border-gray-300 px-2 py-0.5 font-mono hover:bg-blue-50 dark:border-gray-600 dark:hover:bg-blue-950"
          >
            {pr.texto.length > 34 ? pr.texto.slice(0, 32) + '…' : pr.texto}
            {pr.nota ? ' ⚠' : ''}
          </button>
        ))}
      </div>

      <div className="mb-3 flex gap-2">
        <input
          value={entrada}
          onChange={(e) => setEntrada(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && setTexto(entrada)}
          placeholder="Escribe una expresión: fun (x : Nat) => x + 1"
          className="min-w-0 flex-1 rounded border border-gray-300 px-2 py-1 font-mono dark:border-gray-600 dark:bg-gray-900"
          aria-label="Expresión Lean"
        />
        <button
          onClick={() => setTexto(entrada)}
          className="rounded bg-blue-700 px-3 py-1 font-bold text-white hover:bg-blue-800"
        >
          Juzgar
        </button>
      </div>

      {'error' in analisis ? (
        <p className="rounded border border-red-300 bg-red-50 p-2 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-400">
          ⚠ {analisis.error}
        </p>
      ) : (
        <>
          <div className="space-y-1">
            <p>
              <span className="mr-2 rounded bg-blue-100 px-1.5 py-0.5 font-mono text-xs dark:bg-blue-900">
                #check
              </span>
              <span className="font-mono">{tipoATexto(analisis.tipo)}</span>
              <button
                onClick={() => setMostrarArbol(!mostrarArbol)}
                className="ml-3 text-xs text-blue-700 underline dark:text-blue-400"
              >
                {mostrarArbol ? 'ocultar la derivación' : '¿por qué? ver la derivación'}
              </button>
            </p>
            {!soloCheck && analisis.evalTexto && (
              <p>
                <span className="mr-2 rounded bg-green-100 px-1.5 py-0.5 font-mono text-xs dark:bg-green-900">
                  #eval
                </span>
                {analisis.evalTexto.ok ? (
                  <span className="font-mono">{analisis.evalTexto.texto}</span>
                ) : (
                  <span className="text-amber-700 dark:text-amber-400">
                    {analisis.evalTexto.texto}
                  </span>
                )}
              </p>
            )}
          </div>

          {mostrarArbol && (
            <>
              <div className="arbol-prueba mt-3">
                <Arbol d={analisis.derivacion} setRegla={setRegla} />
              </div>
              <p className="min-h-5 text-xs text-gray-500 italic">
                {regla
                  ? `${regla}: ${EXPLICACION_REGLA[regla]}`
                  : 'Pasa el cursor por el nombre de una regla. El tipo Nat → Nat no se adivina: se DERIVA.'}
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}
