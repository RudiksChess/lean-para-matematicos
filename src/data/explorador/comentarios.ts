/** Traducciones de presentación. El artefacto Lean original permanece intacto.
 * Se conserva el número de líneas de cada comentario para mantener los enlaces.
 */
export const COMENTARIOS_ES: Record<string, string> = {
  '/-- Double negation introduction: `Γ ⊢ φ` ⟹ `Γ ⊢ ¬¬φ`. -/':
    '/-- Introducción de doble negación: `Γ ⊢ φ` ⟹ `Γ ⊢ ¬¬φ`. -/',
  '/-- Classical proof by cases on an arbitrary formula `φ` (no disjunction needed):\n    if `χ` follows both from `φ` and from `¬φ`, then `χ` holds outright. -/':
    '/-- Análisis clásico por casos, sin usar disyunción:\n    Γ, φ ⊢ χ y Γ, ¬φ ⊢ χ ⇒ Γ ⊢ χ. -/',
  '/-- Every assumption in `insert χ Γ` is satisfied if `χ` is and every assumption in `Γ` is. -/':
    '/-- Si v satisface Γ y χ, entonces satisface `insert χ Γ`. -/',
  '/-- **Soundness.** Every ND derivation is semantically valid. -/':
    '/-- Corrección: toda derivación de ND es semánticamente válida. -/',
  '/-- Soundness specialized to the empty context: theorems are tautologies. -/':
    '/-- Corrección para el contexto vacío: los teoremas son tautologías. -/',
  '/-- **Consistency.** `⊥` is not derivable from no assumptions. -/':
    '/-- Consistencia: `⊥` no es derivable desde el contexto vacío. -/',
  '/-- **Kalmár\'s lemma.** For a fixed valuation `v` and an atom list `ats` covering\n`φ`, the literal context proves `φ` if `v ⊨ φ`, and proves `¬φ` otherwise. -/':
    '/-- Lema de Kalmár: para v fija y ats que contiene los átomos de φ,\nel contexto de literales deriva φ si v ⊨ φ, y ¬φ si v ⊭ φ. -/',
  '/-- Literals depend only on the truth value, so valuations that agree on `ats`\nyield the same literal context. -/':
    '/-- El literal de x depende solo de su valor de verdad:\nsi w₁(x) ↔ w₂(x), entonces lit(w₁,x) = lit(w₂,x). -/',
  '/-- If `φ` is provable from the literal context for *every* valuation over `ats`,\nthen `φ` is provable outright. One atom is discharged at a time by classical cases. -/':
    '/-- Si ats no tiene repeticiones y todo contexto de literales de ats deriva φ,\nentonces ∅ ⊢ φ. Se descarga un átomo por vez mediante análisis clásico por casos. -/',
  '/-- **Completeness of ND** (internal, no oracle): every tautology is derivable\nfrom the empty context. -/':
    '/-- Completitud de ND: toda tautología es derivable desde el contexto vacío.\nLa demostración se construye con las reglas de ND, sin un oráculo. -/',
  '/-- **Soundness + completeness.** Derivability from the empty context coincides\nexactly with being a tautology. -/':
    '/-- Corrección y completitud: una fórmula es derivable desde el contexto vacío\nsi y solo si es una tautología. -/',
};
