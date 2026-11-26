/**
 * Buscador del sitio: construcción del índice y búsqueda.
 *
 * Este módulo es puro (no importa datos ni APIs de Astro) porque lo usan tres
 * consumidores distintos: el endpoint `/buscar.json` (que le pasa los datos del
 * sitio), el script del diálogo `Buscador.astro` (que solo necesita la parte de
 * búsqueda, en el navegador) y las pruebas unitarias.
 */

/* ---------- Tipos del índice ---------- */

/** Código corto del tipo de destino (el JSON se mantiene compacto). */
export type Tipo = 'l' | 'r' | 'e' | 's' | 'g' | 'n' | 'm' | 'p';

export interface Entrada {
  /** Título. */
  t: string;
  /** Subtítulo o contexto. */
  s: string;
  /** URL del sitio (con ancla si corresponde). */
  u: string;
  /** Tipo de destino. */
  k: Tipo;
  /** Texto extra que solo sirve para buscar (no se muestra). */
  x?: string;
  /** 1 si la entrada aparece en la lista inicial, con la consulta vacía. */
  d?: 1;
}

export const TIPOS: Record<Tipo, { nombre: string; plural: string }> = {
  l: { nombre: 'Lección', plural: 'Lecciones' },
  r: { nombre: 'Resultado', plural: 'Resultados numerados' },
  e: { nombre: 'Explorador', plural: 'Explorador de pruebas' },
  s: { nombre: 'Sección', plural: 'Secciones' },
  g: { nombre: 'Glosario', plural: 'Glosario' },
  n: { nombre: 'Regla', plural: 'Reglas' },
  m: { nombre: 'Módulo', plural: 'Módulos' },
  p: { nombre: 'Página', plural: 'Páginas' },
};

/** Orden de desempate entre tipos. */
export const ORDEN_TIPOS: Tipo[] = ['l', 'r', 'e', 's', 'g', 'n', 'm', 'p'];

/* ---------- Normalización ---------- */

/** Símbolos que se pueden escribir en ascii. Se aplican al texto y a la consulta. */
const SIMBOLOS: Record<string, string> = {
  β: 'beta',
  λ: 'lambda',
  α: 'alfa',
  '→': '->',
  '¬': 'neg',
};

/** Palabras de la consulta que además se prueban con otra grafía. */
const SINONIMOS: Record<string, string[]> = {
  no: ['neg'],
  not: ['neg'],
};

const DIACRITICOS = /[̀-ͯ]/g;

/**
 * Texto sin tildes, en minúsculas y con los símbolos de `SIMBOLOS` escritos en
 * ascii. `mapa[i]` es la posición, en el texto original, del carácter del que
 * procede el carácter `i` del texto normalizado (sirve para resaltar).
 */
export function normalizarConMapa(texto: string): { n: string; mapa: number[] } {
  let n = '';
  const mapa: number[] = [];
  let i = 0;
  for (const ch of texto) {
    const minuscula = ch.toLowerCase();
    const salida = SIMBOLOS[minuscula] ?? minuscula.normalize('NFD').replace(DIACRITICOS, '');
    for (let j = 0; j < salida.length; j++) mapa.push(i);
    n += salida;
    i += ch.length;
  }
  // «alpha» y «alfa» son la misma palabra.
  for (let p = n.indexOf('alpha'); p !== -1; p = n.indexOf('alpha', p + 4)) {
    n = `${n.slice(0, p + 2)}f${n.slice(p + 4)}`;
    mapa.splice(p + 3, 1);
  }
  return { n, mapa };
}

export function normalizar(texto: string): string {
  return normalizarConMapa(texto).n;
}

/** Palabras de una consulta, ya normalizadas. */
export function palabrasDe(consulta: string): string[] {
  return normalizar(consulta).split(/\s+/).filter(Boolean);
}

/* ---------- Búsqueda ---------- */

/** Niveles de coincidencia, de mejor a peor. */
export const NIVEL = {
  numero: 0,
  tituloEmpieza: 1,
  tituloPalabra: 2,
  tituloContiene: 3,
  subtitulo: 4,
  extra: 5,
} as const;

export interface EntradaPreparada {
  e: Entrada;
  /** Posición en el índice. */
  i: number;
  t: string;
  s: string;
  x: string;
  /** Número del resultado («7.23», «a.1») o etiqueta de la regla («r1»), si el título lo lleva. */
  num?: string;
}

