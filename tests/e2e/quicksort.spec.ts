import { expect, test } from '@playwright/test';

test('el laboratorio de quicksort recorre el ejemplo de la tesis hasta el resultado', async ({ page }) => {
  const errores: string[] = [];
  page.on('pageerror', (error) => errores.push(error.message));
  await page.goto('/quicksort');
  await expect(page.locator('astro-island[component-url*="QuicksortPasoAPaso"]')).not.toHaveAttribute('ssr');

  const ahora = page.locator('.qs-ahora');
  await expect(ahora).toContainText('[3, 1, 2, 5, 4, 9]');
  const siguiente = page.getByRole('button', { name: 'Siguiente →' });
  await siguiente.click();
  await expect(ahora).toContainText('Se elige el pivote');
  await siguiente.click();
  await expect(ahora).toContainText('¿1 ≤ 3?');
  await expect(page.locator('.qs-linea-activa')).toContainText('decide (x ≤ p)');

  // El deslizador lleva al último paso.
  const deslizador = page.locator('.qs-deslizador input');
  await deslizador.fill((await deslizador.getAttribute('max'))!);
  await expect(ahora).toContainText('[1, 2, 3, 4, 5, 9]');
  await expect(siguiente).toBeDisabled();
  await expect(page.locator('.qs-cifras')).toContainText('8 de 8');

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  expect(errores).toEqual([]);
});

test('los límites cargan la lista ya ordenada y la entrada rechaza lo que no es una lista', async ({ page }) => {
  await page.goto('/quicksort');
  await expect(page.locator('astro-island[component-url*="QuicksortPasoAPaso"]')).not.toHaveAttribute('ssr');
  await page.getByRole('button', { name: 'Ver una lista ya ordenada' }).click();
  await expect(page.locator('#qs-lista')).toHaveValue('1, 2, 3, 4, 5, 6, 7, 8');
  await expect(page.locator('.qs-cifras')).toContainText('de 28');

  await page.locator('#qs-lista').fill('3, dos, 1');
  await page.getByRole('button', { name: 'Ordenar', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('números enteros');

  await expect(page.locator('#limites')).toContainText('no su costo');
  await expect(page.locator('.qs-empate')).toHaveText('[2a, 2b, 1] ↦ [1, 2b, 2a]');
});
