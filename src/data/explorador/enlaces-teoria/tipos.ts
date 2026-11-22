/**
 * Enlaces entre la demostración escrita de la tesis y su formalización Lean,
 * para las demostraciones de los capítulos teóricos (7, 8 y 9).
 *
 * Cada enlace une uno o más bloques del texto (índices en
 * `generated/thesis-theory.json`, `proofs[id].blocks`, desde 0) con un rango
 * de líneas de una declaración Lean de esa página (las de
 * `generated/theory-lean.json`). Al elegir un bloque se resalta el código, y
 * al elegir un paso de Lean, el párrafo que lo justifica.
 *
 * Son juicios editoriales: `scripts/verify-theory-lean.mjs` solo comprueba
 * que los índices y las líneas existen, no que la correspondencia sea buena.
 */
export interface EnlaceTeoria {
  /** Índices de los bloques de la demostración escrita (orden del texto). */
  bloques: number[];
  /** Nombre de la declaración, relativo al módulo, como en teoria-lean.ts. */
  declaracion: string;
  /** Primera y última línea del archivo Lean, dentro de esa declaración. */
  lineas: [number, number];
  /** Aclaración breve cuando la correspondencia no es directa (opcional). */
  nota?: string;
}

/** Enlaces por demostración: la clave es el id `teoria-<capítulo>-<n>`. */
export type EnlacesPorPrueba = Record<string, EnlaceTeoria[]>;
