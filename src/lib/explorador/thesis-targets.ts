import type { ReadingStep } from './correspondence';
import { pilotFor } from '../../data/explorador/pilotos';
export const THESIS_MAPPING_COMMIT = 'f9f92e81dc5470e5f9f0f637feef96f680e0e978';

/** Reviewed ranges in the verbatim thesis paragraphs/displays, not rewritten steps.
 * Multiple Lean instructions can implement the same mathematical inference.
 * A source regeneration is required to validate these ranges and their hashes.
 */
export const THESIS_TARGETS: Record<string, [number, number][]> = {
  weakening: [[6,6],[7,9],[10,11],[12,14],[15,16],[17,18],[19,21]],
  quicksort_perm: [[3,3],[4,5],[6,7],[8,9],[10,10],[12,12],[11,12],[11,11],[12,12],[11,11],[11,11],[11,12],[6,7]],
  eval_Bot:[[1,1],[2,2],[2,3]], dni:[[1,1],[2,2],[2,3]],
  byCases:[[1,1],[2,4],[5,7],[8,9]], sat_insert:[[1,1],[2,2],[2,3]],
  soundness:[[4,4],[5,7],[8,10],[11,13],[14,15],[16,16],[17,19]],
  isTautology_of_provable:[[1,3],[4,6]], not_provable_Bot:[[1,2],[2,3]],
  lit_mem:[[2,4],[5,6],[8,8],[8,9]],
  kalmar:[[5,6],[7,8],[7,8],[9,12],[13,16],[17,20],[21,23],[24,25],[26,28],[28,31],[32,35]],
  lit_congr:[[2,3],[4,7]], litCtx_congr:[[10,10],[11,12],[13,14],[15,16]],
  discharge:[[3,3],[4,6],[7,10],[11,12],[11,12],[13,16],[13,16],[15,17],[18,19]],
  completeness_ND:[[1,2],[3,5],[6,7]], soundComplete:[[3,3],[3,3]],
  eval_tr:[[2,2],[3,4],[5,7],[8,10],[11,15],[16,18]],
  provable_tr_of_tautology:[[0,2],[2,2]],
  filter_length_le:[[2,2],[4,5],[6,9]],
  filter_length_lt_cons:[[4,5],[5,6],[5,6]], quicksort:[[4,5],[5,5],[4,5],[5,5]],
  filter_partition_perm:[[2,3],[4,5],[6,7],[8,10]],
  mem_quicksort:[[1,1],[2,2],[2,3]], pairwise_cons_iff:[[3,5],[5,6]],
  pairwise_append_iff:[[8,8],[11,12],[13,16],[17,21],[22,23],[23,24]],
  quicksort_sorted:[[3,4],[5,8],[9,11],[12,15],[12,15],[16,16],[16,18],[19,20],[20,21],[22,23],[23,24],[7,8]],
  quicksort_correct:[[1,2],[1,2],[2,4]],
};

export function thesisTarget(id: string, step: ReadingStep): [number, number] | 'statement' {
  if (step.origin === 'syntax' && /^(theorem|lemma|def|omit|∀|\()/.test(step.sourceText.trim())) return id === 'provable_tr_of_tautology' ? [0,1] : 'statement';
  const section = pilotFor(id)?.writtenProof.indexOf(step.section!);
  if (/^induction\b/.test(step.sourceText.trim())) return id === 'kalmar' ? [2,4] : [1,2];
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
