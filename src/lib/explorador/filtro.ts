/**
 * Filtro de las listas del explorador (catálogo e índice): compara sin
 * mayúsculas ni diacríticos y oculta los grupos que quedan vacíos.
 *
 * Marcado que espera `conectarFiltro` dentro de la raíz:
 * - `[data-filtro-entrada]`: el `<input>`;
 * - `[data-filtro-item]` con `data-texto` ya normalizado: cada entrada;
 * - `[data-filtro-grupo]`: contenedor que se oculta si no le quedan entradas
 *   (pueden anidarse; un `<details>` se abre mientras se filtra y recupera
 *   después el estado que tenía);
 * - `[data-filtro-cuenta]`: texto con el número de entradas visibles;
 * - `[data-filtro-vacio]`: aviso que se muestra cuando no coincide ninguna;
 * - `[data-filtro-ocultar]`: lo que solo se ve sin filtro.
 */

/** Minúsculas y sin diacríticos: «Kalmár» y «kalmar» coinciden. */
export const normalizar = (texto: string) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** Palabras de una consulta, ya normalizadas. */
export const palabrasDe = (consulta: string) => normalizar(consulta).split(/\s+/).filter(Boolean);

/** Cierto si todas las palabras de la consulta aparecen en el texto. */
export function coincide(texto: string, consulta: string): boolean {
  const normalizado = normalizar(texto);
  return palabrasDe(consulta).every((palabra) => normalizado.includes(palabra));
}

/** «60 páginas» sin filtro; «3 de 60 páginas» con él. */
export const textoDeCuenta = (visibles: number, total: number, filtrando: boolean) =>
  filtrando ? `${visibles} de ${total} páginas` : `${total} páginas`;

export function conectarFiltro(raiz: HTMLElement): { limpiar: () => void } | undefined {
  const entrada = raiz.querySelector<HTMLInputElement>('[data-filtro-entrada]');
  if (!entrada) return undefined;
  const items = [...raiz.querySelectorAll<HTMLElement>('[data-filtro-item]')];
  const grupos = [...raiz.querySelectorAll<HTMLElement>('[data-filtro-grupo]')];
  const cuenta = raiz.querySelector<HTMLElement>('[data-filtro-cuenta]');
  const vacio = raiz.querySelector<HTMLElement>('[data-filtro-vacio]');
  const aparte = [...raiz.querySelectorAll<HTMLElement>('[data-filtro-ocultar]')];
  // Estado de cada desplegable fuera del filtro, para devolvérselo al limpiar.
  const abiertos = new Map<HTMLDetailsElement, boolean>();
  let filtrando = false;
  for (const grupo of grupos) {
    if (!(grupo instanceof HTMLDetailsElement)) continue;
    abiertos.set(grupo, grupo.open);
    grupo.addEventListener('toggle', () => { if (!filtrando) abiertos.set(grupo, grupo.open); });
  }

  const aplicar = () => {
    const palabras = palabrasDe(entrada.value);
    filtrando = palabras.length > 0;
    let visibles = 0;
    for (const item of items) {
      const texto = item.dataset.texto ?? '';
      const visible = palabras.every((palabra) => texto.includes(palabra));
      item.hidden = !visible;
      if (visible) visibles += 1;
    }
    for (const grupo of grupos) {
      const quedan = grupo.querySelector('[data-filtro-item]:not([hidden])') !== null;
      grupo.hidden = !quedan;
      if (grupo instanceof HTMLDetailsElement) grupo.open = filtrando ? quedan : abiertos.get(grupo) ?? false;
    }
    for (const elemento of aparte) elemento.hidden = filtrando;
    if (cuenta) cuenta.textContent = textoDeCuenta(visibles, items.length, filtrando);
    if (vacio) vacio.hidden = visibles > 0;
  };
  const limpiar = () => { if (entrada.value) { entrada.value = ''; aplicar(); } };

  entrada.addEventListener('input', aplicar);
  entrada.addEventListener('keydown', (evento) => {
    // Intro abre la primera coincidencia; Escape borra el filtro (dentro de un
    // <dialog> se deja pasar: allí Escape cierra el diálogo).
    if (evento.key === 'Enter' && filtrando) {
      const primero = items.find((item) => !item.hidden)?.querySelector<HTMLAnchorElement>('a[href]');
      if (primero) { evento.preventDefault(); window.location.assign(primero.href); }
    }
    if (evento.key === 'Escape' && entrada.value && !entrada.closest('dialog')) { evento.preventDefault(); limpiar(); }
  });
  // Al volver con el historial el navegador puede restaurar el texto del campo.
  if (entrada.value) aplicar();
  window.addEventListener('pageshow', () => { if (entrada.value || filtrando) aplicar(); });
  return { limpiar };
}
