/**
 * Derivaciones curadas de deducción natural, tomadas del capítulo de lógica
 * de la tesis. Cada derivación se da en dos presentaciones equivalentes:
 * estilo Fitch (lista con cajas) y árbol (estilo bussproofs).
 */

export interface PasoFitch {
  num: number;
  /** LaTeX de la fórmula */
  formula: string;
  /** Justificación: 'premisa', 'suposición (para →i)', '→e 1, 3', … */
  regla: string;
  /** Profundidad de cajas de suposición abiertas (0 = sin caja) */
  nivel: number;
  /** true si este paso ABRE una caja (es una suposición) */
  abreCaja?: boolean;
}

export interface NodoArbol {
  concl: string;
  regla?: string;
  hijos?: NodoArbol[];
}

export interface Derivacion {
  id: string;
  titulo: string;
  /** Secuente demostrado, en LaTeX */
  enunciado: string;
  /** Comentario breve sobre qué ilustra */
  moraleja: string;
  fitch: PasoFitch[];
  arbol: NodoArbol;
}

export const DERIVACIONES: Derivacion[] = [
  {
    id: 'identidad',
    titulo: 'La identidad: ⊢ p → p',
    enunciado: '\\vdash p \\rightarrow p',
    moraleja:
      'La derivación más pequeña con descarga: se supone p, se concluye p, y →i descarga la suposición.',
    fitch: [
      { num: 1, formula: 'p', regla: 'suposición (para →i)', nivel: 1, abreCaja: true },
      { num: 2, formula: 'p \\rightarrow p', regla: '→i 1–1', nivel: 0 },
    ],
    arbol: {
      concl: '\\vdash p \\rightarrow p',
      regla: '→i',
      hijos: [{ concl: 'p \\vdash p', regla: 'hipótesis' }],
    },
  },
  {
    id: 'contrapositiva',
    titulo: 'Contrapositiva: p → q ⊢ ¬q → ¬p',
    enunciado: 'p \\rightarrow q \\vdash \\neg q \\rightarrow \\neg p',
    moraleja:
      'Derivación intuicionista (sin RAA): dos cajas anidadas, cada una descargada por su regla de introducción.',
    fitch: [
      { num: 1, formula: 'p \\rightarrow q', regla: 'premisa', nivel: 0 },
      { num: 2, formula: '\\neg q', regla: 'suposición (para →i)', nivel: 1, abreCaja: true },
      { num: 3, formula: 'p', regla: 'suposición (para ¬i)', nivel: 2, abreCaja: true },
      { num: 4, formula: 'q', regla: '→e 1, 3', nivel: 2 },
      { num: 5, formula: '\\bot', regla: '¬e 4, 2', nivel: 2 },
      { num: 6, formula: '\\neg p', regla: '¬i 3–5', nivel: 1 },
      { num: 7, formula: '\\neg q \\rightarrow \\neg p', regla: '→i 2–6', nivel: 0 },
    ],
    arbol: {
      concl: 'p \\rightarrow q \\vdash \\neg q \\rightarrow \\neg p',
      regla: '→i',
      hijos: [
        {
          concl: 'p \\rightarrow q,\\, \\neg q \\vdash \\neg p',
          regla: '¬i',
          hijos: [
            {
              concl: 'p \\rightarrow q,\\, \\neg q,\\, p \\vdash \\bot',
              regla: '¬e',
              hijos: [
                {
                  concl: 'p \\rightarrow q,\\, \\neg q,\\, p \\vdash q',
                  regla: '→e',
                  hijos: [
                    { concl: 'p \\rightarrow q,\\, \\neg q,\\, p \\vdash p \\rightarrow q', regla: 'hipótesis' },
                    { concl: 'p \\rightarrow q,\\, \\neg q,\\, p \\vdash p', regla: 'hipótesis' },
                  ],
                },
                { concl: 'p \\rightarrow q,\\, \\neg q,\\, p \\vdash \\neg q', regla: 'hipótesis' },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    id: 'contrapositiva-inversa',
    titulo: 'Recíproca (clásica): ¬q → ¬p ⊢ p → q',
    enunciado: '\\neg q \\rightarrow \\neg p \\vdash p \\rightarrow q',
    moraleja:
      'Esta dirección NO es intuicionista: para deducir q se necesita la reducción al absurdo (RAA), la regla que hace clásico al cálculo.',
    fitch: [
      { num: 1, formula: '\\neg q \\rightarrow \\neg p', regla: 'premisa', nivel: 0 },
      { num: 2, formula: 'p', regla: 'suposición (para →i)', nivel: 1, abreCaja: true },
      { num: 3, formula: '\\neg q', regla: 'suposición (para RAA)', nivel: 2, abreCaja: true },
      { num: 4, formula: '\\neg p', regla: '→e 1, 3', nivel: 2 },
      { num: 5, formula: '\\bot', regla: '¬e 2, 4', nivel: 2 },
      { num: 6, formula: 'q', regla: 'RAA 3–5', nivel: 1 },
      { num: 7, formula: 'p \\rightarrow q', regla: '→i 2–6', nivel: 0 },
    ],
    arbol: {
      concl: '\\neg q \\rightarrow \\neg p \\vdash p \\rightarrow q',
      regla: '→i',
      hijos: [
        {
          concl: '\\neg q \\rightarrow \\neg p,\\, p \\vdash q',
          regla: 'RAA',
          hijos: [
            {
              concl: '\\neg q \\rightarrow \\neg p,\\, p,\\, \\neg q \\vdash \\bot',
              regla: '¬e',
              hijos: [
                { concl: '\\neg q \\rightarrow \\neg p,\\, p,\\, \\neg q \\vdash p', regla: 'hipótesis' },
                {
                  concl: '\\neg q \\rightarrow \\neg p,\\, p,\\, \\neg q \\vdash \\neg p',
                  regla: '→e',
                  hijos: [
                    {
                      concl: '\\neg q \\rightarrow \\neg p,\\, p,\\, \\neg q \\vdash \\neg q \\rightarrow \\neg p',
                      regla: 'hipótesis',
                    },
                    { concl: '\\neg q \\rightarrow \\neg p,\\, p,\\, \\neg q \\vdash \\neg q', regla: 'hipótesis' },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  },
];

export function derivacionPorId(id: string): Derivacion {
  const d = DERIVACIONES.find((x) => x.id === id);
  if (!d) throw new Error(`Derivación desconocida: ${id}`);
  return d;
}
