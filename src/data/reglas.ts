/**
 * Reglas (R1)–(R17) de la Nota 11.2 de la tesis («Reglas y convenios de las
 * demostraciones»). Las demostraciones de los capítulos 11 y 12 y del Apéndice A
 * citan cada inferencia en la lógica de Lean por su etiqueta; esta tabla es la
 * referencia a la que enlazan las lecciones, el explorador y las figuras.
 * `tex` reproduce la regla tal como la escribe la tesis; `lean` nombra la
 * táctica o el término con que suele realizarse en los listados.
 */
export interface Regla {
  /** Etiqueta de la tesis: R1 … R17. */
  tag: string;
  grupo: 'Implicación' | 'Conjunción' | 'Disyunción' | 'Bicondicional' | 'Negación y falsedad' | 'Principios clásicos' | 'Cuantificador universal' | 'Igualdad';
  nombre: string;
  /** Nombre corto de la regla del Capítulo 9 entre paréntesis, como en la tesis. */
  corto: string;
  tex: string;
  lean: string;
  /** Si la regla descarga un supuesto, cuál. */
  descarga?: string;
}

const m = String.raw;

export const REGLAS: Regla[] = [
  { tag: 'R1', grupo: 'Implicación', nombre: 'introducción de implicación', corto: '→i', descarga: 'P',
    tex: m`\frac{\begin{array}{c}[P]\\ \vdots\\ Q\end{array}}{P\Rightarrow Q}`, lean: 'intro h' },
  { tag: 'R2', grupo: 'Implicación', nombre: 'eliminación de implicación', corto: '→e',
    tex: m`\frac{P\Rightarrow Q\qquad P}{Q}`, lean: 'h hP, exact, apply' },
  { tag: 'R3', grupo: 'Conjunción', nombre: 'introducción de conjunción', corto: '∧i',
    tex: m`\frac{P\qquad Q}{P\wedge Q}`, lean: 'constructor, ⟨hP, hQ⟩, And.intro' },
  { tag: 'R4', grupo: 'Conjunción', nombre: 'eliminación de conjunción', corto: '∧e',
    tex: m`\frac{P\wedge Q}{P}\qquad\frac{P\wedge Q}{Q}`, lean: 'h.left, h.right, obtain ⟨h₁, h₂⟩' },
  { tag: 'R5', grupo: 'Disyunción', nombre: 'introducción de disyunción', corto: '∨i',
    tex: m`\frac{P}{P\vee Q}\qquad\frac{Q}{P\vee Q}`, lean: 'Or.inl, Or.inr' },
  { tag: 'R6', grupo: 'Disyunción', nombre: 'análisis por casos', corto: '∨e', descarga: 'P y Q',
    tex: m`\frac{P\vee Q\qquad\begin{array}{c}[P]\\ \vdots\\ R\end{array}\qquad\begin{array}{c}[Q]\\ \vdots\\ R\end{array}}{R}`, lean: 'rcases h with hP | hQ, cases' },
  { tag: 'R7', grupo: 'Bicondicional', nombre: 'introducción del bicondicional', corto: '↔i',
    tex: m`\frac{P\Rightarrow Q\qquad Q\Rightarrow P}{P\Longleftrightarrow Q}`, lean: 'constructor, Iff.intro' },
  { tag: 'R8', grupo: 'Bicondicional', nombre: 'direcciones (⇒) y (⇐) del bicondicional', corto: '↔e',
    tex: m`\frac{P\Longleftrightarrow Q}{P\Rightarrow Q}\qquad\frac{P\Longleftrightarrow Q}{Q\Rightarrow P}`, lean: 'h.mp, h.mpr' },
  { tag: 'R9', grupo: 'Negación y falsedad', nombre: 'reducción al absurdo', corto: '¬i', descarga: 'P',
    tex: m`\frac{\begin{array}{c}[P]\\ \vdots\\ \mathrm{Falso}\end{array}}{\neg P}`, lean: 'intro h (meta ¬P)' },
  { tag: 'R10', grupo: 'Negación y falsedad', nombre: 'eliminación de negación', corto: '¬e',
    tex: m`\frac{P\qquad\neg P}{\mathrm{Falso}}`, lean: 'hNeg hPos, absurd' },
  { tag: 'R11', grupo: 'Negación y falsedad', nombre: 'eliminación de falsedad', corto: '⊥e',
    tex: m`\frac{\mathrm{Falso}}{P}`, lean: 'False.elim, exfalso' },
  { tag: 'R12', grupo: 'Principios clásicos', nombre: 'reducción al absurdo clásica', corto: 'RAA', descarga: '¬P',
    tex: m`\frac{\begin{array}{c}[\neg P]\\ \vdots\\ \mathrm{Falso}\end{array}}{P}`, lean: 'by_contra h' },
  { tag: 'R13', grupo: 'Principios clásicos', nombre: 'tercero excluido', corto: 'LEM',
    tex: m`\frac{}{P\vee\neg P}`, lean: 'by_cases h : P, Classical.em' },
  { tag: 'R14', grupo: 'Principios clásicos', nombre: 'eliminación clásica de doble negación', corto: 'DNE',
    tex: m`\frac{\neg\neg P}{P}`, lean: 'Classical.byContradiction, not_not.mp' },
  { tag: 'R15', grupo: 'Cuantificador universal', nombre: 'generalización', corto: '∀I',
    tex: m`\frac{P(x)\quad(x\ \text{arbitrario})}{\forall x,\ P(x)}`, lean: 'intro x' },
  { tag: 'R16', grupo: 'Cuantificador universal', nombre: 'instanciación en cualquier término t', corto: '∀E',
    tex: m`\frac{\forall x,\ P(x)}{P(t)}`, lean: 'h t, specialize' },
  { tag: 'R17', grupo: 'Igualdad', nombre: 'sustitución de iguales', corto: '=',
    tex: m`\frac{a=b\qquad P(a)}{P(b)}`, lean: 'rw [h], subst, ▸' },
];

