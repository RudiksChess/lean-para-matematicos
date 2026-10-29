import { describe, it, expect } from 'vitest';
import thesis from '../src/data/explorador/generated/thesis-proofs.json';
import lean from '../src/data/explorador/generated/proofs.json';
import { PILOTOS } from '../src/data/explorador/pilotos';
import { pruebaVisible } from '../src/data/explorador/visibilidad';
import { THESIS_TARGETS, THESIS_MAPPING_COMMIT, thesisTarget } from '../src/lib/explorador/thesis-targets';
import { readingSteps } from '../src/lib/explorador/correspondence';
import type { ExportedProof } from '../src/lib/explorador/types';

describe('demostraciones originales de la tesis',()=> {
  it('cubre el catálogo completo con fragmentos literales',()=> {
    expect(thesis.commit).toBe(THESIS_MAPPING_COMMIT);
    expect(Object.keys(thesis.proofs).sort()).toEqual(PILOTOS.filter(pruebaVisible).map(p=>p.id).sort());
    expect(Object.keys(thesis.sources)).toContain('documento/capitulos/apendice_correccion.tex');
    expect(thesis.proofs.soundness.path).toBe('documento/capitulos/apendice_correccion.tex');
    for (const p of Object.values(thesis.proofs)) {
      expect(thesis.sources[p.path as keyof typeof thesis.sources]).toContain(p.tex);
      expect(p.blocks.length).toBeGreaterThan(0);
      expect(p.blocks.every(b=>!b.html.includes('katex-error'))).toBe(true);
    }
  });
  it('enlaza cada sección y cada instrucción a un pasaje existente',()=> {
    for (const p of PILOTOS.filter(pruebaVisible)) {
      expect(THESIS_TARGETS[p.id].length,p.id).toBe(p.writtenProof.length);
      const proof=thesis.proofs[p.id as keyof typeof thesis.proofs];
      for (const step of readingSteps(lean.proofs.find(x=>x.id===p.id) as ExportedProof)) {
        const target=thesisTarget(p.id,step);
        if (target==='statement') continue;
        expect(target[0]).toBeGreaterThanOrEqual(0);
        expect(target[1]).toBeLessThan(proof.blocks.length);
        expect(target[1]).toBeGreaterThanOrEqual(target[0]);
      }
    }
  });
  it('no reemplaza las letras ni las inferencias por explicaciones de Lean',()=> {
    expect(thesis.proofs.weakening.tex).toContain('\\Gamma,\\alpha\\Provnd\\beta');
    expect(thesis.proofs.quicksort_perm.tex).toContain('Las tres permutaciones se componen por transitividad.');
    expect(thesis.proofs.quicksort_perm.tex).not.toContain('hConcatenacion');
    expect(thesis.proofs.completeness_ND.tex).toContain('A probar:');
    expect(thesis.proofs.kalmar.tex).toContain('\\eqref{r:raa}');
    expect(thesis.proofs.soundness.tex).toContain('\\Contra');
  });
});
