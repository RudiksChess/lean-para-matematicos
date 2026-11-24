import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { PILOTOS, pilotFor } from '../../data/explorador/pilotos';

import { clampStepIndex, isEditableTarget, parseStepFragment, stepFragment } from '../../lib/explorador/navigation';
import type { ExportedProof, Goal, ProofDocument, ProofStep } from '../../lib/explorador/types';
import { theoremLabel, caseLabel, stepLabel, navigationBranch } from '../../lib/explorador/menu';
import { localizedLeanLines } from '../../lib/explorador/comments';
import PruebaDeLaTesis from './PruebaDeLaTesis';
import { thesisTarget, type ThesisProof } from '../../lib/explorador/thesis-targets';
import { readingSteps, indexForLine, type ReadingStep } from '../../lib/explorador/correspondence';

type Tab = 'prueba' | 'lean';

function presentationRole(step: ProofStep): string {
  if (/^(intro|change|let\s)/.test(step.sourceText)) return 'Operación administrativa de Lean';
  if (/^exact\s/.test(step.sourceText)) return 'Construcción Lean de cierre local';
  return 'Paso matemático de la demostración';
}


function GoalView({ goal, emphasis }: { goal: Goal; emphasis?: 'before' | 'after' }) {
  return (
    <article className={`ep-goal ${emphasis ?? ''}`}>
      <p className="ep-goal-label">Meta {goal.id}</p>
      <p className="ep-target">⊢ {goal.target}</p>
      {goal.hypotheses.length > 0 && (
        <ul className="ep-hypotheses">
          {goal.hypotheses.map((hypothesis) => (
            <li key={`${hypothesis.name}:${hypothesis.type}`}>
              <code>{hypothesis.name}</code> : {hypothesis.type}
              {hypothesis.value ? <span> := {hypothesis.value}</span> : null}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function StateDiff({ before, after }: { before: Goal[]; after: Goal[] }) {
  const multisetDifference = <T,>(left: T[], right: T[], key: (item: T) => string) => {
    const available = new Map<string, number>();
    right.forEach((item) => available.set(key(item), (available.get(key(item)) ?? 0) + 1));
    return left.filter((item) => { const name = key(item); const count = available.get(name) ?? 0; if (count === 0) return true; available.set(name, count - 1); return false; });
  };
  const beforeHypotheses = before.flatMap((goal) => goal.hypotheses);
  const afterHypotheses = after.flatMap((goal) => goal.hypotheses);
  const added = multisetDifference(afterHypotheses, beforeHypotheses, (h) => `${h.name}:${h.type}:${h.value ?? ''}`);
  const removed = multisetDifference(beforeHypotheses, afterHypotheses, (h) => `${h.name}:${h.type}:${h.value ?? ''}`);
  const addedTargets = multisetDifference(after, before, (goal) => goal.target);
  const removedTargets = multisetDifference(before, after, (goal) => goal.target);
  return (
    <section className="ep-diff" aria-label="Diferencia entre estados">
      <p className="ep-diff-title">Cambio</p>
      {removed.map((h) => <p key={`-${h.name}:${h.type}`} className="ep-removed">− {h.name} : {h.type}</p>)}
      {added.map((h) => <p key={`+${h.name}:${h.type}`} className="ep-added">+ {h.name} : {h.type}</p>)}
      {removedTargets.map((goal, index) => <p key={`old:${index}:${goal.target}`} className="ep-removed">− ⊢ {goal.target}</p>)}
      {addedTargets.map((goal, index) => <p key={`new:${index}:${goal.target}`} className="ep-added">+ ⊢ {goal.target}</p>)}
      {added.length === 0 && removed.length === 0 && addedTargets.length === 0 && removedTargets.length === 0 && <p>Sin cambio textual de contexto ni meta.</p>}
    </section>
  );
}

function Goals({ step }: { step: ReadingStep }) {
  if (step.origin === 'syntax') return (
    <aside className="ep-goals" aria-label="Estado de Lean en este paso">
      <p className="ep-muted ep-panel-nota">Esta línea es una declaración o estructura sintáctica: no cambia el estado de la prueba. Elige una táctica para ver sus metas.</p>
    </aside>
  );
  return (
    <aside className="ep-goals" aria-label="Estado de Lean en este paso">
      <header className="ep-goals-head"><h3>Estado de Lean en este paso</h3><span className="ep-muted">{step.before.length} → {step.after.length} metas</span></header>
      {step.origin === 'block' && <p className="ep-muted ep-panel-nota">Estados reales antes y después de ejecutar el bloque completo.</p>}
      <div className="ep-goals-cols">
        <section className="ep-state"><h4>Antes</h4>{step.before.map((goal) => <GoalView key={goal.id} goal={goal} emphasis="before" />)}</section>
        <section className="ep-state"><h4>Después</h4>{step.after.length ? step.after.map((goal) => <GoalView key={goal.id} goal={goal} emphasis="after" />) : <p className="ep-closed">Sin metas pendientes: cierre local registrado por el exportador.</p>}</section>
      </div>
      <StateDiff before={step.before} after={step.after} />
    </aside>
  );
}

/** Código Lean completo; bajo la línea del paso elegido se despliega su estado de prueba. */
const Code = memo(function Code({ proof, step, steps, onPickLine }: { proof: ExportedProof; step: ReadingStep; steps: ReadingStep[]; onPickLine: (line: number) => void }) {
  const lines = localizedLeanLines(proof.source.code);
  const lastActive = step.origin === 'block' ? step.startLine : step.endLine;
  return (
    <div className="ep-code" role="group" aria-label="Código Lean con comentarios en español">
      {lines.map((line, index) => {
        const number = proof.source.startLine + index;
        const target = indexForLine(steps, number);
        const active = step.origin === 'block' ? number === step.startLine : number >= step.startLine && number <= step.endLine;
        return (
          <div key={number}>
            <span className={`ep-code-line ${active ? 'is-active' : ''}`} role={target >= 0 ? 'button' : undefined} tabIndex={target >= 0 ? 0 : undefined} aria-label={target >= 0 ? `Línea ${number}: ${steps[target].label}` : undefined} aria-pressed={target >= 0 ? active : undefined} onClick={() => onPickLine(number)} onKeyDown={event => { if (target >= 0 && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onPickLine(number); } }}>
              <span className="ep-line-number">{number}</span><code>{line.length ? line.map((token, part) => <span key={part} className={token.comment ? 'ep-comment' : undefined}>{token.text}</span>) : ' '}</code>
            </span>
            {number === lastActive && <Goals step={step} />}
          </div>
        );
      })}
    </div>
  );
});
const Prueba = memo(PruebaDeLaTesis);

function EmptyExplorer() {
  return (
    <section className="ep-empty">
      <h1>Explorador de pruebas</h1>
      <p>Aún no hay una exportación publicada. Esta página solo muestra estados producidos por Lean; no rellena demostraciones de ejemplo.</p>
      <ul>{PILOTOS.map((pilot) => <li key={pilot.id}>{pilot.title}: pendiente de exportación verificable.</li>)}</ul>
    </section>
  );
}

/** Altura de la cabecera fija del sitio (--alto-cabecera) en píxeles. */
const ALTO_CABECERA = 56;
const pantallaAncha = () => window.matchMedia('(min-width: 1051px)').matches;

/**
 * Vista de lectura de un resultado: la prueba escrita de la tesis y el código
 * Lean, los dos a toda su longitud y lado a lado. La página se desplaza entera:
 * no hay paneles con barra propia ni divisores. Al elegir un párrafo o una
 * línea, el código se coloca junto al párrafo que le corresponde y bajo la
 * línea se despliega el estado de prueba que registra Lean. En pantallas
 * estrechas las dos columnas se alternan con dos pestañas.
 */
export default function ExploradorDePruebas({ document, initialProofId, thesisProof, thesisCommit }: { document?: ProofDocument; initialProofId?: string; thesisProof?: ThesisProof; thesisCommit?: string }) {
  const proofs = document?.proofs ?? [];
  const [proofId, setProofId] = useState(initialProofId ?? proofs[0]?.id ?? '');
  const proof = proofs.find((candidate) => candidate.id === proofId) ?? proofs[0];
  const steps = useMemo(() => proof ? readingSteps(proof) : [], [proof]);
  const [stepIndex, setStepIndex] = useState(0);
  const [tab, setTab] = useState<Tab>('prueba');
  const [offset, setOffset] = useState(0);
  const [medida, setMedida] = useState(0);
  const [altoLean, setAltoLean] = useState(0);
  const step = steps[clampStepIndex(stepIndex, steps)];
  const mathRef = useRef<HTMLElement>(null);
  const leanRef = useRef<HTMLDivElement>(null);
  const barraRef = useRef<HTMLDivElement>(null);
  /** Hay que llevar a la vista el paso recién elegido (teclado, botones, código o enlace). */
  const llevarALaVista = useRef<false | 'smooth' | 'instant'>(false);
  /** Mientras dura un desplazamiento provocado por el explorador, la lectura no cambia de paso. */
  const sinSeguirHasta = useRef(0);
  /** Párrafos de la tesis que realiza cada paso. */
  const targets = useMemo(() => proof && thesisProof ? steps.map((candidate) => thesisTarget(proof.id, candidate)) : [], [steps, proof, thesisProof]);
  const stepForBlock = useCallback((block: number | 'statement') => targets.findIndex((target) => block === 'statement' ? target === 'statement' : target !== 'statement' && block >= target[0] && block <= target[1]), [targets]);

  const selectStep = useCallback((index: number, options: { replace?: boolean; scroll?: boolean } = {}) => {
    const next = clampStepIndex(index, steps);
    if (options.scroll !== false) llevarALaVista.current = 'smooth';
    setStepIndex(next);
    if (proof && steps[next]) history[options.replace ? 'replaceState' : 'pushState'](null, '', stepFragment(proof.id, steps[next].id));
  }, [steps, proof]);
  // Las columnas son costosas de pintar: sus manejadores son estables para que solo se repinten al cambiar de paso.
  const pickable = useCallback((block: number | 'statement') => stepForBlock(block) >= 0, [stepForBlock]);
  const pickBlock = useCallback((block: number | 'statement') => { const index = stepForBlock(block); if (index >= 0) selectStep(index, { scroll: false }); }, [stepForBlock, selectStep]);
  const pickLine = useCallback((line: number) => { const index = indexForLine(steps, line); if (index >= 0) selectStep(index); }, [steps, selectStep]);

  useEffect(() => {
    const fromHash = () => {
      const parsed = parseStepFragment(window.location.hash);
      if (!parsed) return;
      const foundProof = proofs.find((candidate) => candidate.id === parsed.explorationId);
      if (!foundProof) {
        const destination = pilotFor(parsed.explorationId);
        if (destination) window.location.replace(`/explorador/${destination.route}${window.location.hash}`);
        return;
      }
      const foundIndex = foundProof ? readingSteps(foundProof).findIndex((candidate) => candidate.id === parsed.stepId) : -1;
      if (foundProof && foundIndex >= 0) { llevarALaVista.current = 'instant'; setProofId(foundProof.id); setStepIndex(foundIndex); }
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, [proofs]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target) || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowLeft') { event.preventDefault(); selectStep(stepIndex - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); selectStep(stepIndex + 1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Las columnas cambian de alto al cargar fuentes, ajustar fórmulas o redimensionar: se vuelve a alinear.
  useEffect(() => {
    const observer = new ResizeObserver(() => setMedida((n) => n + 1));
    if (mathRef.current) observer.observe(mathRef.current);
    if (leanRef.current) observer.observe(leanRef.current);
    return () => observer.disconnect();
  }, [proof?.id]);

  // Alineación: la línea activa del código queda a la altura del párrafo activo de la prueba.
  useLayoutEffect(() => {
    const math = mathRef.current, lean = leanRef.current;
    if (!math || !lean || !pantallaAncha()) { setOffset(0); return; }
    const parrafo = math.querySelector<HTMLElement>('[data-math-active="true"]');
    const linea = lean.querySelector<HTMLElement>('.ep-code-line.is-active');
    if (!parrafo || !linea) { setOffset(0); return; }
    const deseado = (parrafo.getBoundingClientRect().top - math.getBoundingClientRect().top) - (linea.getBoundingClientRect().top - lean.getBoundingClientRect().top);
    // Sin tope inferior: si el código baja más que la prueba, la columna crece (minHeight) en lugar de desalinearse.
    setOffset(Math.round(Math.max(0, deseado)));
    setAltoLean(lean.offsetHeight);
  }, [proof?.id, step?.id, tab, medida]);

  /** Borde inferior de las barras fijas (cabecera del sitio y barra de pasos). */
  const bordeFijo = () => ALTO_CABECERA + (barraRef.current?.offsetHeight ?? 0) + 12;

  // Tras elegir un paso, se lleva a la vista: el párrafo en la columna de la prueba o la línea en la de Lean.
  useEffect(() => {
    const modo = llevarALaVista.current;
    llevarALaVista.current = false;
    if (!modo) return;
    const enLean = !pantallaAncha() && tab === 'lean';
    const destino = enLean ? leanRef.current?.querySelector<HTMLElement>('.ep-code-line.is-active') : mathRef.current?.querySelector<HTMLElement>('[data-math-active="true"]');
    if (!destino) return;
    const caja = destino.getBoundingClientRect();
    const arriba = bordeFijo();
    if (caja.top >= arriba && caja.top <= window.innerHeight * 0.6) return;
    const suave = modo === 'smooth' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    sinSeguirHasta.current = Date.now() + (suave ? 900 : 150);
    window.scrollTo({ top: window.scrollY + caja.top - arriba - 8, behavior: suave ? 'smooth' : 'instant' });
  }, [proof?.id, step?.id, tab]);

  // Lectura: cuando el párrafo elegido sale de la pantalla, el paso pasa al párrafo que se está leyendo.
  useEffect(() => {
    if (!proof || !thesisProof) return;
    let pendiente = 0;
    const seguir = () => {
      pendiente = 0;
      const math = mathRef.current;
      if (!math || !pantallaAncha() || Date.now() < sinSeguirHasta.current) return;
      const arriba = bordeFijo(), abajo = window.innerHeight - 96;
      const columna = math.getBoundingClientRect();
      if (columna.bottom < arriba || columna.top > abajo) return;
      const actual = targets[clampStepIndex(stepIndex, steps)];
      const visibles = (desde: Element | null, hasta: Element | null) => !!desde && !!hasta && desde.getBoundingClientRect().top < abajo && hasta.getBoundingClientRect().bottom > arriba;
      const bloque = (n: number) => math.querySelector(`[data-thesis-block="${n}"]`);
      const enunciado = math.querySelector('.ep-thesis-statement');
      if (actual === 'statement' ? visibles(enunciado, enunciado) : actual && visibles(bloque(actual[0]), bloque(actual[1]))) return;
      const lectura = arriba + (window.innerHeight - arriba) * 0.3;
      let leido: number | 'statement' = 'statement';
      for (const nodo of math.querySelectorAll<HTMLElement>('[data-thesis-block]')) {
        if (nodo.getBoundingClientRect().top > lectura) break;
        leido = Number(nodo.dataset.thesisBlock);
      }
      // Si el párrafo leído no tiene paso propio (transiciones, cierre), vale el último paso anterior.
      let siguiente = stepForBlock(leido);
      if (siguiente < 0 && leido !== 'statement') {
        let fin = -1;
        targets.forEach((target, index) => { if (target !== 'statement' && target[1] <= (leido as number) && target[1] > fin) { fin = target[1]; siguiente = index; } });
      }
      if (siguiente >= 0 && siguiente !== stepIndex) selectStep(siguiente, { replace: true, scroll: false });
    };
    const alDesplazar = () => { if (!pendiente) pendiente = requestAnimationFrame(seguir); };
    window.addEventListener('scroll', alDesplazar, { passive: true });
    return () => { window.removeEventListener('scroll', alDesplazar); if (pendiente) cancelAnimationFrame(pendiente); };
  });

  if (!proof || !step) return <EmptyExplorer />;

  const cambiarPestana = (value: Tab) => { llevarALaVista.current = 'instant'; setTab(value); };
  const estado = step.origin === 'syntax' ? 'Estructura: sin transición de metas' : step.origin === 'block' ? 'Estados del bloque completo' : step.kind === 'closure' ? 'Cierre local' : 'Rama abierta';

  return (
    <section className="ep-shell ep-lectura">
      <header className="ep-header">
        <div><p className="ep-kicker">Exportación Lean · {document?.provenance.repositoryCommit.slice(0, 12)}</p><h1>{theoremLabel(proof.id)}</h1></div>
        <p className="ep-global-status">{proof.id === 'quicksort' ? '✓ Definición y terminación verificadas por Lean' : '✓ Prueba completa verificada por Lean'}</p>
      </header>
      <div className="ep-barra" ref={barraRef}>
        <nav className="ep-tabs" aria-label="Columna visible">{(['prueba', 'lean'] as Tab[]).map((value) => <button key={value} className={tab === value ? 'is-active' : ''} aria-pressed={tab === value} onClick={() => cambiarPestana(value)}>{value === 'prueba' ? 'Prueba escrita' : 'Lean y estados'}</button>)}</nav>
        <div className="ep-toolbar" aria-label="Navegación de la demostración">
          <span className="ep-paso-cuenta">Paso {stepIndex + 1} de {steps.length}</span>
          <span className="ep-paso-actual" title={step.label}><strong>{caseLabel(navigationBranch(proof.id, step))}</strong> · {stepLabel(proof.id, step)}</span>
          <span className="ep-local-status">{estado}</span>
          <div className="ep-toolbar-controls"><button onClick={() => selectStep(stepIndex - 1)} disabled={stepIndex === 0}>← Anterior</button><button onClick={() => selectStep(stepIndex + 1)} disabled={stepIndex === steps.length - 1}>Siguiente →</button></div>
        </div>
      </div>
      <div className={`ep-grid ep-tab-${tab}`}>
        <section className="ep-panel ep-math" ref={mathRef}>
          <header className="ep-panel-head"><h2>Prueba escrita</h2>{thesisProof && <a className="ep-fuente" href={`https://github.com/RudiksChess/tesis-mate/blob/${thesisCommit}/${thesisProof.path}#L${thesisProof.startLine}`} target="_blank" rel="noopener" title={`Texto literal de la tesis, commit ${thesisCommit}`}>Tesis · {thesisCommit?.slice(0,7)} ↗</a>}</header>
          {thesisProof ? <Prueba proof={thesisProof} id={proof.id} step={step} pickable={pickable} onPick={pickBlock} /> : <p>No se dispone del texto original de esta prueba.</p>}
        </section>
        <aside className="ep-panel ep-lean" style={{ minHeight: offset ? offset + altoLean + 32 : undefined }}>
          <div className="ep-lean-sigue" ref={leanRef} style={{ transform: offset ? `translateY(${offset}px)` : undefined }}>
            <header className="ep-panel-head"><h2>Lean original</h2><a className="ep-fuente" href={`https://github.com/RudiksChess/lean_execution/blob/${proof.source.commit}/${proof.source.path}#L${proof.source.startLine}-L${proof.source.endLine}`} target="_blank" rel="noopener" title={`Fuente ${proof.source.commit} · Lean ${proof.leanVersion} · SHA-256 ${proof.source.sha256}`}>Fuente · {proof.source.commit.slice(0, 7)} ↗</a></header>
            <p className="ep-muted ep-panel-nota">{step.origin === 'syntax' ? 'Declaración o estructura del código' : presentationRole(step)} · Lean {proof.leanVersion}</p>
            <Code proof={proof} step={step} steps={steps} onPickLine={pickLine} />
          </div>
        </aside>
      </div>
      <p className="ep-ayuda">Pulsa un párrafo o una línea de código para ver cómo se corresponden; las flechas ← → recorren los pasos.</p>
    </section>
  );
}
