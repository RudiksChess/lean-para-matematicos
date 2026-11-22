/**
 * Declaraciones Lean de una demostración de los capítulos teóricos, con sus
 * estados de prueba reales (exportados por lean_execution, no simulados):
 * cada teorema muestra su código; las líneas que corresponden a un paso se
 * pueden pulsar, y bajo el código se lee el estado antes y después del paso.
 * Las pruebas en modo término tienen un solo paso: el contexto y el tipo
 * esperado del cuerpo.
 *
 * Enlace con la demostración escrita (PaginaPruebaTeoria.astro): al elegir un
 * párrafo, la página emite `teoria:bloque` con la declaración y las líneas; al
 * elegir un paso, esta isla emite `teoria:paso` para que la página resalte el
 * párrafo que lo justifica.
 */
export const EVENTO_BLOQUE = 'teoria:bloque';
export const EVENTO_PASO = 'teoria:paso';
export interface DetalleBloque { declaracion: string | null; lineas?: [number, number] }
export interface DetallePaso { declaracion: string; lineas: [number, number] }
import { useEffect, useRef, useState } from 'react';

interface Hipotesis { name: string; type: string }
interface Meta { target: string; id?: string; hypotheses: Hipotesis[] }
export interface PasoLean { id: string; kind: 'continuation' | 'closure' | 'term'; label: string; startLine: number; endLine: number; before: Meta[]; after: Meta[] }
export interface DeclaracionLean { name: string; role: 'principal' | 'paso' | 'definicion'; startLine: number; endLine: number; code: string; href: string; steps?: PasoLean[] }

/** Líneas del recorte, con las de comentario marcadas (`--` y bloques `/- … -/`). */
function lineasDe(code: string) {
  let enBloque = false;
  return code.split('\n').map((texto) => {
    const abre = !enBloque && /^\s*\/-/.test(texto);
    const comentario = enBloque || abre || /^\s*--/.test(texto);
    if (abre) enBloque = true;
    if (enBloque && texto.includes('-/')) enBloque = false;
    return { texto, comentario };
  });
}

function Metas({ metas, vacio }: { metas: Meta[]; vacio: string }) {
  if (metas.length === 0) return <p className="ep-teoria-meta-vacia">{vacio}</p>;
  return <>{metas.map((meta, i) => (
    <div className="ep-teoria-meta" key={i}>
      {metas.length > 1 && <p className="ep-teoria-meta-num">Meta {i + 1} de {metas.length}{meta.id ? ` · ${meta.id}` : ''}</p>}
      {meta.hypotheses.length > 0 && <ul>{meta.hypotheses.map((h, j) => <li key={j}><code>{h.name}</code> : {h.type}</li>)}</ul>}
      <p className="ep-teoria-objetivo"><span aria-hidden="true">⊢</span> {meta.target}</p>
    </div>
  ))}</>;
}

