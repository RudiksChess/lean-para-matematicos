import { describe, expect, it } from 'vitest';
import exported from '../src/data/explorador/generated/proofs.json';
import { readingSteps, indexForLine } from '../src/lib/explorador/correspondence';
import { mathTarget } from '../src/lib/explorador/math-targets';
import { localizedLeanLines } from '../src/lib/explorador/comments';
import type { ExportedProof } from '../src/lib/explorador/types';

describe('correspondencia por instrucción', () => {
  it('cubre cada línea de código y conserva las 412 transiciones originales', () => {
    expect(exported.proofs.reduce((n,p) => n + p.steps.length, 0)).toBe(412);
    for (const proof of exported.proofs as ExportedProof[]) {
      const steps = readingSteps(proof);
      expect(new Set(steps.map(s => s.id)).size).toBe(steps.length);
      for (const original of [...proof.steps, ...(proof.blocks ?? [])]) {
        const linked = steps.find(s => s.id === original.id)!;
        expect(linked.before).toEqual(original.before);
        expect(linked.after).toEqual(original.after);
      }
      localizedLeanLines(proof.source.code).forEach((tokens, offset) => {
        const code = tokens.filter(t => !t.comment).map(t => t.text).join('').trim();
        if (!code) return;
        const index = indexForLine(steps, proof.source.startLine + offset);
        expect(index, `${proof.id}:${offset}: ${code}`).toBeGreaterThanOrEqual(0);
        const target = mathTarget(proof.id, steps[index]);
        if (target.area === 'section') {
          expect(steps[index].section).toBeDefined();
          if (target.formula !== undefined) expect(steps[index].section!.formulas[target.formula]).toBeTruthy();
        }
        if (/^(?:·\s*)?(have|let)\s/.test(code)) {
          expect(steps[index].origin, `${proof.id}: ${code}`).not.toBe('syntax');
          expect(steps[index].sourceText).toMatch(/^(have|let)\s/);
        }
      });
    }
  });
  it('separa los have anidados y sus pruebas, sin inventar estados de encabezado', () => {
    const proof = exported.proofs.find(p => p.id === 'completeness_ND')! as ExportedProof;
    const steps = readingSteps(proof);
    const header = steps[indexForLine(steps, 260)];
    const inner = steps[indexForLine(steps, 261)];
    expect(header.origin).toBe('block');
    expect(header.sourceText).toContain('have hCobertura');
    expect(inner.origin).toBe('tactic');
    expect(inner.id).not.toBe(header.id);
    expect(mathTarget(proof.id, header)).toEqual({ area: 'section', formula: 1 });
    expect(header.section!.formulas[1]).toContain('\\subseteq A');
    const declaration = steps[indexForLine(steps, 256)];
    expect(declaration.origin).toBe('syntax');
    expect(declaration.before).toEqual([]);
  });
  it('distingue cada instancia de la hipótesis inductiva', () => {
    const proof = exported.proofs.find(p => p.id === 'quicksort_perm')! as ExportedProof;
    const steps = readingSteps(proof);
    const left = steps.find(s => s.id === 'quicksort_perm.cons.recurse-small')!;
    const right = steps.find(s => s.id === 'quicksort_perm.cons.recurse-large')!;
    expect(left.id).not.toBe(right.id);
    expect(left.section).toBe(right.section);
    expect(mathTarget(proof.id, left)).toEqual(mathTarget(proof.id, right));
  });
});
