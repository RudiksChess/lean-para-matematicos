/**
 * Inferencia bidireccional para el subconjunto monomorfo: `inferir` deduce
 * el tipo; `checar` verifica contra un tipo esperado. Sin unificación: la
 * igualdad de tipos es literal. Cada regla registra su nodo de derivación
 * para que el widget muestre POR QUÉ la expresión tiene su tipo.
 */
import {
  type Expr,
  type Tipo,
  BOOL,
  NAT,
  exprATexto,
  flecha,
  tipoATexto,
  tipoALatex,
  tiposIguales,
} from './sintaxis';

export class ErrorDeTipo extends Error {}

export type Contexto = Map<string, Tipo>;

export interface Derivacion {
  /** juicio Γ ⊢ e : T, en LaTeX (e y Γ en \mathtt) */
  juicio: string;
  regla:
    | 'literal'
    | 'variable'
    | 'abstracción'
    | 'aplicación'
    | 'ascripción'
    | 'condicional'
    | 'let'
    | 'operador'
    | 'comparación';
  hijos: Derivacion[];
}

const escapar = (s: string) =>
  s.replaceAll('\\', '').replaceAll('_', '\\_').replaceAll('#', '\\#').replaceAll('%', '\\%');

function juicioLatex(ctx: Contexto, e: Expr, t: Tipo): string {
  const gamma = [...ctx.entries()].map(([n, tp]) => `${escapar(n)}{:}${tipoATexto(tp)}`).join(',\\, ');
  const izq = gamma ? `${gamma} \\vdash` : '\\vdash';
  return `${izq} \\mathtt{${escapar(exprATexto(e)).replaceAll(' ', '\\;')}} : ${tipoALatex(t)}`;
}

export interface ResultadoTipado {
  tipo: Tipo;
  derivacion: Derivacion;
}

export function inferir(e: Expr, ctx: Contexto = new Map()): ResultadoTipado {
  switch (e.e) {
    case 'nat': {
      const d: Derivacion = { juicio: juicioLatex(ctx, e, NAT), regla: 'literal', hijos: [] };
      return { tipo: NAT, derivacion: d };
    }
    case 'bool': {
      const d: Derivacion = { juicio: juicioLatex(ctx, e, BOOL), regla: 'literal', hijos: [] };
      return { tipo: BOOL, derivacion: d };
    }
    case 'var': {
      const t = ctx.get(e.nombre);
      if (!t)
        throw new ErrorDeTipo(
          `Identificador desconocido: «${e.nombre}». Lean diría: unknown identifier '${e.nombre}'.`,
        );
      return {
        tipo: t,
        derivacion: { juicio: juicioLatex(ctx, e, t), regla: 'variable', hijos: [] },
      };
    }
    case 'fun': {
      if (!e.anotacion)
        throw new ErrorDeTipo(
          `No puedo inferir el tipo de «${e.parametro}». Anótalo, fun (${e.parametro} : Nat) => …, o da el tipo esperado con una ascripción, (fun ${e.parametro} => … : Nat → Nat), igual que haría Lean.`,
        );
      const ctx2 = new Map(ctx);
      ctx2.set(e.parametro, e.anotacion);
      const cuerpo = inferir(e.cuerpo, ctx2);
      const t = flecha(e.anotacion, cuerpo.tipo);
      return {
        tipo: t,
        derivacion: {
          juicio: juicioLatex(ctx, e, t),
          regla: 'abstracción',
          hijos: [cuerpo.derivacion],
        },
      };
    }
    case 'app': {
      const f = inferir(e.funcion, ctx);
      if (f.tipo.t !== 'flecha')
        throw new ErrorDeTipo(
          `«${exprATexto(e.funcion)}» tiene tipo ${tipoATexto(f.tipo)}; no es una función y no puede aplicarse a «${exprATexto(e.argumento)}». Lean diría: function expected.`,
        );
      const arg = checar(e.argumento, f.tipo.dominio, ctx);
      return {
        tipo: f.tipo.codominio,
        derivacion: {
          juicio: juicioLatex(ctx, e, f.tipo.codominio),
          regla: 'aplicación',
          hijos: [f.derivacion, arg.derivacion],
        },
      };
    }
    case 'ascripcion': {
      const interior = checar(e.interior, e.tipo, ctx);
      return {
        tipo: e.tipo,
        derivacion: {
          juicio: juicioLatex(ctx, e, e.tipo),
          regla: 'ascripción',
          hijos: [interior.derivacion],
        },
      };
    }
    case 'let': {
      const ligado = e.anotacion ? checar(e.ligado, e.anotacion, ctx) : inferir(e.ligado, ctx);
      const ctx2 = new Map(ctx);
      ctx2.set(e.nombre, ligado.tipo);
      const cuerpo = inferir(e.cuerpo, ctx2);
      return {
        tipo: cuerpo.tipo,
        derivacion: {
          juicio: juicioLatex(ctx, e, cuerpo.tipo),
          regla: 'let',
          hijos: [ligado.derivacion, cuerpo.derivacion],
        },
      };
    }
    case 'if': {
      const cond = checar(e.condicion, BOOL, ctx);
      const entonces = inferir(e.entonces, ctx);
      const sino = checar(e.sino, entonces.tipo, ctx);
      return {
        tipo: entonces.tipo,
        derivacion: {
          juicio: juicioLatex(ctx, e, entonces.tipo),
          regla: 'condicional',
          hijos: [cond.derivacion, entonces.derivacion, sino.derivacion],
        },
      };
    }
    case 'arit': {
      const izq = checar(e.izq, NAT, ctx);
      const der = checar(e.der, NAT, ctx);
      return {
        tipo: NAT,
        derivacion: {
          juicio: juicioLatex(ctx, e, NAT),
          regla: 'operador',
          hijos: [izq.derivacion, der.derivacion],
        },
      };
    }
    case 'comp': {
      const izq = checar(e.izq, NAT, ctx);
      const der = checar(e.der, NAT, ctx);
      return {
        tipo: BOOL,
        derivacion: {
          juicio: juicioLatex(ctx, e, BOOL),
          regla: 'comparación',
          hijos: [izq.derivacion, der.derivacion],
        },
      };
    }
  }
}

