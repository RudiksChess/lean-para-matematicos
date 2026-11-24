import { expect, test, type Locator, type Page } from '@playwright/test';
import { CHAPTERS } from '../../src/lib/explorador/menu';
import { ORDEN_DE_LECTURA } from '../../src/lib/explorador/orden';
import { PILOTOS } from '../../src/data/explorador/pilotos';
import { pruebaVisible } from '../../src/data/explorador/visibilidad';
import { DEFINICIONES } from '../../src/data/explorador/definiciones';
import { PRUEBAS_TEORIA } from '../../src/data/explorador/teoria';
import thesis from '../../src/data/explorador/generated/thesis-proofs.json' with { type: 'json' };

const TOTAL = 25 + DEFINICIONES.length + PRUEBAS_TEORIA.length;
const sinDesbordeHorizontal = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

/** Abre el índice del explorador (el diálogo de la cabecera de página) y lo devuelve. */
async function abrirIndice(page: Page): Promise<Locator> {
  // El guion del índice se ejecuta antes de `load`; tras una navegación hay que esperarlo.
  await page.waitForLoadState('load');
  await page.getByRole('button', { name: 'Índice del explorador', exact: true }).click();
  const indice = page.getByRole('dialog', { name: 'Índice del explorador' });
  await expect(indice).toBeVisible();
  return indice;
}

/** Va a una página desde el índice: despliega su capítulo si hace falta y pulsa su enlace. */
async function irDesdeElIndice(page: Page, capitulo: string, etiqueta: string) {
  const indice = await abrirIndice(page);
  const seccion = indice.locator('details').filter({ has: page.locator('summary', { hasText: capitulo }) });
  if ((await seccion.getAttribute('open')) === null) await seccion.locator('summary').click();
  await indice.getByRole('link', { name: etiqueta, exact: true }).click();
}

