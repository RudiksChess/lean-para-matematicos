/**
 * El algoritmo de Kalmár, EJECUTABLE: dada una tautología del fragmento
 * {¬,→}, construye efectivamente su derivación en deducción natural,
 * siguiendo la demostración del capítulo de completitud de la tesis:
 *
 *   1. Lema de Kalmár (BILATERAL): para cada valuación v, el contexto de
 *      literales Γ_v deriva φ si v(φ)=T y deriva ¬φ si v(φ)=F.
 *   2. Descarga: las 2^k derivaciones se funden descargando los átomos
 *      uno a uno mediante el análisis por casos clásico (byCases, vía RAA).
 *
 * Cada nodo de la derivación lleva su secuente y su regla, de modo que un
 * verificador independiente (verificarDerivacion) puede comprobar que cada
 * paso es una instancia correcta de la regla que lo etiqueta.
 */
import { type Formula, type Valuacion, aTextoFormula, atomos, no, implica } from './formulas';
import { evaluar } from './semantica';

/* ---------- secuentes y derivaciones etiquetadas ---------- */

export type Regla =
  | 'hipótesis' // φ ∈ Γ ⟹ Γ ⊢ φ
  | '→i' // de Γ,ψ ⊢ χ se concluye Γ ⊢ ψ→χ
  | '→e' // de Γ ⊢ ψ→χ y Γ ⊢ ψ se concluye Γ ⊢ χ
  | '¬i' // de Γ,ψ ⊢ ⊥ se concluye Γ ⊢ ¬ψ
  | '¬e' // de Γ ⊢ ψ y Γ ⊢ ¬ψ se concluye Γ ⊢ ⊥
  | '⊥e' // de Γ ⊢ ⊥ se concluye Γ ⊢ χ
  | 'dni' // regla derivada: de Γ ⊢ ψ se concluye Γ ⊢ ¬¬ψ
  | 'byCases'; // regla derivada (clásica): de Γ,p ⊢ φ y Γ,¬p ⊢ φ se concluye Γ ⊢ φ

/** ⊥ no está en el fragmento como fórmula; se representa aparte. */
export type Meta = Formula | '⊥';

export interface Sequente {
  /** Contexto como lista de fórmulas (se compara por texto). */
  ctx: Formula[];
  meta: Meta;
}

export interface NodoDerivacion {
  seq: Sequente;
  regla: Regla;
  premisas: NodoDerivacion[];
}

const texto = (m: Meta) => (m === '⊥' ? '⊥' : aTextoFormula(m));
const enCtx = (ctx: Formula[], f: Formula) =>
  ctx.some((g) => aTextoFormula(g) === aTextoFormula(f));
const igual = (a: Meta, b: Meta) => texto(a) === texto(b);

/* ---------- fragmento {¬,→} ---------- */

export function enFragmento(f: Formula): boolean {
  switch (f.tipo) {
    case 'atomo':
      return true;
    case 'no':
      return enFragmento(f.sub);
    case 'implica':
      return enFragmento(f.izq) && enFragmento(f.der);
    default:
      return false;
  }
}

/** Γ_v: el contexto de literales de la valuación v sobre los átomos dados. */
export function contextoLiterales(v: Valuacion, ats: string[]): Formula[] {
  return ats.map((a) => (v[a] ? { tipo: 'atomo' as const, nombre: a } : no({ tipo: 'atomo', nombre: a })));
}

/* ---------- el lema de Kalmár, bilateral ---------- */

/**
 * Construye la derivación Γ ⊢ φ (si v(φ)=T) o Γ ⊢ ¬φ (si v(φ)=F).
 * `ctx` debe contener el literal de cada átomo de φ.
 */
