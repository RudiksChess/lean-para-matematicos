import { PILOTOS, pilotFor, chapterFor, sectionContains, type ThesisChapter } from '../../data/explorador/pilotos';
import { pruebaVisible } from '../../data/explorador/visibilidad';
import { DEFINICIONES } from '../../data/explorador/definiciones';
import { PRUEBAS_TEORIA } from '../../data/explorador/teoria';
import type { ProofStep } from './types';

const resultNumber = (label: string) => Number(label.match(/(?:\d+|A)\.(\d+)/)?.[1] ?? 99);
const CHAPTER_HEADINGS: { number: ThesisChapter; title: string; heading: string }[] = [
  { number: 7, title: 'Teoría de tipos y cálculo lambda', heading: 'Capítulo 7' },
  { number: 8, title: 'El cubo-λ', heading: 'Capítulo 8' },
  { number: 9, title: 'Lógica proposicional y deducción natural', heading: 'Capítulo 9' },
  { number: 11, title: 'Completitud', heading: 'Capítulo 11' },
  { number: 12, title: 'Quicksort', heading: 'Capítulo 12' },
  { number: 'A', title: 'Corrección y adecuación', heading: 'Apéndice A' },
];
/** Ancla de la sección del capítulo en el catálogo: `/explorador#capitulo-7`, `/explorador#apendice-a`. */
export const anclaDeCapitulo = (number: ThesisChapter) => number === 'A' ? 'apendice-a' : `capitulo-${number}`;
export const CHAPTERS = CHAPTER_HEADINGS.map(chapter => ({ ...chapter, ancla: anclaDeCapitulo(chapter.number), proofs: PILOTOS.filter(pruebaVisible).filter(p => chapterFor(p.id) === chapter.number)
  .sort((a,b) => resultNumber(a.thesis.label) - resultNumber(b.thesis.label)),
  // Definiciones, notas y preliminares del capítulo, en el orden de la tesis.
  definitions: DEFINICIONES.filter(d => d.capitulo === chapter.number),
  // Demostraciones de los capítulos teóricos (7–9), con formalización Lean complementaria, en el orden de la tesis.
  theory: PRUEBAS_TEORIA.filter(t => t.capitulo === chapter.number) }));

export function navigationBranch(proofId: string, step: ProofStep): string {
  const section = pilotFor(proofId)?.writtenProof.find(s => sectionContains(s, step));
  return section?.sourceLines ? `${proofId}.section-${section.sourceLines[0]}` : step.branch;
}

export function theoremLabel(id: string): string {
  return pilotFor(id)?.thesis.label ?? PRUEBAS_TEORIA.find(t => t.id === id)?.label ?? id;
}

const cases: Record<string, string> = {
  'weakening.hyp': '1. Hipótesis',
  'weakening.impI': '2. Introducción de implicación',
  'weakening.impE': '3. Eliminación de implicación',
  'weakening.negI': '4. Introducción de negación',
  'weakening.negE': '5. Eliminación de negación',
  'weakening.botE': '6. Eliminación de contradicción',
  'weakening.classical': '7. Reducción al absurdo',
  'quicksort_perm.nil': '1. Lista vacía',
  'quicksort_perm.cons': '2. Lista p :: r',
  'quicksort_perm.decrease-small': 'Lean · Disminución de L',
  'quicksort_perm.decrease-large': 'Lean · Disminución de R',
};

export function caseLabel(branch: string): string {
  if (branch.endsWith('.syntax')) return 'Declaraciones y estructura';
  if (branch.endsWith('.blocks')) return 'Bloques completos y resultados auxiliares';
  const [proofId, section] = branch.split('.');
  return cases[branch] ?? pilotFor(proofId)?.writtenProof.find(s => section === `section-${s.sourceLines?.[0]}`)?.heading ?? branch;
}

export function stepLabel(proofId: string, step: ProofStep): string {
  if (!['weakening', 'quicksort_perm'].includes(proofId)) {
    const text = step.sourceText.split('\n')[0];
    const prefix = text.split(/\s/)[0];
    const name = text.match(/^(?:have|let)\s+(\S+)/)?.[1];
    if (name) return `${prefix === 'let' ? 'Definir' : 'Obtener'} ${name}`;
    const labels: Record<string, string> = { intro: 'Introducir los supuestos', rintro: 'Separar e introducir los supuestos',
      constructor: 'Separar las condiciones', refine: 'Preparar las condiciones', rcases: 'Distinguir los casos',
      obtain: 'Extraer las hipótesis inductivas', rw: 'Reescribir con las igualdades', simp: 'Desplegar las definiciones',
      simpa: 'Aplicar la propiedad y simplificar', change: 'Expresar la meta equivalente', subst: 'Sustituir la igualdad',
      by_contra: 'Por RAA metateórica', by_cases: 'Distinguir por tercero excluido', rfl: 'Aplicar reflexividad',
      exact: 'Aplicar la prueba indicada', apply: 'Aplicar la propiedad indicada' };
    return labels[prefix] ?? text;
  }
  const action = step.id.split('.').at(-1)!;
  const labels: Record<string, string> = {
    intro: 'Fijar Δ y Γ ⊆ Δ', membership: 'Transportar la pertenencia',
    'extend-context': 'Extender la inclusión', induction: 'Aplicar la hipótesis inductiva',
    implication: 'Obtener la implicación', argument: 'Obtener el antecedente',
    negative: 'Obtener la negación', positive: 'Obtener la fórmula',
    small: 'Definir L', large: 'Definir R', 'small-decrease': 'Probar |L| < |p :: r|',
    'large-decrease': 'Probar |R| < |p :: r|', 'recurse-small': 'Hipótesis inductiva en L',
    'recurse-large': 'Hipótesis inductiva en R',
  };
  if (action === 'close') return step.branch.includes('decrease-') ? 'Aplicar la cota de longitud' : 'Concluir el caso';
  return labels[action] ?? pilotFor(proofId)?.writtenProof.find(section => sectionContains(section, step))?.heading ?? step.label;
}

/** Orden de lectura de todas las páginas del explorador: por capítulo (7, 8, 9, 11, 12, A), definiciones y preliminares, demostraciones de los capítulos teóricos y después las pruebas. */
export interface PaginaDelOrden { id: string; route: string; label: string; heading: string; /** Ancla del capítulo en el catálogo. */ ancla: string }
export const ORDEN_DE_LECTURA: PaginaDelOrden[] = CHAPTERS.flatMap(chapter => [
  ...chapter.definitions.map(d => ({ id: d.id, route: d.route, label: d.label, heading: chapter.heading, ancla: chapter.ancla })),
  ...chapter.theory.map(t => ({ id: t.id, route: t.route, label: t.label, heading: chapter.heading, ancla: chapter.ancla })),
  ...chapter.proofs.map(p => ({ id: p.id, route: p.route, label: theoremLabel(p.id), heading: chapter.heading, ancla: chapter.ancla })),
]);

/** Página anterior y siguiente de `id` en el orden de lectura, con su posición y el capítulo (rótulo y ancla en el catálogo). */
export function vecinosDeLectura(id: string): { anterior?: PaginaDelOrden; siguiente?: PaginaDelOrden; posicion: number; total: number; heading?: string; ancla?: string } {
  const index = ORDEN_DE_LECTURA.findIndex(p => p.id === id);
  return { anterior: ORDEN_DE_LECTURA[index - 1], siguiente: ORDEN_DE_LECTURA[index + 1], posicion: index + 1, total: ORDEN_DE_LECTURA.length, heading: ORDEN_DE_LECTURA[index]?.heading, ancla: ORDEN_DE_LECTURA[index]?.ancla };
}
