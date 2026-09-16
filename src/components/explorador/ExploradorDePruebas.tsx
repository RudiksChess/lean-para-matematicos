import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { PILOTOS, pilotFor, chapterFor } from '../../data/explorador/pilotos';
import { Mate } from '../widgets/Mate';
import sources from '../../data/explorador/generated/sources.json';
import { clampStepIndex, isEditableTarget, parseStepFragment, stepFragment } from '../../lib/explorador/navigation';
import type { ExportedProof, Goal, ProofDocument, ProofStep } from '../../lib/explorador/types';
import { CHAPTERS, theoremLabel, caseLabel, stepLabel, navigationBranch } from '../../lib/explorador/menu';
import { localizedLeanLines } from '../../lib/explorador/comments';
import { PREPARACION } from '../../data/explorador/preparacion';
import { readingSteps, indexForLine, explainStep, type ReadingStep } from '../../lib/explorador/correspondence';

type Tab = 'ramas' | 'prueba' | 'lean' | 'metas';

function presentationRole(step: ProofStep): string {
  if (/^(intro|change|let\s)/.test(step.sourceText)) return 'Operación administrativa de Lean';
  if (/^exact\s/.test(step.sourceText)) return 'Construcción Lean de cierre local';
  return 'Paso matemático de la demostración';
}

function NotationLegend({ proofId }: { proofId: string }) {
  return chapterFor(proofId) === 11 ? (
    <aside className="ep-notation" aria-label="Notación de la demostración">
      <strong>Notación</strong><span><Mate tex={'\\Gamma,\\varphi:=\\Gamma\\cup\\{\\varphi\\}'} />; <Mate tex={'\\Gamma\\vdash_{\\mathrm{ND}}\\varphi'} /> significa que existe una derivación de φ desde Γ. Se omite el subíndice ND en las fórmulas. <Mate tex={'\\llbracket\\varphi\\rrbracket_v'} /> es su interpretación semántica; <Mate tex={'v\\models\\Gamma'} /> significa que todas las fórmulas de Γ son verdaderas bajo v. <code>literal(v,p)</code> elige p o ¬p según v; <code>contextoLiterales(v,A)</code> reúne esos literales. <code>False</code> es contradicción metateórica; <code>Falsedad</code>, la fórmula objeto. En la validación independiente se indica expresamente Foundation.</span>
    </aside>
  ) : (
    <aside className="ep-notation" aria-label="Notación de la demostración">
      <strong>Notación</strong><span><Mate tex={'a::r'} /> antepone a a la lista r; <Mate tex={'++'} /> concatena listas; <Mate tex={'|\\ell|'} /> es su longitud; <Mate tex={'\\sim'} /> = <code>List.Perm</code>. {proofId.startsWith('pairwise_') ? <>R es una relación entre elementos; <code>Pairwise R</code> exige R entre cada elemento y todos los que lo siguen.</> : <><Mate tex={'\\operatorname{qs}'} /> = <code>quicksort</code>, r = <code>cola</code>, L = <code>menoresIguales</code>, R = <code>mayores</code>. Los predicados de los filtros son booleanos; en Quicksort se usa <code>decide (x ≤ p)</code> y su negación.</>}</span>
    </aside>
  );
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
      <p className="ep-diff-title">Cambio textual de hipótesis y metas</p>
      {removed.map((h) => <p key={`-${h.name}:${h.type}`} className="ep-removed">− {h.name} : {h.type}</p>)}
      {added.map((h) => <p key={`+${h.name}:${h.type}`} className="ep-added">+ {h.name} : {h.type}</p>)}
      {removedTargets.map((goal, index) => <p key={`old:${index}:${goal.target}`} className="ep-removed">− ⊢ {goal.target}</p>)}
      {addedTargets.map((goal, index) => <p key={`new:${index}:${goal.target}`} className="ep-added">+ ⊢ {goal.target}</p>)}
      {added.length === 0 && removed.length === 0 && addedTargets.length === 0 && removedTargets.length === 0 && <p>Sin cambio textual de contexto ni meta.</p>}
    </section>
  );
}