export function checar(e: Expr, esperado: Tipo, ctx: Contexto = new Map()): ResultadoTipado {
  // lambda sin anotación: solo tipable en modo check
  if (e.e === 'fun') {
    if (esperado.t !== 'flecha')
      throw new ErrorDeTipo(
        `Una función no puede tener el tipo ${tipoATexto(esperado)} (se necesita una flecha).`,
      );
    if (e.anotacion && !tiposIguales(e.anotacion, esperado.dominio))
      throw new ErrorDeTipo(
        `El binder declara ${tipoATexto(e.anotacion)}, pero el tipo esperado exige ${tipoATexto(esperado.dominio)}.`,
      );
    const ctx2 = new Map(ctx);
    ctx2.set(e.parametro, esperado.dominio);
    const cuerpo = checar(e.cuerpo, esperado.codominio, ctx2);
    return {
      tipo: esperado,
      derivacion: {
        juicio: juicioLatex(ctx, e, esperado),
        regla: 'abstracción',
        hijos: [cuerpo.derivacion],
      },
    };
  }
  if (e.e === 'if') {
    const cond = checar(e.condicion, BOOL, ctx);
    const entonces = checar(e.entonces, esperado, ctx);
    const sino = checar(e.sino, esperado, ctx);
    return {
      tipo: esperado,
      derivacion: {
        juicio: juicioLatex(ctx, e, esperado),
        regla: 'condicional',
        hijos: [cond.derivacion, entonces.derivacion, sino.derivacion],
      },
    };
  }
  if (e.e === 'let') {
    const ligado = e.anotacion ? checar(e.ligado, e.anotacion, ctx) : inferir(e.ligado, ctx);
    const ctx2 = new Map(ctx);
    ctx2.set(e.nombre, ligado.tipo);
    const cuerpo = checar(e.cuerpo, esperado, ctx2);
    return {
      tipo: esperado,
      derivacion: {
        juicio: juicioLatex(ctx, e, esperado),
        regla: 'let',
        hijos: [ligado.derivacion, cuerpo.derivacion],
      },
    };
  }
  // caso general: inferir y comparar
  const r = inferir(e, ctx);
  if (!tiposIguales(r.tipo, esperado))
    throw new ErrorDeTipo(
      `Se esperaba ${tipoATexto(esperado)}, pero «${exprATexto(e)}» tiene tipo ${tipoATexto(r.tipo)}. Lean diría: type mismatch.`,
    );
  return r;
}
