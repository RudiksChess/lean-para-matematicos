import { expect, test } from '@playwright/test';
import { PILOTOS } from '../../src/data/explorador/pilotos';
import { pruebaVisible } from '../../src/data/explorador/visibilidad';
import { DEFINICIONES } from '../../src/data/explorador/definiciones';
import { PRUEBAS_TEORIA } from '../../src/data/explorador/teoria';
import thesis from '../../src/data/explorador/generated/thesis-proofs.json' with { type: 'json' };

test('todos los resultados cargan estados reales sin errores de hidratación', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const result of PILOTOS.filter(pruebaVisible)) {
    await page.goto(`/explorador/${result.route}`);
    await expect(page.locator('astro-island[component-url*="ExploradorDePruebas"]')).not.toHaveAttribute('ssr');
    await expect(page.locator('.ep-header h1')).toHaveText(result.thesis.label);
    const header = await page.locator('.ep-header').boundingBox();
    const selector = await page.locator('.ep-header select').boundingBox();
    expect(selector!.x + selector!.width).toBeLessThanOrEqual(header!.x + header!.width);
    await expect(page.locator('.ep-math [data-math-active="true"], .ep-math .ep-formula-linked')).toHaveCount(1);
    await expect(page.locator('.ep-math')).not.toContainText('Resultado intermedio:');
    await expect(page.locator('.ep-math')).not.toContainText('Metas pendientes después de esta instrucción:');
    await expect(page.locator('.ep-thesis-block')).toHaveCount(thesis.proofs[result.id as keyof typeof thesis.proofs].blocks.length);
    await expect(page.locator('.ep-code-line.is-active').first()).toBeAttached();
    await expect(page.locator('.ep-empty, .katex-error')).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test('catálogo completo por capítulo y navegación entre resultados', async ({ page }, testInfo) => {
  await page.goto('/explorador');
  await expect(page.locator('astro-island[component-url*="ExploradorDePruebas"]')).not.toHaveAttribute('ssr');
  await expect(page.locator('.ep-header select option')).toHaveCount(25 + DEFINICIONES.length + PRUEBAS_TEORIA.length);
  await expect(page.locator('.ep-header select')).toContainText(PRUEBAS_TEORIA[0].label);
  await expect(page.locator('.ep-header select')).not.toContainText('Foundation');
  await expect(page.locator('.ep-header select')).toContainText('Definición 11.3: fórmulas');
  await page.locator('details.ep-indice-desplegable > summary').click();
  const menu = page.getByRole('navigation', { name: 'Índice de pruebas de la tesis' });
  // El capítulo del resultado actual se abre solo; los demás se despliegan al pulsar su resumen.
  const capitulo11 = menu.locator('details').filter({ hasText: 'Capítulo 11' });
  if ((await capitulo11.getAttribute('open')) === null) await capitulo11.locator('summary').click();
  // Los enlaces del índice abren el resultado en una pestaña nueva.
  const [definicion] = await Promise.all([page.waitForEvent('popup'), menu.getByRole('link', { name: 'Definición 11.3: fórmulas', exact: true }).click()]);
  await expect(definicion).toHaveURL(/explorador\/definicion-formulas/);
  await expect(definicion.locator('.ep-header h1')).toHaveText('Definición 11.3: fórmulas');
  await definicion.close();
  const [completitud] = await Promise.all([page.waitForEvent('popup'), menu.getByRole('link', { name: 'Teorema 11.18: completitud de ND', exact: true }).click()]);
  await expect(completitud).toHaveURL(/explorador\/completitud-nd/);
  await expect(completitud.locator('.ep-header h1')).toHaveText('Teorema 11.18: completitud de ND');
  await completitud.close();
  await expect(page).toHaveURL(/explorador\/?$/);
  await page.locator('.ep-header select').selectOption('correccion-quicksort');
  await expect(page).toHaveURL(/explorador\/correccion-quicksort/);
  await expect(page.locator('.ep-header h1')).toHaveText('Teorema 12.12: corrección de quicksort');
});

for (const slug of ['debilitamiento', 'permutacion-quicksort', 'kalmar', 'descarga', 'ordenamiento-quicksort', 'terminacion-quicksort']) {
  test(`${slug}: navegación y enlace persistente`, async ({ page }, testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`/explorador/${slug}`);
    await expect(page.locator('.ep-shell')).toBeVisible();
    await expect(page.locator('.ep-empty')).toHaveCount(0);
    await expect(page.locator('.katex-error')).toHaveCount(0);
    // A broad `span { display:block }` rule must not break KaTeX's glyph layout.
    await expect(page.locator('.ep-proof-sections .katex-html .mord').first()).not.toHaveCSS('display', 'block');
    await expect(page.locator('.ep-toolbar > span').first()).toContainText(/paso 1/i);
    await page.getByRole('button', { name: 'Siguiente →', exact: true }).click();
    await expect(page).toHaveURL(/#/);
    const stepURL = page.url();
    const selected = await page.locator('.ep-toolbar > span').first().textContent();
    await page.reload();
    await expect(page.locator('.ep-toolbar > span').first()).toHaveText(selected!);
    await page.keyboard.press('ArrowRight');
    await expect(page).not.toHaveURL(stepURL);
    if (testInfo.project.name === 'mobile') {
      await page.getByRole('button', { name: 'Lean', exact: true }).click();
      await expect(page.locator('.ep-code')).toBeVisible();
      const selectedURL = page.url();
      await page.getByRole('button', { name: 'Metas', exact: true }).click();
      await expect(page.locator('.ep-goals')).toBeVisible();
      await expect(page).toHaveURL(selectedURL);
      await page.getByRole('button', { name: 'Siguiente →', exact: true }).click();
      await expect(page).not.toHaveURL(selectedURL);
      await expect(page.locator('.ep-goals')).toBeVisible();
      await page.getByRole('button', { name: 'Prueba', exact: true }).click();
      await expect(page.locator('.ep-math')).toBeVisible();
      const panel = await page.locator('.ep-math').boundingBox();
      for (const section of await page.locator('.ep-thesis-block').all()) {
        const box = await section.boundingBox();
        expect(box!.x + box!.width).toBeLessThanOrEqual(panel!.x + panel!.width);
      }
    } else {
      await expect(page.locator('.ep-code')).toBeVisible();
      await expect(page.locator('.ep-goals')).toBeVisible();
      const before = page.url();
      await page.locator('.ep-branch button').last().click();
      await expect(page).not.toHaveURL(before);
      await expect(page.locator('.ep-code-line.is-active').first()).toBeVisible();
      for (const handle of await page.locator('.ep-resizer').all()) {
        await handle.focus();
        for (let n = 0; n < 12; n++) await page.keyboard.press('ArrowRight');
      }
      const bounds = await page.locator('.ep-shell').boundingBox();
      const goals = await page.locator('.ep-goals').boundingBox();
      expect(goals!.x + goals!.width).toBeLessThanOrEqual(bounds!.x + bounds!.width + 1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.locator('.ep-shell')).toBeVisible();
    expect(errors).toEqual([]);
    await testInfo.attach(`${slug}-${testInfo.project.name}`, { body: await page.screenshot(), contentType: 'image/png' });
  });
}

test('el código resalta la prueba escrita sin añadir botones', async ({ page }, testInfo) => {
  await page.goto('/explorador/permutacion-quicksort');
  await expect(page.locator('astro-island[component-url*="ExploradorDePruebas"]')).not.toHaveAttribute('ssr');
  await expect(page.locator('.ep-math button')).toHaveCount(0);
  await expect(page.locator('.ep-math dialog')).toHaveCount(0);
  if (testInfo.project.name === 'mobile') await page.getByRole('button', { name: 'Lean', exact: true }).click();
  await page.locator('.ep-code-line').filter({ hasText: 'have hDerecha :' }).click();
  await expect(page).toHaveURL(/quicksort_perm.cons.right$/);
  if (testInfo.project.name === 'mobile') await page.getByRole('button', { name: 'Prueba', exact: true }).click();
  await expect(page.locator('.ep-thesis-block.is-active')).toContainText('la congruencia de');
});

test('las definiciones y preliminares de la tesis se leen en el explorador', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const d of DEFINICIONES) {
    await page.goto(`/explorador/${d.route}`);
    await expect(page.locator('.ep-header h1')).toHaveText(d.label);
    await expect(page.locator('.ep-thesis-block').first()).toBeVisible();
    await expect(page.locator('.katex-error')).toHaveCount(0);
    if (d.lean) await expect(page.locator('.ep-code-definicion code')).not.toBeEmpty();
    if (d.figura) await expect(page.locator('#figuras figure').first()).toBeAttached();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  }
  await page.goto('/explorador/definicion-quicksort');
  await page.locator('details.ep-indice-desplegable > summary').click();
  const [permutacion] = await Promise.all([page.waitForEvent('popup'), page.getByRole('navigation', { name: 'Índice de pruebas de la tesis' }).getByRole('link', { name: 'Teorema 12.8: permutación', exact: true }).click()]);
  await expect(permutacion).toHaveURL(/explorador\/permutacion-quicksort/);
  await permutacion.close();
  expect(errors).toEqual([]);
});

