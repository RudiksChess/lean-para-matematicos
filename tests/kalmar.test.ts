import { describe, expect, it } from 'vitest';
import { parsearFormula, aTextoFormula } from '@/lib/logica/formulas';
import { esTautologia } from '@/lib/logica/semantica';
import {
  completitud,
  contextoLiterales,
  enFragmento,
  lemaKalmar,
  seqATexto,
  verificarDerivacion,
} from '@/lib/logica/kalmar';

const f = parsearFormula;

const TAUTOLOGIAS = [
  'p -> p',
  '~~p -> p',
  'p -> ~~p',
  '(p -> q) -> (~q -> ~p)',
  '(~q -> ~p) -> (p -> q)',
  '((p -> q) -> p) -> p', // Peirce: clásica, no intuicionista
  'p -> (q -> p)', // K
  '(p -> (q -> r)) -> ((p -> q) -> (p -> r))', // S, 3 átomos
];

describe('lema de Kalmár (bilateral)', () => {
  it('caso átomo, ambas polaridades', () => {
    const g = f('p');
    const vT = { p: true };
    const vF = { p: false };
    const dT = lemaKalmar(g, vT, contextoLiterales(vT, ['p']));
    const dF = lemaKalmar(g, vF, contextoLiterales(vF, ['p']));
    expect(seqATexto(dT.seq)).toBe('p ⊢ p');
    expect(seqATexto(dF.seq)).toBe('¬p ⊢ ¬p');
    expect(verificarDerivacion(dT)).toEqual([]);
    expect(verificarDerivacion(dF)).toEqual([]);
  });

  it('deriva φ o ¬φ según la valuación, para toda subfórmula de prueba', () => {
    const g = f('p -> q');
    for (const vp of [true, false])
      for (const vq of [true, false]) {
        const v = { p: vp, q: vq };
        const d = lemaKalmar(g, v, contextoLiterales(v, ['p', 'q']));
        const esperado = !vp || vq ? 'p → q' : '¬(p → q)';
        expect(aTextoFormula(d.seq.meta as any)).toBe(esperado);
        expect(verificarDerivacion(d)).toEqual([]);
      }
  });
});

describe('completitud: toda tautología del fragmento obtiene una derivación VÁLIDA', () => {
  for (const t of TAUTOLOGIAS) {
    it(`⊢ ${t}`, () => {
      const g = f(t);
      expect(enFragmento(g)).toBe(true);
      expect(esTautologia(g)).toBe(true);
      const d = completitud(g);
      expect(seqATexto(d.seq)).toBe(`⊢ ${aTextoFormula(g)}`);
      expect(verificarDerivacion(d)).toEqual([]);
    });
  }

  it('rechaza no-tautologías con un contraejemplo', () => {
    expect(() => completitud(f('p -> q'))).toThrow(/no es tautología/);
  });

  it('rechaza fórmulas fuera del fragmento', () => {
    expect(enFragmento(f('p | q'))).toBe(false);
  });

  it('el verificador detecta derivaciones corruptas', () => {
    const d = completitud(f('p -> p'));
    // corromper: cambiar la meta de la raíz
    const roto = { ...d, seq: { ...d.seq, meta: f('q -> q') } };
    expect(verificarDerivacion(roto as any).length).toBeGreaterThan(0);
  });
});