function Code({ proof, step, steps, onPickLine }: { proof: ExportedProof; step: ReadingStep; steps: ReadingStep[]; onPickLine: (line: number) => void }) {
  const lines = localizedLeanLines(proof.source.code);
  return (
    <>
    <p className="ep-muted">Comentarios en español; código y estados originales.</p>
    <pre className="ep-code" aria-label="Código Lean con comentarios en español">
      <code>{lines.map((line, index) => {
        const number = proof.source.startLine + index;
        const target = indexForLine(steps, number);
        const active = step.origin === 'block' ? number === step.startLine : number >= step.startLine && number <= step.endLine;
        return (
          <span className={`ep-code-line ${active ? 'is-active' : ''}`} key={number} role={target >= 0 ? 'button' : undefined} tabIndex={target >= 0 ? 0 : undefined} aria-label={target >= 0 ? `Línea ${number}: ${steps[target].label}` : undefined} aria-pressed={target >= 0 ? active : undefined} onClick={() => onPickLine(number)} onKeyDown={event => { if (target >= 0 && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onPickLine(number); } }}>
            <span className="ep-line-number">{number}</span><span>{line.length ? line.map((token, part) => <span key={part} className={token.comment ? 'ep-comment' : undefined}>{token.text}</span>) : ' '}</span>{'\n'}
          </span>
        );
      })}</code>
    </pre>
    </>
  );
}

function EmptyExplorer() {
  return (
    <section className="ep-empty">
      <h1>Explorador de pruebas</h1>
      <p>Aún no hay una exportación publicada. Esta página solo muestra estados producidos por Lean; no rellena demostraciones de ejemplo.</p>
      <ul>{PILOTOS.map((pilot) => <li key={pilot.id}>{pilot.title}: pendiente de exportación verificable.</li>)}</ul>
    </section>
  );
}