test('las demostraciones de los capítulos teóricos muestran su formalización Lean', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const t of PRUEBAS_TEORIA) {
    await page.goto(`/explorador/${t.route}`);
    await expect(page.locator('.ep-header h1')).toHaveText(t.label);
    await expect(page.locator('.explorador-kicker')).toContainText(`Capítulo ${t.capitulo} de la tesis`);
    await expect(page.locator('.ep-thesis-statement')).toBeVisible();
    await expect(page.locator('.ep-thesis-block').first()).toBeVisible();
    await expect(page.locator('#contexto')).toBeVisible();
    await expect(page.locator('.katex-error, .ep-empty')).toHaveCount(0);
    await expect(page.locator('.ep-toolbar')).toHaveCount(0);
    await expect(page.locator('.ep-lean .ep-teoria-declaracion[data-rol="principal"] .ep-code').first()).not.toBeEmpty();
    await expect(page.locator('#correspondencia .ep-teoria-fidelidad')).toBeVisible();
    await expect(page.locator('.ep-teoria-axiomas tbody tr').first()).toBeVisible();
    // Estados de prueba reales: la declaración principal los muestra abiertos.
    await expect(page.locator('.ep-teoria-declaracion[data-rol="principal"] .ep-teoria-estados').first()).toHaveAttribute('open', '');
    await expect(page.locator('.ep-teoria-declaracion[data-rol="principal"] .ep-teoria-objetivo').first()).toBeVisible();
    await expect(page.locator('.ep-header select')).toHaveValue(t.route);
    await expect(page.locator('.ep-header select option')).toHaveCount(25 + DEFINICIONES.length + PRUEBAS_TEORIA.length);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), t.route).toBe(true);
  }
  expect(errors).toEqual([]);
});

