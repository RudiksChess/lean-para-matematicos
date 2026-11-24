/**
 * Orden de lectura de las páginas del explorador: el de la tesis. Dentro de
 * cada capítulo (7, 8, 9, 11, 12, A), las definiciones, los preliminares y las
 * pruebas se intercalan según la línea del archivo TeX donde aparecen, de modo
 * que «Siguiente» nunca salta un resultado: tras la Definición 11.8 viene el
 * Lema 11.9, no la siguiente definición.
 *
 * Solo se usa al generar el sitio: importa los JSON exportados, así que no
 * debe importarse desde una isla React.
 */
import { CHAPTERS, theoremLabel } from './menu';
import type { ThesisChapter } from '../../data/explorador/pilotos';
import definicionesTeX from '../../data/explorador/generated/thesis-definitions.json' with { type: 'json' };
import pruebasTeX from '../../data/explorador/generated/thesis-proofs.json' with { type: 'json' };
import teoriaTeX from '../../data/explorador/generated/thesis-theory.json' with { type: 'json' };

export type ClaseDePagina = 'definicion' | 'teoria' | 'prueba';
export interface PaginaDelOrden { id: string; route: string; label: string; clase: ClaseDePagina; heading: string; /** Ancla del capítulo en el catálogo. */ ancla: string }
export interface CapituloDelOrden { number: ThesisChapter; paginas: PaginaDelOrden[] }

type ConLinea = Record<string, { startLine: number } | undefined>;
const LINEAS: Record<ClaseDePagina, ConLinea> = {
  definicion: definicionesTeX.entries as unknown as ConLinea,
  prueba: pruebasTeX.proofs as unknown as ConLinea,
  teoria: teoriaTeX.proofs as unknown as ConLinea,
};
/** Línea del TeX de la tesis donde empieza la página; cada capítulo sale de un solo archivo. */
function lineaEnLaTesis(clase: ClaseDePagina, id: string): number {
  const linea = LINEAS[clase][id]?.startLine;
  if (typeof linea !== 'number') throw new Error(`El explorador no conoce la posición de «${id}» en la tesis: falta en los datos importados.`);
  return linea;
}

export const ORDEN_POR_CAPITULO: CapituloDelOrden[] = CHAPTERS.map(chapter => {
  const pagina = (clase: ClaseDePagina, id: string, route: string, label: string) =>
    ({ id, route, label, clase, heading: chapter.heading, ancla: chapter.ancla, linea: lineaEnLaTesis(clase, id) });
  const paginas = [
    ...chapter.definitions.map(d => pagina('definicion', d.id, d.route, d.label)),
    ...chapter.theory.map(t => pagina('teoria', t.id, t.route, t.label)),
    ...chapter.proofs.map(p => pagina('prueba', p.id, p.route, theoremLabel(p.id))),
  ];
  // La ordenación es estable: dos páginas del mismo resultado (misma línea) conservan su orden.
  return { number: chapter.number, paginas: paginas.sort((a, b) => a.linea - b.linea).map(({ linea: _linea, ...p }) => p) };
});

export const ORDEN_DE_LECTURA: PaginaDelOrden[] = ORDEN_POR_CAPITULO.flatMap(c => c.paginas);

/** Página anterior y siguiente de `id` en el orden de lectura, con su posición y el capítulo (rótulo y ancla en el catálogo). */
export function vecinosDeLectura(id: string): { anterior?: PaginaDelOrden; siguiente?: PaginaDelOrden; posicion: number; total: number; heading?: string; ancla?: string } {
  const index = ORDEN_DE_LECTURA.findIndex(p => p.id === id);
  return { anterior: ORDEN_DE_LECTURA[index - 1], siguiente: ORDEN_DE_LECTURA[index + 1], posicion: index + 1, total: ORDEN_DE_LECTURA.length, heading: ORDEN_DE_LECTURA[index]?.heading, ancla: ORDEN_DE_LECTURA[index]?.ancla };
}
