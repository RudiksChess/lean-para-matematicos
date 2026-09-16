import { createHash } from 'node:crypto';

export const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const text = (value) => typeof value === 'string' && value.length > 0;

/** Reject missing states; no fixtures or fabricated fallback are publishable. */
export function validateProofDocument(doc) {
  assert(doc?.schemaVersion === 1, 'Unsupported explorer schema');
  const provenance = doc.provenance;
  for (const name of ['repositoryCommit', 'leanToolchain', 'subversoRevision', 'exporterSourceHash']) {
    assert(text(provenance?.[name]), `Missing provenance.${name}`);
  }
  assert(/^[a-f0-9]{40}$/.test(provenance.repositoryCommit), 'Source commit must be immutable');
  assert(/^[a-f0-9]{40}$/.test(provenance.subversoRevision), 'SubVerso must be pinned');
  assert(Array.isArray(doc.proofs) && doc.proofs.length >= 2, 'Both pilots are required');
  const ids = new Set();
  for (const proof of doc.proofs) {
    assert(text(proof.id) && !ids.has(proof.id), 'Duplicate/missing proof id');
    ids.add(proof.id);
    assert(text(proof.declaration) && text(proof.leanVersion), 'Missing declaration/toolchain');
    assert(provenance.leanToolchain.endsWith(`:v${proof.leanVersion}`), 'Lean version mismatch');
    const s = proof.source;
    assert(text(s?.code) && text(s.path) && !s.path.includes('..') && !s.path.startsWith('/'), 'Invalid source');
    assert(/^[a-f0-9]{40}$/.test(s.commit) && /^[a-f0-9]{64}$/.test(s.sha256), 'Invalid source provenance');
    assert(Number.isInteger(s.startLine) && s.startLine > 0 && Number.isInteger(s.endLine) && s.endLine >= s.startLine, 'Invalid source range');
    assert(Array.isArray(proof.steps) && proof.steps.length > 0, 'Missing extracted steps');
    const stepIds = new Set();
    assert(proof.blocks === undefined || Array.isArray(proof.blocks), 'Invalid enclosing blocks');
    for (const step of [...proof.steps, ...(proof.blocks ?? [])]) {
      assert(text(step.id) && !stepIds.has(step.id), 'Duplicate/missing step id');
      stepIds.add(step.id);
      assert(text(step.branch) && text(step.label), 'Missing branch/label');
      assert(['case', 'continuation', 'closure'].includes(step.kind), 'Unknown step kind');
      assert(Number.isInteger(step.startLine) && Number.isInteger(step.endLine) && step.startLine >= s.startLine && step.endLine <= s.endLine && step.endLine >= step.startLine, 'Step outside declaration');
      assert(text(step.sourceText) && s.code.includes(step.sourceText), 'Step text not in original declaration');
      assert(Array.isArray(step.before) && step.before.length > 0, 'Missing before goals');
      for (const side of ['before', 'after']) {
        assert(Array.isArray(step[side]), `Missing ${side} state`);
        for (const goal of step[side]) {
          assert(text(goal.id) && text(goal.target) && Array.isArray(goal.hypotheses), 'Invalid goal');
          for (const hypothesis of goal.hypotheses) assert(text(hypothesis.name) && text(hypothesis.type), 'Invalid hypothesis');
        }
      }
      assert(step.kind !== 'closure' || step.after.length === 0, 'Closure still has goals');
    }
  }
  for (const id of ['weakening', 'quicksort_perm']) assert(ids.has(id), `Missing pilot ${id}`);
  return doc;
}