test('se navega entre demostraciones teóricas y pruebas con Lean', async ({ page }) => {
  const [primera, segunda] = PRUEBAS_TEORIA;
  await page.goto(`/explorador/${primera.route}`);
  await expect(page.getByRole('navigation', { name: 'Anterior y siguiente en la tesis (arriba)' }).locator('a[rel="prev"]')).toHaveCount(0);
  await page.getByRole('navigation', { name: 'Anterior y siguiente en la tesis (abajo)' }).locator('a[rel="next"]').click();
  await expect(page.locator('.ep-header h1')).toHaveText(segunda.label);
  await page.locator('details.ep-indice-desplegable > summary').click();
  const menu = page.getByRole('navigation', { name: 'Índice de pruebas de la tesis' });
  await expect(menu.locator('details[open]')).toContainText('Demostraciones (con Lean complementario)');
  await expect(menu.locator('a[aria-current="page"]')).toHaveText(segunda.label);
  await page.locator('.ep-header select').selectOption('correccion-quicksort');
  await expect(page).toHaveURL(/explorador\/correccion-quicksort/);
  await expect(page.locator('astro-island[component-url*="ExploradorDePruebas"]')).not.toHaveAttribute('ssr');
  await page.locator('.ep-header select').selectOption(primera.route);
  await expect(page).toHaveURL(new RegExp(`explorador/${primera.route}$`));
  await expect(page.locator('.ep-header h1')).toHaveText(primera.label);
});

test('fragmento mal formado no rompe la página', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/explorador/debilitamiento#%ZZ/step');
  await expect(page.locator('.ep-shell')).toBeVisible();
  expect(errors).toEqual([]);
});

