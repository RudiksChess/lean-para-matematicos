import type { EnlacesPorPrueba } from './tipos';

/**
 * Enlaces texto ↔ Lean de las demostraciones del capítulo 8 (sistemas del
 * λ-cubo), todas en `Thesis/Teoria/Cubo.lean`. Cada paso numerado de la tesis
 * tiene su propio teorema, de modo que casi todos los enlaces son paso ↔ teorema.
 */
export const ENLACES_CUBO: EnlacesPorPrueba = {
  // Ejemplo 8.5: identidad polimórfica en λ2.
  'teoria-8-0': [
    {
      bloques: [1, 2],
      declaracion: 'Lambda2.identidad_paso1',
      lineas: [151, 156],
      nota: 'La regla (variable) de Lean pide además que Γ₁ sea un contexto válido; esa premisa la descarga `ctxAlfaX_valido`.',
    },
    { bloques: [3, 4], declaracion: 'Lambda2.identidad_paso2', lineas: [158, 162] },
    { bloques: [5, 6], declaracion: 'Lambda2.identidad_polimorfica', lineas: [164, 171] },
  ],

  // Ejemplo 8.13: α : ∗, x : α ⊢ x : α.
  'teoria-8-1': [
    {
      bloques: [2, 4],
      declaracion: 'LambdaOmega.variable_termino',
      lineas: [306, 312],
      nota: 'El árbol y la derivación de banderas son la misma derivación: sus tres líneas son `variable_paso1`, `variable_paso2` y este teorema, que además comprueba que cada variable introducida es nueva en su contexto.',
    },
  ],

  // Ejemplo 8.15: cuatro juicios con (debilitamiento).
  'teoria-8-2': [
    {
      bloques: [1],
      declaracion: 'LambdaOmega.debilitamiento_c',
      lineas: [359, 361],
      nota: 'Las seis líneas de la derivación de banderas son los teoremas `debilitamiento_paso1` a `debilitamiento_paso6`; aquí se señala el juicio de su última línea, (c).',
    },
    {
      bloques: [2],
      declaracion: 'LambdaOmega.debilitamiento_paso2',
      lineas: [321, 325],
      nota: 'El párrafo cubre dos pasos: el paso 1, (sort), es `debilitamiento_paso1`, que aquí entra como premisa de (variable).',
    },
    { bloques: [3], declaracion: 'LambdaOmega.debilitamiento_paso3', lineas: [327, 331] },
    { bloques: [4], declaracion: 'LambdaOmega.debilitamiento_paso4', lineas: [333, 337] },
    { bloques: [6], declaracion: 'LambdaOmega.debilitamiento_paso5', lineas: [339, 343] },
    { bloques: [7], declaracion: 'LambdaOmega.debilitamiento_paso6', lineas: [345, 349] },
  ],

  // Ejemplo 8.20: derivación completa.
  'teoria-8-3': [
    { bloques: [1], declaracion: 'LambdaOmega.completa_paso1', lineas: [375, 379] },
    {
      bloques: [2],
      declaracion: 'LambdaOmega.completa_paso2',
      lineas: [381, 386],
      nota: 'Lean comprueba además la condición lateral α ∉ (β : ∗), es decir, α ≠ β, que el texto no menciona.',
    },
    { bloques: [3], declaracion: 'LambdaOmega.completa_paso3', lineas: [388, 391] },
    { bloques: [4], declaracion: 'LambdaOmega.completa_paso4', lineas: [393, 396] },
    {
      bloques: [5],
      declaracion: 'LambdaOmega.completa_paso5',
      lineas: [398, 402],
      nota: 'El párrafo solo cita el paso 3; la segunda premisa de (abstracción) es el paso 4, como indica la bandera («de 3, 4»).',
    },
    { bloques: [6], declaracion: 'LambdaOmega.completa_paso6', lineas: [404, 408] },
    { bloques: [7], declaracion: 'LambdaOmega.derivacion_completa', lineas: [410, 414] },
  ],

  // Ejemplo 8.20: derivación abreviada.
  'teoria-8-4': [
    {
      bloques: [2],
      declaracion: 'LambdaOmega.abreviada_paso1',
      lineas: [426, 432],
      nota: 'Mismo enunciado que el paso 3 completo; la bandera (b), leída como juicio, la aporta el paso 2 omitido (`completa_paso2`).',
    },
    {
      bloques: [3],
      declaracion: 'LambdaOmega.abreviada_paso2',
      lineas: [434, 440],
      nota: 'Mismo enunciado que el paso 5 completo; la premisa ∗ → ∗ : □, implícita en la abreviatura, la aporta el paso 4 omitido (`completa_paso4`).',
    },
    {
      bloques: [4],
      declaracion: 'LambdaOmega.derivacion_abreviada',
      lineas: [442, 448],
      nota: 'Mismo enunciado que el paso 7 completo; la bandera (a), leída como juicio, la aporta el paso 6 omitido (`completa_paso6`).',
    },
  ],
};
