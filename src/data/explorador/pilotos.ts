/** Editorial layer for the thesis; Lean states are exclusively exporter data. */
import { EXTENDED_PROOFS } from './restantes';
import { NOMBRES_LEAN } from './nombres';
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
    thesis: { path: 'documento/capitulos/4_practica.tex', label: 'Lema 11.9: debilitamiento', anchor: 'lem:weak', citation: 'Mendelson (2015), §1.4, propiedad 1, p. 28: monotonía para deducciones por secuencias. La tesis adapta la prueba a los siete constructores de ND.' },
    lemmaReferences: [
      { name: 'Set.insert_subset_insert', label: 'Inclusión bajo inserción', statement: '\\Gamma\\subseteq\\Delta\\Rightarrow\\Gamma\\cup\\{\\chi\\}\\subseteq\\Delta\\cup\\{\\chi\\}', citation: 'Mathlib; aplicado en los tres casos con descarga.', href: '/modulos/07-completitud/04-estructurales' },
      { name: 'ND.classical', label: 'Regla clásica', statement: '\\Delta,\\neg\\varphi\\vdash_{\\mathrm{ND}}\\bot\\Rightarrow\\Delta\\vdash_{\\mathrm{ND}}\\varphi', citation: 'Tesis, cap. 11, caso classical.', href: '/modulos/07-completitud/03-deduccion' },
    ],
    writtenProof: [
      { stepIds: ['weakening.hyp.intro', 'weakening.hyp.membership', 'weakening.hyp.close'], heading: 'Hipótesis', text: 'Se fijan Δ y su inclusión. La premisa φ ∈ Γ se transporta a Δ y la regla hip vuelve a construir la derivación.', formulas: ['\\varphi\\in\\Gamma,\\ \\Gamma\\subseteq\\Delta\\Rightarrow\\varphi\\in\\Delta', '\\frac{\\varphi\\in\\Delta}{\\Delta\\vdash_{\\mathrm{ND}}\\varphi}\\;\\mathrm{hip}'] },
      { stepIds: ['weakening.impI.intro', 'weakening.impI.extend-context', 'weakening.impI.induction', 'weakening.impI.close'], heading: 'Introducción de implicación', text: 'La premisa de →I es Γ,φ ⊢ ψ. Se abre [φ]⁽ᵃ⁾ en Δ y se instancia la hipótesis inductiva con Σ := Γ ∪ {φ}, Θ := Δ ∪ {φ} y θ := ψ. La inclusión extendida da Δ,φ ⊢ ψ; →I(a) descarga ese supuesto y conserva Δ.', formulas: ['\\Gamma\\cup\\{\\varphi\\}\\subseteq\\Delta\\cup\\{\\varphi\\}', '\\frac{\\Delta,\\varphi\\vdash_{\\mathrm{ND}}\\psi}{\\Delta\\vdash_{\\mathrm{ND}}\\varphi\\to\\psi}\\;\\to\\mathrm{I}'] },
      { stepIds: ['weakening.impE.intro', 'weakening.impE.implication', 'weakening.impE.argument', 'weakening.impE.close'], heading: 'Eliminación de implicación', text: 'Las premisas son Γ ⊢ φ → ψ y Γ ⊢ φ. Se instancia cada hipótesis inductiva en el mismo contexto Δ, usando Γ ⊆ Δ. Así se obtienen ambas premisas de →E: la implicación y su antecedente; la conclusión es Δ ⊢ ψ.', formulas: ['\\Delta\\vdash_{\\mathrm{ND}}\\varphi\\to\\psi\\qquad\\Delta\\vdash_{\\mathrm{ND}}\\varphi', '\\frac{\\Delta\\vdash_{\\mathrm{ND}}\\varphi\\to\\psi\\quad\\Delta\\vdash_{\\mathrm{ND}}\\varphi}{\\Delta\\vdash_{\\mathrm{ND}}\\psi}\\;\\to\\mathrm{E}'] },
      { stepIds: ['weakening.negI.intro', 'weakening.negI.extend-context', 'weakening.negI.induction', 'weakening.negI.close'], heading: 'Introducción de negación', text: 'La premisa de ¬I es Γ,φ ⊢ ⊥. Se abre [φ]⁽ᵃ⁾ en Δ. Se toma Σ := Γ ∪ {φ}, Θ := Δ ∪ {φ} y θ := ⊥ en la hipótesis inductiva. La inclusión extendida obtiene Δ,φ ⊢ ⊥; ¬I(a) descarga φ y concluye Δ ⊢ ¬φ.', formulas: ['\\Gamma\\cup\\{\\varphi\\}\\subseteq\\Delta\\cup\\{\\varphi\\}', '\\frac{\\Delta,\\varphi\\vdash_{\\mathrm{ND}}\\bot}{\\Delta\\vdash_{\\mathrm{ND}}\\neg\\varphi}\\;\\neg\\mathrm{I}'] },
      { stepIds: ['weakening.negE.intro', 'weakening.negE.negative', 'weakening.negE.positive', 'weakening.negE.close'], heading: 'Eliminación de negación', text: 'Las premisas originales son Γ ⊢ ¬φ y Γ ⊢ φ. Cada hipótesis inductiva se aplica a Γ ⊆ Δ, produciendo las dos derivaciones bajo Δ. ¬E se aplica a la fórmula φ y concluye ⊥; aquí no se descarga ningún supuesto.', formulas: ['\\Delta\\vdash_{\\mathrm{ND}}\\neg\\varphi\\qquad\\Delta\\vdash_{\\mathrm{ND}}\\varphi', '\\frac{\\Delta\\vdash_{\\mathrm{ND}}\\neg\\varphi\\quad\\Delta\\vdash_{\\mathrm{ND}}\\varphi}{\\Delta\\vdash_{\\mathrm{ND}}\\bot}\\;\\neg\\mathrm{E}'] },
      { stepIds: ['weakening.botE.intro', 'weakening.botE.induction', 'weakening.botE.close'], heading: 'Eliminación de contradicción', text: 'La premisa original es Γ ⊢ ⊥. La hipótesis inductiva se instancia con contexto de destino Δ y recibe Γ ⊆ Δ. Su resultado es Δ ⊢ ⊥; la regla ⊥E permite concluir la fórmula φ pedida, bajo ese mismo contexto.', formulas: ['\\Delta\\vdash_{\\mathrm{ND}}\\bot', '\\frac{\\Delta\\vdash_{\\mathrm{ND}}\\bot}{\\Delta\\vdash_{\\mathrm{ND}}\\varphi}\\;\\bot\\mathrm{E}'] },
      { stepIds: ['weakening.classical.intro', 'weakening.classical.extend-context', 'weakening.classical.induction', 'weakening.classical.close'], heading: 'Caso clásico: reducción al absurdo', text: 'La premisa de RAA es Γ,¬φ ⊢ ⊥. Se instancia la hipótesis inductiva con Σ := Γ ∪ {¬φ}, Θ := Δ ∪ {¬φ} y θ := ⊥. La inclusión extendida proporciona Δ,¬φ ⊢ ⊥. Por RAA, la contradicción bajo [¬φ]⁽ᵃ⁾ permite concluir Δ ⊢ φ. Solo se descarga ese supuesto temporal; ninguna fórmula de Δ se elimina.', formulas: ['\\Gamma\\cup\\{\\neg\\varphi\\}\\subseteq\\Delta\\cup\\{\\neg\\varphi\\}', '\\frac{\\Delta,\\neg\\varphi\\vdash_{\\mathrm{ND}}\\bot}{\\Delta\\vdash_{\\mathrm{ND}}\\varphi}\\;\\mathrm{RAA}'] },
    ],
  },
  {
    id: 'quicksort_perm', route: 'permutacion-quicksort', title: 'Permutación de Quicksort',
    summary: 'La salida de quicksort contiene exactamente los elementos de la entrada.',
    claim: '\\forall\\ell,\\quad \\operatorname{qs}(\\ell)\\sim\\ell',
    method: 'Inducción bien fundamentada sobre la longitud. En p::r se particiona r en L y R; sus longitudes menores habilitan las dos instancias inductivas.',
    thesis: { path: 'documento/capitulos/5_practica.tex', label: 'Teorema 12.8: permutación', anchor: 'thm:qs-perm', citation: 'Thompson (1991), Teorema 6.4, pp. 211–212: parte de permutación. La tesis adapta la notación y explicita las obligaciones de Lean.' },
    lemmaReferences: [
      { name: 'particion_filtros_permutacion', label: 'Partición complementaria', statement: '\\operatorname{filter}(q,r)\\mathbin{++}\\operatorname{filter}(q^c,r)\\sim r', citation: 'Tesis, Lema 12.7; Thompson, Lema 6.2(11), p. 211.', href: '/modulos/08-quicksort/03-permutacion' },
      { name: 'List.perm_middle', label: 'Elemento intermedio', statement: 'L\\mathbin{++}(p::R)\\sim p::(L\\mathbin{++}R)', citation: 'Mathlib; corresponde a la regla de pivote de la tesis.', href: '/modulos/08-quicksort/03-permutacion' },
      { name: 'longitud_filtro_lt_cons', label: 'Longitud de los filtros', statement: '|\\operatorname{filter}(q,r)|<|p::r|', citation: 'Tesis, cap. 12: lema de longitud usado para la inducción por medida.', href: '/modulos/08-quicksort/02-algoritmo' },
      { name: 'List.Perm.cons / append', label: 'Congruencias de permutación', statement: '\\begin{gathered}l\\sim r\\Rightarrow a::l\\sim a::r\\\\ l\\sim l_1\\land r\\sim r_1\\Rightarrow l\\mathbin{++}r\\sim l_1\\mathbin{++}r_1\\end{gathered}', citation: 'Thompson, Lema 6.2(9) y 6.2(10); tesis, cap. 12.', href: '/modulos/08-quicksort/03-permutacion' },
      { name: 'List.Perm.trans / refl', label: 'Composición y reflexividad', statement: 'l\\sim r\\land r\\sim s\\Rightarrow l\\sim s,\\quad l\\sim l', citation: 'Thompson, Lema 6.2(12); usado en el caso base y la cadena final.', href: '/modulos/08-quicksort/03-permutacion' },
      { name: 'quicksort_cons', label: 'Ecuación recursiva', statement: '\\operatorname{qs}(p::r)=\\operatorname{qs}(L)\\mathbin{++}(p::\\operatorname{qs}(R))', citation: 'Definición de quicksort en la tesis, cap. 12.', href: '/modulos/08-quicksort/02-algoritmo' },
    ],
    writtenProof: [
      { stepIds: ['quicksort_perm.nil.close'], heading: 'Caso base', text: 'La definición de quicksort sobre la lista vacía devuelve la lista vacía; la reflexividad de la permutación concluye la rama.', formulas: ['\\operatorname{qs}([])=[]\\sim[]'] },
      { stepIds: ['quicksort_perm.cons.small', 'quicksort_perm.cons.large'], heading: 'Definición de las particiones', text: 'Se nombran las dos sublistas de cola: la de elementos no mayores que p y su complemento.', formulas: ['L:=\\operatorname{filter}(x\\le p,r),\\quad R:=\\operatorname{filter}(x>p,r)'] },
      { stepIds: ['quicksort_perm.cons.small-decrease', 'quicksort_perm.cons.large-decrease'], heading: 'Cotas estrictas de longitud', text: 'El Lema 12.5 se aplica a q≤p y q>p sobre la lista r: da |L| ≤ |r| y |R| ≤ |r|. Como |p :: r| = |r| + 1 y n < n + 1, la transitividad de ≤ con < da ambas cotas estrictas. En Lean las reúne longitud_filtro_lt_cons (Proposición 12.6).', formulas: ['|L|\\le|r|<|p::r|,\\qquad |R|\\le|r|<|p::r|'] },
      { stepIds: ['quicksort_perm.cons.recurse-small', 'quicksort_perm.cons.recurse-large'], heading: 'Instancias de la hipótesis inductiva', text: 'Se toma s := L en la hipótesis inductiva y se entrega |L| < |p :: r|: se obtiene qs(L) ∼ L. Se repite con s := R y |R| < |p :: r|: se obtiene qs(R) ∼ R. Estas son instancias del teorema, no nuevas ejecuciones del algoritmo.', formulas: ['\\operatorname{qs}(L)\\sim L,\\qquad\\operatorname{qs}(R)\\sim R'] },
      { stepIds: ['quicksort_perm.cons.partition'], heading: 'Permutación de la partición', text: 'Se instancia el Lema 12.7 con q := q≤p y ℓ := r. Su segundo filtro usa not(q≤p), que es q>p por orden lineal. Al sustituir las definiciones de L y R en la conclusión del lema, resulta L ++ R ∼ r.', formulas: ['L\\mathbin{++}R\\sim r'] },
      { stepIds: ['quicksort_perm.cons.right'], heading: 'Congruencia a la derecha', text: 'Se aplica List.Perm.cons con elemento p a la permutación qs(R) ∼ R obtenida por inducción. La cabeza añadida es la misma en ambos lados: p :: qs(R) ∼ p :: R. Esta es hDerecha en Lean.', formulas: ['p::\\operatorname{qs}(R)\\sim p::R'] },
      { stepIds: ['quicksort_perm.cons.append'], heading: 'Congruencia de concatenación', text: 'List.Perm.append recibe dos pruebas: qs(L) ∼ L y hDerecha : p :: qs(R) ∼ p :: R. Con u := qs(L), v := L, s := p :: qs(R) y t := p :: R, su conclusión es la siguiente permutación, llamada hConcatenacion.', formulas: ['\\operatorname{qs}(L)\\mathbin{++}(p::\\operatorname{qs}(R))\\sim L\\mathbin{++}(p::R)'] },
      { stepIds: ['quicksort_perm.cons.pivot'], heading: 'Pivote al frente', text: 'Se instancia List.perm_middle con lista izquierda L, elemento p y lista derecha R. La regla solo cambia la posición del pivote y conserva todos los elementos y sus multiplicidades. Su conclusión es hPivote.', formulas: ['L\\mathbin{++}(p::R)\\sim p::(L\\mathbin{++}R)'] },
      { stepIds: ['quicksort_perm.cons.partition-cons'], heading: 'Cierre mediante la partición', text: 'Se aplica otra vez List.Perm.cons, ahora a hParticion : L ++ R ∼ r y con cabeza p. Resulta hCons : p :: (L ++ R) ∼ p :: r. No se usa aquí una nueva hipótesis inductiva.', formulas: ['p::(L\\mathbin{++}R)\\sim p::r'] },
      { stepIds: ['quicksort_perm.cons.unfold'], heading: 'Despliegue de quicksort', text: 'La ecuación de la definición sustituye la llamada sobre p::r por la concatenación de las dos llamadas recursivas y el pivote.', formulas: ['\\operatorname{qs}(p::r)=\\operatorname{qs}(L)\\mathbin{++}(p::\\operatorname{qs}(R))'] },
      { stepIds: ['quicksort_perm.cons.normalize-goal'], heading: 'Normalización de la meta', text: 'Se expresa la meta exactamente con la forma que inicia la cadena de permutaciones ya construida.', formulas: ['\\operatorname{qs}(L)\\mathbin{++}(p::\\operatorname{qs}(R))\\sim p::r'] },
      { stepIds: ['quicksort_perm.cons.close'], heading: 'Composición de la cadena', text: 'Se compone hConcatenacion con hPivote; el miembro derecho de hConcatenacion es exactamente el izquierdo de hPivote. La composición se une después con hCons, cuyo miembro izquierdo coincide con el derecho de hPivote. La ecuación recursiva identifica el primer miembro con qs(p :: r), y se concluye qs(p :: r) ∼ p :: r.', formulas: ['\\operatorname{qs}(p::r)\\sim L\\mathbin{++}(p::R)\\sim p::(L\\mathbin{++}R)\\sim p::r'] },
      { stepIds: ['quicksort_perm.decrease-small.close', 'quicksort_perm.decrease-large.close'], heading: 'Obligaciones de disminución', text: 'No son llamadas de quicksort: son las dos obligaciones de terminación de la definición recursiva del teorema quicksort_permutacion, cerradas con las cotas ya obtenidas.', formulas: ['|L|<|p::r|,\\qquad |R|<|p::r|'] },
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
    return { name: NOMBRES_LEAN[id] ?? id, label: dependency.thesis.label, statement: dependency.claim,
      citation: dependency.thesis.citation, href: `/explorador/${dependency.route}` };
  });
}

export function sectionContains(section: WrittenSection, step: { id: string; startLine: number; endLine: number }): boolean {
  return section.stepIds.includes(step.id) || !!section.sourceLines && step.startLine >= section.sourceLines[0] && step.endLine <= section.sourceLines[1];
}

/** 7, 8 y 9 son los capítulos teóricos (demostraciones sin Lean, `teoria.ts`); 11 y 12, los formalizados; 'A' es el Apéndice A (corrección, consistencia y adecuación). */
export type ThesisChapter = 7 | 8 | 9 | 11 | 12 | 'A';
export function chapterFor(id: string): ThesisChapter {
  const path = pilotFor(id)?.thesis.path ?? '';
  return path.includes('5_practica') ? 12 : path.includes('apendice') ? 'A' : 11;
}

export function pilotFor(theoremOrId: string): PilotMetadata | undefined { return PILOTOS.find((pilot) => pilot.id === theoremOrId); }
