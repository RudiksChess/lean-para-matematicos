/**
 * Evaluador big-step, llamada por valor, con clausuras. La gramática no
 * tiene recursión, así que todo término tipado termina; el límite de
 * operaciones es solo un cinturón de seguridad.
 */
import { type Expr, exprATexto } from './sintaxis';

export const LIMITE_OPERACIONES = 10_000;

export type Valor =
  | { v: 'nat'; valor: number }
  | { v: 'bool'; valor: boolean }
  | { v: 'clausura'; parametro: string; cuerpo: Expr; entorno: Entorno };

export type Entorno = Map<string, Valor>;

export class ErrorDeEvaluacion extends Error {}

export function valorATexto(x: Valor): string {
  switch (x.v) {
    case 'nat':
      return String(x.valor);
    case 'bool':
      return String(x.valor);
    case 'clausura':
      return `fun ${x.parametro} => ${exprATexto(x.cuerpo)}`;
  }
}

export function evaluar(e: Expr, entorno: Entorno = new Map()): Valor {
  let operaciones = 0;

  function ev(x: Expr, env: Entorno): Valor {
    if (++operaciones > LIMITE_OPERACIONES)
      throw new ErrorDeEvaluacion(`Se superó el límite de ${LIMITE_OPERACIONES} operaciones.`);
    switch (x.e) {
      case 'nat':
        return { v: 'nat', valor: x.valor };
      case 'bool':
        return { v: 'bool', valor: x.valor };
      case 'var': {
        const val = env.get(x.nombre);
        if (!val) throw new ErrorDeEvaluacion(`Variable sin valor: ${x.nombre}`);
        return val;
      }
      case 'fun':
        return { v: 'clausura', parametro: x.parametro, cuerpo: x.cuerpo, entorno: env };
      case 'ascripcion':
        return ev(x.interior, env);
      case 'app': {
        const f = ev(x.funcion, env);
        if (f.v !== 'clausura')
          throw new ErrorDeEvaluacion(`«${exprATexto(x.funcion)}» no evaluó a una función.`);
        const arg = ev(x.argumento, env);
        const env2 = new Map(f.entorno);
        env2.set(f.parametro, arg);
        return ev(f.cuerpo, env2);
      }
      case 'let': {
        const ligado = ev(x.ligado, env);
        const env2 = new Map(env);
        env2.set(x.nombre, ligado);
        return ev(x.cuerpo, env2);
      }
      case 'if': {
        const c = ev(x.condicion, env);
        if (c.v !== 'bool') throw new ErrorDeEvaluacion('La condición del if no es Bool.');
        return c.valor ? ev(x.entonces, env) : ev(x.sino, env);
      }
      case 'arit': {
        const a = ev(x.izq, env);
        const b = ev(x.der, env);
        if (a.v !== 'nat' || b.v !== 'nat')
          throw new ErrorDeEvaluacion('Operación aritmética sobre valores no numéricos.');
        switch (x.op) {
          case '+':
            return { v: 'nat', valor: a.valor + b.valor };
          case '*':
            return { v: 'nat', valor: a.valor * b.valor };
          case '-':
            // resta truncada de Nat, como en Lean
            return { v: 'nat', valor: Math.max(0, a.valor - b.valor) };
        }
      }
      // eslint-disable-next-line no-fallthrough
      case 'comp': {
        const a = ev(x.izq, env);
        const b = ev(x.der, env);
        if (a.v !== 'nat' || b.v !== 'nat')
          throw new ErrorDeEvaluacion('Comparación sobre valores no numéricos.');
        switch (x.op) {
          case '==':
            return { v: 'bool', valor: a.valor === b.valor };
          case '≤':
            return { v: 'bool', valor: a.valor <= b.valor };
          case '<':
            return { v: 'bool', valor: a.valor < b.valor };
        }
      }
    }
    throw new ErrorDeEvaluacion('Expresión no reconocida.');
  }

  return ev(e, entorno);
}

/** Mensaje de #eval para un valor; imita el error de Repr de Lean con clausuras. */
export function mostrarEval(x: Valor): { ok: boolean; texto: string } {
  if (x.v === 'clausura')
    return {
      ok: false,
      texto:
        'El resultado es una función y no tiene representación imprimible. Lean da el mismo error: «could not synthesize a Repr instance». Aplícala a un argumento para obtener un valor.',
    };
  return { ok: true, texto: valorATexto(x) };
}
