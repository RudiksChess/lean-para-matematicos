#!/usr/bin/env node
/**
 * Verifica la integridad de las referencias internas del contenido MDX:
 *  - todo <Ref a="ID" …/> apunta a un id="ID" existente (misma página si no
 *    lleva `pagina`, o en la página indicada por `pagina`);
 *  - todo <Cita clave="K"/> existe en src/data/referencias.ts;
 *  - todo <Glosa termino="T"> existe en src/data/glosario.ts.
 * Falla (exit 1) si hay referencias rotas: el build no publica enlaces muertos.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const RAIZ = new URL('..', import.meta.url).pathname;
const DIR_CONTENIDO = join(RAIZ, 'src/content/modulos');

function archivosMdx(dir) {
  const resultado = [];
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) resultado.push(...archivosMdx(ruta));
    else if (nombre.endsWith('.mdx')) resultado.push(ruta);
  }
  return resultado;
}

// --- recolectar ids definidos, por página ---
const paginas = new Map(); // rutaPagina -> Set(ids)
const archivos = archivosMdx(DIR_CONTENIDO);
for (const archivo of archivos) {
  const texto = readFileSync(archivo, 'utf8');
  const ids = new Set([...texto.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  // ruta de página: src/content/modulos/<mod>/<pag>.mdx -> /modulos/<mod>/<pag>
  const rel = relative(DIR_CONTENIDO, archivo).replace(/\.mdx$/, '');
  paginas.set(`/modulos/${rel}`, ids);
}
const todosLosIds = new Set([...paginas.values()].flatMap((s) => [...s]));

// --- claves de citas y términos de glosario ---
const refsTs = readFileSync(join(RAIZ, 'src/data/referencias.ts'), 'utf8');
const clavesCitas = new Set([...refsTs.matchAll(/clave:\s*'([^']+)'/g)].map((m) => m[1]));
const glosarioTs = readFileSync(join(RAIZ, 'src/data/glosario.ts'), 'utf8');
const terminos = new Set(
  [...glosarioTs.matchAll(/termino:\s*'([^']+)'/g)].map((m) => m[1].toLowerCase()),
);

// --- verificar usos ---
const errores = [];
for (const archivo of archivos) {
  const texto = readFileSync(archivo, 'utf8');
  const rel = relative(RAIZ, archivo);

  for (const m of texto.matchAll(/<Ref\s+([^>]*)\/?>/g)) {
    const attrs = m[1];
    const a = attrs.match(/\ba="([^"]+)"/)?.[1];
    const pagina = attrs.match(/\bpagina="([^"]+)"/)?.[1];
    if (!a) {
      errores.push(`${rel}: <Ref> sin atributo a=`);
      continue;
    }
    if (pagina) {
      const ids = paginas.get(pagina);
      if (!ids) errores.push(`${rel}: <Ref a="${a}"> apunta a página inexistente ${pagina}`);
      else if (!ids.has(a)) errores.push(`${rel}: <Ref a="${a}"> no existe en ${pagina}`);
    } else {
      const propios = new Set(
        [...texto.matchAll(/\bid="([^"]+)"/g)].map((x) => x[1]),
      );
      if (!propios.has(a) && !todosLosIds.has(a))
        errores.push(`${rel}: <Ref a="${a}"> no existe en ninguna página`);
      else if (!propios.has(a))
        errores.push(`${rel}: <Ref a="${a}"> es de otra página; añade pagina="/modulos/…"`);
    }
  }

  for (const m of texto.matchAll(/<Cita\s+[^>]*clave="([^"]+)"/g)) {
    if (!clavesCitas.has(m[1])) errores.push(`${rel}: <Cita clave="${m[1]}"> no está en referencias.ts`);
  }

  for (const m of texto.matchAll(/<Glosa\s+[^>]*termino="([^"]+)"/g)) {
    if (!terminos.has(m[1].toLowerCase()))
      errores.push(`${rel}: <Glosa termino="${m[1]}"> no está en glosario.ts`);
  }
}

if (errores.length > 0) {
  console.error(`✗ ${errores.length} referencia(s) rota(s):`);
  for (const e of errores) console.error('  - ' + e);
  process.exit(1);
}
console.log(`✓ Referencias íntegras (${archivos.length} páginas MDX revisadas).`);