const NUMERO = /(?:^|[^a-z0-9.])((?:\d+|a)\.\d+|r\d+)(?![a-z0-9]|\.\d)/;

export function prepararIndice(entradas: Entrada[]): EntradaPreparada[] {
  return entradas.map((e, i) => {
    const t = normalizar(e.t);
    return { e, i, t, s: normalizar(e.s), x: e.x ? normalizar(e.x) : '', num: t.match(NUMERO)?.[1] };
  });
}

const esAlfanumerico = (c: string | undefined) => c !== undefined && /[a-z0-9]/.test(c);

/** Mejor aparición de `palabra` en `campo`: 0 al principio, 1 a principio de palabra, 2 dentro; -1 si no está. */
function aparicion(campo: string, palabra: string): { clase: number; pos: number } {
  let mejor = { clase: -1, pos: -1 };
  for (let p = campo.indexOf(palabra); p !== -1; p = campo.indexOf(palabra, p + 1)) {
    if (p === 0) return { clase: 0, pos: 0 };
    if (!esAlfanumerico(campo[p - 1])) {
      if (mejor.clase !== 1) mejor = { clase: 1, pos: p };
    } else if (mejor.clase === -1) mejor = { clase: 2, pos: p };
  }
  return mejor;
}

const variantes = (palabra: string) => [palabra, ...(SINONIMOS[palabra] ?? [])];

/** Nivel de la mejor coincidencia de una palabra en una entrada, o -1 si no coincide. */
function nivelDePalabra(p: EntradaPreparada, palabra: string): number {
  let mejor = -1;
  const mejora = (nivel: number) => {
    if (mejor === -1 || nivel < mejor) mejor = nivel;
  };
  for (const v of variantes(palabra)) {
    if (p.num !== undefined && p.num === v) mejora(NIVEL.numero);
    const enTitulo = aparicion(p.t, v).clase;
    if (enTitulo !== -1) mejora(NIVEL.tituloEmpieza + enTitulo);
    else if (p.s.includes(v)) mejora(NIVEL.subtitulo);
    else if (p.x.includes(v)) mejora(NIVEL.extra);
  }
  return mejor;
}

export interface Resultado {
  e: Entrada;
  /** Nivel de la coincidencia (véase `NIVEL`). */
  nivel: number;
}

export const LIMITE = 40;

/** Entradas de la lista inicial (consulta vacía), en el orden del índice. */
export function sugerencias(indice: EntradaPreparada[]): Resultado[] {
  return indice.filter((p) => p.e.d === 1).map((p) => ({ e: p.e, nivel: NIVEL.tituloEmpieza }));
}

/**
 * Busca `consulta` en el índice. Todas las palabras deben aparecer en el
 * título, el subtítulo o el texto extra. Orden: número exacto; el título
 * empieza por la palabra; principio de palabra en el título; dentro del
 * título; subtítulo; texto extra. Con varias palabras cuenta la peor y, a
 * igualdad, la suma. Desempate estable por tipo y por posición en el índice.
 */
export function buscar(indice: EntradaPreparada[], consulta: string, limite = LIMITE): Resultado[] {
  const palabras = palabrasDe(consulta);
  if (palabras.length === 0) return sugerencias(indice).slice(0, limite);

  const hallados: { p: EntradaPreparada; nivel: number; suma: number }[] = [];
  for (const p of indice) {
    let peor = 0;
    let suma = 0;
    let conNumero = false;
    let coincide = true;
    for (const palabra of palabras) {
      const nivel = nivelDePalabra(p, palabra);
      if (nivel === -1) {
        coincide = false;
        break;
      }
      if (nivel === NIVEL.numero) conNumero = true;
      if (nivel > peor) peor = nivel;
      suma += nivel;
    }
    if (coincide) hallados.push({ p, nivel: conNumero ? NIVEL.numero : peor, suma });
  }
  hallados.sort(
    (a, b) =>
      a.nivel - b.nivel ||
      a.suma - b.suma ||
      ORDEN_TIPOS.indexOf(a.p.e.k) - ORDEN_TIPOS.indexOf(b.p.e.k) ||
      a.p.i - b.p.i,
  );
  return hallados.slice(0, limite).map(({ p, nivel }) => ({ e: p.e, nivel }));
}

export interface Grupo {
  k: Tipo;
  resultados: Resultado[];
}

