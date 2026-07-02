import { describe, expect, it } from 'vitest';
import { parsearExpr, ErrorDeParseo } from '@/lib/lean/parser';
import { BOOL, NAT, exprATexto, flecha, tipoATexto, tiposIguales } from '@/lib/lean/sintaxis';
import { checar, inferir, ErrorDeTipo } from '@/lib/lean/tipado';
import { evaluar, mostrarEval, valorATexto } from '@/lib/lean/evaluador';
import { GUIONES } from '@/lib/lean/guiones';

const p = parsearExpr;
const tipoDe = (s: string) => tipoATexto(inferir(p(s)).tipo);
const valorDe = (s: string) => valorATexto(evaluar(p(s)));

describe('parser del mini-Lean', () => {
  it('precedencias: aplicación > * > + > comparación', () => {
    expect(exprATexto(p('1 + 2 * 3'))).toBe('1 + 2 * 3');
    expect(inferir(p('1 + 2 * 3')).tipo).toEqual(NAT);
    expect(evaluar(p('1 + 2 * 3'))).toEqual({ v: 'nat', valor: 7 });
    expect(evaluar(p('(1 + 2) * 3'))).toEqual({ v: 'nat', valor: 9 });
    // comparación liga más flojo que la aritmética
    expect(evaluar(p('1 + 1 == 2'))).toEqual({ v: 'bool', valor: true });
  });
  it('multi-binder es azúcar de lambdas anidadas', () => {
    const a = p('fun (x : Nat) (y : Nat) => x + y');
    const b = p('fun (x : Nat) => fun (y : Nat) => x + y');
    expect(exprATexto(a)).toBe(exprATexto(b));
  });
  it('-> ≡ → y <= ≡ ≤', () => {
    expect(tipoDe('(fun x => x + 1 : Nat -> Nat)')).toBe('Nat → Nat');
    expect(valorDe('if 2 <= 3 then 10 else 20')).toBe('10');
  });
  it('acepta prefijos #eval / #check', () => {
    expect(valorDe('#eval 2 + 2')).toBe('4');
  });
  it('errores de sintaxis llevan posición', () => {
    try {
      p('2 + ');
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(ErrorDeParseo);
      expect((e as ErrorDeParseo).message).toMatch(/posición/);
    }
  });
  it('«=» suelto explica que el laboratorio usa ==', () => {
    expect(() => p('2 + 2 = 4')).toThrow(/==/);
  });
});

describe('inferencia de tipos (los presets del widget)', () => {
  const CASOS: [string, string][] = [
    ['2 + 2', 'Nat'],
    ['(2 + 2 : Nat)', 'Nat'],
    ['2 - 5', 'Nat'],
    ['2 + 2 == 5', 'Bool'],
    ['fun (x : Nat) => x + 1', 'Nat → Nat'],
    ['(fun (x : Nat) => x + 1) 41', 'Nat'],
    ['(fun (x : Nat) (y : Nat) => x + y) 2', 'Nat → Nat'],
    ['let doble := fun (x : Nat) => x * 2; doble (doble 3)', 'Nat'],
    ['if 2 ≤ 3 then 10 else 20', 'Nat'],
  ];
  for (const [expr, tipo] of CASOS) {
    it(`${expr} : ${tipo}`, () => expect(tipoDe(expr)).toBe(tipo));
  }

  it('forma de la derivación: literal, abstracción, aplicación', () => {
    expect(inferir(p('2')).derivacion).toMatchObject({ regla: 'literal', hijos: [] });
    const abs = inferir(p('fun (x : Nat) => x + 1')).derivacion;
    expect(abs.regla).toBe('abstracción');
    expect(abs.hijos).toHaveLength(1);
    const app = inferir(p('(fun (x : Nat) => x + 1) 41')).derivacion;
    expect(app.regla).toBe('aplicación');
    expect(app.hijos).toHaveLength(2);
  });

  it('check acepta binder sin anotar bajo ascripción', () => {
    const r = inferir(p('(fun x => x + 1 : Nat → Nat)'));
    expect(tiposIguales(r.tipo, flecha(NAT, NAT))).toBe(true);
  });
  it('check rechaza anotación contradictoria', () => {
    expect(() => inferir(p('(fun (x : Bool) => x : Nat → Bool)'))).toThrow(ErrorDeTipo);
  });
});

describe('errores de tipo en español, con espejo de Lean', () => {
  it('desajuste de tipos', () => {
    expect(() => inferir(p('(fun (x : Nat) => x + 1) true'))).toThrow(/se esperaba Nat|type mismatch/i);
  });
  it('identificador desconocido', () => {
    expect(() => inferir(p('x + 1'))).toThrow(/unknown identifier/);
  });
  it('aplicar un no-función', () => {
    expect(() => inferir(p('2 3'))).toThrow(/no es una función/);
  });
  it('binder sin anotar en posición de inferencia enseña la solución', () => {
    expect(() => inferir(p('fun x => x + 1'))).toThrow(/Anótalo|ascripción/);
  });
  it('condición del if debe ser Bool', () => {
    expect(() => inferir(p('if 2 then 1 else 0'))).toThrow(/Bool/);
  });
  it('las ramas del if deben coincidir', () => {
    expect(() => inferir(p('if true then 1 else false'))).toThrow(/type mismatch|se esperaba/i);
  });
});

describe('evaluador', () => {
  it('presets', () => {
    expect(valorDe('2 + 2')).toBe('4');
    expect(valorDe('2 + 2 == 5')).toBe('false');
    expect(valorDe('(fun (x : Nat) => x + 1) 41')).toBe('42');
    expect(valorDe('let doble := fun (x : Nat) => x * 2; doble (doble 3)')).toBe('12');
    expect(valorDe('if 2 ≤ 3 then 10 else 20')).toBe('10');
  });
  it('resta truncada de Nat: 2 - 5 = 0', () => {
    expect(valorDe('2 - 5')).toBe('0');
  });
  it('aplicación parcial devuelve una clausura y #eval imita el error de Repr', () => {
    const v = evaluar(p('(fun (x : Nat) (y : Nat) => x + y) 2'));
    expect(v.v).toBe('clausura');
    const m = mostrarEval(v);
    expect(m.ok).toBe(false);
    expect(m.texto).toMatch(/Repr/);
  });
});

describe('guiones tácticos (VisorDeMetas)', () => {
  for (const g of GUIONES) {
    it(`${g.id}: termina en «No goals» y las hipótesis usadas existen`, () => {
      const ultimo = g.pasos.at(-1)!;
      expect(ultimo.metas).toEqual([]);
      // toda táctica exact/apply que menciona h... usa nombres introducidos antes
      for (let i = 1; i < g.pasos.length; i++) {
        const previa = g.pasos[i - 1].metas[0];
        const m = g.pasos[i].tactica.match(/\b(?:exact|apply)\s+([a-zA-Z][a-zA-Z0-9_.]*)/);
        if (m && !m[1].includes('.') && previa) {
          const nombres = previa.hipotesis.flatMap((h) => h.nombre.split(/\s+/));
          expect(nombres).toContain(m[1]);
        }
      }
      // el término final no tiene huecos
      expect(ultimo.terminoParcial).not.toContain('?_');
    });
  }
});
