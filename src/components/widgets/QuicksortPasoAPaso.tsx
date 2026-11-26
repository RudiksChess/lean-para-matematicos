/**
 * QuicksortPasoAPaso — reproductor de una ejecución del quicksort funcional
 * de la tesis (Definición 12.4), una decisión por paso.
 *
 * Es una simulación en JavaScript sobre números pequeños. Lo que muestra son
 * comprobaciones de un ejemplo, no los teoremas de `Thesis/Sort/Quicksort.lean`.
 */
import { useEffect, useMemo, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { esPermutacion, estaOrdenada } from '../../lib/listas/quicksort';
import {
  type Elem,
  type Llamada,
  type Paso,
  type Traza,
  cadenaDeLongitudes,
  leerLista,
  ordenVisible,
  trazar,
  vistaEn,
} from '../../lib/listas/pasos';

export const MAXIMO = 10;
export const EVENTO_CARGAR = 'qs:cargar';

const EJEMPLOS: { nombre: string; lista: number[] }[] = [
  { nombre: 'Ejemplo de la tesis', lista: [3, 1, 2, 5, 4, 9] },
  { nombre: 'Con repetidos', lista: [5, 5, 1, 4, 1, 3] },
  { nombre: 'Ya ordenada', lista: [1, 2, 3, 4, 5, 6] },
  { nombre: 'Al revés', lista: [6, 5, 4, 3, 2, 1] },
  { nombre: 'Vacía', lista: [] },
];

const VELOCIDADES = [
  { nombre: 'Lenta', ms: 1500 },
  { nombre: 'Normal', ms: 850 },
  { nombre: 'Rápida', ms: 350 },
];

const LEAN = [
  'def quicksort : List α → List α',
  '  | [] => []',
  '  | p :: cola =>',
  '      quicksort (cola.filter (fun x => decide (x ≤ p)))',
  '        ++ p :: quicksort (cola.filter (fun x => ! decide (x ≤ p)))',
  '  termination_by l => l.length',
];

const num = (v: number) => String(v).replace('-', '−');
const lista = (xs: Elem[]) => `[${xs.map((x) => num(x.valor)).join(', ')}]`;
const valores = (xs: Elem[]) => xs.map((x) => x.valor);

/** Líneas de la definición de Lean que realiza cada paso, y qué hacen. */
function lineasDe(paso: Paso): { lineas: number[]; glosa: string } {
  switch (paso.fase) {
    case 'base':
      return { lineas: [1], glosa: 'Primera ecuación: la lista vacía se devuelve tal cual.' };
    case 'pivote':
      return { lineas: [2], glosa: 'Segunda ecuación: p es la cabeza de la lista y cola es el resto.' };
    case 'comparar':
      return paso.destino === 'izq'
        ? { lineas: [3], glosa: 'Este filtro se queda con los x de la cola que cumplen x ≤ p.' }
        : { lineas: [4], glosa: 'Este filtro se queda con los x de la cola que no cumplen x ≤ p.' };
    case 'partir':
      return { lineas: [3, 4, 5], glosa: 'termination_by: Lean exige probar que las dos listas filtradas son más cortas.' };
    case 'combinar':
      return { lineas: [3, 4], glosa: 'Los dos resultados se concatenan con ++, y el pivote queda en medio.' };
    default:
      return { lineas: [0], glosa: 'La función recibe una lista y devuelve otra lista.' };
  }
}

function narrar(traza: Traza, paso: Paso): { titulo: string; texto: ReactNode } {
  const nodo = traza.llamadas[paso.llamada];
  const p = nodo.pivote;
  const cola = nodo.entrada.slice(1);
  switch (paso.fase) {
    case 'inicio':
      return {
        titulo: 'Punto de partida',
        texto: (
          <>
            La entrada es <b>{lista(traza.entrada)}</b>. Pulsa <b>Siguiente</b> para avanzar una decisión, o{' '}
            <b>Reproducir</b> para verlas seguidas.
          </>
        ),
      };
    case 'pivote':
      return {
        titulo: 'Se elige el pivote',
        texto: (
          <>
            Llamada <code>quicksort {lista(nodo.entrada)}</code>. La lista no está vacía: su primer elemento,{' '}
            <b>{num(p!.valor)}</b>, es el pivote.{' '}
            {cola.length > 0 ? <>El resto, {lista(cola)}, es la cola que hay que repartir.</> : <>No queda nada más: la cola está vacía.</>}
          </>
        ),
      };
    case 'comparar': {
      const x = cola[paso.indice!];
      return {
        titulo: `¿${num(x.valor)} ≤ ${num(p!.valor)}?`,
        texto:
          paso.destino === 'izq' ? (
            <>
              <b>Sí.</b> El {num(x.valor)} va a la izquierda, con los menores o iguales que el pivote.
            </>
          ) : (
            <>
              <b>No</b>, porque {num(p!.valor)} &lt; {num(x.valor)}. El {num(x.valor)} va a la derecha, con los mayores que el pivote.
            </>
          ),
      };
    }
    case 'partir':
      return {
        titulo: 'La cola queda repartida',
        texto: (
          <>
            A la izquierda, {lista(nodo.menores)}; a la derecha, {lista(nodo.mayores)}. Dentro de cada grupo se conserva el
            orden de llegada. Las dos listas son más cortas que la de {nodo.entrada.length}:{' '}
            <b>
              {nodo.menores.length} &lt; {nodo.entrada.length}
            </b>{' '}
            y{' '}
            <b>
              {nodo.mayores.length} &lt; {nodo.entrada.length}
            </b>
            . Ahora se ordena cada una con una llamada recursiva.
          </>
        ),
      };
    case 'base':
      return {
        titulo: 'Caso base',
        texto: (
          <>
            Llamada <code>quicksort []</code>. La lista vacía ya está ordenada: se devuelve <code>[]</code> y por aquí no hay
            más llamadas.
          </>
        ),
      };
    case 'combinar': {
      const izq = traza.llamadas[nodo.izq!].salida;
      const der = traza.llamadas[nodo.der!].salida;
      return {
        titulo: 'Se pegan los resultados',
        texto: (
          <>
            Las dos llamadas ya devolvieron. {lista(izq)} ++ [{num(p!.valor)}] ++ {lista(der)} = <b>{lista(nodo.salida)}</b>.
          </>
        ),
      };
    }
    case 'fin':
      return {
        titulo: 'Resultado',
        texto: (
          <>
            <code>quicksort {lista(traza.entrada)}</code> = <b>{lista(traza.salida)}</b>. Tiene los mismos elementos que la
            entrada y está en orden no decreciente.
          </>
        ),
      };
  }
}

function Arbol({ traza, paso, k }: { traza: Traza; paso: Paso; k: number }) {
  const vistas = useMemo(() => vistaEn(traza, k), [traza, k]);
  const n = Math.max(traza.entrada.length, 1);
  const pct = (columnas: number) => `${(columnas / n) * 100}%`;
  const activa = paso.fase === 'inicio' || paso.fase === 'fin' ? -1 : paso.llamada;
  const fila = (prof: number) => `calc(${prof} * var(--qs-fila))`;

  return (
    <div className="qs-lienzo">
      <div
        className="qs-arbol"
        role="group"
        aria-label="Árbol de llamadas de quicksort"
        style={{ '--qs-n': n, '--qs-filas': traza.niveles } as CSSProperties}
      >
        {paso.fase === 'inicio' && traza.entrada.length === 0 && (
          <div className="qs-vacia" style={{ left: '50%', top: fila(0) }}>[]</div>
        )}

        {traza.llamadas.map((nodo: Llamada) => {
          const v = vistas[nodo.id];
          // Antes del primer paso se ve la entrada, todavía sin pivote elegido.
          const previa = paso.fase === 'inicio' && nodo.id === 0 && nodo.pivote !== undefined;
          if (!v.abierta && !previa) return null;
          if (!nodo.pivote) {
            // Una lista vacía no ocupa columnas: se dibuja bajo el pivote de quien la llamó,
            // a su izquierda o a su derecha.
            const padre = nodo.padre === null ? null : traza.llamadas[nodo.padre];
            const centro = padre ? pct(padre.columna + padre.menores.length + (nodo.lado === 'izq' ? 0.24 : 0.76)) : '50%';
            return (
              <div
                key={`v:${nodo.id}`}
                className={`qs-vacia qs-entra${nodo.id === activa ? ' qs-activa' : ''}`}
                style={{ left: centro, top: fila(nodo.profundidad) }}
                title="quicksort [] = []"
              >
                []
              </div>
            );
          }
          const estado = previa ? 'qs-previa' : v.devuelta ? 'qs-devuelta' : nodo.id === activa ? 'qs-activa' : v.partida ? 'qs-espera' : '';
          const orden = ordenVisible(nodo, v);
          const posicion = new Map(orden.map((x, i) => [x.id, i]));
          const cola = nodo.entrada.slice(1);
          const esMenor = new Set(nodo.menores.map((x) => x.id));
          return (
            <div key={`n:${nodo.id}`} className="qs-llamada">
              <div
                className={`qs-marco qs-entra ${estado}`}
                style={{ left: pct(nodo.columna), width: pct(nodo.entrada.length), top: fila(nodo.profundidad) }}
              />
              {nodo.entrada.map((x) => {
                const enCola = cola.findIndex((c) => c.id === x.id);
                const clasificado = enCola >= 0 && enCola < v.clasificados;
                const examinando = paso.fase === 'comparar' && paso.llamada === nodo.id && paso.indice === enCola;
                let clase = '';
                let marca = ' ';
                if (v.devuelta) { clase = 'qs-hecha'; marca = '✓'; }
                else if (previa) { clase = ''; }
                else if (x.id === nodo.pivote!.id) { clase = 'qs-pivote'; marca = 'p'; }
                else if (clasificado) {
                  clase = esMenor.has(x.id) ? 'qs-izq' : 'qs-der';
                  marca = esMenor.has(x.id) ? '≤' : '>';
                }
                return (
                  <div
                    key={`${nodo.id}:${x.id}`}
                    className={`qs-ficha qs-entra ${estado}`}
                    style={{ left: pct(nodo.columna + posicion.get(x.id)!), width: pct(1), top: fila(nodo.profundidad) }}
                  >
                    <span className={`qs-ficha-cara ${clase}${examinando ? ' qs-examinando' : ''}`}>
                      <span className="qs-valor">{num(x.valor)}</span>
                      <span className="qs-marca" aria-hidden="true">{marca}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Garantias({ traza, paso, k }: { traza: Traza; paso: Paso; k: number }) {
  const vistas = useMemo(() => vistaEn(traza, k), [traza, k]);
  const devueltas = traza.llamadas.filter((n) => vistas[n.id].devuelta);
  const abiertas = traza.llamadas.filter((n) => vistas[n.id].abierta);
  const perm = devueltas.every((n) => esPermutacion(valores(n.entrada), valores(n.salida)));
  const orden = devueltas.every((n) => estaOrdenada(valores(n.salida)));
  const cadena = paso.fase === 'inicio' ? [traza.entrada.length] : cadenaDeLongitudes(traza, paso.fase === 'fin' ? 0 : paso.llamada);
  const niveles = abiertas.reduce((m, n) => Math.max(m, n.profundidad + 1), 0);
  const cuantas = devueltas.length === 1 ? 'la llamada que ya devolvió' : `las ${devueltas.length} llamadas que ya devolvieron`;
  const estado = (ok: boolean) => (devueltas.length === 0 ? 'Aún no ha devuelto ninguna llamada.' : ok ? `✓ Se cumple en ${cuantas}.` : '✗ Falla en este ejemplo.');

  return (
    <div className="qs-panel">
      <h3>Las tres garantías, en este ejemplo</h3>
      <dl className="qs-garantias">
        <div>
          <dt>Termina</dt>
          <dd>
            Longitud de la lista en cada llamada del camino actual:{' '}
            <span className="qs-cadena">{cadena.join(' → ')}</span>. Siempre baja.
          </dd>
        </div>
        <div>
          <dt>Mismos elementos</dt>
          <dd>{estado(perm)}</dd>
        </div>
        <div>
          <dt>En orden</dt>
          <dd>{estado(orden)}</dd>
        </div>
      </dl>
      <dl className="qs-cifras">
        <div><dt>{abiertas.length}<small> de {traza.llamadas.length}</small></dt><dd>llamadas</dd></div>
        <div><dt>{paso.comparaciones}<small> de {traza.comparaciones}</small></dt><dd>comparaciones</dd></div>
        <div><dt>{niveles}<small> de {traza.niveles}</small></dt><dd>niveles</dd></div>
      </dl>
    </div>
  );
}

export default function QuicksortPasoAPaso() {
  const [campo, setCampo] = useState(EJEMPLOS[0].lista.join(', '));
  const [numeros, setNumeros] = useState<number[]>(EJEMPLOS[0].lista);
  const [error, setError] = useState<string | null>(null);
  const [k, setK] = useState(0);
  const [andando, setAndando] = useState(false);
  const [velocidad, setVelocidad] = useState(1);

  const traza = useMemo(() => trazar(numeros), [numeros]);
  const ultimo = traza.pasos.length - 1;
  const paso = traza.pasos[Math.min(k, ultimo)];
  const { titulo, texto } = narrar(traza, paso);
  const { lineas, glosa } = lineasDe(paso);

  const cargar = (xs: number[]) => {
    setNumeros(xs);
    setCampo(xs.join(', '));
    setError(null);
    setK(0);
    setAndando(false);
  };

  const ordenar = () => {
    const leida = leerLista(campo, MAXIMO);
    if ('error' in leida) {
      setError(leida.error);
      return;
    }
    cargar(leida.valores);
  };

  // Otras partes de la página pueden pedir una lista (los botones de «Límites»).
  useEffect(() => {
    const alCargar = (e: Event) => {
      const xs = (e as CustomEvent<number[]>).detail;
      if (Array.isArray(xs) && xs.length <= MAXIMO && xs.every(Number.isInteger)) cargar(xs);
    };
    window.addEventListener(EVENTO_CARGAR, alCargar);
    return () => window.removeEventListener(EVENTO_CARGAR, alCargar);
  }, []);

  useEffect(() => {
    if (!andando) return;
    if (k >= ultimo) {
      setAndando(false);
      return;
    }
    const t = setTimeout(() => setK((i) => Math.min(i + 1, ultimo)), VELOCIDADES[velocidad].ms);
    return () => clearTimeout(t);
  }, [andando, k, ultimo, velocidad]);

  const ir = (destino: number | ((actual: number) => number)) => {
    setAndando(false);
    setK((actual) => Math.min(Math.max(typeof destino === 'function' ? destino(actual) : destino, 0), ultimo));
  };
  const avanzar = () => ir((i) => i + 1);
  const retroceder = () => ir((i) => i - 1);

  const alTeclear = (e: KeyboardEvent<HTMLDivElement>) => {
    const etiqueta = (e.target as HTMLElement).tagName;
    if (etiqueta === 'INPUT' || etiqueta === 'SELECT' || etiqueta === 'TEXTAREA') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); avanzar(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); retroceder(); }
  };

  return (
    <div className="qs-lab" onKeyDown={alTeclear}>
      <form
        className="qs-entrada"
        onSubmit={(e) => {
          e.preventDefault();
          ordenar();
        }}
      >
        <label htmlFor="qs-lista">Lista a ordenar</label>
        <div className="qs-entrada-fila">
          <input
            id="qs-lista"
            value={campo}
            onChange={(e) => setCampo(e.target.value)}
            inputMode="text"
            autoComplete="off"
            spellCheck={false}
            aria-describedby="qs-ayuda"
            aria-invalid={error ? true : undefined}
          />
          <button type="submit" className="boton boton-primario">Ordenar</button>
        </div>
        <p id="qs-ayuda" className={error ? 'qs-error' : 'qs-ayuda'} role={error ? 'alert' : undefined}>
          {error ?? `Hasta ${MAXIMO} enteros entre −99 y 99, separados por comas.`}
        </p>
        <div className="qs-ejemplos" role="group" aria-label="Ejemplos">
          {EJEMPLOS.map((e) => (
            <button key={e.nombre} type="button" onClick={() => cargar(e.lista)} aria-pressed={e.lista.join() === numeros.join()}>
              {e.nombre}
            </button>
          ))}
          <button
            type="button"
            onClick={() => cargar(Array.from({ length: 7 }, () => 1 + Math.floor(Math.random() * 20)))}
          >
            Al azar
          </button>
        </div>
      </form>

      <div className="qs-controles" role="group" aria-label="Reproducción">
        <button type="button" onClick={() => ir(0)} disabled={k === 0} aria-label="Volver al inicio">⏮</button>
        <button type="button" onClick={retroceder} disabled={k === 0}>← Anterior</button>
        <button
          type="button"
          className="qs-reproducir"
          onClick={() => {
            if (k >= ultimo) setK(0);
            setAndando(!andando);
          }}
        >
          {andando ? '❚❚ Pausa' : k >= ultimo ? '↻ Otra vez' : '▶ Reproducir'}
        </button>
        <button type="button" onClick={avanzar} disabled={k >= ultimo}>Siguiente →</button>
        <label className="qs-deslizador">
          <span>
            Paso {k} de {ultimo}
          </span>
          <input type="range" min={0} max={ultimo} value={k} onChange={(e) => ir(Number(e.target.value))} />
        </label>
        <label className="qs-velocidad">
          <span>Velocidad</span>
          <select value={velocidad} onChange={(e) => setVelocidad(Number(e.target.value))}>
            {VELOCIDADES.map((v, i) => (
              <option key={v.nombre} value={i}>{v.nombre}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="qs-cuerpo">
        <div className="qs-ahora" aria-live="polite">
          <p className="qs-ahora-titulo">{titulo}</p>
          <p className="qs-ahora-texto">{texto}</p>
        </div>

        <div className="qs-escena">
          <Arbol traza={traza} paso={paso} k={k} />
          <ul className="qs-leyenda" aria-label="Leyenda">
            <li><span className="qs-muestra qs-pivote">p</span> pivote</li>
            <li><span className="qs-muestra qs-izq">≤</span> menor o igual que el pivote</li>
            <li><span className="qs-muestra qs-der">&gt;</span> mayor que el pivote</li>
            <li><span className="qs-muestra qs-hecha">✓</span> llamada devuelta, ya en orden</li>
            <li><span className="qs-muestra qs-muestra-vacia">[]</span> lista vacía</li>
          </ul>
        </div>

        <div className="qs-lateral">
          <div className="qs-panel">
            <h3>La misma decisión, en Lean</h3>
            <pre className="qs-codigo" aria-label="Definición de quicksort en Lean">
              {LEAN.map((linea, i) => {
                const sangria = linea.length - linea.trimStart().length;
                return (
                  <span
                    key={i}
                    className={lineas.includes(i) ? 'qs-linea qs-linea-activa' : 'qs-linea'}
                    style={{ '--qs-sangria': sangria } as CSSProperties}
                  >
                    {linea.trimStart()}
                    {'\n'}
                  </span>
                );
              })}
            </pre>
            <p className="qs-glosa">{glosa}</p>
          </div>
          <Garantias traza={traza} paso={paso} k={k} />
        </div>
      </div>
    </div>
  );
}