test('todos los resultados cargan estados reales sin errores de hidratación', async ({ page }) => {
  test.slow(); // Recorre las 25 páginas de prueba.
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const result of PILOTOS.filter(pruebaVisible)) {
    await page.goto(`/explorador/${result.route}`);
    await expect(page.locator('astro-island[component-url*="ExploradorDePruebas"]')).not.toHaveAttribute('ssr');
    await expect(page.locator('.ep-header h1')).toHaveText(result.thesis.label);
    // El control para cambiar de resultado (el botón del índice) cabe en la cabecera de la página.
    const header = await page.locator('.explorador-cabecera').boundingBox();
    const boton = await page.getByRole('button', { name: 'Índice del explorador', exact: true }).boundingBox();
    expect(boton!.x + boton!.width).toBeLessThanOrEqual(header!.x + header!.width + 1);
    await expect(page.locator('.ep-math [data-math-active="true"], .ep-math .ep-formula-linked')).toHaveCount(1);
    await expect(page.locator('.ep-math')).not.toContainText('Resultado intermedio:');
    await expect(page.locator('.ep-math')).not.toContainText('Metas pendientes después de esta instrucción:');
    await expect(page.locator('.ep-thesis-block')).toHaveCount(thesis.proofs[result.id as keyof typeof thesis.proofs].blocks.length);
    await expect(page.locator('.ep-code-line.is-active').first()).toBeAttached();
    await expect(page.locator('.ep-empty, .katex-error')).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test('catálogo completo por capítulo y navegación entre resultados', async ({ page }) => {
  await page.goto('/explorador');
  const catalogo = page.locator('[data-catalogo]');
  await expect(page.getByRole('heading', { level: 1, name: 'Explorador de pruebas' })).toBeVisible();
  await expect(catalogo.locator('.cat-entrada > a')).toHaveCount(TOTAL);
  for (const capitulo of CHAPTERS) {
    const seccion = catalogo.locator(`section#${capitulo.ancla}`);
    await expect(seccion.getByRole('heading', { level: 2 })).toContainText(`${capitulo.heading} ${capitulo.title}`);
    await expect(seccion.locator('.cat-entrada')).toHaveCount(capitulo.definitions.length + capitulo.theory.length + capitulo.proofs.length);
  }
  await expect(catalogo).toContainText(PRUEBAS_TEORIA[0].label);
  await expect(catalogo).not.toContainText('Foundation');
  // Del catálogo a un resultado, y de ahí a otros por el índice: siempre en la misma pestaña.
  await expect(catalogo.locator('.cat-entrada > a[href="/explorador/definicion-formulas"]')).toHaveText('Definición 11.3: fórmulas');
  await catalogo.locator('.cat-entrada > a[href="/explorador/definicion-formulas"]').click();
  await expect(page).toHaveURL(/explorador\/definicion-formulas/);
  await expect(page.locator('.ep-header h1')).toHaveText('Definición 11.3: fórmulas');
  // El capítulo del resultado actual está abierto en el índice; los demás se despliegan al pulsar su resumen.
  const indice = await abrirIndice(page);
  await expect(indice.locator('[data-filtro-item] a')).toHaveCount(TOTAL);
  await expect(indice.locator('details[open] > summary')).toHaveText(/Capítulo 11/);
  await indice.getByRole('link', { name: 'Teorema 11.18: completitud de ND', exact: true }).click();
  await expect(page).toHaveURL(/explorador\/completitud-nd/);
  await expect(page.locator('.ep-header h1')).toHaveText('Teorema 11.18: completitud de ND');
  await irDesdeElIndice(page, 'Capítulo 12', 'Teorema 12.12: corrección de quicksort');
  await expect(page).toHaveURL(/explorador\/correccion-quicksort/);
  await expect(page.locator('.ep-header h1')).toHaveText('Teorema 12.12: corrección de quicksort');
  expect(page.context().pages()).toHaveLength(1);
  // Las migas devuelven al capítulo en el catálogo.
  await page.locator('.explorador-cabecera .migas').getByRole('link', { name: 'Capítulo 12', exact: true }).click();
  await expect(page).toHaveURL(/explorador\/?#capitulo-12$/);
  await expect(page.locator('section#capitulo-12')).toBeInViewport();
});

test('el catálogo lista cada página una sola vez y se filtra por número o nombre', async ({ page }) => {
  await page.goto('/explorador');
  const catalogo = page.locator('[data-catalogo]');
  const enlaces = catalogo.locator('.cat-entrada > a');
  expect(await enlaces.evaluateAll(as => as.map(a => a.getAttribute('href')))).toEqual(ORDEN_DE_LECTURA.map(p => `/explorador/${p.route}`));
  expect(await enlaces.evaluateAll(as => as.map(a => a.textContent))).toEqual(ORDEN_DE_LECTURA.map(p => p.label));
  // Los dos teoremas principales van primero, fuera de la lista.
  expect(await catalogo.locator('a.cat-destacado').evaluateAll(as => as.map(a => a.getAttribute('href')))).toEqual(['/explorador/completitud-nd', '/explorador/correccion-quicksort']);
  const filtro = page.getByRole('searchbox', { name: 'Filtrar el catálogo' });
  const cuenta = catalogo.locator('[data-filtro-cuenta]');
  await expect(cuenta).toHaveText(`${TOTAL} páginas`);
  await filtro.fill('7.23');
  await expect(catalogo.locator('.cat-entrada:visible')).toHaveCount(1);
  await expect(catalogo.locator('.cat-entrada:visible > a')).toHaveText('Lema 7.23: lema de sustitución');
  await expect(cuenta).toHaveText(`1 de ${TOTAL} páginas`);
  // Los capítulos y grupos sin coincidencias se ocultan, igual que los destacados.
  await expect(catalogo.locator('section.cat-capitulo:visible')).toHaveCount(1);
  await expect(catalogo.locator('section#capitulo-7')).toBeVisible();
  await expect(catalogo.locator('.cat-destacados')).toBeHidden();
  // Sin distinguir mayúsculas ni acentos.
  await filtro.fill('KALMAR');
  await expect(catalogo.locator('.cat-entrada:visible > a')).toHaveText(['Lema 11.15: Kalmár']);
  await filtro.fill('sin coincidencias');
  await expect(catalogo.locator('.cat-entrada:visible')).toHaveCount(0);
  await expect(catalogo.locator('[data-filtro-vacio]')).toBeVisible();
  expect(await sinDesbordeHorizontal(page)).toBe(true);
  await filtro.press('Escape');
  await expect(filtro).toHaveValue('');
  await expect(catalogo.locator('.cat-entrada:visible')).toHaveCount(TOTAL);
  await expect(catalogo.locator('[data-filtro-vacio]')).toBeHidden();
  await expect(catalogo.locator('.cat-destacados')).toBeVisible();
  // Intro abre la primera coincidencia; los saltos por capítulo llevan a su sección.
  await page.getByRole('navigation', { name: 'Capítulos del catálogo' }).getByRole('link', { name: /Ap\. A/ }).click();
  await expect(page).toHaveURL(/#apendice-a$/);
  await expect(catalogo.locator('section#apendice-a')).toBeInViewport();
  await filtro.fill('12.8');
  await filtro.press('Enter');
  await expect(page).toHaveURL(/explorador\/permutacion-quicksort/);
});

test('el índice del explorador se abre, filtra, resalta la página actual y navega en la misma pestaña', async ({ page }, testInfo) => {
  await page.goto('/explorador/kalmar');
  const boton = page.getByRole('button', { name: 'Índice del explorador', exact: true });
  const indice = await abrirIndice(page);
  const campo = indice.getByRole('textbox', { name: 'Filtrar por número o nombre' });
  await expect(campo).toBeFocused();
  // La página actual está marcada, a la vista, y solo su capítulo está desplegado.
  const actual = indice.locator('a[aria-current="page"]');
  await expect(actual).toHaveCount(1);
  await expect(actual).toHaveText('Lema 11.15: Kalmár');
  await expect(actual).toBeInViewport();
  await expect(indice.locator('details[open]')).toHaveCount(1);
  await expect(indice.locator('details[open]')).toContainText('En el orden de la tesis');
  await expect(indice.getByRole('link', { name: 'Ver todo el catálogo' })).toHaveAttribute('href', '/explorador');
  await expect(indice.locator('a[target]')).toHaveCount(0);
  expect(await sinDesbordeHorizontal(page)).toBe(true);
  // El filtro deja solo las coincidencias, con su capítulo desplegado.
  await campo.fill('sustitucion');
  await expect(indice.locator('[data-filtro-item]:visible')).toHaveCount(1);
  await expect(indice.locator('[data-filtro-item]:visible a')).toHaveText('Lema 7.23: lema de sustitución');
  await expect(indice.locator('[data-filtro-cuenta]')).toHaveText(`1 de ${TOTAL} páginas`);
  await campo.fill('sin coincidencias');
  await expect(indice.locator('[data-filtro-vacio]')).toBeVisible();
  // Escape cierra, devuelve el foco al botón y deja el índice como estaba.
  await page.keyboard.press('Escape');
  await expect(indice).toBeHidden();
  await expect(boton).toBeFocused();
  await boton.click();
  await expect(campo).toHaveValue('');
  await expect(indice.locator('details[open] > summary')).toHaveText(/Capítulo 11/);
  if (testInfo.project.name !== 'mobile') {
    // En pantallas anchas es un panel lateral: un clic fuera lo cierra.
    const { width, height } = page.viewportSize()!;
    await page.mouse.click(width - 20, height / 2);
    await expect(indice).toBeHidden();
    await boton.click();
  }
  await indice.getByRole('button', { name: 'Cerrar el índice' }).click();
  await expect(indice).toBeHidden();
  // Con Intro en el filtro, o pulsando un enlace, se navega en la misma pestaña.
  await boton.click();
  await campo.fill('12.12');
  await campo.press('Enter');
  await expect(page).toHaveURL(/explorador\/correccion-quicksort/);
  await irDesdeElIndice(page, 'Capítulo 7', 'Lema 7.23: lema de sustitución');
  await expect(page).toHaveURL(/explorador\/lema-sustitucion$/);
  await expect(page.locator('.ep-header h1')).toHaveText('Lema 7.23: lema de sustitución');
  expect(page.context().pages()).toHaveLength(1);
});

test('el catálogo y el índice abierto no desbordan en un móvil estrecho', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/explorador');
  expect(await sinDesbordeHorizontal(page)).toBe(true);
  await page.getByRole('searchbox', { name: 'Filtrar el catálogo' }).fill('lema');
  expect(await sinDesbordeHorizontal(page)).toBe(true);
  for (const ruta of ['debilitamiento', 'lema-sustitucion', 'definicion-formulas']) {
    await page.goto(`/explorador/${ruta}`);
    expect(await sinDesbordeHorizontal(page), ruta).toBe(true);
    const indice = await abrirIndice(page);
    // En el móvil el índice ocupa toda la pantalla, sin salirse de ella.
    const caja = await indice.boundingBox();
    expect(caja!.x).toBeGreaterThanOrEqual(0);
    expect(caja!.x + caja!.width).toBeLessThanOrEqual(360 + 1);
    expect(caja!.height).toBeGreaterThanOrEqual(740 - 1);
    for (const resumen of await indice.locator('summary').all()) if ((await resumen.locator('..').getAttribute('open')) === null) await resumen.click();
    for (const enlace of await indice.locator('[data-filtro-item] a').all()) {
      const b = await enlace.boundingBox();
      expect(b!.x + b!.width, await enlace.textContent() ?? '').toBeLessThanOrEqual(360 + 1);
    }
    expect(await sinDesbordeHorizontal(page), `${ruta} con el índice abierto`).toBe(true);
  }
});

for (const slug of ['debilitamiento', 'permutacion-quicksort', 'kalmar', 'descarga', 'ordenamiento-quicksort', 'terminacion-quicksort']) {
  test(`${slug}: navegación y enlace persistente`, async ({ page }, testInfo) => {
    test.slow(); // Recorre todos los párrafos de la prueba, ahora a toda su longitud.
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
      // En pantallas estrechas las dos columnas se alternan con dos pestañas; el estado va bajo la línea activa.
      await page.getByRole('button', { name: 'Lean y estados', exact: true }).click();
      await expect(page.locator('.ep-code')).toBeVisible();
      await expect(page.locator('.ep-goals')).toBeVisible();
      await expect(page.locator('.ep-math')).toBeHidden();
      const selectedURL = page.url();
      await page.getByRole('button', { name: 'Siguiente →', exact: true }).click();
      await expect(page).not.toHaveURL(selectedURL);
      await expect(page.locator('.ep-goals')).toBeVisible();
      await page.getByRole('button', { name: 'Prueba escrita', exact: true }).click();
      await expect(page.locator('.ep-math')).toBeVisible();
      const panel = await page.locator('.ep-math').boundingBox();
      for (const section of await page.locator('.ep-thesis-block').all()) {
        const box = await section.boundingBox();
        expect(box!.x + box!.width).toBeLessThanOrEqual(panel!.x + panel!.width);
      }
    } else {
      // En pantallas anchas la prueba y el código se leen lado a lado, a toda su longitud.
      await expect(page.locator('.ep-math')).toBeVisible();
      await expect(page.locator('.ep-code')).toBeVisible();
      await expect(page.locator('.ep-goals')).toBeVisible();
      const before = page.url();
      await page.locator('.ep-code-line[role="button"]').last().click();
      await expect(page).not.toHaveURL(before);
      await expect(page.locator('.ep-code-line.is-active').first()).toBeVisible();
      const bounds = await page.locator('.ep-shell').boundingBox();
      const goals = await page.locator('.ep-goals').boundingBox();
      expect(goals!.x + goals!.width).toBeLessThanOrEqual(bounds!.x + bounds!.width + 1);
    }
    // Vista de lectura: ningún panel con barra de desplazamiento propia ni divisores que arrastrar.
    await expect(page.locator('.ep-resizer, .ep-branches')).toHaveCount(0);
    expect(await page.locator('.ep-shell').evaluate(shell => [...shell.querySelectorAll<HTMLElement>('*')].filter(e => {
      const estilo = getComputedStyle(e);
      return /auto|scroll/.test(estilo.overflowY + estilo.overflowX) && (e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2);
    }).map(e => e.className))).toEqual([]);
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
  if (testInfo.project.name === 'mobile') await page.getByRole('button', { name: 'Lean y estados', exact: true }).click();
  await page.locator('.ep-code-line').filter({ hasText: 'have hDerecha :' }).click();
  await expect(page).toHaveURL(/quicksort_perm.cons.right$/);
  if (testInfo.project.name === 'mobile') await page.getByRole('button', { name: 'Prueba escrita', exact: true }).click();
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
  // De una definición a una prueba de su capítulo por el índice, en la misma pestaña.
  await page.goto('/explorador/definicion-quicksort');
  await irDesdeElIndice(page, 'Capítulo 12', 'Teorema 12.8: permutación');
  await expect(page).toHaveURL(/explorador\/permutacion-quicksort/);
  await expect(page.locator('.ep-header h1')).toHaveText('Teorema 12.8: permutación');
  expect(page.context().pages()).toHaveLength(1);
  expect(errors).toEqual([]);
});

test('las demostraciones de los capítulos teóricos muestran su formalización Lean', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const t of PRUEBAS_TEORIA) {
    await page.goto(`/explorador/${t.route}`);
    await expect(page.locator('.ep-header h1')).toHaveText(t.label);
    await expect(page.locator(`.explorador-cabecera .migas a[href="/explorador#capitulo-${t.capitulo}"]`)).toHaveText(`Capítulo ${t.capitulo}`);
    await expect(page.locator('.explorador-cabecera .migas a[href="/explorador"]')).toHaveText('Explorador');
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
    // El índice (cerrado) marca esta página como la actual y ofrece todas las demás.
    await expect(page.locator('dialog.ep-indice a[aria-current="page"]')).toHaveAttribute('href', `/explorador/${t.route}`);
    await expect(page.locator('dialog.ep-indice [data-filtro-item] a')).toHaveCount(TOTAL);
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
  const menu = await abrirIndice(page);
  await expect(menu.locator('details[open]')).toContainText('Demostraciones');
  await expect(menu.locator('details[open]')).toContainText('con Lean complementario');
  await expect(menu.locator('a[aria-current="page"]')).toHaveText(segunda.label);
  await page.keyboard.press('Escape');
  // De una demostración teórica a una prueba con Lean y de vuelta, por el índice.
  await irDesdeElIndice(page, 'Capítulo 12', 'Teorema 12.12: corrección de quicksort');
  await expect(page).toHaveURL(/explorador\/correccion-quicksort/);
  await expect(page.locator('astro-island[component-url*="ExploradorDePruebas"]')).not.toHaveAttribute('ssr');
  await irDesdeElIndice(page, 'Capítulo 7', primera.label);
  await expect(page).toHaveURL(new RegExp(`explorador/${primera.route}$`));
  await expect(page.locator('.ep-header h1')).toHaveText(primera.label);
  expect(page.context().pages()).toHaveLength(1);
  // La posición del anterior/siguiente enlaza con el capítulo en el catálogo.
  const posicion = page.getByRole('navigation', { name: 'Anterior y siguiente en la tesis (arriba)' }).locator('a.ep-nav-posicion');
  await expect(posicion).toHaveText(`1 de ${TOTAL} · Capítulo 7`);
  await expect(posicion).toHaveAttribute('href', '/explorador#capitulo-7');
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
  // El catálogo enlaza todas las páginas del explorador; una página de prueba, sus lecciones y referencias.
  const links = new Set<string>();
  for (const ruta of ['/explorador', '/explorador/debilitamiento']) {
    await page.goto(ruta);
    for (const href of await page.locator('a[href^="/"]').evaluateAll(elements => elements.map(e => e.getAttribute('href')!).filter(href => !href.startsWith('//')))) links.add(href.split('#')[0]);
  }
  for (const href of links) expect((await request.get(href)).status(), href).toBe(200);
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

test('la consola oculta reproduce la verificación y no se anuncia', async ({ page, request }) => {
  // No está en los menús ni en el mapa del sitio; se llega tecleando «lean».
  await page.goto('/glosario');
  await expect(page.locator('a[href="/terminal"]')).toHaveCount(0);
  expect(await (await request.get('/sitemap-0.xml')).text()).not.toContain('/terminal');
  await page.locator('h1').click();
  await page.keyboard.type('lean');
  await expect(page).toHaveURL(/\/terminal$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  // La reproducción termina con todos los resultados comprobados y dice que es una reproducción.
  await expect(page.locator('#estado')).toHaveText('Verificado', { timeout: 60_000 });
  await expect(page.locator('#n-verificados')).toHaveText('25');
  // Los siete archivos de Thesis.lean quedan compilados, en su orden de importación.
  await expect(page.locator('#n-archivos')).toHaveText('7/7');
  await expect(page.locator('.archivo.ok')).toHaveCount(7);
  await expect(page.locator('.archivo').first()).toContainText('Thesis.Prop.Syntax');
  await expect(page.locator('.nodo.ok').first()).toBeVisible();
  await expect(page.locator('.pie-nota')).toContainText('Lean no se ejecuta en el navegador');
  await page.locator('#orden').fill('sorry');
  await page.keyboard.press('Enter');
  await expect(page.locator('#registro p').last()).toContainText('no se usa sorry');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});


test('«Siguiente» recorre el capítulo 11 en el orden de la tesis, sin saltar los lemas', async ({ page }) => {
  await page.goto('/explorador/definicion-falsedad');
  const siguiente = page.getByRole('navigation', { name: 'Anterior y siguiente en la tesis (arriba)' }).locator('a[rel="next"]');
  for (const titulo of [/Sección 11\.3\.2/, /Lema 11\.9/, /Lema 11\.10/, /Lema 11\.11/, /Sección 11\.5\.1/]) {
    await siguiente.click();
    await expect(page).toHaveTitle(titulo);
  }
});

test('vista de lectura: el código se coloca junto al párrafo elegido y sigue la lectura', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', 'En pantallas estrechas las columnas se alternan con pestañas.');
  await page.goto('/explorador/kalmar');
  const altura = (selector: string) => page.locator(selector).first().evaluate(e => Math.round(e.getBoundingClientRect().top));
  const alineados = async () => Math.abs(await altura('.ep-math [data-math-active="true"]') - await altura('.ep-code-line.is-active'));
  // Un clic en un párrafo de la prueba elige su paso: la línea de Lean queda a su altura, con su estado debajo.
  const parrafo = page.locator('.ep-thesis-block.is-pickable').nth(6);
  await parrafo.scrollIntoViewIfNeeded();
  await parrafo.click({ position: { x: 12, y: 6 } });
  await expect(parrafo).toHaveClass(/is-active/);
  await expect.poll(alineados).toBeLessThan(40);
  await expect(page.locator('.ep-code-line.is-active').first()).toBeInViewport();
  await expect(page.locator('.ep-goals')).toBeVisible();
  // Al seguir leyendo hacia abajo, el paso avanza solo y el código acompaña al párrafo.
  const paso = await page.locator('.ep-paso-cuenta').textContent();
  await page.locator('.ep-thesis-block').nth(30).scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 600);
  await expect(page.locator('.ep-paso-cuenta')).not.toHaveText(paso!);
  await expect(page.locator('.ep-code-line.is-active').first()).toBeInViewport();
});
