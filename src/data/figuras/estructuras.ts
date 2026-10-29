/**
 * Estructura de cada demostración de los capítulos 11 y 12 y del Apéndice A,
 * transcrita de las demostraciones de la tesis (commit 60ae62a): «A probar»,
 * método, partes o casos, reglas (R1)–(R17) y resultados citados en cada paso,
 * y el cierre con ∴. No se añaden pasos que la tesis no dé.
 */
import type { Estilo } from '../../lib/figuras/svg';

export interface Parte {
  titulo: string;
  pasos: string[];
  reglas?: string[];
  usa?: string[];
  hijos?: Parte[];
  estilo?: Estilo;
}

export interface Estructura {
  resultado: string;
  objetivo: string;
  metodo: string;
  metodoDetalle?: string;
  reglas?: string[];
  usa?: string[];
  hipotesis?: string;
  partes: Parte[];
  partesPorFila?: number;
  conclusion: string;
}

const caso = (titulo: string, pasos: string[], reglas?: string[], usa?: string[], hijos?: Parte[]): Parte => ({ titulo, pasos, reglas, usa, hijos });

export const ESTRUCTURAS: Record<string, Estructura> = {
  weakening: {
    resultado: 'Lema 11.9',
    objetivo: 'Δ ⊢ φ',
    metodo: 'inducción sobre la derivación de Γ ⊢ φ',
    metodoDetalle: 'Predicado: ∀Δ, Γ ⊆ Δ ⇒ Δ ⊢ φ (premisa Γ ⊆ Δ conservada). Subprueba 1: Γ ⊆ Δ ⇒ Γ ∪ {ψ} ⊆ Δ ∪ {ψ}, por casos sobre χ = ψ ∨ χ ∈ Γ.',
    reglas: ['R1', 'R6', 'R15', 'R16'],
    hipotesis: 'Para cada subderivación Σ ⊢ θ: ∀Θ, Σ ⊆ Θ ⇒ Θ ⊢ θ. En cada caso: sea Δ arbitrario y se supone Γ ⊆ Δ.',
    partes: [
      caso('1. hipótesis', ['φ ∈ Γ y Γ ⊆ Δ dan φ ∈ Δ; regla de hipótesis.'], ['R16', 'R2']),
      caso('2. →I(a)', ['Subprueba 1 da Γ∪{α} ⊆ Δ∪{α}; HI en Θ = Δ∪{α}: Δ,α ⊢ β; →I(a) descarga [α].'], ['R2', 'R16']),
      caso('3. →E', ['Las dos HI en Θ = Δ dan Δ ⊢ α→β y Δ ⊢ α; →E.'], ['R16', 'R2']),
      caso('4. ¬I(a)', ['Subprueba 1; HI en Δ∪{α}: Δ,α ⊢ ⊥; ¬I(a) descarga [α].'], ['R2', 'R16']),
      caso('5. ¬E', ['Las dos HI en Δ: Δ ⊢ ¬α y Δ ⊢ α; ¬E da Δ ⊢ ⊥.'], ['R16', 'R2']),
      caso('6. ⊥E', ['HI en Δ: Δ ⊢ ⊥; ⊥E da Δ ⊢ α.'], ['R16', 'R2']),
      caso('7. RAA(a)', ['Subprueba 1; HI en Δ∪{¬α}: Δ,¬α ⊢ ⊥; RAA(a) descarga [¬α].'], ['R2', 'R16']),
    ],
    partesPorFila: 4,
    conclusion: 'Δ ⊢ φ (cierre: el enunciado cuantificado, instanciado en Δ y aplicado a Γ ⊆ Δ)',
  },
  dni: {
    resultado: 'Lema 11.10',
    objetivo: 'Γ ⊢ ¬¬φ',
    metodo: '¬I(a) en el cálculo ⊢ND: se abre [¬φ]^(a); contexto Γ ∪ {¬φ}',
    partes: [
      caso('En Γ ∪ {¬φ}', ['hip.: ¬φ, pues ¬φ ∈ Γ ∪ {¬φ}.', 'debil. (Lema 11.9) transporta la premisa Γ ⊢ φ: φ.', '¬E con ambas: ⊥.', '¬I(a) descarga [¬φ]^(a).'], undefined, ['Lema 11.9']),
    ],
    conclusion: 'Γ ⊢ ¬¬φ',
  },
  byCases: {
    resultado: 'Lema 11.11',
    objetivo: 'Γ ⊢ χ',
    metodo: 'RAA(a) en el cálculo ⊢ND: se abre [¬χ]^(a); Δ := Γ ∪ {¬χ}',
    metodoDetalle: 'Premisas: Γ,φ ⊢ χ y Γ,¬φ ⊢ χ.',
    partes: [
      caso('Subprueba 1: Δ ⊢ ¬φ', ['¬I(b): se abre [φ]^(b).', 'hip.: ¬χ; debil. de la primera premisa: χ.', '¬E: ⊥; ¬I(b) descarga [φ].'], undefined, ['Lema 11.9']),
      caso('Subprueba 2: Δ ⊢ ¬¬φ', ['¬I(c): se abre [¬φ]^(c).', 'hip.: ¬χ; debil. de la segunda premisa: χ.', '¬E: ⊥; ¬I(c) descarga [¬φ].'], undefined, ['Lema 11.9']),
      caso('Cierre', ['¬E con Δ ⊢ ¬¬φ y Δ ⊢ ¬φ: Δ ⊢ ⊥.', 'RAA(a) descarga [¬χ]^(a); el contexto restante es Γ.']),
    ],
    conclusion: 'Γ ⊢ χ',
  },
  lit_mem: {
    resultado: 'Lema 11.14',
    objetivo: 'literalᵥ(p) ∈ Γᵥ(A)',
    metodo: 'inducción sobre A, con p y v fijos',
    metodoDetalle: 'Predicado P(s) := p ∈ s ⇒ literalᵥ(p) ∈ Γᵥ(s), con la premisa p ∈ A conservada.',
    hipotesis: 'P(r): p ∈ r ⇒ literalᵥ(p) ∈ Γᵥ(r)',
    partes: [
      caso('Caso A = []', ['Se supone p ∈ []: da Falso.', '⊥e da literalᵥ(p) ∈ Γᵥ([]); se descarga p ∈ [].'], ['R1', 'R11']),
      caso('Caso A = a :: r', ['Se supone p ∈ a :: r, es decir p = a ∨ p ∈ r; Γᵥ(a::r) = {literalᵥ(a)} ∪ Γᵥ(r).'], ['R1', 'R6'], ['Def. 11.13'], [
        caso('p = a', ['Sustitución: literalᵥ(p) = literalᵥ(a), primer miembro de la unión.'], ['R17']),
        caso('p ∈ r', ['P(r) aplicada a p ∈ r: literalᵥ(p) ∈ Γᵥ(r), segundo miembro de la unión.'], ['R2']),
      ]),
    ],
    conclusion: 'literalᵥ(p) ∈ Γᵥ(A) (P(A) aplicada a la premisa p ∈ A)',
  },
  kalmar: {
    resultado: 'Lema 11.15',
    objetivo: '(⟦φ⟧ᵥ ⇒ Γᵥ(A) ⊢ φ) ∧ (¬⟦φ⟧ᵥ ⇒ Γᵥ(A) ⊢ ¬φ)',
    metodo: 'inducción estructural sobre φ, con v y A fijos',
    metodoDetalle: 'Γ := Γᵥ(A). Predicado K(θ) := atomos(θ) ⊆ A ⇒ ((⟦θ⟧ᵥ ⇒ Γ ⊢ θ) ∧ (¬⟦θ⟧ᵥ ⇒ Γ ⊢ ¬θ)), con la cobertura conservada. Cada caso: R1 (se supone la cobertura) y R3 (se reúnen las dos partes).',
    reglas: ['R1', 'R3'],
    usa: ['Def. 11.4', 'Lema 11.9'],
    partes: [
      caso('Caso φ = s (átomo)', ['atomos(s) = [s]; la cobertura da s ∈ A.'], ['R16', 'R2'], ['Def. 11.12'], [
        caso('Parte positiva', ['Se supone v(s); Lema 11.14: literalᵥ(s) ∈ Γ con literalᵥ(s) = s; hip.: Γ ⊢ s.'], ['R1', 'R17'], ['Lema 11.14']),
        caso('Parte negativa', ['Se supone ¬v(s); literalᵥ(s) = ¬s ∈ Γ; hip.: Γ ⊢ ¬s.'], ['R1', 'R17'], ['Lema 11.14']),
      ]),
      caso('Caso φ = ¬p', ['atomos(¬p) = atomos(p); K(p) da sus dos partes.'], ['R2', 'R4'], undefined, [
        caso('Parte positiva', ['⟦¬p⟧ᵥ es ¬⟦p⟧ᵥ; la parte negativa de K(p) da Γ ⊢ ¬p.'], ['R1', 'R2']),
        caso('Parte negativa', ['¬¬⟦p⟧ᵥ; DNE da ⟦p⟧ᵥ; K(p) positiva: Γ ⊢ p; Lema 11.10: Γ ⊢ ¬¬p.'], ['R1', 'R14', 'R2'], ['Lema 11.10']),
      ]),
      caso('Caso φ = p → q', ['atomos(p→q) = atomos(p) ++ atomos(q): coberturas de p y de q; K(p) y K(q) dan cuatro implicaciones.'], ['R15', 'R16', 'R2', 'R4'], undefined, [
        caso('Parte positiva: casos sobre ⟦p⟧ᵥ', ['⟦p⟧ᵥ: ⟦q⟧ᵥ, Γ ⊢ q, debil. y →I(a).', '¬⟦p⟧ᵥ: Γ ⊢ ¬p; en Γ,p: ¬E, ⊥E da q; →I(a).'], ['R1', 'R13', 'R6', 'R2'], ['Lema 11.9']),
        caso('Parte negativa', ['Subprueba 1 (P): RAA con ¬P; P ⇒ Q contradice ¬(P⇒Q).', 'Subprueba 2 (¬Q): se supone Q; P ⇒ Q contradice.', 'Cierre: Γ ⊢ p, Γ ⊢ ¬q; en Γ,(p→q): →E, ¬E, ¬I(b).'], ['R1', 'R12', 'R9', 'R10', 'R11'], ['Lema 11.9']),
      ]),
    ],
    conclusion: '(⟦φ⟧ᵥ ⇒ Γᵥ(A) ⊢ φ) ∧ (¬⟦φ⟧ᵥ ⇒ Γᵥ(A) ⊢ ¬φ): K(φ) aplicada a la cobertura',
  },
  lit_congr: {
    resultado: 'Lema 11.16 (Parte 1)',
    objetivo: 'literalᵥ(x) = literal_w(x)',
    metodo: 'casos sobre v(x)',
    metodoDetalle: 'Premisa h : v(x) ⟺ w(x).',
    reglas: ['R13', 'R6'],
    partes: [
      caso('Caso v(x)', ['(⇒) de h aplicada a v(x): w(x).', 'Def. 11.13: literalᵥ(x) = x = literal_w(x).'], ['R8', 'R2'], ['Def. 11.13']),
      caso('Caso ¬v(x)', ['Se supone w(x); (⇐) de h da v(x): v(x), ¬v(x) (⇒⇐).', '¬e da Falso; se descarga w(x): ¬w(x).', 'literalᵥ(x) = ¬x = literal_w(x).'], ['R9', 'R8', 'R2', 'R10'], ['Def. 11.13']),
    ],
    conclusion: 'literalᵥ(x) = literal_w(x) (los dos casos agotan la disyunción)',
  },
  litCtx_congr: {
    resultado: 'Lema 11.16 (Parte 2)',
    objetivo: 'Γᵥ(A) = Γ_w(A)',
    metodo: 'inducción sobre A',
    metodoDetalle: 'Predicado P(s) := (∀x ∈ s, v(x) ⟺ w(x)) ⇒ Γᵥ(s) = Γ_w(s), con la premisa H conservada.',
    hipotesis: 'P(r): (∀x ∈ r, v(x) ⟺ w(x)) ⇒ Γᵥ(r) = Γ_w(r)',
    partes: [
      caso('Caso A = []', ['Se supone la premisa (no se usa).', 'Γᵥ([]) = ∅ = Γ_w([]).'], ['R1'], ['Def. 11.13']),
      caso('Caso A = a :: r', ['Se supone H; a ∈ a::r da v(a) ⟺ w(a); Parte 1: literalᵥ(a) = literal_w(a).', 'Para x ∈ r, x ∈ a::r; se cuantifica: ∀x ∈ r, v(x) ⟺ w(x); P(r): Γᵥ(r) = Γ_w(r).', 'Γᵥ(a::r) = {literalᵥ(a)} ∪ Γᵥ(r) = {literal_w(a)} ∪ Γ_w(r) = Γ_w(a::r).'], ['R1', 'R16', 'R2', 'R15', 'R17'], ['Parte 1', 'Def. 11.13']),
    ],
    conclusion: 'Γᵥ(A) = Γ_w(A) (P(A) aplicada a la premisa H)',
  },
  discharge: {
    resultado: 'Lema 11.17',
    objetivo: '∅ ⊢ φ',
    metodo: 'inducción sobre A',
    metodoDetalle: 'Predicado D(s) := Nodup(s) ⇒ (∀v, Γᵥ(s) ⊢ φ) ⇒ ∅ ⊢ φ, con Nodup y la premisa universal conservadas.',
    hipotesis: 'D(r): Nodup(r) ⇒ (∀v, Γᵥ(r) ⊢ φ) ⇒ ∅ ⊢ φ',
    partes: [
      caso('Caso A = []', ['Se suponen Nodup([]) y H : ∀v, Γᵥ([]) ⊢ φ.', 'H en la valuación constante Verdadero; Γᵥ([]) = ∅; sustitución.'], ['R1', 'R16', 'R17'], ['Def. 11.13']),
      caso('Caso A = p :: r', ['Se suponen Nodup(p::r) y H; Nodup(p::r) da p ∉ r y Nodup(r).'], ['R1', 'R8', 'R2', 'R4'], undefined, [
        caso('Dos valuaciones u, w', ['u(p) = Verdadero, w(p) = Falso, iguales a v fuera de p; literal_u(p) = p, literal_w(p) = ¬p.', 'x ∈ r ⇒ x ≠ p (por absurdo con p ∉ r); Lema 11.16: Γ_u(r) = Γᵥ(r) = Γ_w(r).'], ['R1', 'R9', 'R17', 'R15'], ['Def. 11.13', 'Lema 11.16']),
        caso('Lema 11.11 con Δ := Γᵥ(r)', ['H en u y en w: {p}∪Δ ⊢ φ y {¬p}∪Δ ⊢ φ.', 'Análisis por casos: Δ ⊢ φ; se cuantifica: ∀v, Γᵥ(r) ⊢ φ.', 'D(r) con Nodup(r) y esta premisa: ∅ ⊢ φ.'], ['R16', 'R17', 'R15', 'R2'], ['Lema 11.11']),
      ]),
    ],
    conclusion: '∅ ⊢ φ (D(A) aplicada a Nodup(A) y a ∀v, Γᵥ(A) ⊢ φ)',
  },
  completeness_ND: {
    resultado: 'Teorema 11.18',
    objetivo: 'Taut(φ) ⇒ ∅ ⊢ φ',
    metodo: 'introducción de implicación: se supone h : Taut(φ)',
    reglas: ['R1'],
    partes: [
      caso('Lista de átomos', ['A := dedup(atomos(φ)); Nodup(A).', 'a ∈ atomos(φ) ⇒ a ∈ A (mem_dedup); atomos(φ) ⊆ A.'], ['R1', 'R8', 'R2', 'R15']),
      caso('Para cada valuación v', ['h instanciada en v: ⟦φ⟧ᵥ.', 'Lema 11.15 con (v, A, φ) y la cobertura: parte positiva; ⟦φ⟧ᵥ da Γᵥ(A) ⊢ φ.', 'Se cuantifica: ∀v, Γᵥ(A) ⊢ φ.'], ['R16', 'R4', 'R2', 'R15'], ['Def. 11.5', 'Lema 11.15']),
      caso('Descarga', ['Lema 11.17 con A, φ, Nodup(A) y la premisa universal: ∅ ⊢ φ.', 'Se descarga h.'], ['R1'], ['Lema 11.17']),
    ],
    conclusion: 'Taut(φ) ⇒ ∅ ⊢ φ',
  },
  eval_Bot: {
    resultado: 'Lema A.1',
    objetivo: '⟦⊥⟧ᵥ ⟺ Falso',
    metodo: 'introducción del bicondicional',
    metodoDetalle: 'A := v(p₀); ⟦⊥⟧ᵥ es ¬(A ⇒ A) (Definiciones 11.4 y 11.8). Subprueba 1: A ⇒ A por →i.',
    reglas: ['R7', 'R1'],
    usa: ['Def. 11.4', 'Def. 11.8'],
    partes: [
      caso('(⇒)', ['Se supone ⟦⊥⟧ᵥ = ¬(A ⇒ A).', '¬e sobre A ⇒ A y ¬(A ⇒ A): Falso.', 'Se descarga: ⟦⊥⟧ᵥ ⇒ Falso.'], ['R1', 'R10']),
      caso('(⇐)', ['Se supone Falso.', '⊥e da ⟦⊥⟧ᵥ.', 'Se descarga: Falso ⇒ ⟦⊥⟧ᵥ.'], ['R1', 'R11']),
    ],
    conclusion: '⟦⊥⟧ᵥ ⟺ Falso (cierre por R7)',
  },
  sat_insert: {
    resultado: 'Lema A.2',
    objetivo: 'v ⊨ Γ ∪ {χ}',
    metodo: 'generalización, introducción de implicación y análisis por casos',
    metodoDetalle: 'Meta: ∀ψ, ψ ∈ Γ ∪ {χ} ⇒ ⟦ψ⟧ᵥ (Def. 11.6). Sea ψ arbitraria; se supone ψ ∈ Γ ∪ {χ}, es decir ψ = χ ∨ ψ ∈ Γ.',
    reglas: ['R15', 'R1', 'R6'],
    usa: ['Def. 11.6'],
    partes: [
      caso('Caso ψ = χ', ['Sustitución en la premisa ⟦χ⟧ᵥ: ⟦ψ⟧ᵥ.'], ['R17']),
      caso('Caso ψ ∈ Γ', ['v ⊨ Γ instanciada en ψ y aplicada a ψ ∈ Γ: ⟦ψ⟧ᵥ.'], ['R16', 'R2'], ['Def. 11.6']),
    ],
    conclusion: 'v ⊨ Γ ∪ {χ} (se descarga la pertenencia y se cuantifica ψ)',
  },
  soundness: {
    resultado: 'Teorema A.3',
    objetivo: '∀v, v ⊨ Γ ⇒ ⟦φ⟧ᵥ',
    metodo: 'inducción sobre la derivación de Γ ⊢ φ',
    metodoDetalle: 'En cada caso: sea v arbitraria y se supone v ⊨ Γ; la HI de cada premisa se instancia en v y se aplica a la satisfacción de su contexto.',
    reglas: ['R1', 'R15', 'R16', 'R2'],
    usa: ['Def. 11.4'],
    hipotesis: 'Para cada subderivación Σ ⊢ θ: ∀w, w ⊨ Σ ⇒ ⟦θ⟧_w',
    partes: [
      caso('1. hipótesis', ['φ ∈ Γ; v ⊨ Γ instanciada en φ: ⟦φ⟧ᵥ.'], ['R16', 'R2'], ['Def. 11.6']),
      caso('2. →I', ['Se supone ⟦α⟧ᵥ; Lema A.2: v ⊨ Γ∪{α}; HI: ⟦β⟧ᵥ; se descarga.'], ['R1', 'R2'], ['Lema A.2']),
      caso('3. →E', ['HI: ⟦α⟧ᵥ ⇒ ⟦β⟧ᵥ y ⟦α⟧ᵥ; →e: ⟦β⟧ᵥ.'], ['R2']),
      caso('4. ¬I', ['Se supone ⟦α⟧ᵥ; Lema A.2; HI: ⟦⊥⟧ᵥ; (⇒) del Lema A.1: Falso (⇒⇐); ¬i.'], ['R9', 'R8', 'R2'], ['Lema A.2', 'Lema A.1']),
      caso('5. ¬E', ['HI: ¬⟦α⟧ᵥ y ⟦α⟧ᵥ; ¬e: Falso; (⇐) del Lema A.1: ⟦⊥⟧ᵥ.'], ['R10', 'R8', 'R2'], ['Lema A.1']),
      caso('6. ⊥E', ['HI: ⟦⊥⟧ᵥ; (⇒) del Lema A.1: Falso; ⊥e: ⟦α⟧ᵥ.'], ['R8', 'R2', 'R11'], ['Lema A.1']),
      caso('7. RAA', ['Se supone ¬⟦α⟧ᵥ = ⟦¬α⟧ᵥ; Lema A.2; HI: ⟦⊥⟧ᵥ; Lema A.1: Falso (⇒⇐); RAA.'], ['R12', 'R8', 'R2'], ['Lema A.2', 'Lema A.1']),
    ],
    partesPorFila: 4,
    conclusion: '∀v, v ⊨ Γ ⇒ ⟦φ⟧ᵥ (se descarga v ⊨ Γ y se cuantifica v)',
  },
  isTautology_of_provable: {
    resultado: 'Corolario A.4',
    objetivo: 'Taut(φ)',
    metodo: 'corrección (Teorema A.3) con contexto vacío',
    metodoDetalle: 'Sea v una valuación arbitraria.',
    usa: ['Teorema A.3'],
    partes: [
      caso('Parte 1: v ⊨ ∅', ['Sea ψ; se supone ψ ∈ ∅: Falso; ⊥e da ⟦ψ⟧ᵥ.', 'Se descarga y se cuantifica: ∀ψ, ψ ∈ ∅ ⇒ ⟦ψ⟧ᵥ (Def. 11.6).'], ['R1', 'R11', 'R15'], ['Def. 11.6']),
      caso('Parte 2: ⟦φ⟧ᵥ', ['Teorema A.3 aplicado a ∅ ⊢ φ, instanciado en v y aplicado a v ⊨ ∅.'], ['R16', 'R2'], ['Teorema A.3']),
    ],
    conclusion: 'Taut(φ) (se cuantifica v; Definición 11.5)',
  },
  not_provable_Bot: {
    resultado: 'Corolario A.5',
    objetivo: '¬(∅ ⊢ ⊥)',
    metodo: 'reducción al absurdo',
    reglas: ['R9'],
    partes: [
      caso('Se supone d : ∅ ⊢ ⊥', ['Corolario A.4 aplicado a d: Taut(⊥).', 'v₀ := la valuación constante Verdadero; Taut(⊥) instanciada en v₀: ⟦⊥⟧_{v₀}.'], ['R16'], ['Corolario A.4', 'Def. 11.5']),
      caso('Contradicción', ['⟦⊥⟧_{v₀}, ¬⟦⊥⟧_{v₀} (⇒⇐): (⇒) del Lema A.1 da Falso.', 'Se descarga d.'], ['R8', 'R2'], ['Lema A.1']),
    ],
    conclusion: '¬(∅ ⊢ ⊥)',
  },
  soundComplete: {
    resultado: 'Teorema A.6',
    objetivo: 'Taut(φ) ⟺ ∅ ⊢ φ',
    metodo: 'introducción del bicondicional',
    reglas: ['R7'],
    partes: [
      caso('(⇒)', ['Se supone Taut(φ); el Teorema 11.18 da ∅ ⊢ φ; se descarga.'], ['R1', 'R2'], ['Teorema 11.18']),
      caso('(⇐)', ['Se supone ∅ ⊢ φ; el Corolario A.4 da Taut(φ); se descarga.'], ['R1', 'R2'], ['Corolario A.4']),
    ],
    conclusion: 'Taut(φ) ⟺ ∅ ⊢ φ (cierre por R7)',
  },
  filter_length_le: {
    resultado: 'Lema 12.5',
    objetivo: '|filtrar(q)(ℓ)| ≤ |ℓ|',
    metodo: 'inducción sobre ℓ, con q fijo',
    hipotesis: '|filtrar(q)(r)| ≤ |r|',
    partes: [
      caso('Caso ℓ = []', ['Por (F) y (L): |filtrar(q)([])| = 0 ≤ 0 = |[]|.'], undefined, ['(F)', '(L)']),
      caso('Caso ℓ = a :: r', ['Por casos sobre q(a).'], ['R6'], undefined, [
        caso('q(a) = V', ['|a :: filtrar(q)(r)| = 1 + |filtrar(q)(r)| ≤ 1 + |r| = |a :: r| (HI y monotonía de 1+).'], undefined, ['(F)', '(L)']),
        caso('q(a) = F', ['|filtrar(q)(r)| ≤ |r| < 1 + |r| = |a :: r|; transitividad y < ⇒ ≤ en ℕ.'], undefined, ['(F)', '(L)']),
      ]),
    ],
    conclusion: '|filtrar(q)(ℓ)| ≤ |ℓ|',
  },
  filter_length_lt_cons: {
    resultado: 'Proposición 12.6',
    objetivo: 'qsort es total',
    metodo: 'inducción bien fundamentada sobre |ℓ|',
    hipotesis: 'qsort(s) está definida para toda lista s con |s| < |ℓ|',
    partes: [
      caso('Caso ℓ = []', ['qsort([]) = [] por la Definición 12.4, sin llamadas recursivas.'], undefined, ['Def. 12.4']),
      caso('Caso ℓ = p :: r', ['L := filtrar(q≤p)(r), R := filtrar(q>p)(r).', 'Lema 12.5: |L| ≤ |r| y |R| ≤ |r|; n < n+1 y (L): |r| < |p :: r|; transitividad.', 'HI en s = L y s = R: qsort(L) y qsort(R) definidas; filtrar y ++ son totales, así que la ecuación define qsort(p :: r).'], ['R16', 'R2'], ['Lema 12.5', '(L)', 'Def. 12.4']),
    ],
    conclusion: 'qsort es total',
  },
  filter_partition_perm: {
    resultado: 'Lema 12.7',
    objetivo: 'filtrar(q)(ℓ) ++ filtrar(qᶜ)(ℓ) ∼ ℓ',
    metodo: 'inducción sobre ℓ, con q fijo y qᶜ su complemento',
    hipotesis: 'L ++ R ∼ r, con L := filtrar(q)(r) y R := filtrar(qᶜ)(r)',
    partes: [
      caso('Caso ℓ = []', ['filtrar(q)([]) ++ filtrar(qᶜ)([]) = [] ++ [] = [] ∼ [] (reflexividad).'], undefined, ['(F)', '(L)', 'Def. 12.3']),
      caso('Caso ℓ = a :: r', ['Congruencia de :: sobre la HI: a :: (L ++ R) ∼ a :: r. Por casos sobre q(a).'], ['R6'], ['Def. 12.3'], [
        caso('q(a) = V', ['qᶜ(a) = F; (a :: L) ++ R = a :: (L ++ R) ∼ a :: r.'], undefined, ['(F)', '(L)']),
        caso('q(a) = F', ['qᶜ(a) = V; L ++ (a :: R) ∼ a :: (L ++ R) (elemento intermedio) ∼ a :: r; transitividad.'], undefined, ['(F)', 'Def. 12.3']),
      ]),
    ],
    conclusion: 'filtrar(q)(ℓ) ++ filtrar(qᶜ)(ℓ) ∼ ℓ',
  },
  quicksort_perm: {
    resultado: 'Teorema 12.8',
    objetivo: 'qsort(ℓ) ∼ ℓ',
    metodo: 'inducción bien fundamentada sobre |ℓ|',
    hipotesis: '∀s, |s| < |ℓ| ⇒ qsort(s) ∼ s',
    partes: [
      caso('Caso ℓ = []', ['qsort([]) = [] ∼ [] (Definición 12.4 y reflexividad).'], undefined, ['Def. 12.4', 'Def. 12.3']),
      caso('Caso ℓ = p :: r', ['L := filtrar(q≤p)(r), R := filtrar(q>p)(r).', 'Lema 12.5, n < n+1 y (L): |L| < |p :: r| y |R| < |p :: r|; HI en s = L y s = R: qsort(L) ∼ L, qsort(R) ∼ R.', 'q>p = q≤pᶜ: Lema 12.7 da L ++ R ∼ r.', 'qsort(p::r) = qsort(L) ++ (p :: qsort(R)) ∼ L ++ (p :: R) ∼ p :: (L ++ R) ∼ p :: r; transitividad.'], ['R16', 'R2'], ['Lema 12.5', '(L)', 'Lema 12.7', 'Def. 12.3']),
    ],
    conclusion: 'qsort(ℓ) ∼ ℓ',
  },
  mem_quicksort: {
    resultado: 'Corolario 12.9',
    objetivo: 'a ∈ qsort(ℓ) ⟺ a ∈ ℓ',
    metodo: 'aplicación directa del Teorema 12.8 y de la invariancia de pertenencia (Definición 12.3)',
    partes: [
      caso('Un solo paso', ['Teorema 12.8 aplicado a ℓ: qsort(ℓ) ∼ ℓ.', 'Invariancia de pertenencia con las listas qsort(ℓ), ℓ y el elemento a.'], undefined, ['Teorema 12.8', 'Def. 12.3']),
    ],
    conclusion: 'a ∈ qsort(ℓ) ⟺ a ∈ ℓ',
  },
  pairwise_cons_iff: {
    resultado: 'Lema 12.10 (Parte 1)',
    objetivo: 'PorPares R (a :: ℓ) ⟺ (∀b ∈ ℓ, R a b) ∧ PorPares R ℓ',
    metodo: 'introducción del bicondicional',
    metodoDetalle: 'Reglas de PorPares R: nil (lista vacía) y cons (cabeza relacionada con la cola, y cola por pares).',
    reglas: ['R7'],
    usa: ['(P)'],
    partes: [
      caso('(⇒)', ['Se supone PorPares R (a :: ℓ); por casos sobre la última regla.', 'nil: requeriría a :: ℓ = [], se descarta.', 'cons: premisas h₁ : ∀b ∈ ℓ, R a b y h₂ : PorPares R ℓ; conjunción.'], ['R1', 'R6', 'R3']),
      caso('(⇐)', ['Se supone (∀b ∈ ℓ, R a b) ∧ PorPares R ℓ; eliminación de conjunción.', 'La regla cons aplicada a ambas da PorPares R (a :: ℓ).'], ['R1', 'R4']),
    ],
    conclusion: 'PorPares R (a :: ℓ) ⟺ (∀b ∈ ℓ, R a b) ∧ PorPares R ℓ   (†)',
  },
  pairwise_append_iff: {
    resultado: 'Lema 12.10 (Parte 2)',
    objetivo: 'PorPares R (ℓ₁ ++ ℓ₂) ⟺ PorPares R ℓ₁ ∧ PorPares R ℓ₂ ∧ C(ℓ₁, ℓ₂)',
    metodo: 'inducción sobre ℓ₁, con R y ℓ₂ fijos',
    metodoDetalle: 'C(s, t) := ∀x ∈ s, ∀y ∈ t, R x y; H(s) := ∀z ∈ s, R a z.',
    hipotesis: 'PorPares R (r ++ ℓ₂) ⟺ PorPares R r ∧ PorPares R ℓ₂ ∧ C(r, ℓ₂)',
    partes: [
      caso('Caso ℓ₁ = []', ['[] ++ ℓ₂ = ℓ₂ por (L).', '(⇒): nil da PorPares R []; sustitución; C([], ℓ₂) por vacuidad; conjunción.', '(⇐): la componente intermedia y sustitución.'], ['R7', 'R1', 'R17', 'R3', 'R4'], ['(L)']),
      caso('Caso ℓ₁ = a :: r', ['Subprueba 1: H(r ++ ℓ₂) ⟺ H(r) ∧ H(ℓ₂).', 'Subprueba 2: C(a::r, ℓ₂) ⟺ H(ℓ₂) ∧ C(r, ℓ₂).', 'Encadenamiento: (a::r) ++ ℓ₂ = a :: (r ++ ℓ₂); (†) con cola r ++ ℓ₂; Subprueba 1 y HI; reagrupar ∧; (†) con cola r y Subprueba 2.'], ['R7', 'R1', 'R16', 'R2', 'R15', 'R6', 'R17', 'R8', 'R3', 'R4'], ['(L)', '(†)']),
    ],
    conclusion: 'PorPares R (ℓ₁ ++ ℓ₂) ⟺ PorPares R ℓ₁ ∧ PorPares R ℓ₂ ∧ C(ℓ₁, ℓ₂)',
  },
  quicksort_sorted: {
    resultado: 'Teorema 12.11',
    objetivo: 'Ordenada(qsort(ℓ))',
    metodo: 'inducción bien fundamentada sobre |ℓ|',
    hipotesis: '∀s, |s| < |ℓ| ⇒ Ordenada(qsort(s))',
    partes: [
      caso('Caso ℓ = []', ['qsort([]) = []; Ordenada([]) ⟺ PorPares (≤) [] ⟺ ⊤.'], ['R17'], ['Def. 12.4', 'Def. 12.2', '(P)']),
      caso('Caso ℓ = p :: r', ['L, R, A := qsort(L), B := qsort(R); qsort(p::r) = A ++ (p :: B).', 'Lema 12.5 y (L): |L|, |R| < |p :: r|; HI: Ordenada(A), Ordenada(B).'], ['R16', 'R2'], ['Def. 12.4', 'Lema 12.5'], [
        caso('Cotas del pivote', ['Corolario 12.9 y Def. 12.4: a ∈ A ⟺ a ∈ r ∧ a ≤ p; b ∈ B ⟺ b ∈ r ∧ p < b.', '∀a ∈ A, a ≤ p; ∀b ∈ B, p ≤ b (por (O)).', '(⇐) del caso :: del Lema 12.10: Ordenada(p :: B).'], ['R1', 'R8', 'R4', 'R15', 'R2'], ['Corolario 12.9', '(O)', 'Lema 12.10']),
        caso('Concatenación', ['Casos sobre c ∈ p :: B: c = p da a ≤ c por sustitución; c ∈ B da a ≤ p ≤ c por transitividad.', '∀a ∈ A, ∀c ∈ p :: B, a ≤ c.', 'Cierre: (⇐) del Lema 12.10 con A y p :: B: Ordenada(A ++ (p :: B)) = Ordenada(qsort(p :: r)).'], ['R6', 'R1', 'R17', 'R16', 'R2', 'R15', 'R3', 'R8'], ['(L)', 'Lema 12.10', 'Def. 12.2']),
      ]),
    ],
    conclusion: 'Ordenada(qsort(ℓ))',
  },
  quicksort_correct: {
    resultado: 'Teorema 12.12',
    objetivo: '(qsort(ℓ) ∼ ℓ) ∧ Ordenada(qsort(ℓ))',
    metodo: 'introducción de conjunción',
    reglas: ['R3'],
    partes: [
      caso('Permutación', ['Teorema 12.8 aplicado a ℓ: qsort(ℓ) ∼ ℓ.'], undefined, ['Teorema 12.8']),
      caso('Ordenamiento', ['Teorema 12.11 aplicado a ℓ: Ordenada(qsort(ℓ)).'], undefined, ['Teorema 12.11']),
    ],
    conclusion: '(qsort(ℓ) ∼ ℓ) ∧ Ordenada(qsort(ℓ))',
  },
};
ESTRUCTURAS.quicksort = ESTRUCTURAS.filter_length_lt_cons;
