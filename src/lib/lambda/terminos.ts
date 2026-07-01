/**
 * Términos del cálculo lambda no tipado, siguiendo las definiciones del
 * capítulo «Teoría de tipos y cálculo lambda» de la tesis.
 */

export type Termino =
  | { tipo: 'var'; nombre: string }
  | { tipo: 'abs'; parametro: string; cuerpo: Termino }
  | { tipo: 'app'; funcion: Termino; argumento: Termino };

export const v = (nombre: string): Termino => ({ tipo: 'var', nombre });
export const abs = (parametro: string, cuerpo: Termino): Termino => ({
  tipo: 'abs',
  parametro,
  cuerpo,
});
export const app = (funcion: Termino, argumento: Termino): Termino => ({
  tipo: 'app',
  funcion,
  argumento,
});

/** FV(M): variables libres (Definición de la tesis). */
export function variablesLibres(m: Termino): Set<string> {
  switch (m.tipo) {
    case 'var':
      return new Set([m.nombre]);
    case 'app': {
      const s = variablesLibres(m.funcion);
      for (const x of variablesLibres(m.argumento)) s.add(x);
      return s;
    }
    case 'abs': {
      const s = variablesLibres(m.cuerpo);
      s.delete(m.parametro);
      return s;
    }
  }
}

/** Variables de enlace (binding variables) que ocurren en M. */
export function variablesDeEnlace(m: Termino): Set<string> {
  switch (m.tipo) {
    case 'var':
      return new Set();
    case 'app': {
      const s = variablesDeEnlace(m.funcion);
      for (const x of variablesDeEnlace(m.argumento)) s.add(x);
      return s;
    }
    case 'abs': {
      const s = variablesDeEnlace(m.cuerpo);
      s.add(m.parametro);
      return s;
    }
  }
}

/** Todas las variables (nombres) que aparecen en M. */
export function todasLasVariables(m: Termino): Set<string> {
  const s = variablesLibres(m);
  for (const x of variablesDeEnlace(m)) s.add(x);
  return s;
}

/** Identidad sintáctica (≡). */
export function identicos(a: Termino, b: Termino): boolean {
  if (a.tipo !== b.tipo) return false;
  switch (a.tipo) {
    case 'var':
      return a.nombre === (b as any).nombre;
    case 'abs':
      return (
        a.parametro === (b as any).parametro && identicos(a.cuerpo, (b as any).cuerpo)
      );
    case 'app':
      return (
        identicos(a.funcion, (b as any).funcion) && identicos(a.argumento, (b as any).argumento)
      );
  }
}

/** Equivalencia α (vía índices de De Bruijn calculados al vuelo). */
export function alfaEquivalentes(a: Termino, b: Termino): boolean {
  function cmp(x: Termino, y: Termino, ex: string[], ey: string[]): boolean {
    if (x.tipo !== y.tipo) return false;
    switch (x.tipo) {
      case 'var': {
        const yn = (y as any).nombre as string;
        const ix = ex.lastIndexOf(x.nombre);
        const iy = ey.lastIndexOf(yn);
        return ix === -1 && iy === -1 ? x.nombre === yn : ix === iy;
      }
      case 'abs':
        return cmp(x.cuerpo, (y as any).cuerpo, [...ex, x.parametro], [...ey, (y as any).parametro]);
      case 'app':
        return (
          cmp(x.funcion, (y as any).funcion, ex, ey) &&
          cmp(x.argumento, (y as any).argumento, ex, ey)
        );
    }
  }
  return cmp(a, b, [], []);
}

/** Nombre fresco: primer candidato que no está en `usadas`. */
export function nombreFresco(base: string, usadas: Set<string>): string {
  const raiz = base.replace(/[₀₁₂₃₄₅₆₇₈₉']+$/u, '');
  if (!usadas.has(raiz)) return raiz;
  const subindices = ['₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
  for (const s of subindices) {
    const cand = raiz + s;
    if (!usadas.has(cand)) return cand;
  }
  let i = 10;
  while (usadas.has(`${raiz}_${i}`)) i++;
  return `${raiz}_${i}`;
}

/** Impresión en texto plano (λx. M) con la convención usual de paréntesis. */
export function aTexto(m: Termino): string {
  switch (m.tipo) {
    case 'var':
      return m.nombre;
    case 'abs':
      return `λ${m.parametro}. ${aTexto(m.cuerpo)}`;
    case 'app': {
      const f =
        m.funcion.tipo === 'abs' ? `(${aTexto(m.funcion)})` : aTexto(m.funcion);
      const a = m.argumento.tipo === 'var' ? aTexto(m.argumento) : `(${aTexto(m.argumento)})`;
      return `${f} ${a}`;
    }
  }
}

/** Impresión LaTeX (para KaTeX). */
export function aLatex(m: Termino): string {
  switch (m.tipo) {
    case 'var':
      return varLatex(m.nombre);
    case 'abs':
      return `\\lambda ${varLatex(m.parametro)}.\\, ${aLatex(m.cuerpo)}`;
    case 'app': {
      const f = m.funcion.tipo === 'abs' ? `(${aLatex(m.funcion)})` : aLatex(m.funcion);
      const a =
        m.argumento.tipo === 'var' ? aLatex(m.argumento) : `(${aLatex(m.argumento)})`;
      return `${f}\\, ${a}`;
    }
  }
}

function varLatex(nombre: string): string {
  // y₁ → y_{1}
  const m = nombre.match(/^([a-zA-Z]+)([₀₁₂₃₄₅₆₇₈₉]+|_\d+)$/u);
  if (!m) return nombre;
  const sub = m[2].startsWith('_')
    ? m[2].slice(1)
    : [...m[2]].map((c) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).join('');
  return `${m[1]}_{${sub}}`;
}
