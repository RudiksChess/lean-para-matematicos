import { describe, expect, it } from 'vitest';
import { CATALOGO, DESTACADOS, ENTRADAS_DEL_CATALOGO, INSIGNIAS, partirEtiqueta } from '../src/lib/explorador/catalogo';
import { coincide, normalizar, palabrasDe, textoDeCuenta } from '../src/lib/explorador/filtro';
import { CHAPTERS, anclaDeCapitulo } from '../src/lib/explorador/menu';
import { ORDEN_DE_LECTURA, ORDEN_POR_CAPITULO, vecinosDeLectura } from '../src/lib/explorador/orden';
import { DEFINICIONES } from '../src/data/explorador/definiciones';
import { PRUEBAS_TEORIA } from '../src/data/explorador/teoria';

describe('catálogo del explorador', () => {
  it('lista cada página del orden de lectura exactamente una vez y en ese orden', () => {
    expect(ENTRADAS_DEL_CATALOGO.map(e => e.id)).toEqual(ORDEN_DE_LECTURA.map(p => p.id));
    expect(ENTRADAS_DEL_CATALOGO.map(e => e.route)).toEqual(ORDEN_DE_LECTURA.map(p => p.route));
    expect(ENTRADAS_DEL_CATALOGO.map(e => e.label)).toEqual(ORDEN_DE_LECTURA.map(p => p.label));
    expect(new Set(ENTRADAS_DEL_CATALOGO.map(e => e.route)).size).toBe(ENTRADAS_DEL_CATALOGO.length);
    expect(CATALOGO.reduce((n, c) => n + c.total, 0)).toBe(ORDEN_DE_LECTURA.length);
  });

  it('conserva los capítulos, con ancla y descripción, y los lista en el orden de la tesis', () => {
    expect(CATALOGO.map(c => c.ancla)).toEqual(['capitulo-7', 'capitulo-8', 'capitulo-9', 'capitulo-11', 'capitulo-12', 'apendice-a']);
    expect(CATALOGO.map(c => c.ancla)).toEqual(CHAPTERS.map(c => anclaDeCapitulo(c.number)));
    for (const capitulo of CATALOGO) {
      expect(capitulo.descripcion, capitulo.heading).toBeTruthy();
      expect(capitulo.grupos.every(g => g.entradas.length > 0), capitulo.heading).toBe(true);
      expect(capitulo.grupos, capitulo.heading).toHaveLength(1);
      expect(capitulo.grupos.every(g => g.clase === 'mixto' || g.entradas.every(e => e.clase === g.clase)), capitulo.heading).toBe(true);
    }
    expect(CATALOGO.flatMap(c => c.grupos.filter(g => g.clase === 'teoria').map(() => c.number))).toEqual([7, 8, 9]);
    expect(CATALOGO.flatMap(c => c.grupos.filter(g => g.clase === 'mixto').map(() => c.number))).toEqual([11, 12]);
    expect(CATALOGO.flatMap(c => c.grupos.filter(g => g.clase === 'prueba').map(() => c.number))).toEqual(['A']);
    expect(CATALOGO.find(c => c.number === 11)!.cuentas).toBe('14 definiciones y preliminares · 9 pruebas');
    expect(ORDEN_DE_LECTURA.every(p => CATALOGO.some(c => c.ancla === p.ancla && c.heading === p.heading))).toBe(true);
    expect(vecinosDeLectura('teoria-7-1')).toMatchObject({ posicion: 2, heading: 'Capítulo 7', ancla: 'capitulo-7' });
  });

  it('«Siguiente» sigue la tesis: ningún resultado queda detrás de las definiciones posteriores', () => {
    const etiquetas = ORDEN_DE_LECTURA.map(p => p.label);
    const tras = (inicio: string) => etiquetas[etiquetas.findIndex(l => l.startsWith(inicio)) + 1];
    // Definición 11.8 → Sección 11.3.2 (convenios, que la tesis pone a continuación) → Lema 11.9.
    expect(vecinosDeLectura('def-falsedad').siguiente?.id).toBe('nd-convenios');
    expect(vecinosDeLectura('nd-convenios').siguiente?.id).toBe('weakening');
    expect(tras('Lema 11.9')).toMatch(/^Lema 11\.10/);
    expect(tras('Lema 11.11')).toMatch(/^Sección 11\.5\.1/);
    expect(tras('Definición 11.13')).toMatch(/^Lema 11\.14/);
    expect(tras('Definición 12.4')).toMatch(/^Lema 12\.5/);
    // Los números de la tesis (11.3, 11.4, …, 11.18) no retroceden dentro de un capítulo.
    for (const capitulo of ORDEN_POR_CAPITULO) {
      const numeros = capitulo.paginas.map(p => p.label.match(/^(?:Definición|Nota|Lema|Teorema|Proposición|Corolario|Ejemplo) (?:\d+|A)\.(\d+)/)?.[1]).filter(Boolean).map(Number);
      expect(numeros, String(capitulo.number)).toEqual([...numeros].sort((a, b) => a - b));
    }
  });

  it('da a cada entrada número, nombre, resumen e insignias deducidas de los datos', () => {
    expect(partirEtiqueta('Lema 7.23: lema de sustitución')).toEqual({ numero: 'Lema 7.23', nombre: 'lema de sustitución' });
    expect(partirEtiqueta('Ejemplo 8.13: derivación de α : ∗, x : α ⊢ x : α')).toEqual({ numero: 'Ejemplo 8.13', nombre: 'derivación de α : ∗, x : α ⊢ x : α' });
    expect(partirEtiqueta('Sin número')).toEqual({ numero: 'Sin número', nombre: '' });
    for (const e of ENTRADAS_DEL_CATALOGO) {
      expect(e.numero, e.id).toMatch(/\d/);
      expect(e.nombre, e.id).not.toBe('');
      expect(`${e.numero}: ${e.nombre}`, e.id).toBe(e.label);
      expect(e.resumen.length, e.id).toBeGreaterThan(10);
      expect(e.insignias.every(i => i in INSIGNIAS), e.id).toBe(true);
    }
    const insignias = (id: string) => ENTRADAS_DEL_CATALOGO.find(e => e.id === id)!.insignias;
    for (const d of DEFINICIONES) expect(insignias(d.id), d.id).toEqual([...(d.lean ? ['Lean'] : []), ...(d.figura ? ['Figuras'] : [])]);
    for (const t of PRUEBAS_TEORIA) expect(insignias(t.id), t.id).toEqual(expect.arrayContaining(['Lean', 'Estados']));
    expect(insignias('weakening')).toEqual(['Lean', 'Estados', 'Figuras']);
    expect(DESTACADOS.map(e => e.route)).toEqual(['completitud-nd', 'correccion-quicksort']);
  });
});

