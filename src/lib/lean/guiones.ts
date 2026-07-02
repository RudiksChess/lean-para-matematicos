/**
 * Guiones tácticos curados para el VisorDeMetas: cada guion es la secuencia
 * exacta de estados del infoview de Lean (sin elaborador). La columna
 * `terminoParcial` muestra el término que las tácticas van construyendo:
 * el punto de la página 7 es que táctica y término son la MISMA prueba.
 */

export interface Hipotesis {
  nombre: string;
  tipo: string; // sintaxis Lean
}

export interface Meta {
  hipotesis: Hipotesis[];
  objetivo: string; // sintaxis Lean
}

export interface PasoTactico {
  /** '' en el paso 0 (estado inicial) */
  tactica: string;
  /** estado DESPUÉS de la táctica; [] = «No goals» */
  metas: Meta[];
  explicacion: string;
  terminoParcial: string; // '?_' marca el hueco pendiente
}

export interface GuionTactico {
  id: string;
  titulo: string;
  enunciado: string; // línea Lean completa
  pasos: PasoTactico[];
}

export const GUIONES: GuionTactico[] = [
  {
    id: 'modus-ponens',
    titulo: 'Modus ponens: (p → q) → p → q',
    enunciado: 'example (p q : Prop) : (p → q) → p → q := by',
    pasos: [
      {
        tactica: '',
        metas: [{ hipotesis: [{ nombre: 'p q', tipo: 'Prop' }], objetivo: '(p → q) → p → q' }],
        explicacion:
          'Estado inicial: la meta es toda la implicación. En prosa: «hay que demostrar que si p → q y p, entonces q».',
        terminoParcial: '?_',
      },
      {
        tactica: 'intro hpq',
        metas: [
          {
            hipotesis: [
              { nombre: 'p q', tipo: 'Prop' },
              { nombre: 'hpq', tipo: 'p → q' },
            ],
            objetivo: 'p → q',
          },
        ],
        explicacion:
          'intro supone el antecedente: «supóngase p → q» (llamémoslo hpq). En el término: se abre una función fun hpq => …',
        terminoParcial: 'fun hpq => ?_',
      },
      {
        tactica: 'intro hp',
        metas: [
          {
            hipotesis: [
              { nombre: 'p q', tipo: 'Prop' },
              { nombre: 'hpq', tipo: 'p → q' },
              { nombre: 'hp', tipo: 'p' },
            ],
            objetivo: 'q',
          },
        ],
        explicacion: '«Supóngase p» (hp). Queda por demostrar q.',
        terminoParcial: 'fun hpq => fun hp => ?_',
      },
      {
        tactica: 'exact hpq hp',
        metas: [],
        explicacion:
          'La aplicación hpq hp ES el modus ponens: una prueba de p → q aplicada a una prueba de p da una prueba de q. No quedan metas.',
        terminoParcial: 'fun hpq => fun hp => hpq hp',
      },
    ],
  },
  {
    id: 'and-conmutativa',
    titulo: 'Conmutatividad de ∧: p ∧ q → q ∧ p',
    enunciado: 'example (p q : Prop) : p ∧ q → q ∧ p := by',
    pasos: [
      {
        tactica: '',
        metas: [{ hipotesis: [{ nombre: 'p q', tipo: 'Prop' }], objetivo: 'p ∧ q → q ∧ p' }],
        explicacion: 'Estado inicial.',
        terminoParcial: '?_',
      },
      {
        tactica: 'intro h',
        metas: [
          {
            hipotesis: [
              { nombre: 'p q', tipo: 'Prop' },
              { nombre: 'h', tipo: 'p ∧ q' },
            ],
            objetivo: 'q ∧ p',
          },
        ],
        explicacion: '«Supóngase p ∧ q» (h). De h se extraen h.1 : p y h.2 : q.',
        terminoParcial: 'fun h => ?_',
      },
      {
        tactica: 'exact ⟨h.2, h.1⟩',
        metas: [],
        explicacion:
          'El constructor anónimo ⟨·,·⟩ es And.intro: el par (prueba de q, prueba de p) prueba q ∧ p. Intercambiar las componentes del par ES conmutar la conjunción.',
        terminoParcial: 'fun h => ⟨h.2, h.1⟩',
      },
    ],
  },
  {
    id: 'ex-id-nd',
    titulo: 'De la tesis: ND ∅ (P ⟶ P)',
    enunciado: 'example : ND ∅ (Formula.atom 0 ⟶ Formula.atom 0) := by',
    pasos: [
      {
        tactica: '',
        metas: [{ hipotesis: [], objetivo: 'ND ∅ (P ⟶ P)' }],
        explicacion:
          'Un juicio del nivel OBJETO de la tesis: existe una derivación de P ⟶ P sin hipótesis. ND es un tipo inductivo cuyos constructores son las reglas de la deducción natural.',
        terminoParcial: '?_',
      },
      {
        tactica: 'apply ND.impI',
        metas: [{ hipotesis: [], objetivo: 'ND (insert P ∅) P' }],
        explicacion:
          'ND.impI es la regla →I como constructor: para derivar P ⟶ P basta derivar P a partir del contexto que contiene P.',
        terminoParcial: 'ND.impI ?_',
      },
      {
        tactica: 'exact ND.hyp (by simp)',
        metas: [],
        explicacion:
          'ND.hyp es la regla de hipótesis: P está en el contexto. El término final, ND.impI (ND.hyp …), es EXACTAMENTE el árbol de dos nodos del módulo 7 de la ruta.',
        terminoParcial: 'ND.impI (ND.hyp (by simp))',
      },
    ],
  },
];
