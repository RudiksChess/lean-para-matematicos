import type { EnlacesPorPrueba } from './tipos';

/**
 * Enlaces texto ↔ Lean de los ejemplos y el lema de λ→ (capítulo 7) y de las
 * derivaciones con cajas de la deducción natural (capítulo 9).
 */
export const ENLACES_TIPOS_Y_LOGICA: EnlacesPorPrueba = {
  // Ejemplo 7.52: ⊢ λx:σ. λy:τ. x : σ → (τ → σ).
  'teoria-7-6': [
    {
      bloques: [0],
      declaracion: 'ejemplo_constante',
      lineas: [127, 129],
      nota: 'Lean comprueba además que el contexto inicial tiene sujetos distintos, condición que la tesis da por supuesta.',
    },
    { bloques: [1, 2], declaracion: 'ejemplo_constante', lineas: [130, 132] },
    { bloques: [3, 4], declaracion: 'ejemplo_constante', lineas: [133, 135] },
    { bloques: [5, 6], declaracion: 'ejemplo_constante', lineas: [136, 137] },
  ],

  // Ejemplo 7.53: ⊢ λy:α→β. λz:α. y z : (α → β) → (α → β).
  'teoria-7-7': [
    {
      bloques: [1, 2],
      declaracion: 'ejemplo_aplicacion',
      lineas: [146, 151],
      nota: 'Antes del paso (1), Lean fija el contexto Γ₁ que este párrafo introduce y comprueba que sus sujetos son distintos.',
    },
    { bloques: [3, 4], declaracion: 'ejemplo_aplicacion', lineas: [152, 154] },
    { bloques: [5, 6], declaracion: 'ejemplo_aplicacion', lineas: [155, 157] },
    { bloques: [7, 8], declaracion: 'ejemplo_aplicacion', lineas: [158, 160] },
    { bloques: [9, 10], declaracion: 'ejemplo_aplicacion', lineas: [161, 162] },
  ],

  // Lema 7.57 (variables libres): si Γ ⊢ L : σ, entonces FV(L) ⊆ dom(Γ).
  'teoria-7-8': [
    { bloques: [0], declaracion: 'variables_libres', lineas: [170, 171] },
    // Caso (variable).
    {
      bloques: [1, 2],
      declaracion: 'variables_libres',
      lineas: [172, 173],
      nota: 'La condición (x:σ) ∈ Γ que exige la regla es la hipótesis `hmem` del caso.',
    },
    { bloques: [3], declaracion: 'variables_libres', lineas: [174, 175] },
    { bloques: [4], declaracion: 'variables_libres', lineas: [176, 177] },
    { bloques: [5], declaracion: 'variables_libres', lineas: [178, 179] },
    // Caso (aplicación).
    {
      bloques: [6, 7, 8, 9, 10],
      declaracion: 'variables_libres',
      lineas: [180, 182],
      nota: 'Las dos premisas y sus hipótesis inductivas (`hipIndM`, `hipIndN`) son los argumentos del caso de la inducción.',
    },
    { bloques: [11, 12], declaracion: 'variables_libres', lineas: [183, 186] },
    // Caso (abstracción).
    { bloques: [13, 14], declaracion: 'variables_libres', lineas: [187, 188] },
    {
      bloques: [15, 16],
      declaracion: 'variables_libres',
      lineas: [189, 192],
      nota: 'Lean reescribe aquí dom(Γ, x:σ) como dom(Γ) ∪ {x} con `dominio_extender`, hecho que la tesis cita en el punto siguiente.',
    },
    {
      bloques: [17, 18],
      declaracion: 'variables_libres',
      lineas: [193, 200],
      nota: 'La inclusión final, que la tesis escribe como un cálculo de conjuntos, se comprueba elemento a elemento.',
    },
  ],

  // Proposición 9.6: p ∧ (q ∨ r) ⊢ (p ∧ q) ∨ (p ∧ r).
  'teoria-9-0': [
    {
      bloques: [1],
      declaracion: 'distributividad_conj_disy',
      lineas: [170, 198],
      nota: 'Cada `have lK` es la línea K de la tabla, con el juicio de esa línea en el contexto de las cajas abiertas.',
    },
    {
      bloques: [2],
      declaracion: 'reiterar',
      lineas: [158, 159],
      nota: 'Citar la línea 2 dentro de las cajas es, en forma de secuentes, un debilitamiento; las líneas 5 y 8 lo aplican con `reiterar`.',
    },
  ],

  // Proposición 9.9: p → q ⊣⊢ ¬q → ¬p.
  'teoria-9-1': [
    {
      bloques: [1, 2],
      declaracion: 'contrapositiva_ida',
      lineas: [206, 225],
      nota: 'Cada `have lK` es la línea K de la tabla; las líneas 1 a 5 se enuncian ya en el contexto con las dos suposiciones abiertas.',
    },
    {
      bloques: [3, 4],
      declaracion: 'contrapositiva_vuelta',
      lineas: [231, 250],
      nota: 'Cada `have lK` es la línea K de la tabla; las líneas 1 a 5 se enuncian ya en el contexto con las dos suposiciones abiertas.',
    },
    { bloques: [5], declaracion: 'contrapositiva', lineas: [253, 254] },
  ],
};
