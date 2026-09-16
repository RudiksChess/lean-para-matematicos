import type { ExportedProof, ProofStep } from './types';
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
