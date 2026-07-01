/**
 * β-reducción: localización de redexes y contracción en una posición,
 * siguiendo el capítulo de cálculo lambda de la tesis.
 */
import { type Termino, abs, app } from './terminos';
import { type Renombramiento, sustituir } from './sustitucion';

/** Camino a un subtérmino: 'f' (función), 'a' (argumento), 'c' (cuerpo). */
export type Camino = ('f' | 'a' | 'c')[];

export interface Redex {
  camino: Camino;
  /** (λx. P) Q — se guardan las piezas para mostrarlas */
  parametro: string;
}

/** Todos los redexes de M, en orden de recorrido izquierda→derecha, exterior→interior. */
export function redexes(m: Termino, prefijo: Camino = []): Redex[] {
  const acumulado: Redex[] = [];
  if (m.tipo === 'app' && m.funcion.tipo === 'abs') {
    acumulado.push({ camino: prefijo, parametro: m.funcion.parametro });
  }
  switch (m.tipo) {
    case 'var':
      break;
    case 'abs':
      acumulado.push(...redexes(m.cuerpo, [...prefijo, 'c']));
      break;
    case 'app':
      acumulado.push(...redexes(m.funcion, [...prefijo, 'f']));
      acumulado.push(...redexes(m.argumento, [...prefijo, 'a']));
      break;
  }
  return acumulado;
}

export function subtermino(m: Termino, camino: Camino): Termino {
  let actual = m;
  for (const paso of camino) {
    if (paso === 'c' && actual.tipo === 'abs') actual = actual.cuerpo;
    else if (paso === 'f' && actual.tipo === 'app') actual = actual.funcion;
    else if (paso === 'a' && actual.tipo === 'app') actual = actual.argumento;
    else throw new Error('Camino inválido');
  }
  return actual;
}

export interface PasoBeta {
  resultado: Termino;
  renombramientos: Renombramiento[];
  /** El redex contraído, para mostrar M[x := N] */
  parametro: string;
  cuerpo: Termino;
  argumento: Termino;
}

/** Contrae el redex en `camino` (debe apuntar a (λx.P) Q). */
export function contraer(m: Termino, camino: Camino): PasoBeta {
  const objetivo = subtermino(m, camino);
  if (objetivo.tipo !== 'app' || objetivo.funcion.tipo !== 'abs')
    throw new Error('La posición indicada no es un redex');
  const { parametro, cuerpo } = objetivo.funcion;
  const { resultado: contraido, renombramientos } = sustituir(
    cuerpo,
    parametro,
    objetivo.argumento,
  );

  function reemplazar(t: Termino, c: Camino): Termino {
    if (c.length === 0) return contraido;
    const [paso, ...resto] = c;
    if (paso === 'c' && t.tipo === 'abs') return abs(t.parametro, reemplazar(t.cuerpo, resto));
    if (paso === 'f' && t.tipo === 'app') return app(reemplazar(t.funcion, resto), t.argumento);
    if (paso === 'a' && t.tipo === 'app') return app(t.funcion, reemplazar(t.argumento, resto));
    throw new Error('Camino inválido');
  }

  return {
    resultado: reemplazar(m, camino),
    renombramientos,
    parametro,
    cuerpo,
    argumento: objetivo.argumento,
  };
}

export function esFormaNormal(m: Termino): boolean {
  return redexes(m).length === 0;
}

/** Redex más a la izquierda y más externo (estrategia normal). */
export function redexNormal(m: Termino): Redex | undefined {
  return redexes(m)[0];
}

/**
 * Redex de la estrategia aplicativa: el más a la izquierda de los MÁS
 * INTERNOS (sus subtérminos no contienen redexes).
 */
export function redexAplicativo(m: Termino): Redex | undefined {
  const todos = redexes(m);
  for (const r of todos) {
    const t = subtermino(m, r.camino) as Extract<Termino, { tipo: 'app' }>;
    const interiores =
      redexes((t.funcion as Extract<Termino, { tipo: 'abs' }>).cuerpo).length +
      redexes(t.argumento).length;
    if (interiores === 0) return r;
  }
  return todos[0];
}
