import { pilotFor } from '../../data/explorador/pilotos';
import type { ProofStep } from './types';

export const CHAPTERS = [
  { number: 11, title: 'Completitud', proofId: 'weakening' },
  { number: 12, title: 'Quicksort', proofId: 'quicksort_perm' },
] as const;

export function theoremLabel(id: string): string {
  return pilotFor(id)?.thesis.label ?? id;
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

export function caseLabel(branch: string): string { return cases[branch] ?? branch; }

export function stepLabel(proofId: string, step: ProofStep): string {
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
  return labels[action] ?? pilotFor(proofId)?.writtenProof.find(section => section.stepIds.includes(step.id))?.heading ?? step.label;
}
