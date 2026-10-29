/** Lección y ancla del sitio donde se presenta cada resultado del explorador. */
export interface LeccionDelResultado {
  pagina: string;
  ancla: string;
}

export const LECCIONES: Record<string, LeccionDelResultado> = {
  eval_Bot: { pagina: '/modulos/07-completitud/03-deduccion', ancla: 'lem-evaluar-bot' },
  weakening: { pagina: '/modulos/07-completitud/04-estructurales', ancla: 'lem-debilitamiento' },
  dni: { pagina: '/modulos/07-completitud/04-estructurales', ancla: 'lem-introduccion_doble_negacion' },
  byCases: { pagina: '/modulos/07-completitud/04-estructurales', ancla: 'lem-bycases' },
  sat_insert: { pagina: '/modulos/07-completitud/05-correccion', ancla: 'lem-sat-insert' },
  soundness: { pagina: '/modulos/07-completitud/05-correccion', ancla: 'teo-correccion' },
  isTautology_of_provable: { pagina: '/modulos/07-completitud/05-correccion', ancla: 'cor-taut' },
  not_provable_Bot: { pagina: '/modulos/07-completitud/05-correccion', ancla: 'cor-consistencia' },
  soundComplete: { pagina: '/modulos/07-completitud/05-correccion', ancla: 'teo-adecuacion' },
  lit_mem: { pagina: '/modulos/07-completitud/06-kalmar', ancla: 'lem-litmem' },
  kalmar: { pagina: '/modulos/07-completitud/06-kalmar', ancla: 'lem-kalmar' },
  lit_congr: { pagina: '/modulos/07-completitud/07-completitud', ancla: 'lem-congr' },
  litCtx_congr: { pagina: '/modulos/07-completitud/07-completitud', ancla: 'lem-congr' },
  discharge: { pagina: '/modulos/07-completitud/07-completitud', ancla: 'lem-descarga' },
  completeness_ND: { pagina: '/modulos/07-completitud/07-completitud', ancla: 'teo-completitud-nd' },
  filter_length_le: { pagina: '/modulos/08-quicksort/02-algoritmo', ancla: 'lem-qs-filter-le' },
  filter_length_lt_cons: { pagina: '/modulos/08-quicksort/02-algoritmo', ancla: 'prop-qs-term' },
  quicksort: { pagina: '/modulos/08-quicksort/02-algoritmo', ancla: 'prop-qs-term' },
  filter_partition_perm: { pagina: '/modulos/08-quicksort/03-permutacion', ancla: 'lem-qs-filter-perm' },
  quicksort_perm: { pagina: '/modulos/08-quicksort/03-permutacion', ancla: 'teo-qs-perm' },
  mem_quicksort: { pagina: '/modulos/08-quicksort/03-permutacion', ancla: 'cor-qs-mem' },
  pairwise_cons_iff: { pagina: '/modulos/08-quicksort/04-ordenamiento', ancla: 'lem-qs-pairwise-append' },
  pairwise_append_iff: { pagina: '/modulos/08-quicksort/04-ordenamiento', ancla: 'lem-qs-pairwise-append' },
  quicksort_sorted: { pagina: '/modulos/08-quicksort/04-ordenamiento', ancla: 'teo-qs-sorted' },
  quicksort_correct: { pagina: '/modulos/08-quicksort/04-ordenamiento', ancla: 'teo-qs-correct' },
};

export function leccionDe(id: string): string | undefined {
  const entrada = LECCIONES[id];
  return entrada ? `${entrada.pagina}#${entrada.ancla}` : undefined;
}
