import type { ExportedProof, ProofStep, Hypothesis } from './types';
import { localizedLeanLines } from './comments';
import { pilotFor, sectionContains, type WrittenSection } from '../../data/explorador/pilotos';

export type ReadingStep = ProofStep & { origin: 'tactic' | 'block' | 'syntax'; section?: WrittenSection };

/** Preserve real snapshots; syntax-only entries explicitly carry no state. */
export function readingSteps(proof: ExportedProof): ReadingStep[] {
  const sections = pilotFor(proof.id)?.writtenProof ?? [];
  const all: ReadingStep[] = proof.steps.map(step => ({ ...step, origin: 'tactic', section: sections.find(s => sectionContains(s, step)) }));
  for (const block of proof.blocks ?? []) {
    const firstChild = all.find(step => step.startLine >= block.startLine && step.endLine <= block.endLine);
    all.push({ ...block, origin: 'block', section: firstChild?.section });
  }
  // Source headers, pattern alternatives and termination annotations are not
  // tactics. They get their own written entry, never invented goal snapshots.
  const lines = localizedLeanLines(proof.source.code);
  lines.forEach((tokens, offset) => {
    const line = proof.source.startLine + offset;
    const text = tokens.filter(t => !t.comment).map(t => t.text).join('').trim();
    if (!text || all.some(s => s.origin === 'tactic' && line >= s.startLine && line <= s.endLine)
      || all.some(s => s.origin === 'block' && line === s.startLine)) return;
    const following = all.filter(s => s.startLine > line).sort((a, b) => a.startLine - b.startLine)[0];
    all.push({ id: `${proof.id}.syntax-${line}`, branch: `${proof.id}.syntax`, label: text,
      sourceText: text, startLine: line, endLine: line, before: [], after: [], kind: 'continuation',
      origin: 'syntax', section: following?.section });
  });
  return all.sort((a, b) => a.startLine - b.startLine || a.endLine - b.endLine);
}

/** Smallest containing range selects the nested instruction, not its parent. */
export function indexForLine(steps: ReadingStep[], line: number): number {
  const matches = steps.map((step, index) => ({ step, index })).filter(({step}) => line >= step.startLine && line <= step.endLine);
  const declaration = matches.find(({step}) => step.origin === 'block' && step.startLine === line && /^(have|let)\s/.test(step.sourceText));
  if (declaration) return declaration.index;
  matches.sort((a,b) => (a.step.endLine - a.step.startLine) - (b.step.endLine - b.step.startLine));
  return matches[0]?.index ?? -1;
}

const actions: Record<string, string> = {
  intro: 'Se introducen los parámetros o supuestos indicados; la conclusión restante pasa a ser la meta.',
  rintro: 'Se introduce la premisa y se descompone según el patrón indicado.',
  exact: 'La expresión indicada proporciona la prueba de la meta seleccionada.',
  apply: 'Se aplica la propiedad indicada; sus premisas pendientes se convierten en metas.',
  refine: 'Se construye la prueba con el patrón indicado; los huecos quedan como obligaciones.',
  constructor: 'Se aplica un constructor del tipo objetivo y se prueban sus componentes.',
  rw: 'Se reescribe con las igualdades indicadas, en el sentido especificado.',
  simp: 'Se simplifica con las definiciones y propiedades indicadas y las reglas de simplificación disponibles.',
  simpa: 'Se simplifica el enunciado para utilizar la prueba indicada.',
  change: 'Se presenta la misma meta mediante una expresión definicionalmente igual.',
  rfl: 'Los dos miembros coinciden por reducción definicional; se concluye por reflexividad.',
  rcases: 'Se descompone la hipótesis indicada en sus componentes o alternativas.',
  obtain: 'Se obtienen los componentes del resultado indicado.',
  cases: 'Se separan los constructores posibles; cada alternativa constituye una rama.',
  induction: 'Se aplica el principio de inducción; cada caso recursivo recibe su hipótesis inductiva.',
  subst: 'Se sustituye la variable usando la igualdad disponible.',
  by_cases: 'Se separan los casos de la proposición y su negación.',
  by_contra: 'Por reducción al absurdo, se introduce la negación de la conclusión y se busca una contradicción.',
  classical: 'Se habilitan los recursos clásicos necesarios; esto no demuestra por sí solo la meta.',
  calc: 'Se encadenan las relaciones indicadas mediante transitividad.',
  exfalso: 'Basta obtener una contradicción, de la cual se deduce la conclusión.',
};