function Declaracion({ d }: { d: DeclaracionLean }) {
  const pasos = d.steps ?? [];
  const [indice, setIndice] = useState(0);
  const [abierto, setAbierto] = useState(d.role === 'principal');
  const paso = pasos[indice];
  const lineas = lineasDe(d.code);
  // El paso más interno que cubre una línea: los pasos anidados (un `have … := by`) ganan a su bloque.
  const pasoDeLinea = (numero: number) => {
    let mejor = -1;
    pasos.forEach((p, i) => {
      if (numero < p.startLine || numero > p.endLine) return;
      if (mejor < 0 || p.endLine - p.startLine <= pasos[mejor].endLine - pasos[mejor].startLine) mejor = i;
    });
    return mejor;
  };
  const [enlazadas, setEnlazadas] = useState<[number, number] | null>(null);
  const raiz = useRef<HTMLElement>(null);
  useEffect(() => {
    const alElegirBloque = (evento: Event) => {
      const { declaracion, lineas } = (evento as CustomEvent<DetalleBloque>).detail;
      if (declaracion !== d.name || !lineas) { setEnlazadas(null); return; }
      setEnlazadas(lineas);
      // El paso que empieza dentro del rango; si no hay, el más interno que lo cubre.
      const dentro = pasos.findIndex((p) => p.startLine >= lineas[0] && p.startLine <= lineas[1]);
      const elegido = dentro >= 0 ? dentro : pasoDeLinea(lineas[0]);
      if (elegido >= 0) { setIndice(elegido); setAbierto(true); }
      // La declaración puede estar en un grupo plegado o fuera de la vista del panel.
      const grupo = raiz.current?.closest('details');
      if (grupo) grupo.open = true;
      requestAnimationFrame(() => raiz.current?.querySelector('.is-enlazada')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    };
    window.addEventListener(EVENTO_BLOQUE, alElegirBloque);
    return () => window.removeEventListener(EVENTO_BLOQUE, alElegirBloque);
  });
  const enModoTermino = pasos.length > 0 && pasos.every((p) => p.kind === 'term');
  const elegir = (i: number) => {
    setIndice(i); setAbierto(true); setEnlazadas(null);
    const p = pasos[i];
    if (p) window.dispatchEvent(new CustomEvent<DetallePaso>(EVENTO_PASO, { detail: { declaracion: d.name, lineas: [p.startLine, p.endLine] } }));
  };
  return (
    <section className="ep-teoria-declaracion" data-rol={d.role} data-declaracion={d.name} ref={raiz}>
      <h3><a href={d.href} target="_blank" rel="noopener">{d.name}</a><span>líneas {d.startLine}–{d.endLine}</span></h3>
      <pre className="ep-code ep-code-definicion"><code>{lineas.map((l, i) => {
        const numero = d.startLine + i;
        const deLinea = pasoDeLinea(numero);
        const activa = abierto && paso && numero >= paso.startLine && numero <= paso.endLine && deLinea === indice;
        const enlazada = enlazadas !== null && numero >= enlazadas[0] && numero <= enlazadas[1];
        const clases = [l.comentario && 'ep-comment', deLinea >= 0 && 'ep-teoria-linea-paso', enlazada && 'is-enlazada', activa && 'is-active'].filter(Boolean).join(' ');
        return deLinea >= 0
          ? <span key={i} className={clases} role="button" tabIndex={0} title="Ver el estado de prueba en esta línea"
              onClick={() => elegir(deLinea)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elegir(deLinea); } }}>{l.texto + '\n'}</span>
          : <span key={i} className={clases || undefined}>{l.texto + '\n'}</span>;
      })}</code></pre>
      {pasos.length > 0 && (
        <details className="ep-teoria-estados" open={abierto} onToggle={(e) => setAbierto((e.target as HTMLDetailsElement).open)}>
          <summary>{enModoTermino ? 'Estado de prueba · prueba por término' : `Estados de prueba · ${pasos.length} ${pasos.length === 1 ? 'paso' : 'pasos'}`}</summary>
          {paso && (
            <div className="ep-teoria-estado" aria-live="polite">
              {pasos.length > 1 && (
                <div className="ep-teoria-estado-nav">
                  <span>Paso {indice + 1} de {pasos.length} · línea{paso.startLine === paso.endLine ? ` ${paso.startLine}` : `s ${paso.startLine}–${paso.endLine}`}</span>
                  <span>
                    <button type="button" onClick={() => elegir(indice - 1)} disabled={indice === 0} aria-label={`Paso anterior de ${d.name}`}>←</button>
                    <button type="button" onClick={() => elegir(indice + 1)} disabled={indice === pasos.length - 1} aria-label={`Paso siguiente de ${d.name}`}>→</button>
                  </span>
                </div>
              )}
              {paso.kind === 'term' ? (
                <>
                  <p className="ep-teoria-estado-rotulo">Cuerpo en modo término: contexto y tipo que Lean espera</p>
                  <Metas metas={paso.before} vacio="Sin estado registrado." />
                  <p className="ep-teoria-estado-nota">El cuerpo es un término, no una secuencia de tácticas: Lean comprueba que tiene este tipo, sin estados intermedios.</p>
                </>
              ) : (
                <>
                  <pre className="ep-teoria-tactica"><code>{paso.label}</code></pre>
                  <p className="ep-teoria-estado-rotulo">Antes</p>
                  <Metas metas={paso.before} vacio="Sin metas." />
                  <p className="ep-teoria-estado-rotulo">Después</p>
                  <Metas metas={paso.after} vacio={paso.kind === 'closure' ? '✓ La táctica cierra esta meta.' : 'Sin metas pendientes.'} />
                </>
              )}
            </div>
          )}
        </details>
      )}
    </section>
  );
}

export default function DeclaracionesLean({ declaraciones }: { declaraciones: DeclaracionLean[] }) {
  return <>{declaraciones.map((d) => <Declaracion key={d.name} d={d} />)}</>;
}
