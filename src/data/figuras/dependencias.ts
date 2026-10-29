/**
 * Grafos de dependencias de la tesis (Figuras 11.1, 12.1 y A.1) y el mapa global
 * que une los capítulos 11 y 12 con el Apéndice A. Cada arista va de un
 * resultado al que lo utiliza, como en la tesis. Las posiciones son columnas y
 * filas de una cuadrícula; el componente GrafoDependencias las convierte a píxeles.
 */
import { leccionDe } from '../explorador/lecciones';

export interface NodoDependencia {
  id: string;
  /** Etiqueta de la tesis: «Lema 11.9». */
  etiqueta: string;
  lean: string;
  col: number;
  fila: number;
  /** Nodo discontinuo: pertenece a otro capítulo. */
  externo?: boolean;
  href?: string;
}

export interface GrafoDependencia {
  titulo: string;
  fuente?: string;
  columnas: number;
  nodos: NodoDependencia[];
  /** [desde, hasta, curvatura opcional] */
  aristas: [string, string, number?][];
}

const n = (id: string, etiqueta: string, lean: string, col: number, fila: number, extra: Partial<NodoDependencia> = {}): NodoDependencia =>
  ({ id, etiqueta, lean, col, fila, href: leccionDe(id) ?? `/modulos/07-completitud/01-panorama`, ...extra });

