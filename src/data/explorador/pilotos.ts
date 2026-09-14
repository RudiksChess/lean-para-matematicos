/** Editorial layer for the thesis; Lean states are exclusively exporter data. */
import { EXTENDED_PROOFS } from './restantes';
export type WrittenSection = { stepIds: string[]; sourceLines?: [number, number]; heading: string; text: string; formulas: string[] };
export type PilotMetadata = {
  id: string; route: string; title: string;
  summary: string; claim: string; method: string;
  thesis: { path: string; label: string; anchor: string; citation: string };
  lemmaReferences: { name: string; label: string; statement: string; citation: string; href: string }[];
  writtenProof: WrittenSection[];
};

export const PILOTOS: PilotMetadata[] = [
  {
    id: 'weakening', route: 'debilitamiento', title: 'Debilitamiento',
    summary: 'Una derivación sigue siendo válida al ampliar su contexto.',
    claim: '\\Gamma \\vdash_{\\mathrm{ND}} \\varphi,\\quad \\Gamma\\subseteq\\Delta\\quad\\Longrightarrow\\quad\\Delta\\vdash_{\\mathrm{ND}}\\varphi',
    method: 'Inducción estructural sobre la derivación d. En cada caso, Δ permanece cuantificado; las reglas que descargan un supuesto usan la inclusión extendida.',
    thesis: { path: 'documento/capitulos/4_practica.tex', label: 'Lema 11.8: debilitamiento', anchor: 'lem:weak', citation: 'Mendelson (2015), §1.4, propiedad 1, p. 28: monotonía para deducciones por secuencias. La tesis adapta la prueba a los siete constructores de ND.' },
    lemmaReferences: [
      { name: 'Set.insert_subset_insert', label: 'Inclusión bajo inserción', statement: '\\Gamma\\subseteq\\Delta\\Rightarrow\\Gamma\\cup\\{\\chi\\}\\subseteq\\Delta\\cup\\{\\chi\\}', citation: 'Mathlib; aplicado en los tres casos con descarga.', href: '/modulos/07-completitud/04-estructurales' },
      { name: 'ND.classical', label: 'Regla clásica', statement: '\\Delta,\\neg\\varphi\\vdash_{\\mathrm{ND}}\\bot\\Rightarrow\\Delta\\vdash_{\\mathrm{ND}}\\varphi', citation: 'Tesis, cap. 11, caso classical.', href: '/modulos/07-completitud/03-deduccion' },
    ],
    writtenProof: [
      { stepIds: ['weakening.hyp.intro', 'weakening.hyp.membership', 'weakening.hyp.close'], heading: 'Hipótesis', text: 'Se fijan Δ y su inclusión. La premisa φ ∈ Γ se transporta a Δ y la regla hip vuelve a construir la derivación.', formulas: ['\\varphi\\in\\Gamma,\\ \\Gamma\\subseteq\\Delta\\Rightarrow\\varphi\\in\\Delta', '\\frac{\\varphi\\in\\Delta}{\\Delta\\vdash_{\\mathrm{ND}}\\varphi}\\;\\mathrm{hip}'] },
      { stepIds: ['weakening.impI.intro', 'weakening.impI.extend-context', 'weakening.impI.induction', 'weakening.impI.close'], heading: 'Introducción de implicación', text: 'Se fija Δ, se extiende la inclusión con φ, se aplica la hipótesis inductiva al cuerpo y se descarga φ.', formulas: ['\\Gamma\\cup\\{\\varphi\\}\\subseteq\\Delta\\cup\\{\\varphi\\}', '\\frac{\\Delta,\\varphi\\vdash_{\\mathrm{ND}}\\psi}{\\Delta\\vdash_{\\mathrm{ND}}\\varphi\\to\\psi}\\;\\to\\mathrm{I}'] },
      { stepIds: ['weakening.impE.intro', 'weakening.impE.implication', 'weakening.impE.argument', 'weakening.impE.close'], heading: 'Eliminación de implicación', text: 'Las dos hipótesis inductivas llevan la implicación y su antecedente a Δ; la eliminación preserva ψ.', formulas: ['\\Delta\\vdash_{\\mathrm{ND}}\\varphi\\to\\psi\\qquad\\Delta\\vdash_{\\mathrm{ND}}\\varphi', '\\frac{\\Delta\\vdash_{\\mathrm{ND}}\\varphi\\to\\psi\\quad\\Delta\\vdash_{\\mathrm{ND}}\\varphi}{\\Delta\\vdash_{\\mathrm{ND}}\\psi}\\;\\to\\mathrm{E}'] },
      { stepIds: ['weakening.negI.intro', 'weakening.negI.extend-context', 'weakening.negI.induction', 'weakening.negI.close'], heading: 'Introducción de negación', text: 'Se extiende el contexto con φ, la inducción produce contradicción y la regla descarga el supuesto.', formulas: ['\\Gamma,\\varphi\\subseteq\\Delta,\\varphi', '\\frac{\\Delta,\\varphi\\vdash_{\\mathrm{ND}}\\bot}{\\Delta\\vdash_{\\mathrm{ND}}\\neg\\varphi}\\;\\neg\\mathrm{I}'] },
      { stepIds: ['weakening.negE.intro', 'weakening.negE.negative', 'weakening.negE.positive', 'weakening.negE.close'], heading: 'Eliminación de negación', text: 'Las dos premisas inductivas dan ¬φ y φ bajo Δ, y juntas producen contradicción.', formulas: ['\\Delta\\vdash_{\\mathrm{ND}}\\neg\\varphi\\qquad\\Delta\\vdash_{\\mathrm{ND}}\\varphi', '\\frac{\\Delta\\vdash_{\\mathrm{ND}}\\neg\\varphi\\quad\\Delta\\vdash_{\\mathrm{ND}}\\varphi}{\\Delta\\vdash_{\\mathrm{ND}}\\bot}\\;\\neg\\mathrm{E}'] },
      { stepIds: ['weakening.botE.intro', 'weakening.botE.induction', 'weakening.botE.close'], heading: 'Eliminación de contradicción', text: 'La inducción obtiene ⊥ bajo Δ y la eliminación de contradicción produce la fórmula objetivo.', formulas: ['\\Delta\\vdash_{\\mathrm{ND}}\\bot', '\\frac{\\Delta\\vdash_{\\mathrm{ND}}\\bot}{\\Delta\\vdash_{\\mathrm{ND}}\\varphi}\\;\\bot\\mathrm{E}'] },
      { stepIds: ['weakening.classical.intro', 'weakening.classical.extend-context', 'weakening.classical.induction', 'weakening.classical.close'], heading: 'Caso clásico: reducción al absurdo', text: 'La contradicción se lleva a Δ con ¬φ; RAA descarga ese único supuesto y concluye φ.', formulas: ['\\Gamma,\\neg\\varphi\\subseteq\\Delta,\\neg\\varphi', '\\frac{\\Delta,\\neg\\varphi\\vdash_{\\mathrm{ND}}\\bot}{\\Delta\\vdash_{\\mathrm{ND}}\\varphi}\\;\\mathrm{RAA}'] },
    ],
  },
  {
    id: 'quicksort_perm', route: 'permutacion-quicksort', title: 'Permutación de Quicksort',
    summary: 'La salida de quicksort contiene exactamente los elementos de la entrada.',
    claim: '\\forall\\ell,\\quad \\operatorname{qs}(\\ell)\\sim\\ell',
    method: 'Inducción bien fundamentada sobre la longitud. En p::r se particiona r en L y R; sus longitudes menores habilitan las dos instancias inductivas.',
    thesis: { path: 'documento/capitulos/5_practica.tex', label: 'Teorema 12.8: permutación', anchor: 'thm:qs-perm', citation: 'Thompson (1991), Teorema 6.4, pp. 211–212: parte de permutación. La tesis adapta la notación y explicita las obligaciones de Lean.' },
    lemmaReferences: [
      { name: 'filter_partition_perm', label: 'Partición complementaria', statement: '\\operatorname{filter}(q,r)\\mathbin{++}\\operatorname{filter}(q^c,r)\\sim r', citation: 'Tesis, Lema 12.7; Thompson, Lema 6.2(11), p. 211.', href: '/modulos/08-quicksort/03-permutacion' },
      { name: 'List.perm_middle', label: 'Elemento intermedio', statement: 'L\\mathbin{++}(p::R)\\sim p::(L\\mathbin{++}R)', citation: 'Mathlib; corresponde a la regla de pivote de la tesis.', href: '/modulos/08-quicksort/03-permutacion' },
      { name: 'filter_length_lt_cons', label: 'Longitud de los filtros', statement: '|\\operatorname{filter}(q,r)|<|p::r|', citation: 'Tesis, cap. 12: lema de longitud usado para la inducción por medida.', href: '/modulos/08-quicksort/02-algoritmo' },
      { name: 'List.Perm.cons / append', label: 'Congruencias de permutación', statement: '\\begin{gathered}l\\sim r\\Rightarrow a::l\\sim a::r\\\\ l\\sim l_1\\land r\\sim r_1\\Rightarrow l\\mathbin{++}r\\sim l_1\\mathbin{++}r_1\\end{gathered}', citation: 'Thompson, Lema 6.2(9) y 6.2(10); tesis, cap. 12.', href: '/modulos/08-quicksort/03-permutacion' },
      { name: 'List.Perm.trans / refl', label: 'Composición y reflexividad', statement: 'l\\sim r\\land r\\sim s\\Rightarrow l\\sim s,\\quad l\\sim l', citation: 'Thompson, Lema 6.2(12); usado en el caso base y la cadena final.', href: '/modulos/08-quicksort/03-permutacion' },
      { name: 'quicksort_cons', label: 'Ecuación recursiva', statement: '\\operatorname{qs}(p::r)=\\operatorname{qs}(L)\\mathbin{++}(p::\\operatorname{qs}(R))', citation: 'Definición de quicksort en la tesis, cap. 12.', href: '/modulos/08-quicksort/02-algoritmo' },
    ],
    writtenProof: [
      { stepIds: ['quicksort_perm.nil.close'], heading: 'Caso base', text: 'La definición de quicksort sobre la lista vacía devuelve la lista vacía; la reflexividad de la permutación concluye la rama.', formulas: ['\\operatorname{qs}([])=[]\\sim[]'] },
      { stepIds: ['quicksort_perm.cons.small', 'quicksort_perm.cons.large'], heading: 'Definición de las particiones', text: 'Se nombran las dos sublistas de rest: la de elementos no mayores que p y su complemento.', formulas: ['L:=\\operatorname{filter}(x\\le p,r),\\quad R:=\\operatorname{filter}(x>p,r)'] },
      { stepIds: ['quicksort_perm.cons.small-decrease', 'quicksort_perm.cons.large-decrease'], heading: 'Cotas estrictas de longitud', text: 'Cada filtro tiene longitud menor que p::r. Estas dos pruebas se reutilizan tanto al instanciar la inducción como en las obligaciones finales de disminución.', formulas: ['|L|\\le|r|<|p::r|,\\qquad |R|\\le|r|<|p::r|'] },
      { stepIds: ['quicksort_perm.cons.recurse-small', 'quicksort_perm.cons.recurse-large'], heading: 'Instancias de la hipótesis inductiva', text: 'Las cotas habilitan las llamadas recursivas del teorema quicksort_perm para L y R.', formulas: ['\\operatorname{qs}(L)\\sim L,\\qquad\\operatorname{qs}(R)\\sim R'] },
      { stepIds: ['quicksort_perm.cons.partition'], heading: 'Permutación de la partición', text: 'Los predicados de filtro son complementarios, así que el lema de partición recompone el resto r.', formulas: ['L\\mathbin{++}R\\sim r'] },
      { stepIds: ['quicksort_perm.cons.right'], heading: 'Congruencia a la derecha', text: 'La congruencia de :: inserta el mismo pivote a ambos lados de la permutación recursiva de R.', formulas: ['p::\\operatorname{qs}(R)\\sim p::R'] },
      { stepIds: ['quicksort_perm.cons.append'], heading: 'Congruencia de concatenación', text: 'La congruencia de ++ combina la permutación izquierda con la permutación derecha ya extendida por el pivote.', formulas: ['\\operatorname{qs}(L)\\mathbin{++}(p::\\operatorname{qs}(R))\\sim L\\mathbin{++}(p::R)'] },
      { stepIds: ['quicksort_perm.cons.pivot'], heading: 'Pivote al frente', text: 'La regla del elemento intermedio coloca p delante de la concatenación de las dos particiones.', formulas: ['L\\mathbin{++}(p::R)\\sim p::(L\\mathbin{++}R)'] },
      { stepIds: ['quicksort_perm.cons.partition-cons'], heading: 'Cierre mediante la partición', text: 'La congruencia de :: aplica la permutación L ++ R ∼ r al pivote común.', formulas: ['p::(L\\mathbin{++}R)\\sim p::r'] },
      { stepIds: ['quicksort_perm.cons.unfold'], heading: 'Despliegue de quicksort', text: 'La ecuación de la definición sustituye la llamada sobre p::r por la concatenación de las dos llamadas recursivas y el pivote.', formulas: ['\\operatorname{qs}(p::r)=\\operatorname{qs}(L)\\mathbin{++}(p::\\operatorname{qs}(R))'] },
      { stepIds: ['quicksort_perm.cons.normalize-goal'], heading: 'Normalización de la meta', text: 'Se expresa la meta exactamente con la forma que inicia la cadena de permutaciones ya construida.', formulas: ['\\operatorname{qs}(L)\\mathbin{++}(p::\\operatorname{qs}(R))\\sim p::r'] },
      { stepIds: ['quicksort_perm.cons.close'], heading: 'Composición de la cadena', text: 'Las tres permutaciones anteriores se componen por transitividad y cierran la rama p::r.', formulas: ['\\operatorname{qs}(p::r)\\sim L\\mathbin{++}(p::R)\\sim p::(L\\mathbin{++}R)\\sim p::r'] },
      { stepIds: ['quicksort_perm.decrease-small.close', 'quicksort_perm.decrease-large.close'], heading: 'Obligaciones de disminución', text: 'No son llamadas de quicksort: son las dos obligaciones de terminación de la definición recursiva del teorema quicksort_perm, cerradas con las cotas ya obtenidas.', formulas: ['|L|<|p::r|,\\qquad |R|<|p::r|'] },
    ],
  },
  ...EXTENDED_PROOFS,
];

