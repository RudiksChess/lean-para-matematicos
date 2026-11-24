/**
 * Catálogo del explorador para sus dos menús (la página `/explorador` y el
 * índice de cada página): los capítulos de `CHAPTERS` con sus entradas en el
 * orden de la tesis (`orden.ts`), un resumen de una línea y las insignias de lo que
 * ofrece cada página, deducidas de los datos (no se escriben por resultado).
 *
 * Solo se usa al generar el sitio: importa los JSON exportados, así que no
 * debe importarse desde una isla React.
 */
import { CHAPTERS, theoremLabel } from './menu';
import { ORDEN_POR_CAPITULO, type ClaseDePagina } from './orden';
import { enlacesDeTeoria } from '../../data/explorador/enlaces-teoria';
import type { ThesisChapter } from '../../data/explorador/pilotos';
import exported from '../../data/explorador/generated/proofs.json';
import leanGenerado from '../../data/explorador/generated/theory-lean.json';

export type ClaseDeEntrada = ClaseDePagina;
export interface EntradaCatalogo {
  id: string;
  route: string;
  /** Etiqueta completa: «Lema 7.23: lema de sustitución». */
  label: string;
  /** Número de la tesis: «Lema 7.23». */
  numero: string;
  /** Nombre tras el número: «lema de sustitución» (vacío si la etiqueta no lo trae). */
  nombre: string;
  resumen: string;
  insignias: string[];
  clase: ClaseDeEntrada;
}
/** Un capítulo es un solo grupo, en el orden de la tesis; es `mixto` si intercala definiciones y pruebas. */
export interface GrupoCatalogo { clase: ClaseDeEntrada | 'mixto'; titulo: string; nota: string; entradas: EntradaCatalogo[] }
export interface CapituloCatalogo { number: ThesisChapter; heading: string; title: string; ancla: string; descripcion: string; grupos: GrupoCatalogo[]; /** «14 definiciones y preliminares · 9 pruebas». */ cuentas: string; total: number }

/** Qué significa cada insignia; el catálogo lo muestra como leyenda. */
export const INSIGNIAS = {
  Lean: 'código Lean fijado a una revisión',
  Estados: 'estados de prueba reales, paso a paso',
  Figuras: 'figuras del resultado',
  'Texto ↔ Lean': 'párrafos de la demostración enlazados con sus líneas de código',
} as const;

const DESCRIPCIONES: Record<string, string> = {
  7: 'Subtérminos, sustitución, reducción β y tipos simples: las demostraciones en papel del capítulo.',
  8: 'Derivaciones formales con polimorfismo, sorts y la regla de debilitamiento.',
  9: 'Dos derivaciones con cajas en deducción natural proposicional.',
  11: 'Del cálculo ⊢ND al teorema de completitud, por el método de Kalmár.',
  12: 'Quicksort funcional: terminación, permutación, ordenamiento y corrección.',
  A: 'Corrección de ⊢ND, consistencia y adecuación.',
};

const GRUPOS: Record<ClaseDeEntrada | 'mixto', { titulo: string; nota: string }> = {
  definicion: { titulo: 'Definiciones y preliminares', nota: 'texto de la tesis y su declaración Lean' },
  teoria: { titulo: 'Demostraciones', nota: 'con Lean complementario' },
  prueba: { titulo: 'Pruebas', nota: 'formalizadas en la tesis' },
  mixto: { titulo: 'En el orden de la tesis', nota: 'definiciones, preliminares y pruebas formalizadas' },
};
const CLASES: ClaseDeEntrada[] = ['definicion', 'teoria', 'prueba'];

/** Separa «Lema 7.23: lema de sustitución» en número y nombre. */
export function partirEtiqueta(label: string): { numero: string; nombre: string } {
  const corte = label.indexOf(': ');
  return corte < 0 ? { numero: label, nombre: '' } : { numero: label.slice(0, corte), nombre: label.slice(corte + 2) };
}

const conEstados = new Set(exported.proofs.filter((p) => p.steps.length > 0).map((p) => p.id));
const teoriaLean = leanGenerado.proofs as unknown as Record<string, { declarations: { steps?: unknown[] }[] }>;
const presentes = (insignias: (string | false | undefined)[]) => insignias.filter((i): i is string => Boolean(i));
const entrada = (clase: ClaseDeEntrada, id: string, route: string, label: string, resumen: string, insignias: (string | false | undefined)[]): EntradaCatalogo =>
  ({ id, route, label, ...partirEtiqueta(label), resumen, insignias: presentes(insignias), clase });

export const CATALOGO: CapituloCatalogo[] = CHAPTERS.map((chapter, i) => {
  const porId = new Map<string, EntradaCatalogo>([
    ...chapter.definitions.map((d) => entrada('definicion', d.id, d.route, d.label, d.resumen, [d.lean && 'Lean', d.figura && 'Figuras'])),
    ...chapter.theory.map((t) => {
      const declaraciones = teoriaLean[t.id]?.declarations;
      return entrada('teoria', t.id, t.route, t.label, t.metodo, [
        declaraciones && 'Lean', declaraciones?.some((d) => d.steps?.length) && 'Estados', enlacesDeTeoria(t.id).length > 0 && 'Texto ↔ Lean',
      ]);
    }),
    // Toda página de prueba muestra el código exportado y las figuras del resultado (PaginaExplorador).
    ...chapter.proofs.map((p) => entrada('prueba', p.id, p.route, theoremLabel(p.id), p.summary, ['Lean', conEstados.has(p.id) && 'Estados', 'Figuras'])),
  ].map((e) => [e.id, e]));
  const entradas = ORDEN_POR_CAPITULO[i].paginas.map((p) => porId.get(p.id)!);
  const clases = CLASES.filter((clase) => entradas.some((e) => e.clase === clase));
  const clase = clases.length === 1 ? clases[0] : 'mixto';
  return { number: chapter.number, heading: chapter.heading, title: chapter.title, ancla: chapter.ancla, descripcion: DESCRIPCIONES[String(chapter.number)],
    grupos: [{ clase, ...GRUPOS[clase], entradas }],
    cuentas: clases.map((c) => `${entradas.filter((e) => e.clase === c).length} ${GRUPOS[c].titulo.toLowerCase()}`).join(' · '),
    total: entradas.length };
});

export const ENTRADAS_DEL_CATALOGO: EntradaCatalogo[] = CATALOGO.flatMap((c) => c.grupos.flatMap((g) => g.entradas));

/** Los dos teoremas principales de la tesis, que el catálogo presenta primero. */
export const DESTACADOS: EntradaCatalogo[] = ['completeness_ND', 'quicksort_correct']
  .map((id) => ENTRADAS_DEL_CATALOGO.find((e) => e.id === id)).filter((e): e is EntradaCatalogo => Boolean(e));
