import { describe, expect, it } from 'vitest';
import exported from '../src/data/explorador/generated/proofs.json';
import { PILOTOS } from '../src/data/explorador/pilotos';

describe('mapeo editorial del explorador', () => {
  it('cubre cada transición SubVerso una vez y no inventa IDs', () => {
    for (const proof of exported.proofs) {
      const pilot = PILOTOS.find((candidate) => candidate.id === proof.id);
      expect(pilot, `piloto ${proof.id}`).toBeDefined();
      const mapped = pilot!.writtenProof.flatMap((section) => section.stepIds);
      const actual = proof.steps.map((step) => step.id);
      expect(new Set(mapped).size, `${proof.id}: IDs duplicados`).toBe(mapped.length);
      expect(mapped.sort()).toEqual([...actual].sort());
    }
  });
});
