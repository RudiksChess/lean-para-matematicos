import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import GithubSlugger from 'github-slugger';
import { describe, expect, it } from 'vitest';
import { RUTA } from '../src/data/ruta';
import { GLOSARIO } from '../src/data/glosario';
import { REGLAS } from '../src/data/reglas';
import { ORDEN_DE_LECTURA } from '../src/lib/explorador/orden';
import {
  agrupar, anclaGlosario, bloquesDe, buscar, construirIndice, normalizar, normalizarConMapa, prepararIndice,
  resaltar, seccionesDe, sinCodigo, textoPlano, LIMITE, NIVEL, PAGINAS, TEOREMAS_DESTACADOS, type Entrada,
} from '../src/lib/buscador';

const RAIZ = join(__dirname, '..', 'src', 'content', 'modulos');

/** Lecciones tal como las entrega la colección `modulos`: id «modulo/pagina», descripción y cuerpo sin frontmatter. */
function leerLecciones() {
  const lecciones: { id: string; descripcion: string; cuerpo: string; fuente: string }[] = [];
  for (const modulo of readdirSync(RAIZ)) {
    for (const archivo of readdirSync(join(RAIZ, modulo)).filter((a) => a.endsWith('.mdx'))) {
      const fuente = readFileSync(join(RAIZ, modulo, archivo), 'utf8');
      const m = fuente.match(/^---\n([\s\S]*?)\n---\n?/);
      const descripcion = m?.[1].match(/^descripcion:\s*(.*)$/m)?.[1].trim().replace(/^(['"])(.*)\1$/, '$2') ?? '';
      lecciones.push({ id: `${modulo}/${archivo.replace(/\.mdx$/, '')}`, descripcion, cuerpo: fuente.slice(m?.[0].length ?? 0), fuente });
    }
  }
  return lecciones;
}

const slugger = () => {
  const s = new GithubSlugger();
  return (t: string) => s.slug(t);
};
const LECCIONES = leerLecciones();
const INDICE = construirIndice({
  ruta: RUTA, lecciones: LECCIONES, explorador: ORDEN_DE_LECTURA, glosario: GLOSARIO, reglas: REGLAS,
  slugger, destacados: TEOREMAS_DESTACADOS,
});
const PREPARADO = prepararIndice(INDICE);
const titulos = (consulta: string, indice = PREPARADO) => buscar(indice, consulta).map((r) => r.e.t);

describe('normalización', () => {
  it('ignora tildes y mayúsculas', () => {
    expect(normalizar('Corrección de QUICKSORT')).toBe('correccion de quicksort');
    expect(normalizar('Ñandú')).toBe('nandu');
  });
  it('escribe en ascii los símbolos frecuentes', () => {
    expect(normalizar('β-reducción')).toBe('beta-reduccion');
    expect(normalizar('Cálculo λ')).toBe('calculo lambda');
    expect(normalizar('α-conversión')).toBe('alfa-conversion');
    expect(normalizar('alpha')).toBe('alfa');
    expect(normalizar('A → B')).toBe('a -> b');
    expect(normalizar('¬P')).toBe('negp');
  });
  it('conserva la correspondencia con el texto original', () => {
    const { n, mapa } = normalizarConMapa('La β-reducción');
    expect(n).toBe('la beta-reduccion');
    expect(mapa.slice(3, 7)).toEqual([3, 3, 3, 3]);
    expect(mapa[7]).toBe(4);
    expect(mapa).toHaveLength(n.length);
    const alfa = normalizarConMapa('x alpha y');
    expect(alfa.n).toBe('x alfa y');
    expect(alfa.mapa).toHaveLength(alfa.n.length);
    expect(alfa.mapa[alfa.n.length - 1]).toBe(8);
  });
});

describe('búsqueda y orden', () => {
  const e = (t: string, k: Entrada['k'], s = '', x?: string): Entrada => ({ t, s, u: `/${k}/${t}`, k, ...(x ? { x } : {}) });
  const mini = prepararIndice([
    e('Glosario', 'p', 'Los términos', undefined),
    e('Sustitución', 's', 'Lema 7.23 en contexto'),
    e('Lema 7.2 · Otro lema', 'r', 'Lección A'),
    e('Lema 7.23 · Lema de Sustitución', 'r', 'Lección A'),
    e('La sustitución simultánea', 'l', 'Nivel 1'),
    e('Presustitución', 'l', 'Nivel 1'),
    e('Reducción', 'g', 'Glosario', 'se define por sustitución'),
    e('β-reducción', 'g', 'Glosario', 'la regla de cómputo'),
    e('(R1) introducción de implicación', 'n', 'Regla', '→i intro h'),
    e('Negación ¬', 'g', 'Glosario'),
  ]);
  const t = (q: string) => titulos(q, mini);

  it('el número exacto va primero, también junto a otras palabras', () => {
    expect(t('7.23')[0]).toBe('Lema 7.23 · Lema de Sustitución');
    expect(t('7.2')[0]).toBe('Lema 7.2 · Otro lema');
    expect(t('7.2')).toContain('Lema 7.23 · Lema de Sustitución');
    expect(t('lema 7.23')[0]).toBe('Lema 7.23 · Lema de Sustitución');
    expect(buscar(mini, 'LEMA 7.23')[0].nivel).toBe(NIVEL.numero);
    expect(t('r1')).toEqual(['(R1) introducción de implicación']);
  });
  it('ordena por: empieza, principio de palabra, dentro del título, subtítulo, extra', () => {
    expect(t('sustitucion')).toEqual([
      'Sustitución', // el título empieza
      'La sustitución simultánea', // principio de palabra (Lección antes que Resultado)
      'Lema 7.23 · Lema de Sustitución',
      'Presustitución', // dentro del título
      'Reducción', // texto extra
    ]);
    expect(buscar(mini, 'glosario').map((r) => r.nivel)).toEqual([NIVEL.tituloEmpieza, NIVEL.subtitulo, NIVEL.subtitulo, NIVEL.subtitulo]);
  });
  it('exige todas las palabras, en cualquier campo', () => {
    expect(t('lema sustitucion')).toEqual(['Lema 7.23 · Lema de Sustitución', 'Sustitución']);
    expect(t('lema inexistente')).toEqual([]);
    expect(t('sustitucion nivel')).toEqual(['La sustitución simultánea', 'Presustitución']);
  });
  it('encuentra símbolos escritos en ascii y al revés', () => {
    expect(t('beta')[0]).toBe('β-reducción');
    expect(t('β')[0]).toBe('β-reducción');
    expect(t('BETA reduccion')).toEqual(['β-reducción']);
    expect(t('->i')).toEqual(['(R1) introducción de implicación']);
    expect(t('→i')).toEqual(['(R1) introducción de implicación']);
    expect(t('neg')).toContain('Negación ¬');
    expect(t('no')).toContain('Negación ¬');
    expect(t('¬')).toEqual(['Negación ¬']);
  });
  it('desempata por tipo y luego por posición, y limita el número de resultados', () => {
    const muchos = prepararIndice([
      ...Array.from({ length: 60 }, (_, i) => e(`Tema ${i}`, 'p')),
      e('Tema glosario', 'g'), e('Tema resultado', 'r'), e('Tema lección', 'l'),
    ]);
    const r = buscar(muchos, 'tema');
    expect(r).toHaveLength(LIMITE);
    expect(r.slice(0, 5).map((x) => x.e.t)).toEqual(['Tema lección', 'Tema resultado', 'Tema glosario', 'Tema 0', 'Tema 1']);
  });
  it('agrupa por tipo sin perder el orden', () => {
    const g = agrupar(buscar(mini, 'sustitucion'));
    expect(g.map((x) => x.k)).toEqual(['s', 'l', 'r', 'g']);
    expect(g[1].resultados.map((x) => x.e.t)).toEqual(['La sustitución simultánea', 'Presustitución']);
  });
  it('resalta la parte que coincide, sobre el texto original', () => {
    expect(resaltar('Lema de Sustitución', 'sustit')).toEqual([
      { texto: 'Lema de ', marca: false }, { texto: 'Sustit', marca: true }, { texto: 'ución', marca: false },
    ]);
    expect(resaltar('β-reducción', 'bet red')).toEqual([
      { texto: 'β', marca: true }, { texto: '-', marca: false }, { texto: 'red', marca: true }, { texto: 'ucción', marca: false },
    ]);
    expect(resaltar('Glosario', '')).toEqual([{ texto: 'Glosario', marca: false }]);
    expect(resaltar('Glosario', 'zzz')).toEqual([{ texto: 'Glosario', marca: false }]);
    expect(resaltar('abab', 'ab aba').map((x) => x.texto).join('')).toBe('abab');
  });
});

describe('lectura del MDX', () => {
  it('ignora los bloques de código', () => {
    const mdx = '## Uno\n```lean\n## no es título\n<Lema num="1.1" id="falso">\n```\n## Dos\n';
    expect(sinCodigo(mdx).split('\n')).toHaveLength(mdx.split('\n').length);
    expect(seccionesDe(mdx, slugger()).map((s) => s.titulo)).toEqual(['Uno', 'Dos']);
    expect(bloquesDe(mdx)).toEqual([]);
  });
  it('calcula las anclas como Astro, con sufijos para los títulos repetidos', () => {
    const mdx = '# Título\n## Qué es la β-reducción\n### Resumen\n## Resumen\n## El *lema* de `subst`\n## Conjunción ($\\wedge$)\n';
    expect(seccionesDe(mdx, slugger())).toEqual([
      { titulo: 'Qué es la β-reducción', ancla: 'qué-es-la-β-reducción' },
      { titulo: 'Resumen', ancla: 'resumen-1' },
      { titulo: 'El lema de subst', ancla: 'el-lema-de-subst' },
      { titulo: 'Conjunción (∧)', ancla: undefined },
    ]);
  });
  it('pasa las fórmulas a texto', () => {
    expect(textoPlano('La $\\beta$-reducción y $\\Gamma \\vdash M : \\sigma \\to \\tau$')).toBe('La β-reducción y Γ ⊢ M : σ → τ');
    expect(textoPlano('$\\mathrm{ND}$ y $x_{1}$')).toBe('ND y x_1');
    expect(textoPlano('**Negrita** y [enlace](/ruta)')).toBe('Negrita y enlace');
  });
  it('lee los bloques con las props en cualquier orden y en varias líneas', () => {
    const mdx = [
      '<Lema num="7.23" titulo="Lema de Sustitución" id="lem-subst">', '</Lema>',
      '<Definicion', '  id="def-x"', "  titulo='Con > dentro'", '  num={"7.1"}', '>', '</Definicion>',
      '<Nota titulo="Sin ancla">', '<Teorema id="teo-solo" num="8.2" />', '<Ejemplo>', '<Notable id="no">',
    ].join('\n');
    expect(bloquesDe(mdx)).toEqual([
      { etiqueta: 'Lema', num: '7.23', titulo: 'Lema de Sustitución', id: 'lem-subst' },
      { etiqueta: 'Definición', num: '7.1', titulo: 'Con > dentro', id: 'def-x' },
      { etiqueta: 'Nota', num: undefined, titulo: 'Sin ancla', id: undefined },
      { etiqueta: 'Teorema', num: '8.2', titulo: undefined, id: 'teo-solo' },
      { etiqueta: 'Ejemplo', num: undefined, titulo: undefined, id: undefined },
    ]);
  });
});

describe('índice del sitio', () => {
  const deTipo = (k: Entrada['k']) => INDICE.filter((e) => e.k === k);

  it('tiene una entrada por lección, módulo, página del explorador, término y regla', () => {
    expect(deTipo('l')).toHaveLength(RUTA.flatMap((m) => m.paginas).length);
    expect(deTipo('l')).toHaveLength(LECCIONES.length);
    expect(deTipo('m')).toHaveLength(RUTA.length);
    expect(deTipo('e')).toHaveLength(ORDEN_DE_LECTURA.length);
    expect(deTipo('g')).toHaveLength(GLOSARIO.length);
    expect(deTipo('n')).toHaveLength(REGLAS.length);
    expect(deTipo('p')).toEqual(PAGINAS);
    expect(deTipo('s').length).toBeGreaterThan(100);
    expect(deTipo('r').length).toBeGreaterThan(100);
  });
  it('solo usa las claves cortas y no deja campos vacíos', () => {
    for (const e of INDICE) {
      expect(Object.keys(e).every((c) => ['t', 's', 'u', 'k', 'x', 'd'].includes(c))).toBe(true);
      expect(e.t.trim(), e.u).not.toBe('');
      expect(e.s.trim(), e.u).not.toBe('');
      expect(e.u).toMatch(/^\/[a-z0-9/-]*(#[^\s#]+)?$/);
      expect(e.t).not.toMatch(/[$\\]|\s{2}/);
    }
  });
  it('cada lección apunta a un MDX que existe y lleva su descripción', () => {
    for (const e of deTipo('l')) {
      const m = e.u.match(/^\/modulos\/([a-z0-9-]+)\/([a-z0-9-]+)$/);
      expect(m, e.u).not.toBeNull();
      expect(existsSync(join(RAIZ, m![1], `${m![2]}.mdx`)), e.u).toBe(true);
      expect(e.x, e.u).toBeTruthy();
      expect(e.s).toMatch(/^(Nivel \d+|Preámbulo) · /);
    }
    for (const e of deTipo('m')) expect(existsSync(join(RAIZ, e.u.replace('/modulos/', ''))), e.u).toBe(true);
  });
  it('cada resultado y cada sección apuntan a una lección del índice', () => {
    const lecciones = new Set(deTipo('l').map((e) => e.u));
    for (const e of [...deTipo('r'), ...deTipo('s')]) expect(lecciones.has(e.u.split('#')[0]), e.u).toBe(true);
  });
  it('el ancla de cada resultado existe en su MDX y es única en la página', () => {
    const fuentes = new Map(LECCIONES.map((l) => [`/modulos/${l.id}`, l.fuente]));
    const vistos = new Set<string>();
    for (const e of deTipo('r')) {
      const [pagina, id] = e.u.split('#');
      expect(id, e.u).toBeTruthy();
      expect(fuentes.get(pagina)!.split(`id="${id}"`).length - 1, e.u).toBe(1);
      expect(vistos.has(e.u), e.u).toBe(false);
      vistos.add(e.u);
    }
  });
  it('no se escapa ningún bloque con id', () => {
    const conId = LECCIONES.reduce(
      (n, l) => n + (sinCodigo(l.cuerpo).match(/<(Definicion|Teorema|Lema|Proposicion|Corolario|Ejemplo|Nota)\b[^>]*\bid=/g)?.length ?? 0), 0);
    expect(deTipo('r')).toHaveLength(conId);
  });
  it('las secciones tienen anclas únicas por página', () => {
    const urls = deTipo('s').map((e) => e.u);
    expect(urls.every((u) => /#.+/.test(u))).toBe(true);
    expect(new Set(urls).size).toBe(urls.length);
  });
  it('las páginas del explorador, el glosario y las reglas tienen URL bien formadas', () => {
    for (const e of deTipo('e')) {
      expect(e.u).toMatch(/^\/explorador\/[a-z0-9-]+$/);
      expect(e.s).toMatch(/^Explorador · (Capítulo \d+|Apéndice A)$/);
    }
    expect(new Set(deTipo('e').map((e) => e.u)).size).toBe(ORDEN_DE_LECTURA.length);
    for (const e of deTipo('g')) expect(e.u).toMatch(/^\/glosario#[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(new Set(deTipo('g').map((e) => e.u)).size).toBe(GLOSARIO.length);
    expect(anclaGlosario('Correspondencia de Curry–Howard')).toBe('correspondencia-de-curry-howard');
    expect(deTipo('n').map((e) => e.u)).toEqual(REGLAS.map((r) => `/reglas#${r.tag}`));
    expect(deTipo('n')[0].t).toBe('(R1) introducción de implicación');
  });
  it('las páginas fijas existen', () => {
    const pages = join(__dirname, '..', 'src', 'pages');
    for (const e of PAGINAS.filter((p) => !p.u.startsWith('/modulos/'))) {
      const nombre = e.u === '/' ? 'index' : e.u.slice(1);
      expect(existsSync(join(pages, `${nombre}.astro`)) || existsSync(join(pages, nombre, 'index.astro')), e.u).toBe(true);
    }
  });
  it('la lista inicial trae las páginas fijas, «Empieza aquí» y los dos teoremas principales', () => {
    const inicial = buscar(PREPARADO, '  ').map((r) => r.e);
    expect(inicial[0].t).toBe('Empieza aquí');
    expect(inicial[0].u).toBe(`/modulos/${RUTA[0].slug}/${RUTA[0].paginas[0].slug}`);
    expect(inicial.filter((e) => e.k === 'p')).toHaveLength(PAGINAS.length);
    expect(inicial.filter((e) => e.k === 'e').map((e) => e.u)).toEqual(TEOREMAS_DESTACADOS.map((r) => `/explorador/${r}`));
  });
  it('encuentra lo que un lector escribiría', () => {
    expect(titulos('7.23')[0]).toMatch(/^Lema 7\.23\b/);
    expect(titulos('lema 7.23')[0]).toMatch(/^Lema 7\.23\b/);
    expect(titulos('12.12')[0]).toMatch(/12\.12/);
    expect(titulos('glosario')[0]).toBe('Glosario');
    expect(titulos('curry howard').length).toBeGreaterThan(0);
    expect(titulos('quicksort').length).toBeGreaterThan(3);
    expect(titulos('r17')[0]).toMatch(/^\(R17\)/);
    expect(titulos('beta').some((t) => t.includes('β'))).toBe(true);
    expect(titulos('xyzzy')).toEqual([]);
  });
});

describe('guía de notación en el índice', () => {
  it('cada símbolo de la guía tiene un ancla única y nombre en texto plano', async () => {
    const { NOTACION, TORNIQUETES } = await import('../src/data/notacion');
    const entradas = NOTACION.flatMap((f) => f.simbolos);
    const ids = [...NOTACION.map((f) => f.id), ...entradas.map((s) => s.id)];
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of entradas) {
      expect(s.nombre, s.id).not.toMatch(/\\|\$/);
      expect(s.lectura.length, s.id).toBeGreaterThan(0);
      if (s.donde) expect(s.donde.href, s.id).toMatch(/^\//);
    }
    // El mapa de torniquetes enlaza con entradas que existen.
    for (const t of TORNIQUETES) expect(entradas.some((s) => s.id === t.ancla), t.ancla).toBe(true);
  });
});
