import type { ReadingStep } from './correspondence';

/** References into the existing mathematical proof, never generated prose. */
export function mathTarget(proofId: string, step: ReadingStep): { area: 'claim' | 'method' | 'section'; formula?: number } {
  if (/^(induction|termination_by|decreasing_by)\b/.test(step.sourceText.trim())) return { area: 'method' };
  if (!step.section || step.origin === 'syntax' && /^(theorem|lemma|def|omit|∀|\()/.test(step.sourceText.trim())) return { area: 'claim' };
  if (proofId === 'completeness_ND') {
    if (step.startLine === 258) return { area: 'section', formula: 0 };
    if (step.startLine >= 259 && step.startLine <= 262) return { area: 'section', formula: 1 };
  }
  if (proofId === 'weakening') {
    if (step.id.endsWith('.intro')) return { area: 'section' };
    return { area: 'section', formula: step.id.endsWith('.close') ? 1 : 0 };
  }
  // Where the written argument has just one expression, all its supporting
  // instructions share that expression. Multi-expression passages remain whole
  // unless a finer correspondence has been reviewed explicitly above.
  return { area: 'section', ...(step.section.formulas.length === 1 ? { formula: 0 } : {}) };
}
