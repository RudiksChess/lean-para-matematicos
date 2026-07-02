/**
 * Bibliografía citada en el sitio (subconjunto del bibliografia.bib de la
 * tesis: solo las claves que las páginas publicadas citan). APA simplificado.
 * La clave coincide con la de la tesis para trazabilidad.
 */
export interface Referencia {
  clave: string;
  /** Cita en el texto, p. ej. «Church, 1936» */
  enTexto: string;
  /** Entrada completa estilo APA */
  apa: string;
  url?: string;
}

export const REFERENCIAS: Referencia[] = [
  {
    clave: 'nederpelt2014type',
    enTexto: 'Nederpelt y Geuvers, 2014',
    apa: 'Nederpelt, R. y Geuvers, H. (2014). Type Theory and Formal Proof: An Introduction. Cambridge University Press.',
  },
  {
    clave: 'barendregt1984introduction',
    enTexto: 'Barendregt, 1984',
    apa: 'Barendregt, H. P. (1984). The Lambda Calculus: Its Syntax and Semantics. North-Holland.',
  },
  {
    clave: 'barendregt2013lambda',
    enTexto: 'Barendregt, Dekkers y Statman, 2013',
    apa: 'Barendregt, H., Dekkers, W. y Statman, R. (2013). Lambda Calculus with Types. Cambridge University Press.',
  },
  {
    clave: 'huth2004logic',
    enTexto: 'Huth y Ryan, 2004',
    apa: 'Huth, M. y Ryan, M. (2004). Logic in Computer Science: Modelling and Reasoning about Systems (2.ª ed.). Cambridge University Press.',
  },
  {
    clave: 'Kalmar1935',
    enTexto: 'Kalmár, 1935',
    apa: 'Kalmár, L. (1935). Über die Axiomatisierbarkeit des Aussagenkalküls. Acta Scientiarum Mathematicarum, 7, 222–243.',
  },
  {
    clave: 'sorensen2006lectures',
    enTexto: 'Sørensen y Urzyczyn, 2006',
    apa: 'Sørensen, M. H. y Urzyczyn, P. (2006). Lectures on the Curry–Howard Isomorphism. Elsevier.',
  },
  {
    clave: 'Wadler2015',
    enTexto: 'Wadler, 2015',
    apa: 'Wadler, P. (2015). Propositions as types. Communications of the ACM, 58(12), 75–84.',
  },
  {
    clave: 'gonthier2008formal',
    enTexto: 'Gonthier, 2008',
    apa: 'Gonthier, G. (2008). Formal proof — the four-color theorem. Notices of the AMS, 55(11), 1382–1393.',
  },
  {
    clave: 'CoquandHuet1988',
    enTexto: 'Coquand y Huet, 1988',
    apa: 'Coquand, T. y Huet, G. (1988). The Calculus of Constructions. Information and Computation, 76(2–3), 95–120.',
  },
  {
    clave: 'avigad2015theorem',
    enTexto: 'Avigad et al., 2015',
    apa: 'Avigad, J., de Moura, L. y Kong, S. (2015). Theorem Proving in Lean. Carnegie Mellon University.',
    url: 'https://leanprover.github.io/theorem_proving_in_lean4/',
  },
  {
    clave: 'leroy2023compcertC',
    enTexto: 'Leroy, 2023',
    apa: 'Leroy, X. (2023). The CompCert C verified compiler: Documentation and user’s manual. Inria.',
  },
  {
    clave: 'church1936unsolvable',
    enTexto: 'Church, 1936',
    apa: 'Church, A. (1936). An unsolvable problem of elementary number theory. American Journal of Mathematics, 58(2), 345–363.',
  },
  {
    clave: 'barendregt1991introduction',
    enTexto: 'Barendregt, 1991',
    apa: 'Barendregt, H. (1991). Introduction to generalized type systems. Journal of Functional Programming, 1(2), 125–154.',
  },
  {
    clave: 'Hudak2007HistoryOfHaskell',
    enTexto: 'Hudak et al., 2007',
    apa: 'Hudak, P., Hughes, J., Peyton Jones, S. y Wadler, P. (2007). A history of Haskell: Being lazy with class. En Proceedings of HOPL III (pp. 12-1–12-55). ACM.',
  },
];

export function referenciaPorClave(clave: string): Referencia {
  const r = REFERENCIAS.find((x) => x.clave === clave);
  if (!r) throw new Error(`Cita con clave desconocida: «${clave}». Añádela a src/data/referencias.ts`);
  return r;
}
