/**
 * Utilidades para dibujar figuras SVG en el servidor (componentes Astro).
 * Las figuras usan texto plano Unicode y variables CSS (ver styles/figuras.css),
 * de modo que funcionan en tema claro y oscuro sin JavaScript.
 */

export type Estilo = 'res' | 'def' | 'ok' | 'mal' | 'neutro' | 'ext' | 'acento' | 'regla' | 'pivote';

export const esc = (s: string): string =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** Anchura estimada de un texto en píxeles para una fuente serif de `size` px. */
export function ancho(texto: string, size = 13): number {
  let total = 0;
  for (const ch of texto) {
    if (/[ ,.;:'|!il\[\]()]/.test(ch)) total += 0.3;
    else if (/[mwMW⟦⟧⟹⟸⇔⟺]/.test(ch)) total += 0.85;
    else if (/[A-Z∀ΓΔΘΣ]/.test(ch)) total += 0.68;
    else if (/[ᵥ₀₁₂⁽⁾ᵃᵇᶜ]/.test(ch)) total += 0.3;
    else total += 0.54;
  }
  return total * size;
}

/** Corta `texto` en líneas de a lo sumo `max` píxeles de ancho. */
export function envolver(texto: string, max: number, size = 13): string[] {
  const lineas: string[] = [];
  for (const parrafo of texto.split('\n')) {
    let actual = '';
    for (const palabra of parrafo.split(' ')) {
      const candidata = actual ? `${actual} ${palabra}` : palabra;
      if (ancho(candidata, size) <= max || !actual) actual = candidata;
      else { lineas.push(actual); actual = palabra; }
    }
    lineas.push(actual);
  }
  return lineas;
}

export interface OpcionesTexto {
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
  peso?: 'normal' | 'bold';
  cursiva?: boolean;
  clase?: string;
  mono?: boolean;
  sans?: boolean;
}

export function texto(x: number, y: number, s: string, o: OpcionesTexto = {}): string {
  const size = o.size ?? 13;
  const clases = ['fg-texto', o.clase ?? '', o.mono ? 'fg-mono' : '', o.sans ? 'fg-sans' : ''].filter(Boolean).join(' ');
  const estilo = [o.peso === 'bold' ? 'font-weight:700' : '', o.cursiva ? 'font-style:italic' : ''].filter(Boolean).join(';');
  return `<text class="${clases}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${size}" text-anchor="${o.anchor ?? 'start'}"${estilo ? ` style="${estilo}"` : ''}>${esc(s)}</text>`;
}

/** Varias líneas de texto, centradas o alineadas a la izquierda a partir de (x, y). */
export function lineas(x: number, y: number, ls: string[], o: OpcionesTexto & { interlinea?: number } = {}): string {
  const size = o.size ?? 13;
  const paso = o.interlinea ?? size * 1.35;
  return ls.map((l, i) => texto(x, y + i * paso, l, o)).join('');
}

export function caja(x: number, y: number, w: number, h: number, estilo: Estilo = 'neutro', o: { rx?: number; dashed?: boolean; clase?: string } = {}): string {
  return `<rect class="fg-caja fg-${estilo}${o.dashed ? ' fg-dashed' : ''}${o.clase ? ' ' + o.clase : ''}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${o.rx ?? 6}"/>`;
}

export interface CajaTexto {
  x: number; y: number; w: number;
  titulo?: string;
  lineas?: string[];
  estilo?: Estilo;
  size?: number;
  dashed?: boolean;
  minH?: number;
  /** Fichas (reglas, resultados) que se dibujan bajo el texto. */
  fichas?: { texto: string; estilo?: Estilo; href?: string; titulo?: string }[];
  href?: string;
  centrar?: boolean;
}

/** Caja con título opcional, texto envuelto y fichas; devuelve el SVG y su altura. */
export function cajaTexto(c: CajaTexto): { svg: string; h: number } {
  const size = c.size ?? 12.5;
  const pad = 9;
  const interno = c.w - 2 * pad;
  const partes: string[] = [];
  let y = c.y + pad + size;
  if (c.titulo) {
    for (const l of envolver(c.titulo, interno, size)) {
      partes.push(texto(c.centrar ? c.x + c.w / 2 : c.x + pad, y, l, { size, peso: 'bold', anchor: c.centrar ? 'middle' : 'start' }));
      y += size * 1.35;
    }
    y += 2;
  }
  for (const l of c.lineas ?? []) {
    for (const sub of envolver(l, interno, size)) {
      partes.push(texto(c.centrar ? c.x + c.w / 2 : c.x + pad, y, sub, { size, anchor: c.centrar ? 'middle' : 'start' }));
      y += size * 1.35;
    }
  }
  if (c.fichas?.length) {
    y += 3;
    let fx = c.x + pad;
    let fy = y - size + 2;
    const fh = size + 5;
    for (const f of c.fichas) {
      const fw = ancho(f.texto, size - 1.5) + 10;
      if (fx + fw > c.x + c.w - pad && fx > c.x + pad) { fx = c.x + pad; fy += fh + 4; }
      const ficha = `${caja(fx, fy, fw, fh, f.estilo ?? 'regla', { rx: 4 })}${texto(fx + fw / 2, fy + fh - 4.5, f.texto, { size: size - 1.5, anchor: 'middle', sans: true })}`;
      partes.push(f.href ? `<a href="${esc(f.href)}" target="_blank" rel="noopener" class="fg-enlace"${f.titulo ? ` aria-label="${esc(f.titulo)}"` : ''}><title>${esc(f.titulo ?? f.texto)}</title>${ficha}</a>` : ficha);
      fx += fw + 5;
    }
    y = fy + fh + size * 0.4;
  }
  const h = Math.max(c.minH ?? 0, y - c.y + pad - size * 0.35);
  const cuerpo = `${caja(c.x, c.y, c.w, h, c.estilo ?? 'neutro', { dashed: c.dashed })}${partes.join('')}`;
  return { svg: c.href ? `<a href="${esc(c.href)}" target="_blank" rel="noopener" class="fg-enlace">${cuerpo}</a>` : cuerpo, h };
}

export interface OpcionesFlecha {
  dashed?: boolean;
  /** Desvío perpendicular para curvar la flecha (0 = recta). */
  curva?: number;
  etiqueta?: string;
  etiquetaLado?: 'izq' | 'der';
  sinPunta?: boolean;
  doble?: boolean;
  estilo?: Estilo | 'linea';
  size?: number;
}

export function flecha(x1: number, y1: number, x2: number, y2: number, o: OpcionesFlecha = {}): string {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const c = o.curva ?? 0;
  const cx = mx + nx * c, cy = my + ny * c;
  const d = c ? `M${x1.toFixed(1)},${y1.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}` : `M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`;
  const marcador = o.sinPunta ? '' : ` marker-end="url(#fg-punta)"${o.doble ? ' marker-start="url(#fg-punta-inicio)"' : ''}`;
  const clase = `fg-flecha${o.dashed ? ' fg-dashed' : ''}${o.estilo && o.estilo !== 'linea' ? ' fg-flecha-' + o.estilo : ''}`;
  let etiqueta = '';
  if (o.etiqueta) {
    const lado = o.etiquetaLado === 'der' ? -1 : 1;
    const ex = mx + nx * (c / 2 + 9 * lado), ey = my + ny * (c / 2 + 9 * lado) + 4;
    etiqueta = texto(ex, ey, o.etiqueta, { size: o.size ?? 11, anchor: 'middle', sans: true, clase: 'fg-suave' });
  }
  return `<path class="${clase}" d="${d}"${marcador}/>${etiqueta}`;
}

/** Envoltorio SVG con el marcador de flecha y el área de dibujo. */
export function raiz(w: number, h: number, cuerpo: string, o: { titulo?: string; clase?: string; minWidth?: number } = {}): string {
  return `<svg class="fg${o.clase ? ' ' + o.clase : ''}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"${o.titulo ? ` aria-label="${esc(o.titulo)}"` : ''} xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto${o.minWidth ? `;min-width:${o.minWidth}px` : ''}">` +
    `<defs><marker id="fg-punta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fg-punta"/></marker>` +
    `<marker id="fg-punta-inicio" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M10,0 L0,5 L10,10 z" class="fg-punta"/></marker></defs>` +
    cuerpo + '</svg>';
}

/** Árbol genérico de cajas (de arriba hacia abajo). */
export interface NodoCaja {
  etiqueta: string | string[];
  sub?: string;
  arista?: string;
  estilo?: Estilo;
  forma?: 'rect' | 'circulo';
  dashed?: boolean;
  href?: string;
  hijos?: NodoCaja[];
  size?: number;
}

export function arbolCajas(nodo: NodoCaja, o: { sep?: number; nivel?: number; size?: number; minW?: number } = {}): { svg: string; w: number; h: number } {
  const size = o.size ?? 12.5;
  const sep = o.sep ?? 16;
  const nivel = o.nivel ?? 46;
  const etiquetas = Array.isArray(nodo.etiqueta) ? nodo.etiqueta : [nodo.etiqueta];
  const circulo = nodo.forma === 'circulo';
  const nw = circulo ? 30 : Math.max(o.minW ?? 0, ...etiquetas.map((l) => ancho(l, nodo.size ?? size)), nodo.sub ? ancho(nodo.sub, size - 2) : 0) + 18;
  const nh = circulo ? 30 : etiquetas.length * size * 1.3 + (nodo.sub ? size * 1.1 : 0) + 12;
  const hijos = (nodo.hijos ?? []).map((h) => arbolCajas(h, { ...o, nivel, sep, size }));
  const anchoHijos = hijos.reduce((acc, h) => acc + h.w, 0) + Math.max(0, hijos.length - 1) * sep;
  const w = Math.max(nw, anchoHijos);
  const cx = w / 2;
  let partes: string[] = [];
  const forma = circulo
    ? `<circle class="fg-caja fg-${nodo.estilo ?? 'res'}${nodo.dashed ? ' fg-dashed' : ''}" cx="${cx}" cy="15" r="15"/>`
    : caja(cx - nw / 2, 0, nw, nh, nodo.estilo ?? 'res', { dashed: nodo.dashed });
  let cuerpo = forma;
  etiquetas.forEach((l, i) => { cuerpo += texto(cx, circulo ? 19.5 : 6 + size + i * size * 1.3, l, { size: nodo.size ?? size, anchor: 'middle' }); });
  if (nodo.sub) cuerpo += texto(cx, circulo ? 42 : nh - 6, nodo.sub, { size: size - 2, anchor: 'middle', clase: 'fg-suave', sans: true });
  partes.push(nodo.href ? `<a href="${esc(nodo.href)}" target="_blank" rel="noopener" class="fg-enlace">${cuerpo}</a>` : cuerpo);
  let x = (w - anchoHijos) / 2;
  let h = nh;
  for (const hijo of hijos) {
    const hx = x + hijo.w / 2;
    const top = nh + nivel;
    partes.push(`<path class="fg-flecha" d="M${cx},${nh} L${hx.toFixed(1)},${top}"/>`);
    const original = (nodo.hijos ?? [])[hijos.indexOf(hijo)];
    if (original?.arista) partes.push(texto((cx + hx) / 2 + (hx < cx ? -8 : 8), nh + nivel / 2 + 4, original.arista, { size: 11, anchor: hx < cx ? 'end' : 'start', sans: true, clase: 'fg-suave' }));
    partes.push(`<g transform="translate(${x.toFixed(1)},${top})">${hijo.svg}</g>`);
    h = Math.max(h, top + hijo.h);
    x += hijo.w + sep;
  }
  return { svg: partes.join(''), w, h };
}

/** Árbol de derivación al estilo bussproofs: premisas arriba, conclusión abajo. */
export interface NodoDerivacion {
  concl: string;
  regla?: string;
  hijos?: NodoDerivacion[];
  /** Hoja con puntos suspensivos (una derivación conocida). */
  abierta?: boolean;
}

export function arbolDerivacion(n: NodoDerivacion, size = 13): { svg: string; w: number; h: number } {
  const gap = 22;
  const alto = size * 1.5;
  const hijos = (n.hijos ?? []).map((h) => arbolDerivacion(h, size));
  const wConcl = ancho(n.concl, size) + 12;
  const wRegla = n.regla ? ancho(n.regla, size - 2) + 10 : 0;
  const wHijos = hijos.reduce((a, h) => a + h.w, 0) + Math.max(0, hijos.length - 1) * gap;
  const wLinea = Math.max(wConcl, wHijos);
  const w = wLinea + wRegla;
  const hHijos = hijos.length ? Math.max(...hijos.map((h) => h.h)) : (n.abierta ? alto : 0);
  const h = hHijos + (hijos.length || n.regla || n.abierta ? alto + 6 : alto);
  const partes: string[] = [];
  let x = (wLinea - wHijos) / 2;
  for (const hijo of hijos) {
    partes.push(`<g transform="translate(${x.toFixed(1)},${(hHijos - hijo.h).toFixed(1)})">${hijo.svg}</g>`);
    x += hijo.w + gap;
  }
  if (n.abierta) partes.push(texto(wLinea / 2, alto - 4, '⋮', { size, anchor: 'middle', clase: 'fg-suave' }));
  const yLinea = hHijos + 4;
  if (hijos.length || n.regla || n.abierta) {
    partes.push(`<path class="fg-linea" d="M${((wLinea - wLinea) / 2).toFixed(1)},${yLinea} L${wLinea.toFixed(1)},${yLinea}"/>`);
    if (n.regla) partes.push(texto(wLinea + 5, yLinea + 4, n.regla, { size: size - 2, sans: true, clase: 'fg-suave' }));
  }
  partes.push(texto(wLinea / 2, h - 5, n.concl, { size, anchor: 'middle' }));
  return { svg: partes.join(''), w, h };
}
