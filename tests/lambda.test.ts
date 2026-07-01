import { describe, expect, it } from 'vitest';
import { parsear } from '@/lib/lambda/parser';
import {
  aTexto,
  alfaEquivalentes,
  identicos,
  variablesLibres,
} from '@/lib/lambda/terminos';
import { sustituir } from '@/lib/lambda/sustitucion';
import {
  contraer,
  esFormaNormal,
  redexAplicativo,
  redexNormal,
  redexes,
} from '@/lib/lambda/reduccion';

const p = parsear;

describe('parser', () => {
  it('aplicación asocia a la izquierda', () => {
    expect(aTexto(p('x y z'))).toBe('x y z');
    expect(identicos(p('x y z'), p('(x y) z'))).toBe(true);
    expect(identicos(p('x y z'), p('x (y z)'))).toBe(false);
  });
  it('λ multi-variable es azúcar de λ anidadas', () => {
    expect(identicos(p('\\x y. x'), p('\\x. \\y. x'))).toBe(true);
  });
  it('acepta λ y \\', () => {
    expect(identicos(p('λx. x'), p('\\x. x'))).toBe(true);
  });
});

describe('variables libres (Definición de la tesis)', () => {
  it('FV(λx. x y) = {y}', () => {
    expect([...variablesLibres(p('\\x. x y'))]).toEqual(['y']);
  });
  it('FV(x (λz. x y)) = {x, y}', () => {
    expect([...variablesLibres(p('x (\\z. x y)'))].sort()).toEqual(['x', 'y']);
  });
});

describe('sustitución evita la captura', () => {
  it('(λy. x)[x := y] renombra y', () => {
    const { resultado, renombramientos } = sustituir(p('\\y. x'), 'x', p('y'));
    expect(renombramientos).toHaveLength(1);
    expect(renombramientos[0].de).toBe('y');
    // el resultado es α-equivalente a λz. y y NO captura
    expect(alfaEquivalentes(resultado, p('\\z. y'))).toBe(true);
    expect(variablesLibres(resultado).has('y')).toBe(true);
  });
  it('(λy. P)[x := N] con y ∉ FV(N): sin renombre', () => {
    const { resultado, renombramientos } = sustituir(p('\\y. x y'), 'x', p('z'));
    expect(renombramientos).toHaveLength(0);
    expect(identicos(resultado, p('\\y. z y'))).toBe(true);
  });
  it('(λx. P)[x := N] deja el término intacto (x queda ligada)', () => {
    const t = p('\\x. x');
    const { resultado } = sustituir(t, 'x', p('w'));
    expect(identicos(resultado, t)).toBe(true);
  });
  it('propiedad: FV del resultado nunca gana variables ligadas de N', () => {
    // ejemplo del capítulo: contraer (λx. λy. x y) y requiere α
    const paso = contraer(p('(\\x. \\y. x y) y'), []);
    expect(paso.renombramientos.length).toBeGreaterThan(0);
    expect(alfaEquivalentes(paso.resultado, p('\\z. y z'))).toBe(true);
  });
});

describe('β-reducción', () => {
  it('(λx. x) y →β y', () => {
    const paso = contraer(p('(\\x. x) y'), []);
    expect(identicos(paso.resultado, p('y'))).toBe(true);
  });
  it('Ω se reduce a sí misma', () => {
    const omega = p('(\\x. x x) (\\x. x x)');
    const paso = contraer(omega, []);
    expect(identicos(paso.resultado, omega)).toBe(true);
    expect(esFormaNormal(omega)).toBe(false);
  });
  it('las dos rutas del ejemplo de la tesis convergen en z v', () => {
    const m = p('(\\x. (\\y. y x) z) v');
    // ruta 1: redex externo primero
    const n1 = contraer(m, redexNormal(m)!.camino).resultado;
    const r1 = contraer(n1, redexNormal(n1)!.camino).resultado;
    // ruta 2: redex interno primero
    const n2 = contraer(m, redexAplicativo(m)!.camino).resultado;
    const r2 = contraer(n2, redexAplicativo(n2)!.camino).resultado;
    expect(identicos(r1, p('z v'))).toBe(true);
    expect(identicos(r2, p('z v'))).toBe(true);
  });
  it('estrategia normal normaliza K I Ω', () => {
    // K ≡ λx y. x aplicado a I y Ω: la normal termina en I
    let t = p('(\\x. \\y. x) (\\z. z) ((\\x. x x) (\\x. x x))');
    for (let i = 0; i < 10 && !esFormaNormal(t); i++) {
      t = contraer(t, redexNormal(t)!.camino).resultado;
    }
    expect(esFormaNormal(t)).toBe(true);
    expect(alfaEquivalentes(t, p('\\z. z'))).toBe(true);
  });
  it('estrategia aplicativa diverge con K I Ω (tras K I, elige Ω por siempre)', () => {
    // Paso 1: el más interno a la izquierda es K I (sus subtérminos no tienen redexes)
    const t0 = p('(\\x. \\y. x) (\\z. z) ((\\x. x x) (\\x. x x))');
    const t1 = contraer(t0, redexAplicativo(t0)!.camino).resultado;
    expect(identicos(t1, p('(\\y. \\z. z) ((\\x. x x) (\\x. x x))'))).toBe(true);
    // Paso 2 en adelante: el aplicativo elige Ω y el término no cambia jamás
    const t2 = contraer(t1, redexAplicativo(t1)!.camino).resultado;
    expect(identicos(t2, t1)).toBe(true);
  });
  it('cuenta de redexes', () => {
    expect(redexes(p('(\\x. x) ((\\y. y) z)'))).toHaveLength(2);
  });
});
