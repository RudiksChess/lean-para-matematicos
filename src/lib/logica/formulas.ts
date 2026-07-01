/**
 * Fórmulas proposicionales, siguiendo el capítulo de lógica de la tesis.
 * Conectivos: ¬ → ∧ ∨ ↔; precedencia ¬ > ∧ > ∨ > → > ↔; → asocia a la derecha.
 */

export type Formula =
  | { tipo: 'atomo'; nombre: string }
  | { tipo: 'no'; sub: Formula }
  | { tipo: 'y'; izq: Formula; der: Formula }
  | { tipo: 'o'; izq: Formula; der: Formula }
  | { tipo: 'implica'; izq: Formula; der: Formula }
  | { tipo: 'sii'; izq: Formula; der: Formula };

export const atomo = (nombre: string): Formula => ({ tipo: 'atomo', nombre });
export const no = (sub: Formula): Formula => ({ tipo: 'no', sub });
export const y = (izq: Formula, der: Formula): Formula => ({ tipo: 'y', izq, der });
export const o = (izq: Formula, der: Formula): Formula => ({ tipo: 'o', izq, der });
export const implica = (izq: Formula, der: Formula): Formula => ({ tipo: 'implica', izq, der });
export const sii = (izq: Formula, der: Formula): Formula => ({ tipo: 'sii', izq, der });

export class ErrorDeFormula extends Error {}

/**
 * Parser. ASCII aceptado: ~ o ! (¬), & o /\ (∧), | o \/ (∨), -> (→), <-> (↔).
 * Átomos: p, q, r, … (una letra, subíndice opcional).
 */
export function parsearFormula(entrada: string): Formula {
  const s = entrada
    .replaceAll('<->', '↔')
    .replaceAll('->', '→')
    .replaceAll('/\\', '∧')
    .replaceAll('\\/', '∨')
    .replaceAll('&', '∧')
    .replaceAll('|', '∨')
    .replaceAll('~', '¬')
    .replaceAll('!', '¬');
  let pos = 0;

  const saltar = () => {
    while (pos < s.length && /\s/.test(s[pos])) pos++;
  };
  const mirar = () => {
    saltar();
    return s[pos];
  };

  // ↔ (menor precedencia)
  function fSii(): Formula {
    let izq = fImplica();
    while (mirar() === '↔') {
      pos++;
      izq = sii(izq, fImplica());
    }
    return izq;
  }
  // → (asocia a la derecha)
  function fImplica(): Formula {
    const izq = fO();
    if (mirar() === '→') {
      pos++;
      return implica(izq, fImplica());
    }
    return izq;
  }
  function fO(): Formula {
    let izq = fY();
    while (mirar() === '∨') {
      pos++;
      izq = o(izq, fY());
    }
    return izq;
  }
  function fY(): Formula {
    let izq = fNo();
    while (mirar() === '∧') {
      pos++;
      izq = y(izq, fNo());
    }
    return izq;
  }
  function fNo(): Formula {
    if (mirar() === '¬') {
      pos++;
      return no(fNo());
    }
    return fAtomo();
  }
  function fAtomo(): Formula {
    const c = mirar();
    if (c === '(') {
      pos++;
      const interior = fSii();
      if (mirar() !== ')') throw new ErrorDeFormula('Falta «)».');
      pos++;
      return interior;
    }
    if (c === '⊥') {
      pos++;
      // ⊥ como ¬(p₀→p₀) no hace falta aquí; se trata como átomo especial no permitido.
      throw new ErrorDeFormula('⊥ no es un átomo; escribe una fórmula con átomos p, q, r, …');
    }
    const m = s.slice(pos).match(/^[a-z][₀-₉0-9]*/u);
    if (!m) throw new ErrorDeFormula(`Se esperaba un átomo o «(» en la posición ${pos + 1}.`);
    pos += m[0].length;
    return atomo(m[0]);
  }

  const resultado = fSii();
  saltar();
  if (pos !== s.length)
    throw new ErrorDeFormula(`Entrada sobrante a partir de la posición ${pos + 1}.`);
  return resultado;
}

/** Átomos de φ, en orden de primera aparición. */
export function atomos(f: Formula): string[] {
  const vistos: string[] = [];
  function rec(g: Formula) {
    switch (g.tipo) {
      case 'atomo':
        if (!vistos.includes(g.nombre)) vistos.push(g.nombre);
        return;
      case 'no':
        rec(g.sub);
        return;
      default:
        rec(g.izq);
        rec(g.der);
    }
  }
  rec(f);
  return vistos;
}

/** Subfórmulas en orden de evaluación (postorden, sin duplicados textuales). */
export function subformulas(f: Formula): Formula[] {
  const lista: Formula[] = [];
  const textos = new Set<string>();
  function rec(g: Formula) {
    switch (g.tipo) {
      case 'atomo':
        break;
      case 'no':
        rec(g.sub);
        break;
      default:
        rec(g.izq);
        rec(g.der);
    }
    const t = aTextoFormula(g);
    if (!textos.has(t)) {
      textos.add(t);
      lista.push(g);
    }
  }
  rec(f);
  return lista;
}

const PRECEDENCIA: Record<Formula['tipo'], number> = {
  atomo: 5,
  no: 4,
  y: 3,
  o: 2,
  implica: 1,
  sii: 0,
};

export function aTextoFormula(f: Formula): string {
  function conParen(g: Formula, minPrec: number): string {
    const t = rec(g);
    return PRECEDENCIA[g.tipo] < minPrec ? `(${t})` : t;
  }
  function rec(g: Formula): string {
    switch (g.tipo) {
      case 'atomo':
        return g.nombre;
      case 'no':
        return `¬${conParen(g.sub, 4)}`;
      case 'y':
        return `${conParen(g.izq, 3)} ∧ ${conParen(g.der, 4)}`;
      case 'o':
        return `${conParen(g.izq, 2)} ∨ ${conParen(g.der, 3)}`;
      case 'implica':
        // asocia a la derecha: el lado izquierdo necesita paréntesis si es →
        return `${conParen(g.izq, 2)} → ${conParen(g.der, 1)}`;
      case 'sii':
        return `${conParen(g.izq, 1)} ↔ ${conParen(g.der, 1)}`;
    }
  }
  return rec(f);
}

export function aLatexFormula(f: Formula): string {
  return aTextoFormula(f)
    .replaceAll('¬', '\\neg ')
    .replaceAll('∧', '\\wedge ')
    .replaceAll('∨', '\\vee ')
    .replaceAll('→', '\\rightarrow ')
    .replaceAll('↔', '\\leftrightarrow ');
}