export function explainStep(step: ReadingStep) {
  const source = step.sourceText.trim().replace(/^·\s*/, '');
  const first = source.split(/\s/)[0];
  const before = step.before[0];
  const after = step.after[0];
  const oldNames = new Set(before?.hypotheses.map(h => `${h.name}:${h.type}`));
  const added = (after?.hypotheses ?? []).filter(h => !oldNames.has(`${h.name}:${h.type}`));
  const local = source.match(/^(have|let)\s+([^\s:]+)/);
  const declaration = local && added.find(h => h.name === local[2]);
  const identifiers = new Set(source.match(/[\p{L}\p{N}_'✝]+/gu) ?? []);
  const premises: Hypothesis[] = (before?.hypotheses ?? []).filter(h => identifiers.has(h.name));
  let text = actions[first] ?? 'Se comprueba la expresión indicada con las hipótesis de este punto de la demostración.';
  let title = step.label.split('\n')[0];
  if (local) {
    title = `${local[1] === 'let' ? 'Definición' : 'Resultado intermedio'}: ${local[2]}`;
    text = local[1] === 'let'
      ? `Se define ${local[2]} por la expresión indicada; su valor queda disponible en el contexto.`
      : step.origin === 'block'
        ? `Se demuestra ${local[2]} en el bloque que sigue. Solo al cerrar ese bloque se incorpora el resultado al contexto exterior; no se añade como supuesto sin prueba.`
        : `Se obtiene ${local[2]} mediante la expresión que sigue a :=. Las hipótesis utilizadas y el resultado son los siguientes.`;
  }
  if (step.origin === 'syntax') {
    if (/^(theorem|lemma|def|\(|∀)/.test(source)) text = 'Se especifican los parámetros, las hipótesis o la conclusión de la declaración. Su significado matemático figura en el enunciado y la preparación de esta prueba.';
    else if (source.startsWith('|')) text = 'Se fija esta alternativa del patrón; los nombres que aparecen identifican los datos y, cuando corresponde, las hipótesis inductivas de la rama.';
    else if (step.sourceText.trim() === '·') text = 'Se enfoca la siguiente obligación pendiente. Las instrucciones de esta rama la demuestran sin resolver automáticamente las demás.';
    else if (source.startsWith('termination_by')) text = 'Se fija la medida de terminación. Cada llamada recursiva debe disminuirla estrictamente; las obligaciones se demuestran a continuación.';
    else if (source.startsWith('decreasing_by')) text = 'Comienza la demostración de las obligaciones de disminución, no un caso nuevo del teorema.';
    else if (source.startsWith('omit')) text = 'Se excluye la instancia indicada de esta declaración: el resultado no necesita esa estructura adicional.';
    else if (/quicksort|\+\+/.test(source)) text = 'Se especifica la expresión de la rama recursiva: se ordenan las particiones y se concatenan con el pivote.';
  }
  const introduces = /^(intro|rintro|rcases|obtain)$/.test(first);
  const result = declaration ? [`${declaration.name} : ${declaration.type}`]
    : introduces && added.length ? added.map(h => `${h.name} : ${h.type}`)
    : step.origin === 'syntax' ? []
    : step.after.length === 0 ? (before ? [`∴ ${before.target}`] : [])
    : step.after.map(g => `⊢ ${g.target}`);
  const justification = local && step.origin !== 'block' ? source.split(':=').slice(1).join(':=').trim() : '';
  const resultLabel = declaration ? (local?.[1] === 'let' ? 'Definición incorporada:' : 'Resultado demostrado:')
    : introduces && added.length ? 'Contexto incorporado:' : step.after.length === 0 ? 'Conclusión local:' : 'Metas pendientes después de esta instrucción:';
  return { title, text, premises, result, resultLabel, justification };
}
