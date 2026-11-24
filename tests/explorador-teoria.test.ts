import { describe, expect, it } from 'vitest';
import teoria from '../src/data/explorador/generated/thesis-theory.json';
import leanGenerado from '../src/data/explorador/generated/theory-lean.json';
import { ENLACES_TEORIA } from '../src/data/explorador/enlaces-teoria';
import { LEAN_DE_TEORIA, leanDeTeoria } from '../src/data/explorador/teoria-lean';
import { PRUEBAS_TEORIA, pruebaTeoriaPorId, pruebaTeoriaPorRuta } from '../src/data/explorador/teoria';
import { PILOTOS } from '../src/data/explorador/pilotos';
import { DEFINICIONES } from '../src/data/explorador/definiciones';
import { pruebaVisible } from '../src/data/explorador/visibilidad';
import { CHAPTERS } from '../src/lib/explorador/menu';
import { ORDEN_DE_LECTURA, vecinosDeLectura } from '../src/lib/explorador/orden';

type Bloque = { html: string; depth: number; marker: string };
type Datos = { id: string; chapter: number; path: string; startLine: number; endLine: number; blocks: Bloque[]; statement: { kind: string; number: string | null; startLine: number; endLine: number; blocks: Bloque[] } };
const proofs = teoria.proofs as unknown as Record<string, Datos>;

describe('demostraciones de los capítulos teóricos (7–9)', () => {
  it('el catálogo y el texto importado se corresponden uno a uno', () => {
    expect(Object.keys(proofs).sort()).toEqual(PRUEBAS_TEORIA.map(t => t.id).sort());
    for (const t of PRUEBAS_TEORIA) {
      const datos = proofs[t.id];
      expect(datos.id, t.id).toBe(t.id);
      expect(datos.chapter, t.id).toBe(t.capitulo);
      expect(t.id, t.id).toMatch(new RegExp(`^teoria-${t.capitulo}-\\d+$`));
      expect(datos.blocks.length, t.id).toBeGreaterThan(0);
      expect(datos.statement.blocks.length, t.id).toBeGreaterThan(0);
      expect(datos.endLine, t.id).toBeGreaterThanOrEqual(datos.startLine);
      for (const block of [...datos.blocks, ...datos.statement.blocks]) expect(block.html, t.id).not.toContain('katex-error');
      // La etiqueta editorial lleva el tipo y el número del enunciado importado.
      if (datos.statement.number) expect(t.label, t.id).toContain(`${datos.statement.kind} ${datos.statement.number}`);
      expect(pruebaTeoriaPorId(t.id)).toBe(t);
      expect(pruebaTeoriaPorRuta(t.route)).toBe(t);
    }
  });

  it('las rutas e identificadores del explorador son únicos', () => {
    const paginas = [...PILOTOS, ...DEFINICIONES, ...PRUEBAS_TEORIA];
    const rutas = paginas.map(p => p.route);
    const ids = paginas.map(p => p.id);
    expect(new Set(rutas).size).toBe(rutas.length);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of PRUEBAS_TEORIA) expect(t.route, t.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('el menú y el orden de lectura las incluyen en el orden de la tesis', () => {
    expect(CHAPTERS.map(c => c.number)).toEqual([7, 8, 9, 11, 12, 'A']);
    expect(CHAPTERS.flatMap(c => c.theory.map(t => t.id))).toEqual(PRUEBAS_TEORIA.map(t => t.id));
    for (const c of CHAPTERS) expect(c.theory.every(t => t.capitulo === c.number), c.heading).toBe(true);
    const esperadas = [...PILOTOS.filter(pruebaVisible), ...DEFINICIONES, ...PRUEBAS_TEORIA].map(p => p.id);
    const orden = ORDEN_DE_LECTURA.map(p => p.id);
    expect(new Set(orden).size).toBe(orden.length);
    expect([...orden].sort()).toEqual([...esperadas].sort());
    expect(orden.slice(0, PRUEBAS_TEORIA.length)).toEqual(PRUEBAS_TEORIA.map(t => t.id));
    const primera = vecinosDeLectura(PRUEBAS_TEORIA[0].id);
    expect(primera.anterior).toBeUndefined();
    expect(primera.posicion).toBe(1);
    expect(primera.heading).toBe('Capítulo 7');
    const ultima = vecinosDeLectura(PRUEBAS_TEORIA.at(-1)!.id);
    expect(ultima.heading).toBe('Capítulo 9');
    expect(ultima.siguiente?.heading).toBe('Capítulo 11');
  });

  it('cada demostración tiene su formalización Lean importada, con los axiomas que imprime Lean', () => {
    const codigo = leanGenerado.proofs as unknown as Record<string, { path: string; declarations: { name: string; role: string; keyword: string; code: string; axioms?: string[] }[] }>;
    expect(LEAN_DE_TEORIA.map(l => l.id)).toEqual(PRUEBAS_TEORIA.map(t => t.id));
    expect(Object.keys(codigo).sort()).toEqual(PRUEBAS_TEORIA.map(t => t.id).sort());
    for (const t of PRUEBAS_TEORIA) {
      const lean = leanDeTeoria(t.id)!;
      const { path, declarations } = codigo[t.id];
      expect(path, t.id).toBe(lean.modulo);
      expect(declarations.map(d => d.name), t.id).toEqual([...lean.principal, ...lean.pasos, ...lean.definiciones]);
      expect(lean.principal.length, t.id).toBeGreaterThan(0);
      expect(lean.diferencias.length, t.id).toBeGreaterThan(0);
      for (const d of declarations.filter(d => d.role === 'principal')) {
        expect(d.keyword, d.name).toBe('theorem');
        expect(d.axioms!.every(a => ['propext', 'Classical.choice', 'Quot.sound'].includes(a)), d.name).toBe(true);
      }
      // Un enunciado que no es el de la tesis debe decirlo con una hipótesis o una diferencia explícita.
      if (lean.fidelidad !== 'idéntico') expect(lean.diferencias.join(' '), t.id).toMatch(/hipótesis/);
    }
  });

  it('los enlaces entre la demostración escrita y Lean apuntan a bloques y líneas que existen', () => {
    const codigo = leanGenerado.proofs as unknown as Record<string, { declarations: { name: string; role: string; startLine: number; endLine: number }[] }>;
    expect(Object.keys(ENLACES_TEORIA).sort()).toEqual(PRUEBAS_TEORIA.map(t => t.id).sort());
    for (const t of PRUEBAS_TEORIA) {
      const enlaces = ENLACES_TEORIA[t.id];
      expect(enlaces.length, t.id).toBeGreaterThan(0);
      const usados = enlaces.flatMap(e => e.bloques);
      // Cada párrafo enlaza a lo sumo con un fragmento de código.
      expect(new Set(usados).size, t.id).toBe(usados.length);
      for (const e of enlaces) {
        expect(e.bloques.length, t.id).toBeGreaterThan(0);
        for (const b of e.bloques) expect(b >= 0 && b < proofs[t.id].blocks.length, `${t.id}: bloque ${b}`).toBe(true);
        const d = codigo[t.id].declarations.find(d => d.name === e.declaracion);
        expect(d && d.role !== 'definicion', `${t.id}: ${e.declaracion}`).toBeTruthy();
        expect(e.lineas[0] <= e.lineas[1] && e.lineas[0] >= d!.startLine && e.lineas[1] <= d!.endLine, `${t.id}: ${e.declaracion} ${e.lineas}`).toBe(true);
      }
    }
  });
});