const dependencies: Record<string, string[]> = {
  dni: ['weakening'], byCases: ['weakening'], soundness: ['sat_insert', 'eval_Bot'],
  isTautology_of_provable: ['soundness'], not_provable_Bot: ['isTautology_of_provable', 'eval_Bot'],
  kalmar: ['lit_mem', 'dni', 'weakening'], litCtx_congr: ['lit_congr'],
  discharge: ['litCtx_congr', 'byCases'], completeness_ND: ['kalmar', 'discharge'],
  soundComplete: ['completeness_ND', 'isTautology_of_provable'],
  provable_tr_of_tautology: ['eval_tr'], filter_length_lt_cons: ['filter_length_le'],
  quicksort: ['filter_length_lt_cons'], mem_quicksort: ['quicksort_perm'],
  pairwise_append_iff: ['pairwise_cons_iff'],
  quicksort_sorted: ['filter_length_lt_cons', 'mem_quicksort', 'pairwise_cons_iff', 'pairwise_append_iff'],
  quicksort_correct: ['quicksort_perm', 'quicksort_sorted'],
};
for (const proof of EXTENDED_PROOFS) {
  proof.lemmaReferences = (dependencies[proof.id] ?? []).map(id => {
    const dependency = PILOTOS.find(p => p.id === id);
    if (!dependency) throw new Error(`Missing proof dependency: ${id}`);
    return { name: id, label: dependency.thesis.label, statement: dependency.claim,
      citation: dependency.thesis.citation, href: `/explorador/${dependency.route}` };
  });
}

export function sectionContains(section: WrittenSection, step: { id: string; startLine: number; endLine: number }): boolean {
  return section.stepIds.includes(step.id) || !!section.sourceLines && step.startLine >= section.sourceLines[0] && step.endLine <= section.sourceLines[1];
}

export function chapterFor(id: string): number { return pilotFor(id)?.thesis.path.includes('5_practica') ? 12 : 11; }

export function pilotFor(theoremOrId: string): PilotMetadata | undefined { return PILOTOS.find((pilot) => pilot.id === theoremOrId); }
