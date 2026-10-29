import type { ReadingStep } from './correspondence';
import { pilotFor } from '../../data/explorador/pilotos';
export const THESIS_MAPPING_COMMIT = '60ae62aa389198f28b146d22fdc34540cd2d2a2f';

/** Reviewed ranges in the verbatim thesis paragraphs/displays, not rewritten steps.
 * Multiple Lean instructions can implement the same mathematical inference.
 * A source regeneration is required to validate these ranges and their hashes.
 * Block indices follow the proofs rewritten in the thesis at 60ae62a ("A probar",
 * numbered cases, (R1)–(R17) rule citations, ∴ closings).
 */
export const THESIS_TARGETS: Record<string, [number, number][]> = {
  weakening: [[9,9],[10,11],[12,13],[14,15],[16,17],[18,19],[20,21]],
  quicksort_perm: [[3,3],[4,5],[6,8],[8,9],[10,10],[10,10],[10,10],[11,11],[10,10],[11,11],[11,11],[11,12],[6,8]],
  eval_Bot:[[2,3],[4,4],[5,7]], dni:[[1,1],[2,3],[3,4]],
  byCases:[[1,1],[2,3],[4,5],[6,9]], sat_insert:[[2,2],[3,3],[4,6]],
  soundness:[[3,3],[4,4],[5,5],[6,8],[9,9],[10,10],[11,13]],
  isTautology_of_provable:[[2,3],[4,6]], not_provable_Bot:[[1,2],[3,5]],
  lit_mem:[[2,2],[3,3],[4,4],[5,8]],
  kalmar:[[6,6],[7,7],[8,9],[10,11],[12,13],[14,15],[16,19],[20,23],[24,27],[28,30],[31,38]],
  lit_congr:[[3,4],[5,8]], litCtx_congr:[[11,11],[12,12],[12,12],[13,16]],
  discharge:[[3,3],[4,5],[6,9],[10,13],[10,13],[14,16],[14,16],[17,18],[19,22]],
  completeness_ND:[[1,1],[2,2],[2,3]], soundComplete:[[3,3],[4,6]],
  // Foundation (reserved; not published, see visibilidad.ts): ranges of the former revision.
  eval_tr:[[2,2],[3,4],[5,7],[8,10],[11,15],[16,18]],
  provable_tr_of_tautology:[[0,2],[2,2]],
  filter_length_le:[[2,2],[4,5],[6,11]],
  filter_length_lt_cons:[[3,3],[3,3],[3,4]], quicksort:[[3,3],[3,3],[3,3],[3,4]],
  filter_partition_perm:[[2,3],[4,4],[5,6],[7,11]],
  mem_quicksort:[[2,2],[2,2],[2,3]], pairwise_cons_iff:[[6,9],[10,11]],
  pairwise_append_iff:[[13,15],[18,19],[20,22],[23,28],[29,31],[30,33]],
  quicksort_sorted:[[3,4],[5,9],[9,11],[12,15],[12,15],[16,16],[16,18],[19,20],[21,23],[24,26],[26,27],[7,9]],
  quicksort_correct:[[2,2],[2,2],[2,3]],
};

/** Where each proof announces its induction ("Por inducción …" and its predicate). */
const INDUCTION_TARGETS: Record<string, [number, number]> = {
  kalmar: [2,4], lit_mem: [1,1], litCtx_congr: [9,10], filter_length_le: [1,1],
  filter_partition_perm: [1,1], pairwise_append_iff: [12,12],
};

export function thesisTarget(id: string, step: ReadingStep): [number, number] | 'statement' {
  if (step.origin === 'syntax' && /^(theorem|lemma|def|omit|∀|\()/.test(step.sourceText.trim())) return id === 'provable_tr_of_tautology' ? [0,1] : 'statement';
  const section = pilotFor(id)?.writtenProof.indexOf(step.section!);
  if (/^induction\b/.test(step.sourceText.trim())) return INDUCTION_TARGETS[id] ?? [1,2];
  if (section === undefined || section < 0) return 'statement';
  const range = THESIS_TARGETS[id]?.[section];
  if (!range) throw Error(`Missing thesis correspondence: ${id}, section ${section}`);
  return range;
}

export type ThesisProof = {
  path: string; anchor: string; startLine: number; endLine: number;
  statement: string; statementBlocks: ThesisBlock[]; tex: string; sha256: string; blocks: ThesisBlock[];
};
export type ThesisBlock = {tex:string; html:string; depth:number; marker:string};
