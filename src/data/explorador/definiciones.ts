/**
 * Definiciones, notas y preliminares de la tesis que el explorador muestra
 * junto a las pruebas: texto verbatim importado por
 * `scripts/import-thesis-definitions.mjs`, con la declaración Lean fijada y las
 * figuras del resultado. `texto` dice cómo se recorta el fragmento TeX:
 * - `{ entorno, anchor }`: el cuerpo de `\begin{entorno}…\end{entorno}` que contiene `\label{anchor}`;
 * - `{ entorno, titulo }`: lo mismo, localizado por su título `[…]` (notas sin etiqueta);
 * - `{ desde, hasta }`: el texto entre dos cadenas literales del archivo (preliminares).
 */
import type { ThesisChapter } from './pilotos';

export type RecorteTeX =
  | { entorno: 'definicion' | 'nota'; anchor: string }
  | { entorno: 'definicion' | 'nota'; titulo: string }
  | { desde: string; hasta: string };

export interface EntradaDefinicion {
  id: string;
  route: string;
  /** Etiqueta con el número de la tesis: «Definición 11.3: fórmulas». */
  label: string;
  tipo: 'definicion' | 'nota' | 'preliminares';
  capitulo: ThesisChapter;
  /** Archivo TeX de la tesis. */
  path: string;
  texto: RecorteTeX;
  /** Declaración Lean que la realiza, por ancla del módulo fijado (o `whole`). */
  lean?: { path: string; anchor: string | 'whole' };
  /** Identificador de FigurasDelResultado. */
  figura?: string;
  /** Lección del sitio donde se presenta. */
  leccion: string;
  resumen: string;
}

const C11 = 'documento/capitulos/4_practica.tex';
const C12 = 'documento/capitulos/5_practica.tex';

