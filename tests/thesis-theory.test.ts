import { describe, it, expect } from 'vitest';
import theory from '../src/data/explorador/generated/thesis-theory.json';
import thesis from '../src/data/explorador/generated/thesis-proofs.json';
import { renderTheory, renderThesis } from '../scripts/thesis-renderer.mjs';

interface Block { html: string; depth: number; marker: string }
interface Statement { kind: string; number: string | null; title: string; startLine: number; endLine: number; tex: string; blocks: Block[]; within?: { kind: string; number: string } }
interface Proof { id: string; chapter: number; startLine: number; endLine: number; tex: string; blocks: Block[]; statement: Statement }
const proofs = theory.proofs as unknown as Record<string, Proof>;
const html = (blocks: { html: string }[]) => blocks.map(b => b.html).join('\n');

describe('demostraciones de los capítulos teóricos de la tesis', () => {
  it('cubre las 16 demostraciones de los capítulos 7, 8 y 9 en la misma revisión', () => {
    expect(theory.commit).toBe(thesis.commit);
    const ids = Object.keys(proofs);
    expect(ids).toHaveLength(16);
    expect(ids.filter(id => id.startsWith('teoria-7-'))).toHaveLength(9);
    expect(ids.filter(id => id.startsWith('teoria-8-'))).toHaveLength(5);
    expect(ids.filter(id => id.startsWith('teoria-9-'))).toHaveLength(2);
    for (const [id, p] of Object.entries(proofs)) {
      expect(p.id).toBe(id);
      expect(p.blocks.length, id).toBeGreaterThan(0);
      expect(p.statement.blocks.length, id).toBeGreaterThan(0);
      expect([...p.blocks, ...p.statement.blocks].every(b => b.html && !b.html.includes('katex-error')), id).toBe(true);
      expect(p.statement.endLine, id).toBeLessThan(p.startLine);
    }
    // La tesis es privada: solo se publican demostraciones y enunciados, no capítulos enteros.
    expect(theory).not.toHaveProperty('sources');
  });

  it('numera los enunciados como LaTeX', () => {
    const header = (id: string) => { const s = proofs[id].statement; return `${s.kind} ${s.number}`; };
    expect(header('teoria-7-0')).toBe('Lema 7.6');
    expect(header('teoria-7-1')).toBe('Lema 7.23');
    expect(proofs['teoria-7-1'].statement.title).toBe('Lema de Sustitución');
    expect(header('teoria-7-4')).toBe('Corolario 7.43');
    expect(proofs['teoria-7-4'].statement.title).toBe('Church–Rosser para la conversión');
    expect(header('teoria-7-5')).toBe('Corolario 7.44');
    expect(header('teoria-7-8')).toBe('Lema 7.57');
    expect(header('teoria-8-0')).toBe('Ejemplo 8.5');
    expect(header('teoria-9-0')).toBe('Proposición 9.6');
    expect(header('teoria-9-1')).toBe('Proposición 9.9');
  });

  it('trata como «Derivación» la prosa con banderas que no tiene entorno propio', () => {
    for (const id of ['teoria-8-3', 'teoria-8-4']) {
      const s = proofs[id].statement;
      expect(s.kind).toBe('Derivación');
      expect(s.number).toBeNull();
      expect(s.within).toMatchObject({ kind: 'Ejemplo', number: '8.20' });
      expect(html(s.blocks)).toContain('class="banderas"');
    }
    expect(proofs['teoria-8-3'].statement.title).toBe('Derivación formal completa');
    expect(proofs['teoria-8-4'].statement.title).toBe('Derivación abreviada');
    expect(Object.values(proofs).filter(p => p.statement.kind === 'Derivación')).toHaveLength(2);
  });

  it('conserva las palabras de la tesis', () => {
    expect(proofs['teoria-7-1'].tex).toContain('Se procede por inducción sobre la estructura de (M).');
    expect(proofs['teoria-7-5'].tex).toContain('Como una forma normal carece de redexes');
    expect(proofs['teoria-9-0'].tex).toContain('\\multicolumn{1}{|l}{$p \\wedge q$}');
    expect(proofs['teoria-7-4'].statement.tex).not.toContain('\\begin{demostracion}');
  });

  it('renderiza banderas, cajas y alineaciones con el marcado del sitio', () => {
    const banderas = renderTheory('\\begin{flagderiv}[fd]\n\\introduce*{(a)}{\\beta : *}{}\n\\step{1}{* : \\square}{de \\ref{1}}\n\\conclude{2}{\\beta}{fin}\n\\end{flagderiv}', { 'fd:1': '(1)' })[0].html;
    expect(banderas).toMatch(/^<div class="banderas"><table>/);
    expect(banderas).toContain('<td class="bandera-num">(a)</td><td><span class="bandera-caja"><span class="bandera-intro">');
    expect(banderas).toContain('<td class="bandera-razon">de (1)</td>');
    // \conclude cierra la bandera: la última fila queda fuera de toda caja.
    expect(banderas).toMatch(/<td class="bandera-num">\(2\)<\/td><td><span class="katex">/);
    const cajas = html(proofs['teoria-9-0'].blocks);
    expect(cajas).toContain('border-top:1.5px solid currentColor');
    expect(cajas).toContain('4–6, 7–9');
    expect(html(proofs['teoria-7-1'].blocks)).toContain('\\begin{align*}');
    expect(() => renderTheory('\\begin{tabular}{cc}\na & b\n\\end{tabular}', {})).toThrow(/Unsupported tabular/);
    expect(() => renderTheory('\\begin{flagderiv}\n\\skipsteps{2}{x}{}\n\\end{flagderiv}', {})).toThrow(/Unsupported/);
    expect(() => renderTheory('\\begin{quote}x\\end{quote}', {})).toThrow(/Unsupported/);
  });

  it('no altera el renderizado de los capítulos ya publicados', () => {
    expect(renderThesis('Curry--Howard', {})[0].html).toBe('Curry--Howard');
    expect(renderTheory('Curry--Howard', {})[0].html).toBe('Curry–Howard');
    const p = thesis.proofs.weakening;
    expect(renderThesis(p.tex, thesis.refs)).toHaveLength(p.blocks.length);
  });
});