export function lemaKalmar(f: Formula, v: Valuacion, ctx: Formula[]): NodoDerivacion {
  const valor = evaluar(f, v);

  switch (f.tipo) {
    case 'atomo': {
      const literal = valor ? f : no(f);
      return { seq: { ctx, meta: literal }, regla: 'hipótesis', premisas: [] };
    }

    case 'no': {
      const sub = lemaKalmar(f.sub, v, ctx);
      if (valor) {
        // v(¬ψ)=T ⟺ v(ψ)=F: la IH ya entrega Γ ⊢ ¬ψ ≡ φ.
        return sub;
      }
      // v(¬ψ)=F ⟺ v(ψ)=T: de Γ ⊢ ψ, la regla derivada dni da Γ ⊢ ¬¬ψ.
      return { seq: { ctx, meta: no(f) }, regla: 'dni', premisas: [sub] };
    }

    case 'implica': {
      const { izq: psi, der: chi } = f;
      if (valor) {
        if (evaluar(chi, v)) {
          // Caso χ verdadera: IH da Γ ⊢ χ; con ψ como hipótesis extra
          // (monotonía del contexto) se cierra con →i.
          const ihChi = lemaKalmar(chi, v, [...ctx, psi]);
          return { seq: { ctx, meta: f }, regla: '→i', premisas: [ihChi] };
        }
        // Caso ψ falsa: IH da Γ,ψ ⊢ ¬ψ; con la hipótesis ψ, ¬e da ⊥ y ⊥e da χ.
        const ctxPsi = [...ctx, psi];
        const hipPsi: NodoDerivacion = {
          seq: { ctx: ctxPsi, meta: psi },
          regla: 'hipótesis',
          premisas: [],
        };
        const ihNoPsi = lemaKalmar(psi, v, ctxPsi); // entrega Γ,ψ ⊢ ¬ψ
        const bot: NodoDerivacion = {
          seq: { ctx: ctxPsi, meta: '⊥' },
          regla: '¬e',
          premisas: [hipPsi, ihNoPsi],
        };
        const chiDeBot: NodoDerivacion = {
          seq: { ctx: ctxPsi, meta: chi },
          regla: '⊥e',
          premisas: [bot],
        };
        return { seq: { ctx, meta: f }, regla: '→i', premisas: [chiDeBot] };
      }
      // v(ψ→χ)=F ⟺ v(ψ)=T y v(χ)=F. Se demuestra Γ ⊢ ¬(ψ→χ) con ¬i:
      // bajo la hipótesis ψ→χ, →e con ψ da χ, y ¬e con ¬χ da ⊥.
      const ctxImp = [...ctx, f];
      const hipImp: NodoDerivacion = {
        seq: { ctx: ctxImp, meta: f },
        regla: 'hipótesis',
        premisas: [],
      };
      const ihPsi = lemaKalmar(psi, v, ctxImp); // Γ,ψ→χ ⊢ ψ
      const chiPorMp: NodoDerivacion = {
        seq: { ctx: ctxImp, meta: chi },
        regla: '→e',
        premisas: [hipImp, ihPsi],
      };
      const ihNoChi = lemaKalmar(chi, v, ctxImp); // Γ,ψ→χ ⊢ ¬χ
      const bot: NodoDerivacion = {
        seq: { ctx: ctxImp, meta: '⊥' },
        regla: '¬e',
        premisas: [chiPorMp, ihNoChi],
      };
      return { seq: { ctx, meta: no(f) }, regla: '¬i', premisas: [bot] };
    }

    default:
      throw new Error(
        `El algoritmo de Kalmár opera sobre el fragmento {¬, →}; «${aTextoFormula(f)}» usa otros conectivos.`,
      );
  }
}

/* ---------- descarga de átomos ---------- */

/**
 * Funde las derivaciones de todas las valuaciones descargando los átomos
 * uno a uno (byCases). Devuelve la derivación de ⊢ φ.
 * Requiere que φ sea tautología (si no, alguna rama no deriva φ).
 */
export function completitud(f: Formula): NodoDerivacion {
  const ats = atomos(f);

  function construir(fijados: Valuacion, restantes: string[]): NodoDerivacion {
    if (restantes.length === 0) {
      const ctx = contextoLiterales(fijados, ats);
      const d = lemaKalmar(f, fijados, ctx);
      if (!igual(d.seq.meta, f))
        throw new Error(
          `«${aTextoFormula(f)}» no es tautología: la valuación ${JSON.stringify(fijados)} la falsa.`,
        );
      return d;
    }
    const [p, ...resto] = restantes;
    const conP = construir({ ...fijados, [p]: true }, resto);
    const conNoP = construir({ ...fijados, [p]: false }, resto);
    const ctxSinP = contextoLiterales(fijados, ats.filter((a) => fijados[a] !== undefined));
    return { seq: { ctx: ctxSinP, meta: f }, regla: 'byCases', premisas: [conP, conNoP] };
  }

  return construir({}, ats);
}

/* ---------- verificador independiente ---------- */

/**
 * Comprueba que cada nodo es una instancia correcta de su regla.
 * Devuelve la lista de errores (vacía = derivación válida).
 */
