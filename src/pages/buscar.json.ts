/**
 * Índice del buscador del sitio (`/buscar.json`), generado al construir.
 * Lo descarga `Buscador.astro` la primera vez que se abre el diálogo.
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import GithubSlugger from 'github-slugger';
import { RUTA } from '../data/ruta';
import { GLOSARIO } from '../data/glosario';
import { NOTACION } from '../data/notacion';
import { REGLAS } from '../data/reglas';
import { ORDEN_DE_LECTURA } from '../lib/explorador/orden';
import { construirIndice, TEOREMAS_DESTACADOS } from '../lib/buscador';

export const prerender = true;

export const GET: APIRoute = async () => {
  const lecciones = await getCollection('modulos');
  const indice = construirIndice({
    ruta: RUTA,
    lecciones: lecciones.map((l) => ({ id: l.id, descripcion: l.data.descripcion, cuerpo: l.body ?? '' })),
    explorador: ORDEN_DE_LECTURA,
    glosario: GLOSARIO,
    notacion: NOTACION.flatMap((f) => f.simbolos.map((n) => ({ id: n.id, nombre: n.nombre, lectura: `${n.lectura}. ${n.seLee}`, familia: f.titulo }))),
    reglas: REGLAS,
    // El mismo slugger que usa Astro para las anclas de los encabezados; uno nuevo por página.
    slugger: () => {
      const slugger = new GithubSlugger();
      return (texto) => slugger.slug(texto);
    },
    destacados: TEOREMAS_DESTACADOS,
  });
  return new Response(JSON.stringify(indice), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
