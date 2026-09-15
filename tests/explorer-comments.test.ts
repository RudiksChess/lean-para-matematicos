import { expect, it } from 'vitest';
import exported from '../src/data/explorador/generated/proofs.json';
import { COMENTARIOS_ES } from '../src/data/explorador/comentarios';
import { commentTokens, localizedLeanLines } from '../src/lib/explorador/comments';
import { NOMBRES_LEAN } from '../src/data/explorador/nombres';

it('muestra los nombres españoles de la fuente real sin traducir estados a mano', () => {
  for (const proof of exported.proofs) {
    expect(proof.declaration.split('.').at(-1)).toBe(NOMBRES_LEAN[proof.id] ?? proof.id);
    expect(localizedLeanLines(proof.source.code).map(line => line.map(t => t.text).join('')).join('\n')).toBe(proof.source.code);
  }
});

it('traduce los comentarios sin alterar código, líneas ni artefactos originales', () => {
  const seen = new Set<string>();
  for (const proof of exported.proofs) {
    const original = proof.source.code;
    const tokens = commentTokens(original);
    tokens.filter(t => t.comment && COMENTARIOS_ES[t.text]).forEach(t => seen.add(t.text));
    const lines = localizedLeanLines(original);
    const rendered = lines.map(line => line.map(t => t.text).join('')).join('\n');
    expect(lines.length).toBe(original.split('\n').length);
    const code = (text: string) => commentTokens(text).filter(t => !t.comment).map(t => t.text).join('');
    expect(code(rendered)).toBe(code(original));
    for (const english of Object.keys(COMENTARIOS_ES)) expect(rendered).not.toContain(english);
    expect(proof.source.code).toBe(original);
  }
  expect([...seen].sort()).toEqual(Object.keys(COMENTARIOS_ES).sort());
});

it('identifica comentarios multilínea y anidados, pero no marcadores en cadenas', () => {
  const source = 'def s := "-- /- no comentario -/"\n/- uno\n /- dos -/\n tres -/\nexact h -- cierre';
  const tokens = commentTokens(source);
  expect(tokens.filter(t => t.comment).map(t => t.text)).toEqual(['/- uno\n /- dos -/\n tres -/', '-- cierre']);
  expect(tokens.map(t => t.text).join('')).toBe(source);
  const lines = localizedLeanLines(source);
  expect(lines[0].every(t => !t.comment)).toBe(true);
  expect(lines.slice(1, 4).every(line => line.every(t => t.comment))).toBe(true);
});