describe('filtro del explorador', () => {
  const filtrar = (consulta: string) => ENTRADAS_DEL_CATALOGO.filter(e => coincide(e.label, consulta)).map(e => e.route);

  it('compara sin mayúsculas ni diacríticos y exige todas las palabras', () => {
    expect(normalizar('  Kalmár ')).toBe('kalmar');
    expect(palabrasDe(' Lema   SUSTITUCIÓN ')).toEqual(['lema', 'sustitucion']);
    expect(coincide('Lema 11.15: Kalmár', 'kalmar lema')).toBe(true);
    expect(coincide('Lema 11.15: Kalmár', 'kalmar teorema')).toBe(false);
    expect(coincide('Lema 11.15: Kalmár', '')).toBe(true);
  });

  it('encuentra los resultados por número o por nombre', () => {
    expect(filtrar('7.23')).toEqual(['lema-sustitucion']);
    expect(filtrar('sustitucion')).toEqual(['lema-sustitucion']);
    expect(filtrar('KALMAR')).toEqual(['kalmar']);
    expect(filtrar('12.8')).toEqual(['permutacion-quicksort']);
    expect(filtrar('12.12')).toEqual(['correccion-quicksort']);
    expect(filtrar('definición 11.')).toHaveLength(DEFINICIONES.filter(d => d.capitulo === 11 && d.tipo === 'definicion').length);
    expect(filtrar('sin coincidencias')).toEqual([]);
  });

  it('redacta la cuenta de páginas', () => {
    expect(textoDeCuenta(60, 60, false)).toBe('60 páginas');
    expect(textoDeCuenta(1, 60, true)).toBe('1 de 60 páginas');
  });
});