export const DEPENDENCIAS: Record<'completitud' | 'quicksort' | 'correccion' | 'global', GrafoDependencia> = {
  completitud: {
    titulo: 'Dependencias entre los resultados del Capítulo 11: los lemas estructurales alimentan el lema de Kalmár y la descarga de átomos, que se reúnen en el teorema de completitud.',
    fuente: 'Figura 11.1 de la tesis',
    columnas: 5,
    nodos: [
      n('weakening', 'Lema 11.9', 'debilitamiento', 0, 0),
      n('lit_mem', 'Lema 11.14', 'pertenencia_literal', 2, 0),
      n('litCtx_congr', 'Lema 11.16', 'congruencia_*', 4, 0),
      n('dni', 'Lema 11.10', 'introduccion_doble_negacion', 0, 1),
      n('byCases', 'Lema 11.11', 'analisis_por_casos', 3, 1),
      n('kalmar', 'Lema 11.15', 'kalmar', 1, 2),
      n('discharge', 'Lema 11.17', 'descarga', 3, 2),
      n('completeness_ND', 'Teorema 11.18', 'completitud_ND', 2, 3),
    ],
    aristas: [
      ['weakening', 'dni'], ['weakening', 'byCases'], ['weakening', 'kalmar', -40],
      ['lit_mem', 'kalmar'], ['dni', 'kalmar'], ['litCtx_congr', 'discharge'], ['byCases', 'discharge'],
      ['kalmar', 'completeness_ND'], ['discharge', 'completeness_ND'],
    ],
  },
  quicksort: {
    titulo: 'Dependencias entre los resultados del Capítulo 12: la cota del filtro sostiene la terminación y las dos inducciones por longitud; permutación y ordenamiento se reúnen en la corrección.',
    fuente: 'Figura 12.1 de la tesis',
    columnas: 5,
    nodos: [
      n('filter_length_le', 'Lema 12.5', 'longitud_filtro_le', 1, 0),
      n('filter_partition_perm', 'Lema 12.7', 'particion_filtros_permutacion', 2, 0),
      n('pairwise_append_iff', 'Lema 12.10', 'relacion_pares_*', 4, 0),
      n('quicksort', 'Proposición 12.6', 'decreasing_by', 0, 1),
      n('quicksort_perm', 'Teorema 12.8', 'quicksort_permutacion', 2, 1),
      n('mem_quicksort', 'Corolario 12.9', 'pertenencia_quicksort', 2, 2),
      n('quicksort_sorted', 'Teorema 12.11', 'quicksort_ordenada', 4, 3),
      n('quicksort_correct', 'Teorema 12.12', 'quicksort_correcto', 2, 4),
    ],
    aristas: [
      ['filter_length_le', 'quicksort'], ['filter_length_le', 'quicksort_perm'], ['filter_partition_perm', 'quicksort_perm'],
      ['quicksort_perm', 'mem_quicksort'], ['mem_quicksort', 'quicksort_sorted'], ['pairwise_append_iff', 'quicksort_sorted'],
      ['filter_length_le', 'quicksort_sorted', 70], ['quicksort_perm', 'quicksort_correct', -90], ['quicksort_sorted', 'quicksort_correct'],
    ],
  },
  correccion: {
    titulo: 'Dependencias entre los resultados del Apéndice A; el nodo discontinuo es el teorema de completitud del Capítulo 11.',
    fuente: 'Figura A.1 de la tesis',
    columnas: 3,
    nodos: [
      n('eval_Bot', 'Lema A.1', 'evaluar_falsedad', 0, 0),
      n('sat_insert', 'Lema A.2', 'satisfaccion_insertar', 2, 0),
      n('soundness', 'Teorema A.3', 'correccion', 1, 1),
      n('isTautology_of_provable', 'Corolario A.4', 'tautologia_de_derivable', 1, 2),
      n('completeness_ND', 'Teorema 11.18', 'completitud_ND', 3, 2, { externo: true }),
      n('not_provable_Bot', 'Corolario A.5', 'no_derivable_falsedad', 0, 3),
      n('soundComplete', 'Teorema A.6', 'correccion_completitud', 2, 3),
    ],
    aristas: [
      ['sat_insert', 'soundness'], ['eval_Bot', 'soundness'], ['soundness', 'isTautology_of_provable'],
      ['isTautology_of_provable', 'not_provable_Bot'], ['eval_Bot', 'not_provable_Bot', -60],
      ['isTautology_of_provable', 'soundComplete'], ['completeness_ND', 'soundComplete'],
    ],
  },
  global: {
    titulo: 'Mapa de la parte práctica de la tesis: el Capítulo 11 demuestra la completitud, el Apéndice A la corrección y la adecuación que la combina con ella, y el Capítulo 12 verifica quicksort con el mismo método (inducción, auditoría de axiomas).',
    columnas: 6,
    nodos: [
      n('cap11-sintaxis', 'Definiciones 11.3–11.8', 'Syntax.lean · ND', 0, 0, { href: '/modulos/07-completitud/02-sintaxis' }),
      n('cap11-estructurales', 'Lemas 11.9–11.11', 'NaturalDeduction.lean', 0, 1, { href: '/modulos/07-completitud/04-estructurales' }),
      n('cap11-kalmar', 'Lemas 11.14–11.17', 'Completeness.lean', 0, 2, { href: '/modulos/07-completitud/06-kalmar' }),
      n('completeness_ND', 'Teorema 11.18', 'completitud_ND', 0, 3),
      n('apA-correccion', 'Lemas A.1–A.2, Teorema A.3', 'correccion', 2, 1, { href: '/modulos/07-completitud/05-correccion' }),
      n('apA-corolarios', 'Corolarios A.4–A.5', 'consistencia', 2, 2, { href: '/modulos/07-completitud/05-correccion#cor-taut' }),
      n('soundComplete', 'Teorema A.6', 'correccion_completitud', 2, 3),
      n('cap12-espec', 'Definiciones 12.1–12.4', 'Quicksort.lean', 4, 0, { href: '/modulos/08-quicksort/01-especificacion' }),
      n('cap12-term', 'Lema 12.5, Prop. 12.6', 'terminación', 4, 1, { href: '/modulos/08-quicksort/02-algoritmo' }),
      n('cap12-perm-sorted', 'Teoremas 12.8 y 12.11', 'permutación · orden', 4, 2, { href: '/modulos/08-quicksort/03-permutacion' }),
      n('quicksort_correct', 'Teorema 12.12', 'quicksort_correcto', 4, 3),
    ],
    aristas: [
      ['cap11-sintaxis', 'cap11-estructurales'], ['cap11-estructurales', 'cap11-kalmar'], ['cap11-kalmar', 'completeness_ND'],
      ['cap11-sintaxis', 'apA-correccion'], ['apA-correccion', 'apA-corolarios'], ['apA-corolarios', 'soundComplete'],
      ['completeness_ND', 'soundComplete'],
      ['cap12-espec', 'cap12-term'], ['cap12-term', 'cap12-perm-sorted'], ['cap12-perm-sorted', 'quicksort_correct'],
    ],
  },
};