/** Convenios de la Nota 11.2 que acompañan a las reglas. */
export const CONVENIOS: { titulo: string; texto: string }[] = [
  { titulo: 'Premisa, supuesto e hipótesis inductiva', texto: 'Una premisa es una hipótesis del enunciado que se demuestra o de una regla; un supuesto es una proposición que la demostración abre («se supone P») y que solo puede usarse hasta que una regla lo descarga; la hipótesis inductiva es la instancia del enunciado que la inducción proporciona para los casos menores.' },
  { titulo: 'Descarga', texto: 'Descargar el supuesto [P] es cerrarlo mediante (R1), (R9), (R12) o (R6): la regla lo retira de los supuestos disponibles y lo incorpora a su conclusión; después de la descarga, P ya no puede usarse. «Se descarga P y queda Q» significa que se aplicó la regla correspondiente y que Q es su conclusión. En los árboles del cálculo ⊢ND el supuesto descargado se escribe [φ]^(a) y la regla que lo cierra lleva la misma marca (a).' },
  { titulo: 'Cuantificadores', texto: '«Instanciar en t» es (R16); «como x era arbitrario, se cuantifica» es (R15). La escritura ∀ x ∈ s, P(x) abrevia ∀ x, x ∈ s ⇒ P(x), así que instanciarla en t requiere además t ∈ s. En las fórmulas, la coma solo sigue a un cuantificador; las condiciones que deben cumplirse a la vez se unen con ∧.' },
  { titulo: 'Casos', texto: '«Por casos sobre P» es (R13) seguido de (R6) sobre P ∨ ¬P; «por casos sobre la disyunción» y «los dos casos agotan la disyunción» son (R6) sobre una disyunción ya obtenida.' },
  { titulo: 'Inducción con premisa conservada', texto: 'Cuando el enunciado tiene una premisa que cambia en el paso inductivo (una cobertura, una inclusión, una condición sobre la lista), la inducción se hace sobre el predicado que lleva esa premisa como antecedente; así la hipótesis inductiva puede instanciarse con una premisa distinta de la original. La demostración escribe ese predicado con := y dice «con la premisa conservada en el predicado».' },
  { titulo: 'Árboles', texto: 'En los árboles del cálculo ⊢ND, el numerador de una regla son sus premisas y el denominador su conclusión; la etiqueta hip. es la regla de hipótesis (φ ∈ Γ) y debil. es el Lema 11.9, que transporta una derivación a un contexto mayor.' },
  { titulo: 'Listas', texto: 'Los constructores [] y :: de List son distintos e inyectivos: a :: ℓ ≠ []; de a :: ℓ = a′ :: ℓ′ se sigue a = a′ y ℓ = ℓ′. Una propiedad ∀ x ∈ [], P(x) se cumple por vacuidad.' },
  { titulo: 'Partes', texto: 'Cuando una demostración se divide en partes, cada Parte abre con «A probar:» y su afirmación y cierra con ∴ y esa afirmación; la demostración completa conserva su «A probar» inicial y su ∴ final.' },
];

export function reglaPorTag(tag: string): Regla | undefined {
  return REGLAS.find((r) => r.tag === tag.replace(/[()]/g, ''));
}
