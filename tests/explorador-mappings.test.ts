import { describe, expect, it } from 'vitest';
import exported from '../src/data/explorador/generated/proofs.json';
import { PILOTOS, sectionContains } from '../src/data/explorador/pilotos';
import katex from 'katex';
import { PREPARACION } from '../src/data/explorador/preparacion';
import { CHAPTERS, theoremLabel, caseLabel } from '../src/lib/explorador/menu';

describe('mapeo editorial del explorador', () => {
  it('mantiene los numerales de la tesis y distingue obligaciones de casos', () => {
    expect(CHAPTERS.map(chapter => chapter.number)).toEqual([7, 8, 9, 11, 12, 'A']);
    expect(theoremLabel('soundness')).toBe('Teorema A.3: corrección');
    expect(CHAPTERS[5].proofs.map(p => p.id)).toEqual(['eval_Bot', 'sat_insert', 'soundness', 'isTautology_of_provable', 'not_provable_Bot', 'soundComplete']);
    expect(theoremLabel('weakening')).toBe('Lema 11.9: debilitamiento');
    expect(theoremLabel('quicksort_perm')).toBe('Teorema 12.8: permutación');
    expect(caseLabel('weakening.classical')).toBe('7. Reducción al absurdo');
    expect(caseLabel('quicksort_perm.decrease-small')).toMatch(/^Lean ·/);
  });
  it('cubre cada transición SubVerso una vez y no inventa IDs', () => {
    for (const proof of exported.proofs) {
      const pilot = PILOTOS.find((candidate) => candidate.id === proof.id);
      expect(pilot, `piloto ${proof.id}`).toBeDefined();
      const mapped = pilot!.writtenProof.flatMap((section) => {
        const matches = proof.steps.filter(step => sectionContains(section, step));
        expect(matches.length, `${proof.id}: sección sin táctica: ${section.heading}`).toBeGreaterThan(0);
        return matches.map(step => step.id);
      });
      const actual = proof.steps.map((step) => step.id);
      expect(new Set(mapped).size, `${proof.id}: IDs duplicados`).toBe(mapped.length);
      expect(mapped.sort()).toEqual([...actual].sort());
    }
  });
  it('renderiza todas las expresiones y cubre todo el catálogo', () => {
    expect(PILOTOS.map(p => p.id).sort()).toEqual(exported.proofs.map(p => p.id).sort());
    expect(new Set(PILOTOS.map(p => p.route)).size).toBe(PILOTOS.length);
    expect(Object.keys(PREPARACION).sort()).toEqual(PILOTOS.map(p => p.id).sort());
    for (const proof of PILOTOS) for (const tex of [proof.claim, ...PREPARACION[proof.id].flatMap(p => p.formulas), ...proof.writtenProof.flatMap(s => s.formulas)]) {
      expect(() => katex.renderToString(tex, { throwOnError: true, strict: false })).not.toThrow();
    }
  });
});