export function verificarDerivacion(d: NodoDerivacion): string[] {
  const errores: string[] = [];

  function chequear(n: NodoDerivacion) {
    const { seq, regla, premisas } = n;
    const fallo = (msg: string) =>
      errores.push(`${regla} en «${texto(seq.meta)}»: ${msg}`);

    switch (regla) {
      case 'hipótesis': {
        if (seq.meta === '⊥' || !enCtx(seq.ctx, seq.meta as Formula))
          fallo('la fórmula no está en el contexto');
        if (premisas.length !== 0) fallo('hipótesis no lleva premisas');
        break;
      }
      case '→i': {
        if (seq.meta === '⊥' || (seq.meta as Formula).tipo !== 'implica') {
          fallo('la conclusión no es una implicación');
          break;
        }
        const m = seq.meta as Extract<Formula, { tipo: 'implica' }>;
        const [p] = premisas;
        if (
          premisas.length !== 1 ||
          !igual(p.seq.meta, m.der) ||
          !enCtx(p.seq.ctx, m.izq)
        )
          fallo('la premisa debe ser Γ,ψ ⊢ χ');
        break;
      }
      case '→e': {
        const [pImp, pArg] = premisas;
        if (premisas.length !== 2 || pImp.seq.meta === '⊥') {
          fallo('→e requiere Γ ⊢ ψ→χ y Γ ⊢ ψ');
          break;
        }
        const im = pImp.seq.meta as Formula;
        if (
          im.tipo !== 'implica' ||
          !igual(pArg.seq.meta, im.izq) ||
          !igual(seq.meta, im.der)
        )
          fallo('las premisas no encajan (modus ponens)');
        break;
      }
      case '¬i': {
        if (seq.meta === '⊥' || (seq.meta as Formula).tipo !== 'no') {
          fallo('la conclusión no es una negación');
          break;
        }
        const m = seq.meta as Extract<Formula, { tipo: 'no' }>;
        const [p] = premisas;
        if (premisas.length !== 1 || p.seq.meta !== '⊥' || !enCtx(p.seq.ctx, m.sub))
          fallo('la premisa debe ser Γ,ψ ⊢ ⊥');
        break;
      }
      case '¬e': {
        const [pPos, pNeg] = premisas;
        if (
          premisas.length !== 2 ||
          seq.meta !== '⊥' ||
          pPos.seq.meta === '⊥' ||
          pNeg.seq.meta === '⊥' ||
          !igual(pNeg.seq.meta, no(pPos.seq.meta as Formula))
        )
          fallo('¬e requiere Γ ⊢ ψ y Γ ⊢ ¬ψ, concluyendo ⊥');
        break;
      }
      case '⊥e': {
        const [p] = premisas;
        if (premisas.length !== 1 || p.seq.meta !== '⊥') fallo('la premisa debe concluir ⊥');
        break;
      }
      case 'dni': {
        const [p] = premisas;
        if (
          premisas.length !== 1 ||
          seq.meta === '⊥' ||
          p.seq.meta === '⊥' ||
          !igual(seq.meta, no(no(p.seq.meta as Formula)))
        )
          fallo('dni deriva ¬¬ψ de ψ');
        break;
      }
      case 'byCases': {
        const [pT, pF] = premisas;
        if (premisas.length !== 2 || seq.meta === '⊥') {
          fallo('byCases requiere dos ramas');
          break;
        }
        if (!igual(pT.seq.meta, seq.meta) || !igual(pF.seq.meta, seq.meta)) {
          fallo('ambas ramas deben concluir la misma fórmula');
          break;
        }
        // debe existir un átomo p con p en la rama T y ¬p en la rama F
        const extraT = pT.seq.ctx.filter((g) => !enCtx(seq.ctx, g));
        const extraF = pF.seq.ctx.filter((g) => !enCtx(seq.ctx, g));
        const casan = extraT.some(
          (g) => g.tipo === 'atomo' && extraF.some((h) => aTextoFormula(h) === aTextoFormula(no(g))),
        );
        if (!casan) fallo('las ramas no descargan un mismo átomo p / ¬p');
        break;
      }
    }
    premisas.forEach(chequear);
  }

  chequear(d);
  return errores;
}

/* ---------- utilidades de presentación ---------- */

export function seqATexto(seq: Sequente): string {
  const ctx = seq.ctx.map(aTextoFormula).join(', ');
  return `${ctx}${ctx ? ' ' : ''}⊢ ${texto(seq.meta)}`;
}

export function seqALatex(seq: Sequente): string {
  const latexDe = (m: Meta) =>
    m === '⊥'
      ? '\\bot'
      : aTextoFormula(m)
          .replaceAll('¬', '\\neg ')
          .replaceAll('→', '\\rightarrow ');
  const ctx = seq.ctx.map((g) => latexDe(g)).join(',\\, ');
  return `${ctx}${ctx ? '\\, ' : ''}\\vdash ${latexDe(seq.meta)}`;
}