test('los laboratorios siguen siendo simulaciones identificadas', async ({ page }) => {
  await page.goto('/modulos/preambulo/01-expresiones');
  await expect(page.getByText('No sustituye al elaborador ni al núcleo de Lean.', { exact: false })).toBeVisible();
  const input = page.getByRole('textbox', { name: 'Expresión Lean' });
  await input.fill('2 + 3');
  await page.getByRole('button', { name: 'Juzgar', exact: true }).click();
  await expect(page.getByText('Nat', { exact: true }).first()).toBeVisible();
  await input.fill('(fun (x : Nat) => x + 1) true');
  await page.getByRole('button', { name: 'Juzgar', exact: true }).click();
  await expect(page.getByText(/Error de tipo:/)).toBeVisible();
  await page.goto('/modulos/preambulo/07-tacticas');
  await expect(page.getByText(/Simulación didáctica de guiones curados:/)).toBeVisible();
  await page.getByRole('button', { name: /^ejecutar:/ }).scrollIntoViewIfNeeded();
  await expect(page.locator('astro-island[component-url*="VisorDeMetas"]')).not.toHaveAttribute('ssr');
  await page.getByRole('button', { name: /^ejecutar:/ }).click();
  await expect(page.getByText(/paso 1 \//)).toBeVisible();
});

test('los enlaces internos del sitio generado existen', async ({ page, request }) => {
  await page.goto('/explorador');
  const links = await page.locator('a[href^="/"]').evaluateAll(elements =>
    [...new Set(elements.map(e => e.getAttribute('href')!).filter(href => !href.startsWith('//'))) ]);
  for (const href of links) expect((await request.get(href.split('#')[0])).status(), href).toBe(200);
});

test('los estados de prueba de un teorema teórico se recorren por pasos y por líneas', async ({ page }) => {
  await page.goto('/explorador/lema-variables-libres');
  await expect(page.locator('astro-island[component-url*="DeclaracionesLean"]').first()).not.toHaveAttribute('ssr');
  const principal = page.locator('.ep-teoria-declaracion[data-rol="principal"]').first();
  await expect(principal.locator('.ep-teoria-estado-nav')).toContainText('Paso 1 de');
  const primera = await principal.locator('.ep-teoria-tactica').textContent();
  await principal.getByRole('button', { name: /^Paso siguiente/ }).click();
  await expect(principal.locator('.ep-teoria-estado-nav')).toContainText('Paso 2 de');
  await expect(principal.locator('.ep-teoria-tactica')).not.toHaveText(primera!);
  await principal.locator('.ep-teoria-linea-paso').last().click();
  await expect(principal.locator('.ep-teoria-linea-paso.is-active').first()).toBeVisible();
  await expect(principal.locator('.ep-teoria-estado-nav')).not.toContainText('Paso 2 de');
  // Una prueba por término muestra el tipo esperado, sin pasos.
  await page.goto('/explorador/derivacion-formal-completa');
  const termino = page.locator('.ep-teoria-declaracion[data-rol="principal"]').first();
  await expect(termino.locator('.ep-teoria-estados > summary')).toContainText('prueba por término');
  await expect(termino.locator('.ep-teoria-objetivo')).toBeVisible();
});

test('la demostración escrita y el código Lean se enlazan en los dos sentidos', async ({ page }) => {
  await page.goto('/explorador/lema-variables-libres');
  await expect(page.locator('astro-island[component-url*="DeclaracionesLean"]').first()).not.toHaveAttribute('ssr');
  // Un párrafo enlazado resalta sus líneas en Lean y elige el paso que empieza en ellas.
  const parrafo = page.locator('.ep-thesis-block.ep-teoria-enlazado').nth(4);
  await parrafo.click();
  await expect(parrafo).toHaveClass(/is-active/);
  await expect(page.locator('.ep-teoria-declaracion .is-enlazada').first()).toBeVisible();
  await expect(page.locator('.ep-teoria-declaracion[data-rol="principal"] .ep-teoria-linea-paso.is-active').first()).toBeVisible();
  // Pulsarlo de nuevo retira el resaltado.
  await parrafo.click();
  await expect(parrafo).not.toHaveClass(/is-active/);
  await expect(page.locator('.ep-teoria-declaracion .is-enlazada')).toHaveCount(0);
  // Un paso de Lean resalta el párrafo que lo justifica.
  await page.locator('.ep-teoria-declaracion[data-rol="principal"] .ep-teoria-linea-paso').last().click();
  await expect(page.locator('.ep-thesis-block.ep-teoria-enlazado.is-active').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

