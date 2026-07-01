import { describe, expect, it } from 'vitest';
import { aTextoFormula, atomos, parsearFormula, subformulas } from '@/lib/logica/formulas';
import { clasificar, evaluar, valuaciones } from '@/lib/logica/semantica';

const f = parsearFormula;

describe('parser de fórmulas', () => {
  it('precedencia: ¬p ∧ q → r se lee ((¬p) ∧ q) → r', () => {
    expect(aTextoFormula(f('~p & q -> r'))).toBe('¬p ∧ q → r');
    expect(f('~p & q -> r').tipo).toBe('implica');
  });
  it('→ asocia a la derecha', () => {
    const g = f('p -> q -> r');
    expect(g.tipo).toBe('implica');
    expect((g as any).der.tipo).toBe('implica');
  });
  it('acepta símbolos Unicode', () => {
    expect(aTextoFormula(f('¬p ∨ q'))).toBe('¬p ∨ q');
  });
});

describe('semántica (tablas de verdad de la tesis)', () => {
  it('φ→φ es tautología', () => {
    expect(clasificar(f('p -> p'))).toBe('tautología');
  });
  it('p ∧ ¬p es contradicción', () => {
    expect(clasificar(f('p & ~p'))).toBe('contradicción');
  });
  it('p → q es contingencia (falsa solo en p=T, q=F)', () => {
    const g = f('p -> q');
    expect(clasificar(g)).toBe('contingencia');
    const filas = valuaciones(g);
    const falsas = filas.filter((v) => !evaluar(g, v));
    expect(falsas).toHaveLength(1);
    expect(falsas[0]).toEqual({ p: true, q: false });
  });
  it('los tres conectivos definidos del fragmento {¬,→} (Nota de la tesis)', () => {
    // φ∨ψ ≡ ¬φ→ψ, φ∧ψ ≡ ¬(φ→¬ψ), ⊥ ≡ ¬(φ→φ)
    expect(clasificar(f('(p | q) <-> (~p -> q)'))).toBe('tautología');
    expect(clasificar(f('(p & q) <-> ~(p -> ~q)'))).toBe('tautología');
    expect(clasificar(f('~(p -> p)'))).toBe('contradicción');
  });
  it('2^k filas con k átomos', () => {
    expect(valuaciones(f('p -> q -> r'))).toHaveLength(8);
    expect(atomos(f('p -> q -> r'))).toEqual(['p', 'q', 'r']);
  });
  it('LEM: p ∨ ¬p es tautología', () => {
    expect(clasificar(f('p | ~p'))).toBe('tautología');
  });
  it('subfórmulas en orden de evaluación', () => {
    const lista = subformulas(f('~q -> ~p')).map(aTextoFormula);
    expect(lista).toEqual(['q', '¬q', 'p', '¬p', '¬q → ¬p']);
  });
});