/** Agrupa por tipo sin alterar el orden: los grupos salen en el orden de su mejor resultado. */
export function agrupar(resultados: Resultado[]): Grupo[] {
  const grupos: Grupo[] = [];
  for (const r of resultados) {
    let grupo = grupos.find((g) => g.k === r.e.k);
    if (!grupo) grupos.push((grupo = { k: r.e.k, resultados: [] }));
    grupo.resultados.push(r);
  }
  return grupos;
}

export interface Tramo {
  texto: string;
  marca: boolean;
}

/** Parte `texto` en tramos, marcando lo que coincide con las palabras de la consulta. */
export function resaltar(texto: string, consulta: string): Tramo[] {
  const { n, mapa } = normalizarConMapa(texto);
  const rangos: [number, number][] = [];
  for (const palabra of palabrasDe(consulta)) {
    for (const v of variantes(palabra)) {
      const { pos } = aparicion(n, v);
      if (pos === -1) continue;
      const ultimo = mapa[pos + v.length - 1];
      const fin = ultimo + String.fromCodePoint(texto.codePointAt(ultimo)!).length;
      rangos.push([mapa[pos], fin]);
      break;
    }
  }
  rangos.sort((a, b) => a[0] - b[0]);
  const tramos: Tramo[] = [];
  let cursor = 0;
  for (const [inicio, fin] of rangos) {
    if (fin <= cursor) continue;
    const desde = Math.max(inicio, cursor);
    if (desde > cursor) tramos.push({ texto: texto.slice(cursor, desde), marca: false });
    const previo = tramos[tramos.length - 1];
    if (previo?.marca) previo.texto += texto.slice(desde, fin);
    else tramos.push({ texto: texto.slice(desde, fin), marca: true });
    cursor = fin;
  }
  if (cursor < texto.length) tramos.push({ texto: texto.slice(cursor), marca: false });
  return tramos;
}

/* ---------- Lectura de la fuente MDX ---------- */

