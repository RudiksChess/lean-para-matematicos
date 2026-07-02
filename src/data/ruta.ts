export interface PaginaRuta {
  slug: string;
  titulo: string;
}

export interface ModuloRuta {
  slug: string;
  nivel: number;
  titulo: string;
  descripcion: string;
  capituloTesis: string;
  /** Etiqueta de presentación; si falta se muestra «Nivel {nivel}» */
  etiqueta?: string;
  disponible: boolean;
  paginas: PaginaRuta[];
}

export const RUTA: ModuloRuta[] = [
  {
    slug: 'preambulo',
    nivel: -1,
    etiqueta: 'Preámbulo',
    titulo: 'Lean desde cero',
    descripcion:
      'El lenguaje en la práctica: expresiones, tipos, funciones y pruebas construidas una a una, hasta leer un teorema real de la tesis.',
    capituloTesis: 'Preámbulo: preparación para leer la tesis',
    disponible: true,
    paginas: [
      { slug: '01-expresiones', titulo: 'Lean es una calculadora que juzga' },
      { slug: '02-funciones', titulo: 'fun: la función anónima' },
      { slug: '03-currificacion', titulo: 'Varias variables: currificación' },
      { slug: '04-tipos-inductivos', titulo: 'Tipos que se construyen' },
      { slug: '05-prop', titulo: 'Prop: cuando el tipo es una afirmación' },
      { slug: '06-pruebas-como-terminos', titulo: 'Demostrar es programar' },
      { slug: '07-tacticas', titulo: 'Tácticas: el modo interactivo' },
      { slug: '08-leyendo-la-tesis', titulo: 'Ya puedes leer la tesis' },
    ],
  },
  {
    slug: '00-por-que-verificar',
    nivel: 0,
    titulo: '¿Por qué verificar?',
    descripcion:
      'El problema de confiar en las demostraciones, la historia de la formalización y qué promete un asistente de pruebas.',
    capituloTesis: 'Introducción y contexto histórico',
    disponible: true,
    paginas: [
      { slug: '01-el-problema', titulo: 'El problema de la confianza' },
      { slug: '02-historia', titulo: 'Un siglo de formalización' },
      { slug: '03-que-es-lean', titulo: 'Qué es Lean y qué promete' },
    ],
  },
  {
    slug: '01-calculo-lambda',
    nivel: 1,
    titulo: 'El cálculo lambda',
    descripcion:
      'El lenguaje universal de las funciones: términos, sustitución, α-conversión, β-reducción, formas normales y confluencia.',
    capituloTesis: 'Capítulo: Teoría de tipos y cálculo lambda',
    disponible: true,
    paginas: [
      { slug: '01-sintaxis', titulo: 'Sintaxis: términos y variables libres' },
      { slug: '02-sustitucion', titulo: 'Sustitución y α-conversión' },
      { slug: '03-beta-reduccion', titulo: 'β-reducción' },
      { slug: '04-formas-normales', titulo: 'Formas normales y no terminación' },
      { slug: '05-confluencia', titulo: 'Confluencia: Church–Rosser' },
      { slug: '06-hacia-los-tipos', titulo: 'Hacia los tipos' },
    ],
  },
  {
    slug: '02-tipos-simples',
    nivel: 2,
    titulo: 'Tipos simples (λ→)',
    descripcion:
      'El cálculo lambda simplemente tipado: juicios, reglas de tipado, Church y Curry, decidibilidad.',
    capituloTesis: 'Capítulo: Teoría de tipos y cálculo lambda',
    disponible: true,
    paginas: [
      { slug: '01-juicios', titulo: 'Juicios y contextos' },
      { slug: '02-reglas', titulo: 'Las tres reglas de λ→' },
      { slug: '03-church-y-curry', titulo: 'Tipado à la Church y à la Curry' },
      { slug: '04-decidibilidad', titulo: 'Cuatro problemas decidibles' },
    ],
  },
  {
    slug: '03-logica-y-deduccion',
    nivel: 3,
    titulo: 'Lógica y deducción natural',
    descripcion:
      'Demostrabilidad (⊢) y verdad (⊨): deducción natural, tablas de verdad, solidez y la completitud de Kalmár.',
    capituloTesis: 'Capítulo: Lógica proposicional y fundamentos de la deducción natural',
    disponible: true,
    paginas: [
      { slug: '01-demostrabilidad', titulo: 'Demostrabilidad: deducción natural' },
      { slug: '02-verdad', titulo: 'Verdad: semántica de tablas' },
      { slug: '03-solidez', titulo: 'Solidez: ⊢ implica ⊨' },
      { slug: '04-completitud-kalmar', titulo: 'Completitud: el argumento de Kalmár' },
      { slug: '05-bhk-y-nj', titulo: 'La perspectiva constructiva: BHK y NJ' },
    ],
  },
  {
    slug: '04-curry-howard',
    nivel: 4,
    titulo: 'Curry–Howard',
    descripcion:
      'Proposiciones como tipos, pruebas como términos: el puente exacto entre la lógica y el cálculo lambda.',
    capituloTesis: 'Capítulo: Lógica proposicional (isomorfismo de Curry–Howard)',
    disponible: true,
    paginas: [
      { slug: '01-el-isomorfismo', titulo: 'El isomorfismo' },
      { slug: '02-conectivos', titulo: 'Conectivos como construcciones' },
      { slug: '03-normalizacion', titulo: 'Normalización = evaluación' },
    ],
  },
  {
    slug: '05-cubo-lambda',
    nivel: 5,
    titulo: 'El cubo-λ',
    descripcion:
      'Tres formas de dependencia (λ2, λω̲, λP) y su combinación en el Cálculo de Construcciones.',
    capituloTesis: 'Capítulo: El cubo-λ y su conexión al CIC',
    disponible: true,
    paginas: [
      { slug: '01-polimorfismo', titulo: 'λ2: polimorfismo' },
      { slug: '02-constructores', titulo: 'λω̲: constructores de tipos' },
      { slug: '03-dependientes', titulo: 'λP: tipos dependientes' },
      { slug: '04-el-cubo', titulo: 'El cubo completo' },
      { slug: '05-propiedades', titulo: 'Propiedades metateóricas' },
    ],
  },
  {
    slug: '06-cic-y-lean',
    nivel: 6,
    titulo: 'El CIC y Lean',
    descripcion:
      'Tipos inductivos, recursores y eliminadores: el cálculo que Lean implementa, y las tácticas como constructores de términos.',
    capituloTesis: 'Capítulo: Cálculo de Construcciones Inductivas',
    disponible: true,
    paginas: [
      { slug: '01-coc-puro', titulo: 'El CoC puro y sus límites' },
      { slug: '02-tipos-inductivos', titulo: 'Tipos inductivos' },
      { slug: '03-recursores', titulo: 'Recursores y eliminación' },
      { slug: '04-universos', titulo: 'Prop, Type y universos' },
      { slug: '05-tacticas', titulo: 'Tácticas: metaprogramas sobre el CIC' },
    ],
  },
  {
    slug: '07-completitud',
    nivel: 7,
    titulo: 'Completitud en Lean (experto)',
    descripcion:
      'La formalización completa del teorema de completitud: cada definición y cada lema, en matemática y en Lean, lado a lado.',
    capituloTesis: 'Capítulo: Teorema de la completitud',
    disponible: true,
    paginas: [
      { slug: '01-panorama', titulo: 'Panorama y estrategia' },
      { slug: '02-sintaxis', titulo: 'Syntax.lean: fórmulas y semántica' },
      { slug: '03-deduccion', titulo: 'NaturalDeduction.lean: el cálculo' },
      { slug: '04-estructurales', titulo: 'Reglas estructurales y derivadas' },
      { slug: '05-correccion', titulo: 'Corrección y consistencia' },
      { slug: '06-kalmar', titulo: 'El lema de Kalmár constructivo' },
      { slug: '07-completitud', titulo: 'Descarga y completitud' },
      { slug: '08-auditoria', titulo: 'La auditoría de axiomas' },
    ],
  },
  {
    slug: '08-quicksort',
    nivel: 8,
    titulo: 'Quicksort verificado (experto)',
    descripcion:
      'La corrección de un algoritmo con el mismo método: especificación, terminación, permutación y ordenamiento.',
    capituloTesis: 'Capítulo: Corrección del algoritmo Quicksort',
    disponible: true,
    paginas: [
      { slug: '01-especificacion', titulo: 'Qué significa «correcto»' },
      { slug: '02-algoritmo', titulo: 'El algoritmo y su terminación' },
      { slug: '03-permutacion', titulo: 'Corrección I: permutación' },
      { slug: '04-ordenamiento', titulo: 'Corrección II: ordenamiento' },
      { slug: '05-auditoria', titulo: 'Ejemplos y auditoría' },
    ],
  },
];

export function moduloPorSlug(slug: string): ModuloRuta | undefined {
  return RUTA.find((m) => m.slug === slug);
}

/** Página anterior/siguiente dentro de la ruta global (solo módulos disponibles). */
export function vecinos(
  moduloSlug: string,
  paginaSlug: string,
): { anterior?: { href: string; titulo: string }; siguiente?: { href: string; titulo: string } } {
  const planas: { href: string; titulo: string }[] = [];
  for (const m of RUTA) {
    if (!m.disponible) continue;
    for (const p of m.paginas) {
      planas.push({ href: `/modulos/${m.slug}/${p.slug}`, titulo: p.titulo });
    }
  }
  const idx = planas.findIndex((p) => p.href === `/modulos/${moduloSlug}/${paginaSlug}`);
  if (idx === -1) return {};
  return {
    anterior: idx > 0 ? planas[idx - 1] : undefined,
    siguiente: idx < planas.length - 1 ? planas[idx + 1] : undefined,
  };
}
