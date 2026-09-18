/** Public, generated-data contract for the proof explorer (schema v1). */
export type Goal = {
  id: string;
  target: string;
  hypotheses: Hypothesis[];
};

export type Hypothesis = {
  name: string;
  type: string;
  value?: string;
  isImplementationDetail?: boolean;
};

export type ProofStep = {
  id: string;
  branch: string;
  parentBranch?: string;
  label: string;
  startLine: number;
  endLine: number;
  /** `closure` has no remaining goals in `after`; it is an exporter fact. */
  kind: 'case' | 'continuation' | 'closure';
  sourceText: string;
  before: Goal[];
  after: Goal[];
};

export type ExportedProof = {
  id: string;
  declaration: string;
  source: {
    commit: string;
    path: string;
    sha256: string;
    code: string;
    startLine: number;
    endLine: number;
  };
  leanVersion: string;
  steps: ProofStep[];
  /** Actual Lean snapshots before/after an entire enclosing tactic block. */
  blocks?: ProofStep[];
};

export type ProofDocument = {
  schemaVersion: 1;
  provenance: {
    repositoryCommit: string;
    leanToolchain: string;
    exporterSourceHash: string;
    subversoRevision: string;
  };
  proofs: ExportedProof[];
};
