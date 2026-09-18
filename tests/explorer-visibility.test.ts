import { expect, it } from 'vitest';
import { CHAPTERS } from '../src/lib/explorador/menu';
import { PILOTOS } from '../src/data/explorador/pilotos';
import { pruebaVisible, PRUEBAS_RESERVADAS } from '../src/data/explorador/visibilidad';

it('conserva Foundation sin publicarla en el menú ni en las rutas', () => {
  for (const id of PRUEBAS_RESERVADAS) {
    expect(PILOTOS.some(p => p.id === id)).toBe(true);
    expect(pruebaVisible({ id })).toBe(false);
    expect(CHAPTERS.flatMap(c => c.proofs).some(p => p.id === id)).toBe(false);
  }
  expect(CHAPTERS.flatMap(c => c.proofs)).toHaveLength(PILOTOS.length - 2);
});