export default function ExploradorDePruebas({ document, initialProofId }: { document?: ProofDocument; initialProofId?: string }) {
  const proofs = document?.proofs ?? [];
  const [proofId, setProofId] = useState(initialProofId ?? proofs[0]?.id ?? '');
  const proof = proofs.find((candidate) => candidate.id === proofId) ?? proofs[0];
  const steps = useMemo(() => proof ? readingSteps(proof) : [], [proof]);
  const [stepIndex, setStepIndex] = useState(0);
  const [tab, setTab] = useState<Tab>('prueba');
  const [leftWidth, setLeftWidth] = useState(14);
  const [middleWidth, setMiddleWidth] = useState(29);
  const [codeWidth, setCodeWidth] = useState(28);
  const step = steps[clampStepIndex(stepIndex, steps)];
  const pilot = proof ? pilotFor(proof.id) : undefined;
  const previousWritten = useRef<{ proofId?: string; heading?: string; tab: Tab } | null>(null);

  const selectStep = (index: number, replace = false) => {
    const next = clampStepIndex(index, steps);
    setStepIndex(next);
    if (proof && steps[next]) history[replace ? 'replaceState' : 'pushState'](null, '', stepFragment(proof.id, steps[next].id));
  };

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
      if (foundProof && foundIndex >= 0) { setProofId(foundProof.id); setStepIndex(foundIndex); }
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

  useEffect(() => {
    const line = window.document.querySelector<HTMLElement>('.ep-code-line.is-active');
    const panel = line?.closest<HTMLElement>('.ep-lean');
    if (line && panel) panel.scrollTop = line.offsetTop - panel.offsetTop - panel.clientHeight / 2 + line.clientHeight / 2;
    const branchStep = window.document.querySelector<HTMLElement>('.ep-branch button.is-active');
    const branchPanel = branchStep?.closest<HTMLElement>('.ep-branches');
    if (branchStep && branchPanel) branchPanel.scrollTop = stepIndex === 0 ? 0 : Math.max(0, branchStep.offsetTop - branchPanel.offsetTop - branchPanel.clientHeight / 3);
  }, [proof?.id, step?.id, tab]);

  useEffect(() => {
    const previous = previousWritten.current;
    previousWritten.current = { proofId: proof?.id, heading: step?.id, tab };
    if (previous?.proofId === proof?.id && previous?.heading === step?.id && previous?.tab === tab) return;
    // Keep the statement visible on first load and when changing theorem.
    if (stepIndex === 0 && previous?.proofId !== proof?.id) return;
    const section = window.document.querySelector<HTMLElement>('.ep-proof-sections button.is-active');
    const panel = section?.closest<HTMLElement>('.ep-math');
    if (!section || !panel || panel.clientHeight === 0) return;
    const top = panel.scrollTop + section.getBoundingClientRect().top - panel.getBoundingClientRect().top - 18;
    const animate = previous?.proofId === proof?.id && previous?.tab === tab
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    panel.scrollTo({ top: Math.max(0, top), behavior: animate ? 'smooth' : 'instant' });
  }, [proof?.id, step?.id, tab, stepIndex]);

  const branches = useMemo(() => [...new Set(steps.map((candidate) => navigationBranch(proof?.id ?? '', candidate)))], [steps, proof?.id]);
  if (!proof || !step) return <EmptyExplorer />;

  const startResize = (which: 'left' | 'middle' | 'code') => (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const initialX = event.clientX;
    const initial = which === 'left' ? leftWidth : which === 'middle' ? middleWidth : codeWidth;
    const move = (next: PointerEvent) => {
      const delta = ((next.clientX - initialX) / Math.max(window.innerWidth, 1)) * 100;
      if (which === 'left') setLeftWidth(Math.max(10, Math.min(25, initial + delta)));
      else if (which === 'middle') setMiddleWidth(Math.max(22, Math.min(40, initial + delta)));
      else setCodeWidth(Math.max(18, Math.min(40, initial + delta)));
    };
    const end = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end);
  };

  return (
    <section className="ep-shell" style={{ '--ep-left': `${leftWidth}fr`, '--ep-middle': `${middleWidth}fr`, '--ep-code': `${codeWidth}fr` } as CSSProperties}>
      <header className="ep-header">
        <div><p className="ep-kicker">Exportación Lean · {document?.provenance.repositoryCommit.slice(0, 12)}</p><h1>{theoremLabel(proof.id)}</h1></div>
        <label>Prueba <select value={proof.id} onChange={(event) => { const next = pilotFor(event.target.value); if (next) window.location.assign(`/explorador/${next.route}`); }}>
          {CHAPTERS.map(chapter => <optgroup key={chapter.number} label={`Capítulo ${chapter.number} · ${chapter.title}`}>
            {chapter.proofs.map(candidate => <option key={candidate.id} value={candidate.id}>{theoremLabel(candidate.id)}</option>)}
          </optgroup>)}
        </select></label>
      </header>
      <nav className="ep-tabs" aria-label="Paneles móviles">{(['ramas', 'prueba', 'lean', 'metas'] as Tab[]).map((value) => <button key={value} className={tab === value ? 'is-active' : ''} onClick={() => setTab(value)}>{value === 'ramas' ? 'Ramas' : value === 'prueba' ? 'Prueba' : value === 'lean' ? 'Lean' : 'Metas'}</button>)}</nav>
      <div className="ep-toolbar" aria-label="Navegación de la demostración"><span>Paso {stepIndex + 1} de {steps.length}</span><span className="ep-global-status">{proof.id === 'quicksort' ? '✓ Definición y terminación verificadas por Lean' : '✓ Prueba completa verificada por Lean'}</span><span className="ep-local-status">{step.origin === 'syntax' ? 'Estructura: sin transición de metas' : step.origin === 'block' ? 'Estados del bloque completo' : step.kind === 'closure' ? 'Cierre local' : 'Rama abierta'}</span><div className="ep-toolbar-controls"><button onClick={() => selectStep(stepIndex - 1)} disabled={stepIndex === 0}>← Anterior</button><button onClick={() => selectStep(stepIndex + 1)} disabled={stepIndex === steps.length - 1}>Siguiente →</button></div></div>
      <div className={`ep-grid ep-tab-${tab}`}>
        <aside className="ep-panel ep-branches">
          <nav className="ep-thesis-menu" aria-label="Índice de pruebas de la tesis">
            <h2>Índice de la tesis</h2>
            <a href="/guia-lean">Guía de Lean: símbolos y tácticas</a>
            {CHAPTERS.map(chapter => <details key={chapter.number}>
              <summary>Capítulo {chapter.number} · {chapter.title} <small>({chapter.proofs.length})</small></summary>
              {chapter.proofs.map(item => <a key={item.id} href={`/explorador/${item.route}`} aria-current={proof.id === item.id ? 'page' : undefined}>{theoremLabel(item.id)}</a>)}
            </details>)}
          </nav>
          <h2 className="ep-cases-heading">Casos de la demostración</h2>
          {branches.map(branch => <section className="ep-branch" key={branch}>
            <h3>{caseLabel(branch)}</h3>
            <ol>{steps.map((candidate, index) => navigationBranch(proof.id, candidate) === branch && <li key={candidate.id}>
              <button className={index === stepIndex ? 'is-active' : ''} aria-current={index === stepIndex ? 'step' : undefined} title={candidate.label} onClick={() => selectStep(index)}>
                <span>{stepLabel(proof.id, candidate)}</span><small>Paso {index + 1}{candidate.kind === 'closure' ? ' · cierre local' : ''}</small>
              </button>
            </li>)}</ol>
          </section>)}
          {pilot && <footer className="ep-references">
            <p>{pilot.summary}</p>
            <a href={chapterFor(pilot.id) === 11 ? '/modulos/07-completitud/01-panorama' : '/modulos/08-quicksort/01-especificacion'}>{pilot.thesis.label}</a>
            <small>{pilot.thesis.citation}</small>
            <a href={`https://github.com/${sources.thesis.repository}/blob/${sources.thesis.commit}/${pilot.thesis.path}`}>Fuente TeX fijada (requiere acceso al repositorio privado)</a>
            <a href="/referencias">Bibliografía completa</a>
            {pilot.lemmaReferences.map((reference) => <section key={reference.name}>
              <a href={reference.href}>{reference.name}: {reference.label}</a>
              <Mate tex={reference.statement} bloque /><small>{reference.citation}</small>
            </section>)}
          </footer>}
        </aside>
        <button className="ep-resizer ep-resizer-left" aria-label="Cambiar ancho del panel de ramas" onPointerDown={startResize('left')} onKeyDown={(event) => { if (event.key === 'ArrowLeft') { event.stopPropagation(); setLeftWidth((width) => Math.max(10, width - 2)); } if (event.key === 'ArrowRight') { event.stopPropagation(); setLeftWidth((width) => Math.min(25, width + 2)); } }} />
        <section className="ep-panel ep-math">
          <p className="ep-step-label">Demostración escrita</p>
          <h2>A probar</h2><div className="ep-claim"><Mate tex={pilot?.claim ?? proof.declaration} bloque /></div>
          <h3>Método</h3><p className="ep-written">{pilot?.method}</p>
          <NotationLegend proofId={proof.id} />
          <section className="ep-preparation" aria-label="Hipótesis y preparación de la prueba">
            {PREPARACION[proof.id]?.map((paragraph, index) => <div key={index}>
              <p className="ep-written">{paragraph.text}</p>
              {paragraph.formulas.map(formula => <Mate key={formula} tex={formula} bloque />)}
            </div>)}
          </section>
          <div className="ep-proof-sections" aria-label="Secciones de la demostración escrita">{steps.map((item, index) => {
            const detail = explainStep(item);
            const section = item.section;
            const firstInSection = section && !steps.slice(0, index).some(previous => previous.section === section);
            return <article key={item.id}>
              {firstInSection && <div className="ep-section-context"><h3>{section.heading}</h3><p className="ep-written">{section.text}</p>{section.formulas.map(formula => <Mate key={formula} tex={formula} bloque />)}</div>}
              <button data-step-id={item.id} className={item.id === step.id ? 'is-active' : ''} aria-pressed={item.id === step.id} onClick={() => selectStep(index)}>
                <small>{section?.heading ? `${section.heading} · ` : ''}Línea {item.startLine}{item.endLine !== item.startLine ? `–${item.endLine}` : ''} · {item.origin === 'syntax' ? 'Declaración o estructura' : item.origin === 'block' ? 'Bloque completo' : 'Instrucción'}</small>
                <strong>{detail.title}</strong><span className="ep-section-text">{detail.text}</span>
                {detail.premises.length > 0 && <span className="ep-correspondence-math">{detail.premises.map(h => `${h.name} : ${h.type}`).join('\n')}</span>}
                {detail.justification && <span className="ep-section-text">Justificación: <code>{detail.justification}</code></span>}
                {detail.result.length > 0 && <><span className="ep-section-text">{detail.resultLabel}</span><span className="ep-correspondence-math">{detail.result.join('\n')}</span></>}
                {item.origin === 'syntax' && <span className="ep-correspondence-math">{item.sourceText}</span>}
                {item.origin === 'block' && <span className="ep-section-text">Los estados antes/después abarcan todo este bloque. Las instrucciones interiores tienen enlaces propios.</span>}
              </button>
            </article>;
          })}</div>
          {pilot && <div className="ep-conclusion" aria-label="Conclusión de la demostración"><Mate tex={`\\therefore\\quad ${pilot.claim}`} bloque /></div>}
        </section>
        <button className="ep-resizer ep-resizer-middle" aria-label="Cambiar ancho del panel matemático" onPointerDown={startResize('middle')} onKeyDown={(event) => { if (event.key === 'ArrowLeft') { event.stopPropagation(); setMiddleWidth((width) => Math.max(22, width - 2)); } if (event.key === 'ArrowRight') { event.stopPropagation(); setMiddleWidth((width) => Math.min(40, width + 2)); } }} />
        <aside className="ep-panel ep-lean"><h2>Lean original</h2><p className="ep-muted">{step.origin === 'syntax' ? 'Declaración o estructura del código' : presentationRole(step)} · <a href={`https://github.com/RudiksChess/lean_execution/blob/${proof.source.commit}/${proof.source.path}#L${proof.source.startLine}-L${proof.source.endLine}`} title={proof.source.commit}>fuente {proof.source.commit.slice(0, 12)}</a> · Lean {proof.leanVersion} · <abbr title={proof.source.sha256}>SHA-256 {proof.source.sha256.slice(0, 12)}…</abbr></p><Code proof={proof} step={step} steps={steps} onPickLine={(line) => { const index = indexForLine(steps, line); if (index >= 0) selectStep(index); }} /></aside>
        <button className="ep-resizer ep-resizer-code" aria-label="Cambiar ancho del panel Lean" onPointerDown={startResize('code')} onKeyDown={(event) => { if (event.key === 'ArrowLeft') { event.stopPropagation(); setCodeWidth((width) => Math.max(18, width - 2)); } if (event.key === 'ArrowRight') { event.stopPropagation(); setCodeWidth((width) => Math.min(40, width + 2)); } }} />
        <aside className="ep-panel ep-goals"><h2>Metas</h2>{step.origin === 'syntax' ? <p>Esta selección corresponde a una declaración o estructura sintáctica, no a una transición exportada. No se le atribuyen estados de prueba. Las tácticas de su bloque tienen sus propios estados reales.</p> : <>{step.origin === 'block' && <p>Instantáneas reales antes y después de ejecutar el bloque completo, no solamente su encabezado.</p>}<section className="ep-state"><h3>Antes</h3>{step.before.map((goal) => <GoalView key={goal.id} goal={goal} emphasis="before" />)}</section><StateDiff before={step.before} after={step.after} /><section className="ep-state"><h3>Después</h3>{step.after.length ? step.after.map((goal) => <GoalView key={goal.id} goal={goal} emphasis="after" />) : <p className="ep-closed">No quedan metas en esta selección: cierre local registrado por el exportador.</p>}</section></>}</aside>
      </div>
    </section>
  );
}