export const DEFINICIONES: EntradaDefinicion[] = [
  { id: 'nota-dos-niveles', route: 'nota-dos-niveles', label: 'Nota 11.1: el cálculo ⊢ND y la lógica de Lean', tipo: 'nota', capitulo: 11, path: C11,
    texto: { entorno: 'nota', anchor: 'rem:two-levels' }, leccion: '/modulos/07-completitud/01-panorama#nota-dos-niveles',
    resumen: 'Los dos sistemas del capítulo: el cálculo objeto ⊢ND y la lógica de Lean en la que se demuestran sus metateoremas.' },
  { id: 'def-formula-syntax', route: 'definicion-formulas', label: 'Definición 11.3: fórmulas', tipo: 'definicion', capitulo: 11, path: C11,
    texto: { entorno: 'definicion', anchor: 'def:formula-syntax' }, lean: { path: 'Thesis/Prop/Syntax.lean', anchor: 'whole' },
    figura: 'def:formula-syntax', leccion: '/modulos/07-completitud/02-sintaxis#def-formulas',
    resumen: 'La gramática φ ::= p | ¬φ | (φ → ψ) y el tipo inductivo Formula.' },
  { id: 'def-eval', route: 'definicion-valuacion', label: 'Definición 11.4: valuación y evaluación', tipo: 'definicion', capitulo: 11, path: C11,
    texto: { entorno: 'definicion', anchor: 'def:eval' }, lean: { path: 'Thesis/Prop/Syntax.lean', anchor: 'whole' },
    figura: 'def:eval', leccion: '/modulos/07-completitud/02-sintaxis#def-valuacion',
    resumen: 'La valuación v y la evaluación ⟦·⟧ᵥ por recursión sobre la sintaxis (evaluar).' },
  { id: 'def-tautology', route: 'definicion-tautologia', label: 'Definición 11.5: tautología', tipo: 'definicion', capitulo: 11, path: C11,
    texto: { entorno: 'definicion', anchor: 'def:tautology' }, lean: { path: 'Thesis/Prop/Syntax.lean', anchor: 'whole' },
    figura: 'def:tautology', leccion: '/modulos/07-completitud/02-sintaxis#def-tautologia',
    resumen: 'Taut(φ): verdadera bajo toda valuación (EsTautologia).' },
  { id: 'def-sat', route: 'definicion-satisfaccion', label: 'Definición 11.6: satisfacción de un contexto', tipo: 'definicion', capitulo: 11, path: C11,
    texto: { entorno: 'definicion', anchor: 'def:sat' }, figura: 'def:sat', leccion: '/modulos/07-completitud/02-sintaxis#def-sat',
    resumen: 'v ⊨ Γ: toda fórmula del contexto es verdadera bajo v; es la premisa de la corrección.' },
  { id: 'nota-prop', route: 'nota-valores-prop', label: 'Nota 11.7: valores de verdad como Prop', tipo: 'nota', capitulo: 11, path: C11,
    texto: { entorno: 'nota', titulo: 'Sobre la codificación de los valores de verdad como \\texttt{Prop}' },
    leccion: '/modulos/07-completitud/02-sintaxis#nota-evaluar-prop',
    resumen: 'Por qué Valuacion := String → Prop y cómo se corresponde con las tablas de verdad.' },
  { id: 'nd-convenios', route: 'convenios-del-juicio', label: 'Sección 11.3.2: convenios sobre el juicio', tipo: 'preliminares', capitulo: 11, path: C11,
    texto: { desde: '\\label{sec:nd-convenios}', hasta: '\\subsection{Matemática: las reglas}' }, lean: { path: 'Thesis/Prop/NaturalDeduction.lean', anchor: 'ndType' },
    leccion: '/modulos/07-completitud/03-deduccion#nota-convenio-conjuntos',
    resumen: 'Convenio 1: los contextos son conjuntos; Convenio 2: ¬ es primitiva y ⊥ la abreviatura.' },
  { id: 'def-falsedad', route: 'definicion-falsedad', label: 'Definición 11.8: la fórmula ⊥', tipo: 'definicion', capitulo: 11, path: C11,
    texto: { entorno: 'definicion', anchor: 'def:falsedad' }, lean: { path: 'Thesis/Prop/NaturalDeduction.lean', anchor: 'bot' },
    figura: 'def:falsedad', leccion: '/modulos/07-completitud/03-deduccion#def-bot',
    resumen: '⊥ := ¬(p₀ → p₀), la falsedad codificada dentro del fragmento {¬, →}.' },
  { id: 'listas', route: 'notacion-de-listas', label: 'Sección 11.5.1: notación de listas', tipo: 'preliminares', capitulo: 11, path: C11,
    texto: { desde: '\\label{sec:completeness-lists}', hasta: '\\begin{definicion}[Átomos de una fórmula]' },
    leccion: '/modulos/07-completitud/06-kalmar#nota-listas',
    resumen: 'cons, pertenencia, concatenación e inclusión por pertenencia de listas de átomos.' },
  { id: 'def-atoms', route: 'definicion-atomos', label: 'Definición 11.12: átomos de una fórmula', tipo: 'definicion', capitulo: 11, path: C11,
    texto: { entorno: 'definicion', anchor: 'def:atoms' }, lean: { path: 'Thesis/Prop/Completeness.lean', anchor: 'atomsLits' },
    figura: 'def:atoms', leccion: '/modulos/07-completitud/06-kalmar#def-atomos',
    resumen: 'atomos(φ): la lista de átomos de φ, con repetición.' },
  { id: 'def-litctx', route: 'definicion-contexto-literales', label: 'Definición 11.13: literal y contexto de literales', tipo: 'definicion', capitulo: 11, path: C11,
    texto: { entorno: 'definicion', anchor: 'def:litctx' }, lean: { path: 'Thesis/Prop/Completeness.lean', anchor: 'atomsLits' },
    figura: 'def:litctx', leccion: '/modulos/07-completitud/06-kalmar#def-litctx',
    resumen: 'literalᵥ(p) y Γᵥ(A), el contexto de literales de una valuación sobre una lista de átomos.' },
  { id: 'cobertura', route: 'cobertura', label: 'Sección 11.5.2: cobertura de una fórmula', tipo: 'preliminares', capitulo: 11, path: C11,
    texto: { desde: '\\subsection{El lema de Kalm\\\'ar}', hasta: '\\Needspace{12\\baselineskip}\n\\begin{lema}[Kalm\\\'ar]' },
    leccion: '/modulos/07-completitud/06-kalmar#def-cobertura',
    resumen: 'Una lista A cubre a φ cuando atomos(φ) ⊆ A; la premisa conservada en el lema de Kalmár.' },
  { id: 'nodup', route: 'listas-sin-repeticiones', label: 'Sección 11.5.4: listas sin repeticiones', tipo: 'preliminares', capitulo: 11, path: C11,
    texto: { desde: '\\label{sec:completeness-nodup}', hasta: '\\Needspace{12\\baselineskip}\n\\begin{lema}[Descarga]' },
    leccion: '/modulos/07-completitud/07-completitud#nota-nodup',
    resumen: 'Nodup(s): ningún elemento se repite; la premisa de la descarga.' },
  { id: 'dedup', route: 'eliminacion-de-repeticiones', label: 'Sección 11.5.5: eliminación de repeticiones', tipo: 'preliminares', capitulo: 11, path: C11,
    texto: { desde: '\\label{sec:completeness-dedup}', hasta: '\\Needspace{12\\baselineskip}\n\\begin{teorema}[Completitud de ND]' },
    leccion: '/modulos/07-completitud/07-completitud#nota-dedup',
    resumen: 'dedup y sus dos propiedades, Nodup(dedup(s)) y p ∈ dedup(s) ⟺ p ∈ s, usadas en la completitud.' },
  { id: 'qs-preliminares', route: 'preliminares-quicksort', label: 'Sección 12.2: preliminares y notación', tipo: 'preliminares', capitulo: 12, path: C12,
    texto: { desde: 'Antes del enunciado se fija la notación:', hasta: '\\Needspace{0.42\\textheight}' },
    leccion: '/modulos/08-quicksort/01-especificacion#nota-orden-lineal',
    resumen: 'Orden lineal (O), operaciones de listas (L), cuenta (C), PorPares (P), filtro (F), (F∈) y decidir (D).' },
  { id: 'def-qs-spec', route: 'definicion-ordenamiento', label: 'Definición 12.1: función de ordenamiento', tipo: 'definicion', capitulo: 12, path: C12,
    texto: { entorno: 'definicion', anchor: 'def:qs-spec' }, figura: 'def:qs-spec', leccion: '/modulos/08-quicksort/01-especificacion#def-qs-spec',
    resumen: 'f ordena si f(ℓ) ∼ ℓ y Ordenada(f(ℓ)) para toda ℓ.' },
  { id: 'def-qs-sorted', route: 'definicion-ordenada', label: 'Definición 12.2: ordenada', tipo: 'definicion', capitulo: 12, path: C12,
    texto: { entorno: 'definicion', anchor: 'def:qs-sorted' }, lean: { path: 'Thesis/Sort/Quicksort.lean', anchor: 'sortedDef' },
    figura: 'def:qs-sorted', leccion: '/modulos/08-quicksort/01-especificacion#def-qs-sorted',
    resumen: 'Ordenada(ℓ) := PorPares (≤) ℓ.' },
  { id: 'def-qs-perm', route: 'definicion-permutacion', label: 'Definición 12.3: permutación', tipo: 'definicion', capitulo: 12, path: C12,
    texto: { entorno: 'definicion', anchor: 'def:qs-perm' }, figura: 'def:qs-perm', leccion: '/modulos/08-quicksort/01-especificacion#def-qs-perm',
    resumen: 'ℓ₁ ∼ ℓ₂ como igualdad de cuentas, y las reglas de ∼ que usan las pruebas.' },
  { id: 'def-qs-def', route: 'definicion-quicksort', label: 'Definición 12.4: quicksort funcional', tipo: 'definicion', capitulo: 12, path: C12,
    texto: { entorno: 'definicion', anchor: 'def:qs-def' }, lean: { path: 'Thesis/Sort/Quicksort.lean', anchor: 'qsdef' },
    figura: 'def:qs-def', leccion: '/modulos/08-quicksort/02-algoritmo#def-qs-def',
    resumen: 'qsort([]) = [], qsort(p :: r) = qsort(L) ++ (p :: qsort(R)) con la partición por q≤p y q>p.' },
];

export function definicionPorId(id: string): EntradaDefinicion | undefined {
  return DEFINICIONES.find((d) => d.id === id);
}