/** Sustituye los bloques de código cercados por líneas vacías (conserva el número de líneas). */
export function sinCodigo(mdx: string): string {
  const lineas = mdx.split('\n');
  let cerca: string | null = null;
  return lineas
    .map((linea) => {
      const m = linea.match(/^\s*(`{3,}|~{3,})/);
      if (cerca === null) {
        if (m) {
          cerca = m[1];
          return '';
        }
        return linea;
      }
      if (m && m[1][0] === cerca[0] && m[1].length >= cerca.length && linea.trim() === m[1]) cerca = null;
      return '';
    })
    .join('\n');
}

const TEX: Record<string, string> = {
  alpha: 'α', beta: 'β', lambda: 'λ', eta: 'η', sigma: 'σ', tau: 'τ', varphi: 'φ', phi: 'φ', psi: 'ψ', Gamma: 'Γ', Delta: 'Δ', Pi: 'Π', Sigma: 'Σ',
  to: '→', rightarrow: '→', Rightarrow: '⇒', neg: '¬', wedge: '∧', land: '∧', vee: '∨', lor: '∨',
  mathrm: '', mathit: '', mathbf: '', mathsf: '', mathtt: '', text: '', operatorname: '',
  bot: '⊥', top: '⊤', vdash: '⊢', models: '⊨', forall: '∀', exists: '∃', leftrightarrow: '↔',
};

/** Texto legible de un encabezado o título: sin énfasis de Markdown y con las fórmulas en texto plano. */
export function textoPlano(markdown: string): string {
  return markdown
    .replace(/\$([^$]*)\$/g, (_, tex: string) =>
      tex
        .replace(/\\([A-Za-z]+)/g, (_m, nombre: string) => TEX[nombre] ?? nombre)
        .replace(/\\(.)/g, '$1')
        .replace(/[{}]/g, ''),
    )
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/(^|[^\w*])[*_]([^*_]+)[*_](?![\w*])/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface SeccionMdx {
  titulo: string;
  /** Ancla del encabezado, o `undefined` si no se puede reproducir la que genera Astro (encabezados con fórmulas). */
  ancla?: string;
}

/**
 * Encabezados `##` de una lección. `slug` debe ser un slugger nuevo
 * (github-slugger, el que usa Astro): se le pasan todos los encabezados de la
 * página, en orden, para reproducir los sufijos de los títulos repetidos.
 */
export function seccionesDe(mdx: string, slug: (texto: string) => string): SeccionMdx[] {
  const secciones: SeccionMdx[] = [];
  for (const linea of sinCodigo(mdx).split('\n')) {
    const m = linea.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (!m) continue;
    const conFormula = m[2].includes('$');
    const titulo = textoPlano(m[2]);
    const ancla = slug(titulo);
    if (m[1].length === 2) secciones.push({ titulo, ancla: conFormula ? undefined : ancla });
  }
  return secciones;
}

export const BLOQUES = {
  Definicion: 'Definición',
  Teorema: 'Teorema',
  Lema: 'Lema',
  Proposicion: 'Proposición',
  Corolario: 'Corolario',
  Ejemplo: 'Ejemplo',
  Nota: 'Nota',
} as const;

export interface BloqueMdx {
  etiqueta: string;
  num?: string;
  titulo?: string;
  id?: string;
}

const ATRIBUTO = String.raw`[A-Za-z_][\w-]*\s*=\s*(?:"[^"]*"|'[^']*'|\{[^{}]*\})`;
const BLOQUE = new RegExp(String.raw`<(${Object.keys(BLOQUES).join('|')})((?:\s+${ATRIBUTO})*)\s*/?>`, 'g');

/** Bloques numerados (`<Lema num="7.23" titulo="…" id="…">`) de una lección, en orden. */
export function bloquesDe(mdx: string): BloqueMdx[] {
  const bloques: BloqueMdx[] = [];
  for (const m of sinCodigo(mdx).matchAll(BLOQUE)) {
    const props: Record<string, string> = {};
    for (const a of m[2].matchAll(/([A-Za-z_][\w-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*(?:"([^"]*)"|'([^']*)'|`([^`]*)`)\s*\})/g)) {
      props[a[1]] = (a[2] ?? a[3] ?? a[4] ?? a[5] ?? a[6] ?? '').replace(/\s+/g, ' ').trim();
    }
    bloques.push({
      etiqueta: BLOQUES[m[1] as keyof typeof BLOQUES],
      num: props.num || undefined,
      titulo: props.titulo || undefined,
      id: props.id || undefined,
    });
  }
  return bloques;
}

/* ---------- Construcción del índice ---------- */

/** Ancla de un término del glosario: la misma que calcula `src/pages/glosario.astro`. */
export function anclaGlosario(termino: string): string {
  return termino
    .toLowerCase()
    .normalize('NFD')
    .replace(DIACRITICOS, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export interface FuentesIndice {
  ruta: {
    slug: string;
    nivel: number;
    etiqueta?: string;
    titulo: string;
    descripcion?: string;
    disponible?: boolean;
    paginas: { slug: string; titulo: string }[];
  }[];
  /** Lecciones de la colección `modulos`: `id` es «modulo/pagina». */
  lecciones: { id: string; descripcion: string; cuerpo: string }[];
  explorador: { route: string; label: string; heading: string }[];
  glosario: { termino: string; definicion: string }[];
  /** Entradas de la guía de notación (`/simbolos`): nombre, ancla, lectura y familia. */
  notacion?: { id: string; nombre: string; lectura: string; familia: string }[];
  reglas: { tag: string; nombre: string; corto: string; grupo?: string; lean?: string }[];
  /** Fábrica de sluggers (uno por página). */
  slugger: () => (texto: string) => string;
  /** Rutas del explorador que aparecen en la lista inicial. */
  destacados?: string[];
}

/** Páginas fijas del sitio. Las marcadas con `d` forman la lista inicial. */
export const PAGINAS: Entrada[] = [
  { t: 'Empieza aquí', s: 'La primera lección: Lean desde cero', u: '/modulos/preambulo/01-expresiones', k: 'p', x: 'comenzar empezar principio primera leccion', d: 1 },
  { t: 'Ruta', s: 'Todos los módulos y lecciones, en orden', u: '/ruta', k: 'p', x: 'modulos lecciones niveles temario indice', d: 1 },
  { t: 'Explorador de pruebas', s: 'Las demostraciones de la tesis, paso a paso junto a Lean', u: '/explorador', k: 'p', x: 'demostraciones teoremas pruebas', d: 1 },
  { t: 'Guía de Lean', s: 'El lenguaje, de consulta rápida', u: '/guia-lean', k: 'p', x: 'tacticas sintaxis referencia', d: 1 },
  { t: 'Quicksort, paso a paso', s: 'Laboratorio: el algoritmo decisión por decisión, y sus límites', u: '/quicksort', k: 'p', x: 'laboratorio animacion pivote particion ordenar limites limitaciones complejidad estabilidad', d: 1 },
  { t: 'Reglas (R1)–(R17)', s: 'Las reglas con que se escriben las demostraciones', u: '/reglas', k: 'p', x: 'inferencia deduccion', d: 1 },
  { t: 'Glosario', s: 'Los términos técnicos, en una línea', u: '/glosario', k: 'p', x: 'terminos definiciones vocabulario', d: 1 },
  { t: 'Símbolos y notación', s: 'Los torniquetes y demás símbolos, con ejemplos', u: '/simbolos', k: 'p', x: 'notacion simbolos torniquete unicode', d: 1 },
  { t: 'Referencias', s: 'La bibliografía citada', u: '/referencias', k: 'p', x: 'bibliografia libros articulos citas', d: 1 },
  { t: 'Sobre la tesis', s: 'El origen de esta guía', u: '/sobre-la-tesis', k: 'p', x: 'autor pdf documento', d: 1 },
  { t: 'Inicio', s: 'La portada del sitio', u: '/', k: 'p', x: 'portada principal home', d: 1 },
];

/** Rutas del explorador de los dos teoremas principales de la tesis (lista inicial). */
export const TEOREMAS_DESTACADOS = ['completitud-nd', 'correccion-quicksort'];

export function construirIndice(f: FuentesIndice): Entrada[] {
  const lecciones: Entrada[] = [];
  const modulos: Entrada[] = [];
  const secciones: Entrada[] = [];
  const resultados: Entrada[] = [];
  const porId = new Map(f.lecciones.map((l) => [l.id, l]));

  for (const modulo of f.ruta) {
    if (modulo.disponible === false) continue;
    const etiqueta = modulo.etiqueta ?? `Nivel ${modulo.nivel}`;
    const entradaModulo: Entrada = { t: modulo.titulo, s: `Módulo · ${etiqueta}`, u: `/modulos/${modulo.slug}`, k: 'm' };
    if (modulo.descripcion) entradaModulo.x = modulo.descripcion;
    modulos.push(entradaModulo);

    for (const pagina of modulo.paginas) {
      const u = `/modulos/${modulo.slug}/${pagina.slug}`;
      const fuente = porId.get(`${modulo.slug}/${pagina.slug}`);
      const leccion: Entrada = { t: pagina.titulo, s: `${etiqueta} · ${modulo.titulo}`, u, k: 'l' };
      if (fuente?.descripcion) leccion.x = fuente.descripcion;
      lecciones.push(leccion);
      if (!fuente) continue;

      for (const seccion of seccionesDe(fuente.cuerpo, f.slugger())) {
        secciones.push({ t: seccion.titulo, s: pagina.titulo, u: seccion.ancla ? `${u}#${seccion.ancla}` : u, k: 's' });
      }
      for (const bloque of bloquesDe(fuente.cuerpo)) {
        if (!bloque.id || (!bloque.num && !bloque.titulo)) continue;
        const rotulo = bloque.num ? `${bloque.etiqueta} ${bloque.num}` : bloque.etiqueta;
        resultados.push({ t: bloque.titulo ? `${rotulo} · ${bloque.titulo}` : rotulo, s: pagina.titulo, u: `${u}#${bloque.id}`, k: 'r' });
      }
    }
  }

  const destacados = new Set(f.destacados ?? []);
  const explorador = f.explorador.map((p): Entrada => {
    const e: Entrada = { t: p.label, s: `Explorador · ${p.heading}`, u: `/explorador/${p.route}`, k: 'e' };
    if (destacados.has(p.route)) e.d = 1;
    return e;
  });
  const glosario = f.glosario.map(
    (g): Entrada => ({ t: g.termino, s: 'Glosario', u: `/glosario#${anclaGlosario(g.termino)}`, k: 'g', x: g.definicion }),
  );
  const reglas = f.reglas.map(
    (r): Entrada => ({
      t: `(${r.tag}) ${r.nombre}`,
      s: r.grupo ? `Regla · ${r.grupo}` : 'Regla',
      u: `/reglas#${r.tag}`,
      k: 'n',
      x: [r.corto, r.lean].filter(Boolean).join(' '),
    }),
  );

  // Los símbolos comparten grupo con el glosario: son vocabulario de consulta.
  const notacion = (f.notacion ?? []).map(
    (n): Entrada => ({ t: n.nombre, s: `Símbolos y notación · ${n.familia}`, u: `/simbolos#${n.id}`, k: 'g', x: n.lectura }),
  );
  return [...PAGINAS, ...lecciones, ...resultados, ...explorador, ...secciones, ...glosario, ...notacion, ...reglas, ...modulos];
}
