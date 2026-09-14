import { describe, expect, it } from 'vitest';
import document from '../src/data/explorador/generated/proofs.json';
import { validateProofDocument } from '../scripts/explorer-contract.mjs';

describe('contrato de estados reales', () => {
  it('acepta los dos pilotos generados, incluidas todas sus ramas', () => {
    expect(validateProofDocument(document)).toBe(document);
    const [weakening, permutation] = document.proofs;
    expect(new Set(weakening.steps.map(step => step.branch)).size).toBe(7);
    expect(permutation.steps.filter(step => step.branch.includes('decrease-'))).toHaveLength(2);
  });
  it('rechaza estados ausentes y cierres con metas pendientes', () => {
    const absent = structuredClone(document);
    Reflect.deleteProperty(absent.proofs[0].steps[0], 'before');
    expect(() => validateProofDocument(absent)).toThrow(/before/);
    const falseClosure = structuredClone(document);
    falseClosure.proofs[0].steps[0].kind = 'closure';
    expect(() => validateProofDocument(falseClosure)).toThrow(/Closure/);
  });
  it('rechaza código ajeno, identificadores repetidos y versiones móviles', () => {
    const foreign = structuredClone(document);
    foreign.proofs[0].steps[0].sourceText = 'not original source';
    expect(() => validateProofDocument(foreign)).toThrow(/original/);
    const duplicated = structuredClone(document);
    duplicated.proofs[0].steps[1].id = duplicated.proofs[0].steps[0].id;
    expect(() => validateProofDocument(duplicated)).toThrow(/Duplicate/);
    const mutable = structuredClone(document);
    mutable.provenance.subversoRevision = 'main';
    expect(() => validateProofDocument(mutable)).toThrow(/pinned/);
  });
});
