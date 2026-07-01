/** Port directo del glosario.tex de la tesis. */
export interface EntradaGlosario {
  termino: string;
  definicion: string;
}

export const GLOSARIO: EntradaGlosario[] = [
  {
    termino: 'Asistente de pruebas',
    definicion:
      'Programa que verifica mecánicamente cada paso de una demostración contra un núcleo lógico pequeño y de confianza. En esta guía se usa Lean 4.',
  },
  {
    termino: 'Cálculo lambda',
    definicion:
      'Formalismo de la computación basado en la abstracción (λ) y la aplicación de funciones; sustrato de los lenguajes funcionales y de la teoría de tipos.',
  },
  {
    termino: 'Teoría de tipos',
    definicion:
      'Fundamento alternativo a la teoría de conjuntos en el que todo objeto tiene un tipo; base sobre la que se construyen los asistentes de pruebas modernos.',
  },
  {
    termino: 'Correspondencia de Curry–Howard',
    definicion:
      'Identificación entre proposiciones y tipos, y entre pruebas y términos (programas). Hace que verificar una prueba se reduzca a comprobar el tipo de un término.',
  },
  {
    termino: 'CoC (Cálculo de Construcciones)',
    definicion:
      'Sistema de tipos con productos dependientes y polimorfismo de orden superior; vértice del cubo-λ.',
  },
  {
    termino: 'CIC (Cálculo de Construcciones Inductivas)',
    definicion:
      'El CoC extendido con tipos inductivos. Es el motor formal de Lean: de una declaración por constructores genera constructores, recursor, principio de inducción y reglas de cómputo.',
  },
  {
    termino: 'Tipo inductivo',
    definicion:
      'Tipo definido enumerando sus constructores; el sistema genera automáticamente su eliminador (recursor) y su principio de inducción.',
  },
  {
    termino: 'Recursor (eliminador)',
    definicion:
      'Operador, generado con cada tipo inductivo, que define funciones por recursión y, en su forma dependiente, realiza el principio de inducción.',
  },
  {
    termino: 'Deducción natural',
    definicion:
      'Sistema de demostración con reglas de introducción y eliminación por conectivo, en el que las hipótesis se descargan a lo largo de la derivación.',
  },
  {
    termino: 'Valuación',
    definicion:
      'Asignación de valores de verdad a las variables proposicionales; determina la semántica clásica de tablas de verdad.',
  },
  {
    termino: 'Tautología',
    definicion: 'Fórmula verdadera bajo toda valuación.',
  },
  {
    termino: 'Solidez',
    definicion:
      'Propiedad de un sistema deductivo: todo lo demostrable es semánticamente válido (Γ ⊢ φ implica Γ ⊨ φ).',
  },
  {
    termino: 'Completitud',
    definicion:
      'La recíproca de la solidez: todo lo semánticamente válido es demostrable (Γ ⊨ φ implica Γ ⊢ φ).',
  },
  {
    termino: 'Lema de Kalmár',
    definicion:
      'Resultado constructivo según el cual, a partir de la tabla de verdad de una tautología, se ensambla efectivamente una derivación de ella.',
  },
  {
    termino: 'Recursión bien fundamentada',
    definicion:
      'Técnica que justifica la terminación de una función probando que una medida decrece en cada llamada recursiva, aun cuando la recursión no sea estructural.',
  },
  {
    termino: 'Auditoría de axiomas',
    definicion:
      'Comprobación, mediante #print axioms, de los axiomas lógicos de los que depende un teorema formalizado.',
  },
  {
    termino: 'Forma normal',
    definicion:
      'Término del cálculo lambda sin redexes: no admite más pasos de β-reducción. Es el «resultado» de un cómputo.',
  },
];

export function glosaPorTermino(termino: string): EntradaGlosario {
  const e = GLOSARIO.find((x) => x.termino.toLowerCase() === termino.toLowerCase());
  if (!e) throw new Error(`Término de glosario desconocido: «${termino}». Añádelo a src/data/glosario.ts`);
  return e;
}
