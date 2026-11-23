/**
 * Guía de notación: los símbolos de la tesis agrupados por familia, con su
 * lectura, un ejemplo, con qué no confundirlos, su nombre en Lean y la página
 * donde se definen. La tabla de `simbolos.ts` (port de simbolos.tex) sigue
 * siendo la referencia rápida; esta guía explica cómo se relacionan.
 *
 * Los campos `tex` y `ejemplo.tex` se componen con KaTeX; en los textos, lo
 * que va entre `$…$` es una fórmula y lo que va entre comillas invertidas,
 * código. Cada `donde.href` debe existir en el sitio (el build lo comprueba).
 */
export interface EntradaNotacion {
  /** Ancla estable de la entrada (para enlazarla desde otras páginas). */
  id: string;
  /** Nombre en texto plano, para el buscador y los enlaces. */
  nombre: string;
  /** El símbolo por partes: cada trozo con lo que quiere decir, en orden de lectura. */
  partes: { tex: string; glosa: string; rol: 'supone' | 'signo' | 'afirma' | 'neutro' }[];
  /** La frase completa con que se lee, en lenguaje llano. */
  seLee: string;
  /** «Esto significa esto»: fórmulas concretas con su lectura. */
  significan: { tex: string; frase: string }[];
  tex: string;
  /** Cómo se nombra en voz alta, en pocas palabras. */
  lectura: string;
  significado: string;
  ejemplo?: { tex: string; texto: string };
  noConfundir?: string;
  /** Cómo se escribe en el código Lean de la tesis, si tiene contraparte. */
  lean?: string;
  donde?: { texto: string; href: string };
}

export interface FamiliaNotacion {
  id: string;
  titulo: string;
  /** Qué tienen en común los símbolos de la familia y por qué conviene verlos juntos. */
  entrada: string;
  /** Capítulos de la tesis donde aparece. */
  capitulos: string;
  simbolos: EntradaNotacion[];
}

const L = (ruta: string) => `/modulos/${ruta}`;

/** Los cuatro usos del torniquete, de un vistazo. */
export const TORNIQUETES = [
  { tex: '\\Gamma \\vdash M : \\sigma', nombre: 'Tipado', que: 'Un término tiene un tipo.', gamma: 'Lista de declaraciones $x : \\sigma$.', donde: 'Capítulos 7, 8 y 10', ancla: 'juicio-tipado' },
  { tex: '\\Gamma \\vdash \\varphi', nombre: 'Derivabilidad', que: 'Una fórmula se demuestra a partir de unas premisas.', gamma: 'Conjunto finito de fórmulas.', donde: 'Capítulo 9', ancla: 'derivabilidad' },
  { tex: '\\Gamma \\vdash_{\\mathrm{ND}} \\varphi', nombre: 'Derivabilidad formalizada', que: 'Lo mismo, como objeto definido dentro de Lean.', gamma: 'Conjunto de fórmulas, quizá infinito.', donde: 'Capítulo 11 y Apéndice A', ancla: 'derivabilidad-nd' },
  { tex: '\\texttt{h : P} \\;\\vdash\\; \\texttt{Q}', nombre: 'Meta de Lean', que: 'Lo que falta por demostrar en la pantalla de Lean.', gamma: 'Hipótesis disponibles en ese punto de la prueba.', donde: 'Listados y explorador', ancla: 'meta-lean' },
];

export const NOTACION: FamiliaNotacion[] = [
  {
    id: 'torniquetes',
    titulo: 'Torniquetes y juicios',
    capitulos: 'Capítulos 7 a 11',
    entrada: 'El torniquete $\\vdash$ separa lo que se supone (a la izquierda) de lo que se afirma (a la derecha). La tesis lo usa para cuatro relaciones distintas, y el doble torniquete $\\vDash$ para la verdad. Saber cuál se está leyendo es la mitad del trabajo.',
    simbolos: [
      {
        id: 'juicio-tipado', nombre: 'Juicio de tipado Γ ⊢ M : σ', partes: [{ tex: '\\Gamma', glosa: 'asumiendo estas declaraciones', rol: 'supone' }, { tex: '\\vdash', glosa: 'se demuestra que', rol: 'signo' }, { tex: 'M', glosa: 'el término M', rol: 'afirma' }, { tex: ':\\ \\sigma', glosa: 'tiene tipo σ', rol: 'afirma' }],
        seLee: 'Asumiendo las declaraciones de Γ, se demuestra que el término M tiene tipo σ.',
        significan: [{ tex: 'x : \\sigma \\;\\vdash\\; x : \\sigma', frase: 'Asumiendo que la variable x tiene tipo σ, se demuestra que x tiene tipo σ.' }, { tex: '\\varnothing \\;\\vdash\\; \\lambda x{:}\\sigma.\\, x : \\sigma \\to \\sigma', frase: 'Sin asumir nada, la función identidad tiene tipo «de σ en σ».' }, { tex: '\\alpha : * \\;\\vdash\\; \\alpha \\to \\alpha : *', frase: 'Asumiendo que α es un tipo, «α → α» también es un tipo.' }],
        tex: '\\Gamma \\vdash M : \\sigma', lectura: 'en el contexto Gamma, M tiene tipo sigma',
        significado: 'Juicio de tipado. $\\Gamma$ es una lista de declaraciones de variables con sujetos distintos, $M$ un término y $\\sigma$ un tipo. Se deriva con las reglas (variable), (aplicación) y (abstracción) de $\\lambda{\\to}$; en el cubo-λ la misma forma dice también que un tipo tiene un sort, como en $\\alpha : * \\vdash \\alpha \\to \\alpha : *$.',
        ejemplo: { tex: 'x : \\sigma,\\; y : \\tau \\;\\vdash\\; x : \\sigma \\qquad\\qquad \\varnothing \\vdash \\lambda x{:}\\sigma.\\, x \\;:\\; \\sigma \\to \\sigma', texto: 'Una variable declarada tiene el tipo que se le declaró; la identidad sobre $\\sigma$ tiene tipo $\\sigma \\to \\sigma$ sin suponer nada.' },
        noConfundir: 'Con la derivabilidad de fórmulas, que usa el mismo símbolo. Aquí a la derecha hay un término con su tipo, no una fórmula. La coincidencia no es casual: la correspondencia de Curry–Howard identifica las dos lecturas.',
        lean: '`Γ ⊢ M : σ` es `Deriva Γ M σ` en `Thesis/Teoria/TiposSimples.lean`',
        donde: { texto: 'Definición 7.51: enunciado, declaración, contexto, juicio', href: `${L('01-calculo-lambda/06-hacia-los-tipos')}#def-juicio` },
      },
      {
        id: 'derivabilidad', nombre: 'Derivabilidad Γ ⊢ φ (torniquete)', partes: [{ tex: '\\Gamma', glosa: 'a partir de estas premisas', rol: 'supone' }, { tex: '\\vdash', glosa: 'se demuestra', rol: 'signo' }, { tex: '\\varphi', glosa: 'la fórmula φ', rol: 'afirma' }],
        seLee: 'A partir de las premisas de Γ se demuestra φ: existe una prueba de φ que solo usa esas premisas y las reglas.',
        significan: [{ tex: 'p \\to q \\;\\vdash\\; \\neg q \\to \\neg p', frase: 'De la premisa «p implica q» se demuestra «no q implica no p».' }, { tex: 'p,\\; p \\to q \\;\\vdash\\; q', frase: 'De las premisas «p» y «p implica q» se demuestra «q».' }],
        tex: '\\Gamma \\vdash \\varphi', lectura: 'Gamma demuestra fi; fi es derivable a partir de Gamma',
        significado: 'Secuente de la deducción natural. Existe una prueba formal de la fórmula $\\varphi$ que solo usa las premisas de $\\Gamma$ y las reglas de introducción y eliminación de los conectivos. Es una afirmación sintáctica: habla de manipular símbolos, no de verdad.',
        ejemplo: { tex: 'p \\to q \\;\\vdash\\; \\neg q \\to \\neg p \\qquad\\qquad p \\wedge (q \\vee r) \\;\\vdash\\; (p \\wedge q) \\vee (p \\wedge r)', texto: 'La contrapositiva (Proposición 9.9) y la distributividad (Proposición 9.6): a la izquierda la premisa, a la derecha lo que se deriva de ella.' },
        noConfundir: 'Con $\\Gamma \\vDash \\varphi$, que habla de verdad. Que coincidan es un teorema (solidez y completitud), no una definición.',
        donde: { texto: 'Definición 9.3: secuente y demostrabilidad', href: `${L('03-logica-y-deduccion/01-demostrabilidad')}#def-secuente` },
      },
      {
        id: 'teorema', nombre: 'Teorema ⊢ φ', partes: [{ tex: '\\vdash', glosa: 'sin premisas, se demuestra', rol: 'signo' }, { tex: '\\varphi', glosa: 'la fórmula φ', rol: 'afirma' }],
        seLee: 'φ se demuestra sin premisas: es un teorema.',
        significan: [{ tex: '\\vdash p \\to p', frase: '«p implica p» se demuestra sin suponer nada.' }],
        tex: '\\vdash \\varphi', lectura: 'fi es un teorema',
        significado: 'Caso sin premisas: $\\varphi$ se deriva del conjunto vacío. Todo teorema es derivable en cualquier contexto.',
        ejemplo: { tex: '\\vdash p \\to p \\qquad\\qquad \\vdash \\varphi \\vee \\neg\\varphi', texto: 'La identidad es un teorema intuicionista; el tercero excluido lo es solo con la regla clásica (RAA).' },
        donde: { texto: 'Definición 9.4: teorema', href: `${L('03-logica-y-deduccion/01-demostrabilidad')}#def-teorema` },
      },
      {
        id: 'equivalencia-demostrable', nombre: 'Equivalencia demostrable φ ⊣⊢ ψ', partes: [{ tex: '\\varphi', glosa: 'de φ se demuestra ψ', rol: 'afirma' }, { tex: '\\dashv\\vdash', glosa: 'y también al revés', rol: 'signo' }, { tex: '\\psi', glosa: 'de ψ se demuestra φ', rol: 'afirma' }],
        seLee: 'De φ se demuestra ψ, y de ψ se demuestra φ.',
        significan: [{ tex: 'p \\to q \\;\\dashv\\vdash\\; \\neg q \\to \\neg p', frase: 'Cada una de las dos fórmulas se demuestra a partir de la otra.' }],
        tex: '\\varphi \\dashv\\vdash \\psi', lectura: 'fi y psi son demostrablemente equivalentes',
        significado: 'Abrevia dos secuentes: $\\varphi \\vdash \\psi$ y $\\psi \\vdash \\varphi$. El símbolo reúne los dos torniquetes, uno hacia cada lado.',
        ejemplo: { tex: 'p \\to q \\;\\dashv\\vdash\\; \\neg q \\to \\neg p', texto: 'Una implicación y su contrapositiva se derivan una de otra.' },
        donde: { texto: 'Definición 9.8: equivalencia demostrable', href: `${L('03-logica-y-deduccion/01-demostrabilidad')}#def-equivalencia-demostrable` },
      },
      {
        id: 'derivabilidad-nd', nombre: 'Derivabilidad en ND: Γ ⊢ND φ', partes: [{ tex: '\\Gamma', glosa: 'con estas hipótesis', rol: 'supone' }, { tex: '\\vdash_{\\mathrm{ND}}', glosa: 'hay una derivación en el cálculo ND de', rol: 'signo' }, { tex: '\\varphi', glosa: 'la fórmula φ', rol: 'afirma' }],
        seLee: 'Con hipótesis en Γ, existe una derivación de φ en el cálculo de deducción natural formalizado en Lean.',
        significan: [{ tex: '\\varnothing \\vdash_{\\mathrm{ND}} \\varphi', frase: 'φ se deriva en ND sin ninguna hipótesis.' }, { tex: '\\Gamma, \\neg\\varphi \\vdash_{\\mathrm{ND}} \\bot', frase: 'Con las hipótesis de Γ y además «no φ», se deriva la fórmula falsa.' }, { tex: '\\Gamma \\vdash_{\\mathrm{ND}} \\varphi \\to \\psi', frase: 'De Γ se deriva la fórmula «φ implica ψ». La flecha es parte de la fórmula.' }],
        tex: '\\Gamma \\vdash_{\\mathrm{ND}} \\varphi', lectura: 'Gamma demuestra fi en ND',
        significado: 'La derivabilidad del Capítulo 9, restringida al fragmento $\\{\\neg, \\to\\}$ y definida dentro de Lean como un predicado inductivo: cada regla es un constructor. El subíndice recuerda que es un objeto matemático concreto sobre el que se demuestran teoremas. $\\Gamma$ es un conjunto de fórmulas, no necesariamente finito, y $\\Gamma, \\varphi$ abrevia $\\Gamma \\cup \\{\\varphi\\}$.',
        ejemplo: { tex: '\\Gamma \\vdash_{\\mathrm{ND}} \\varphi \\;\\text{ y }\\; \\Gamma \\subseteq \\Delta \\;\\Longrightarrow\\; \\Delta \\vdash_{\\mathrm{ND}} \\varphi', texto: 'El debilitamiento (Lema 11.9). Los dos $\\vdash_{\\mathrm{ND}}$ son juicios del cálculo; la flecha larga y la «y» pertenecen a la lógica de Lean, en la que se enuncia el lema.' },
        noConfundir: 'Con el $\\vdash$ del Capítulo 9: es la misma idea, pero aquí solo hay dos conectivos y siete reglas, y $\\bot$ es una fórmula definida. Tampoco con la meta de Lean.',
        lean: '`ND Γ φ`, con `Γ : Set Formula`; `Γ, φ` es `insert φ Γ`',
        donde: { texto: 'Sección 11.3.2: convenios sobre el juicio', href: '/explorador/convenios-del-juicio' },
      },
      {
        id: 'consecuencia-semantica', nombre: 'Consecuencia semántica Γ ⊨ φ (doble torniquete)', partes: [{ tex: '\\Gamma', glosa: 'siempre que estas fórmulas son verdaderas', rol: 'supone' }, { tex: '\\vDash', glosa: 'también es verdadera', rol: 'signo' }, { tex: '\\varphi', glosa: 'la fórmula φ', rol: 'afirma' }],
        seLee: 'En toda valuación en la que las fórmulas de Γ son verdaderas, φ también lo es.',
        significan: [{ tex: 'p,\\; p \\to q \\;\\vDash\\; q', frase: 'En toda fila de la tabla de verdad donde «p» y «p implica q» son verdaderas, «q» es verdadera.' }],
        tex: '\\Gamma \\vDash \\varphi', lectura: 'Gamma implica semánticamente fi; fi es consecuencia de Gamma',
        significado: 'Consecuencia semántica: toda valuación que hace verdaderas todas las fórmulas de $\\Gamma$ hace verdadera $\\varphi$. Es una afirmación sobre tablas de verdad.',
        ejemplo: { tex: 'p,\\; p \\to q \\;\\vDash\\; q', texto: 'En toda fila de la tabla donde $p$ y $p \\to q$ valen verdadero, $q$ también.' },
        noConfundir: 'Con $\\vdash$. La solidez dice $\\Gamma \\vdash \\varphi \\Rightarrow \\Gamma \\vDash \\varphi$; la completitud, el recíproco.',
        donde: { texto: 'Definición 9.11: consecuencia semántica', href: `${L('03-logica-y-deduccion/02-verdad')}#def-consecuencia-semantica` },
      },
      {
        id: 'tautologia', nombre: 'Tautología ⊨ φ, Taut(φ)', partes: [{ tex: '\\vDash', glosa: 'en toda valuación es verdadera', rol: 'signo' }, { tex: '\\varphi', glosa: 'la fórmula φ', rol: 'afirma' }],
        seLee: 'φ es verdadera en todas las valuaciones: es una tautología.',
        significan: [{ tex: '\\vDash \\neg\\neg p \\to p', frase: '«no no p implica p» es verdadera en todas las filas de su tabla.' }, { tex: '\\mathrm{Taut}(\\varphi)', frase: 'Lo mismo, con la notación del Capítulo 11: φ es una tautología.' }],
        tex: '\\vDash \\varphi \\qquad \\mathrm{Taut}(\\varphi)', lectura: 'fi es una tautología',
        significado: 'Caso sin premisas: $\\varphi$ es verdadera bajo toda valuación. En el Capítulo 11 se escribe $\\mathrm{Taut}(\\varphi)$.',
        ejemplo: { tex: '\\vDash \\neg\\neg p \\to p \\qquad\\qquad \\mathrm{Taut}(\\varphi) \\;\\Longrightarrow\\; \\varnothing \\vdash_{\\mathrm{ND}} \\varphi', texto: 'A la derecha, el teorema de completitud (Teorema 11.18): de la verdad en toda valuación a una derivación sin premisas.' },
        lean: '`EsTautologia φ`',
        donde: { texto: 'Definición 11.5: tautología', href: '/explorador/definicion-tautologia' },
      },
      {
        id: 'evaluacion', nombre: 'Evaluación ⟦φ⟧v', partes: [{ tex: '[\\![', glosa: 'el valor de', rol: 'signo' }, { tex: '\\varphi', glosa: 'la fórmula φ', rol: 'afirma' }, { tex: ']\\!]_v', glosa: 'cuando los átomos valen lo que dice v', rol: 'supone' }],
        seLee: 'El valor de verdad de φ cuando cada átomo vale lo que indica la valuación v.',
        significan: [{ tex: '[\\![p]\\!]_v = v(p)', frase: 'Un átomo vale lo que la valuación le asigna.' }, { tex: '[\\![\\varphi \\to \\psi]\\!]_v = ([\\![\\varphi]\\!]_v \\Rightarrow [\\![\\psi]\\!]_v)', frase: '«φ implica ψ» es verdadera cuando, si φ es verdadera, ψ también.' }],
        tex: '[\\![\\varphi]\\!]_v', lectura: 'el valor de fi bajo la valuación v',
        significado: 'Evaluación de una fórmula bajo una valuación $v$, definida por recursión sobre la fórmula: $[\\![p]\\!]_v = v(p)$, $[\\![\\neg\\varphi]\\!]_v = \\neg [\\![\\varphi]\\!]_v$ y $[\\![\\varphi \\to \\psi]\\!]_v = ([\\![\\varphi]\\!]_v \\Rightarrow [\\![\\psi]\\!]_v)$.',
        ejemplo: { tex: 'v(p) = \\mathsf{V},\\; v(q) = \\mathsf{F} \\;\\;\\text{dan}\\;\\; [\\![p \\to q]\\!]_v = \\mathsf{F}', texto: 'Una fila de la tabla de verdad de la implicación.' },
        lean: '`evaluar v φ`, con `Valuacion := String → Prop`',
        donde: { texto: 'Definición 11.4: valuación y evaluación', href: '/explorador/definicion-valuacion' },
      },
      {
        id: 'satisfaccion', nombre: 'Satisfacción v ⊨ Γ', partes: [{ tex: 'v', glosa: 'la valuación v', rol: 'supone' }, { tex: '\\models', glosa: 'hace verdaderas todas las fórmulas de', rol: 'signo' }, { tex: '\\Gamma', glosa: 'el contexto Γ', rol: 'afirma' }],
        seLee: 'La valuación v hace verdaderas todas las fórmulas de Γ.',
        significan: [{ tex: 'v \\models \\{p,\\; \\neg q\\}', frase: 'v hace verdadero a p y falso a q.' }],
        tex: 'v \\models \\Gamma', lectura: 'v satisface Gamma',
        significado: 'La valuación $v$ hace verdaderas todas las fórmulas del contexto: $[\\![\\psi]\\!]_v$ para toda $\\psi \\in \\Gamma$. Es la hipótesis del teorema de corrección.',
        ejemplo: { tex: '\\Gamma \\vdash_{\\mathrm{ND}} \\varphi \\;\\text{ y }\\; v \\models \\Gamma \\;\\Longrightarrow\\; [\\![\\varphi]\\!]_v', texto: 'La corrección (Teorema A.3): lo derivable es verdadero en toda valuación que satisface las premisas.' },
        noConfundir: 'Con $\\Gamma \\vDash \\varphi$: a la izquierda de $\\models$ hay aquí una valuación, no un conjunto de fórmulas.',
        donde: { texto: 'Definición 11.6: satisfacción de un contexto', href: '/explorador/definicion-satisfaccion' },
      },
      {
        id: 'meta-lean', nombre: 'Meta de Lean: h : P ⊢ Q', partes: [{ tex: '\\texttt{hPQ : P → Q, hP : P}', glosa: 'con estas hipótesis disponibles', rol: 'supone' }, { tex: '\\vdash', glosa: 'falta demostrar', rol: 'signo' }, { tex: '\\texttt{Q}', glosa: 'la meta Q', rol: 'afirma' }],
        seLee: 'Con las hipótesis de arriba ya disponibles, lo que falta por demostrar es Q.',
        significan: [{ tex: '\\texttt{h : Γ ⊆ Δ} \\;\\vdash\\; \\texttt{ND Δ φ}', frase: 'Sabiendo que Γ está contenido en Δ, falta demostrar que φ se deriva de Δ.' }],
        tex: '\\texttt{hPQ : P → Q, hP : P} \\;\\vdash\\; \\texttt{Q}', lectura: 'con estas hipótesis, falta probar Q',
        significado: 'Notación de la interfaz de Lean, no de la tesis: encima o a la izquierda de $\\vdash$ aparecen las hipótesis disponibles, y después la meta pendiente. Es lo que muestran los estados de prueba del explorador.',
        ejemplo: { tex: '\\texttt{Γ Δ : Set Formula},\\;\\; \\texttt{h : Γ ⊆ Δ} \\;\\vdash\\; \\texttt{ND Δ φ}', texto: 'Una meta de Lean cuyo contenido es un juicio $\\Delta \\vdash_{\\mathrm{ND}} \\varphi$: los dos torniquetes conviven, uno dentro del otro.' },
        noConfundir: 'Con $\\vdash_{\\mathrm{ND}}$. El de Lean es la pantalla en la que se demuestra; `ND Γ φ` es aquello sobre lo que se demuestra.',
        donde: { texto: 'Guía de Lean: hipótesis y metas', href: '/guia-lean#metas' },
      },
    ],
  },
  {
    id: 'dos-niveles',
    titulo: 'Dos niveles: las fórmulas y la lógica de Lean',
    capitulos: 'Capítulos 11 y 12, Apéndice A',
    entrada: 'En los capítulos formalizados conviven dos lógicas. Las fórmulas del cálculo $\\vdash_{\\mathrm{ND}}$ son datos; los teoremas sobre ellas se enuncian y se prueban en la lógica de Lean. La tesis usa símbolos distintos para cada nivel, y eso es lo que permite leer un enunciado sin ambigüedad.',
    simbolos: [
      {
        id: 'conectivos-objeto', nombre: 'Conectivos de las fórmulas ¬ y →', partes: [{ tex: '\\neg\\varphi', glosa: '«no φ»', rol: 'afirma' }, { tex: '\\varphi \\to \\psi', glosa: '«φ implica ψ»', rol: 'afirma' }],
        seLee: '«No φ» y «φ implica ψ»: dos maneras de construir una fórmula a partir de otras.',
        significan: [{ tex: '\\neg(p \\to q)', frase: 'La fórmula «no es cierto que p implique q».' }, { tex: '\\neg q \\to \\neg p', frase: 'La fórmula «no q implica no p».' }],
        tex: '\\neg \\qquad \\to', lectura: 'no; implica',
        significado: 'Conectivos de las fórmulas: construyen datos de tipo `Formula`. Son los dos únicos primitivos del cálculo formalizado; $\\wedge$ y $\\vee$ aparecen solo en el Capítulo 9.',
        ejemplo: { tex: '\\neg(p \\to q) \\qquad\\qquad (\\neg q \\to \\neg p) \\to (p \\to q)', texto: 'Dos fórmulas: son objetos, ni verdaderas ni falsas hasta que se fija una valuación.' },
        lean: '`~φ` (`Formula.neg`) y `φ ⟶ ψ` (`Formula.impl`)',
        donde: { texto: 'Definición 11.3: fórmulas', href: '/explorador/definicion-formulas' },
      },
      {
        id: 'implicacion-meta', nombre: 'Implicación y equivalencia de Lean ⇒ y ⟺', partes: [{ tex: 'A', glosa: 'si se cumple la afirmación A', rol: 'supone' }, { tex: '\\Rightarrow', glosa: 'entonces', rol: 'signo' }, { tex: 'B', glosa: 'se cumple la afirmación B', rol: 'afirma' }],
        seLee: 'Si A, entonces B. A y B son afirmaciones acerca del cálculo, no fórmulas del cálculo.',
        significan: [{ tex: '\\Gamma \\subseteq \\Delta \\;\\Rightarrow\\; \\Delta \\vdash_{\\mathrm{ND}} \\varphi', frase: 'Si Γ está contenido en Δ, entonces φ se deriva de Δ.' }, { tex: 'p \\in a :: r \\;\\Longleftrightarrow\\; (p = a \\vee p \\in r)', frase: 'p pertenece a la lista si y solo si es su cabeza o pertenece a la cola.' }],
        tex: '\\Rightarrow \\qquad \\Longleftrightarrow', lectura: 'entonces; si y solo si',
        significado: 'Implicación y equivalencia en la lógica de Lean: relacionan afirmaciones sobre el cálculo, no fórmulas del cálculo. La tesis reserva $\\to$ y $\\leftrightarrow$ para los conectivos de las fórmulas.',
        ejemplo: { tex: '\\Gamma \\subseteq \\Delta \\;\\Rightarrow\\; (\\Gamma \\vdash_{\\mathrm{ND}} \\varphi \\Rightarrow \\Delta \\vdash_{\\mathrm{ND}} \\varphi)', texto: 'Ninguna de las dos flechas dobles forma parte de una fórmula: unen afirmaciones acerca de derivaciones.' },
        noConfundir: 'En el Capítulo 7, $M \\Rightarrow N$ es la reducción paralela de términos, sin relación con la implicación.',
        lean: '`→` y `↔` entre proposiciones (`Prop`)',
        donde: { texto: 'Nota 11.1: el cálculo y la lógica de Lean', href: '/explorador/nota-dos-niveles' },
      },
      {
        id: 'falsedad-objeto', nombre: 'La fórmula falsa ⊥', partes: [{ tex: '\\bot', glosa: 'la fórmula que nunca es verdadera', rol: 'afirma' }],
        seLee: 'La fórmula falsa: derivarla es haber llegado a una contradicción dentro del cálculo.',
        significan: [{ tex: '\\Gamma \\vdash_{\\mathrm{ND}} \\bot', frase: 'De las hipótesis de Γ se deriva una contradicción.' }, { tex: '\\bot := \\neg(p_0 \\to p_0)', frase: 'En el Capítulo 11, ⊥ es un nombre para la fórmula «no es cierto que p₀ implique p₀».' }],
        tex: '\\bot', lectura: 'falso; la contradicción',
        significado: 'La fórmula falsa del cálculo. En el Capítulo 9 es un símbolo primitivo; en el Capítulo 11 es una abreviatura, $\\bot := \\neg(p_0 \\to p_0)$ para un átomo fijo $p_0$, porque el fragmento solo tiene $\\neg$ y $\\to$.',
        ejemplo: { tex: '\\Gamma, \\neg\\varphi \\vdash_{\\mathrm{ND}} \\bot \\;\\Longrightarrow\\; \\Gamma \\vdash_{\\mathrm{ND}} \\varphi', texto: 'La regla clásica RAA: si suponer $\\neg\\varphi$ lleva a la fórmula falsa, se concluye $\\varphi$.' },
        noConfundir: 'Con $\\mathrm{Falso}$, que es la proposición falsa de la lógica de Lean. $\\bot$ es un dato; $\\mathrm{Falso}$, una proposición.',
        lean: '`Falsedad`',
        donde: { texto: 'Definición 11.8: la fórmula ⊥', href: '/explorador/definicion-falsedad' },
      },
      {
        id: 'verdadero-falso', nombre: 'Verdadero y Falso (lógica de Lean)', partes: [{ tex: '\\mathrm{Verdadero}', glosa: 'la afirmación que siempre se cumple', rol: 'afirma' }, { tex: '\\mathrm{Falso}', glosa: 'la afirmación que nunca se cumple', rol: 'afirma' }],
        seLee: 'Las afirmaciones verdadera y falsa de la lógica de Lean, la lógica en la que se razona sobre el cálculo.',
        significan: [{ tex: 'p \\in [\\,] \\;\\Longleftrightarrow\\; \\mathrm{Falso}', frase: '«p pertenece a la lista vacía» nunca se cumple.' }],
        tex: '\\mathrm{Verdadero} \\qquad \\mathrm{Falso}', lectura: 'verdadero; falso',
        significado: 'Las proposiciones verdadera y falsa de la lógica de Lean. Aparecen al razonar acerca del cálculo, por ejemplo al llegar a una contradicción en una demostración.',
        ejemplo: { tex: 'p \\in [\\,] \\;\\Longleftrightarrow\\; \\mathrm{Falso}', texto: 'Nada pertenece a la lista vacía: una afirmación de la lógica de Lean, no una fórmula.' },
        lean: '`True` y `False`',
        donde: { texto: 'Nota 11.1: el cálculo y la lógica de Lean', href: '/explorador/nota-dos-niveles' },
      },
      {
        id: 'valores', nombre: 'Valores de verdad V y F', partes: [{ tex: '\\mathsf{V}', glosa: 'el valor «verdadero»', rol: 'afirma' }, { tex: '\\mathsf{F}', glosa: 'el valor «falso»', rol: 'afirma' }],
        seLee: 'Los dos valores que puede tomar un átomo en una fila de la tabla de verdad.',
        significan: [{ tex: 'v(p) = \\mathsf{V}', frase: 'La valuación v le da a p el valor verdadero.' }, { tex: 'q(x) = \\mathsf{F}', frase: 'El predicado q responde «falso» para x.' }],
        tex: '\\mathsf{V} \\qquad \\mathsf{F}', lectura: 'verdadero y falso, como valores',
        significado: 'Los dos valores de verdad que una valuación asigna a un átomo, o que devuelve un predicado booleano. No son fórmulas del cálculo: describen una fila de la tabla de verdad.',
        ejemplo: { tex: 'v(p) = \\mathsf{V} \\qquad\\qquad \\operatorname{decidir}(P) = \\mathsf{V} \\;\\Longleftrightarrow\\; P', texto: 'El valor de un átomo y, en el Capítulo 12, el puente entre un booleano y una proposición.' },
        lean: 'En las valuaciones, el valor de un átomo es una proposición (`Valuacion := String → Prop`); en los predicados del Capítulo 12, `true` y `false` (`Bool`)',
        donde: { texto: 'Nota 11.7: valores de verdad como Prop', href: '/explorador/nota-valores-prop' },
      },
      {
        id: 'definicion', nombre: 'Definición :=', partes: [{ tex: 'x', glosa: 'este nombre', rol: 'afirma' }, { tex: ':=', glosa: 'es, por definición,', rol: 'signo' }, { tex: 'e', glosa: 'esta expresión', rol: 'supone' }],
        seLee: 'x es, por definición, e. Introduce un nombre; no afirma nada que haya que demostrar.',
        significan: [{ tex: '\\Gamma, \\varphi := \\Gamma \\cup \\{\\varphi\\}', frase: '«Γ coma φ» es, por definición, Γ con la fórmula φ añadida.' }, { tex: 'L := \\operatorname{filtrar}(\\cdot \\leq p)(r)', frase: 'L es el nombre de la lista de los elementos de r menores o iguales que p.' }],
        tex: 'x := e \\qquad P := Q', lectura: 'x se define como e',
        significado: 'Definición: el lado izquierdo es un nombre nuevo para el derecho, sea un término o una proposición. No afirma una igualdad que haya que probar.',
        ejemplo: { tex: '\\Gamma, \\varphi := \\Gamma \\cup \\{\\varphi\\} \\qquad\\qquad \\bot := \\neg(p_0 \\to p_0)', texto: 'La coma del contexto y la fórmula falsa se introducen así.' },
        noConfundir: 'Con $=$, que es una proposición y puede ser la meta de una demostración. En Lean la diferencia es la misma: `:=` define, `=` afirma.',
        lean: '`:=`',
        donde: { texto: 'Guía de Lean: símbolos y declaraciones', href: '/guia-lean#simbolos' },
      },
      {
        id: 'reglas-objeto', nombre: 'Reglas del cálculo: →I, →E, ¬I, ¬E, ⊥E, RAA', partes: [{ tex: '\\dfrac{\\text{premisas}}{\\text{conclusión}}', glosa: 'de los juicios de arriba se obtiene el de abajo', rol: 'neutro' }, { tex: '\\text{nombre}', glosa: 'por esta regla', rol: 'signo' }],
        seLee: 'La fracción se lee de arriba abajo: si se tienen los juicios de arriba, la regla da el de abajo.',
        significan: [{ tex: '\\dfrac{\\Gamma, \\varphi \\vdash_{\\mathrm{ND}} \\psi}{\\Gamma \\vdash_{\\mathrm{ND}} \\varphi \\to \\psi}\\;{\\to}\\mathrm{I}', frase: 'Si suponiendo además φ se deriva ψ, entonces sin esa suposición se deriva «φ implica ψ».' }, { tex: '\\dfrac{\\Gamma \\vdash_{\\mathrm{ND}} \\varphi \\to \\psi \\qquad \\Gamma \\vdash_{\\mathrm{ND}} \\varphi}{\\Gamma \\vdash_{\\mathrm{ND}} \\psi}\\;{\\to}\\mathrm{E}', frase: 'Si se deriva «φ implica ψ» y se deriva φ, entonces se deriva ψ.' }, { tex: '\\dfrac{\\Gamma, \\neg\\varphi \\vdash_{\\mathrm{ND}} \\bot}{\\Gamma \\vdash_{\\mathrm{ND}} \\varphi}\\;\\mathrm{RAA}', frase: 'Si suponer «no φ» lleva a una contradicción, entonces se deriva φ.' }],
        tex: '{\\to}\\mathrm{I} \\quad {\\to}\\mathrm{E} \\quad \\neg\\mathrm{I} \\quad \\neg\\mathrm{E} \\quad \\bot\\mathrm{E} \\quad \\mathrm{RAA}', lectura: 'introducción y eliminación de cada conectivo; reducción al absurdo',
        significado: 'Nombres de las reglas del cálculo $\\vdash_{\\mathrm{ND}}$: aparecen como etiquetas en los árboles de derivación. En el Capítulo 9, con el estilo de las cajas, las mismas reglas se escriben en minúscula: $\\to$i, $\\to$e, $\\neg$i, $\\neg$e, $\\bot$e.',
        ejemplo: { tex: '\\dfrac{\\Gamma, \\varphi \\vdash_{\\mathrm{ND}} \\psi}{\\Gamma \\vdash_{\\mathrm{ND}} \\varphi \\to \\psi}\\;{\\to}\\mathrm{I}', texto: 'Para derivar una implicación se supone el antecedente y se deriva el consecuente; la regla descarga el supuesto.' },
        noConfundir: 'Con (R1)–(R17), que son las reglas de la lógica de Lean con las que se escriben las demostraciones acerca del cálculo.',
        lean: '`ND.impI`, `ND.impE`, `ND.negI`, `ND.negE`, `ND.botE`, `ND.classical`',
        donde: { texto: 'Lección: NaturalDeduction.lean, el cálculo', href: L('07-completitud/03-deduccion') },
      },
      {
        id: 'reglas-lean', nombre: 'Reglas de la lógica de Lean (R1)–(R17)', partes: [{ tex: '\\text{(R}n\\text{)}', glosa: 'por la regla número n de la lógica de Lean', rol: 'signo' }],
        seLee: 'Una cita entre paréntesis dice qué regla lógica justifica el paso que se acaba de dar.',
        significan: [{ tex: '\\text{Por introducción de implicación (R1), se supone } P.', frase: 'Para probar «si P entonces Q» se empieza suponiendo P; la regla (R1) es la que lo permite.' }],
        tex: '\\text{(R1)}\\ \\ldots\\ \\text{(R17)}', lectura: 'regla uno a regla diecisiete',
        significado: 'Las diecisiete reglas de la lógica de Lean, agrupadas en implicación, conjunción, disyunción, bicondicional, negación y falsedad, principios clásicos, cuantificador universal e igualdad. Cada paso de una demostración de los Capítulos 11 y 12 cita la suya.',
        ejemplo: { tex: '\\text{Por introducción de implicación (R1), se supone } \\Gamma \\subseteq \\Delta.', texto: 'Así empieza un paso típico: la regla dice qué movimiento lógico se hace.' },
        donde: { texto: 'Reglas (R1)–(R17) y convenios', href: '/reglas' },
      },
      {
        id: 'marcas-demostracion', nombre: 'A probar, ∴ y contradicción (⇒⇐)', partes: [{ tex: '\\text{A probar: } P', glosa: 'lo que esta parte va a establecer', rol: 'supone' }, { tex: '\\therefore\\ P', glosa: 'queda establecido', rol: 'afirma' }, { tex: '(\\Rightarrow\\mkern-3mu\\Leftarrow)', glosa: 'contradicción', rol: 'signo' }],
        seLee: '«A probar» anuncia la afirmación, ∴ la da por demostrada, y (⇒⇐) señala que se llegó a una contradicción.',
        significan: [{ tex: '\\therefore\\ \\Delta \\vdash_{\\mathrm{ND}} \\varphi', frase: 'Por lo tanto, φ se deriva de Δ: aquí termina esa parte de la demostración.' }],
        tex: '\\text{A probar} \\qquad \\therefore \\qquad (\\Rightarrow\\mkern-3mu\\Leftarrow)', lectura: 'a probar; por lo tanto; contradicción',
        significado: 'Las marcas con que la tesis escribe sus demostraciones: «A probar» abre cada demostración o parte con la afirmación que se establece, $\\therefore$ la cierra con su conclusión, y $(\\Rightarrow\\!\\Leftarrow)$ señala que se tienen $P$ y $\\neg P$ a la vez.',
        donde: { texto: 'Reglas (R1)–(R17) y convenios', href: '/reglas' },
      },
    ],
  },
  {
    id: 'contextos',
    titulo: 'Contextos',
    capitulos: 'Capítulos 7 a 11',
    entrada: 'Lo que hay a la izquierda del torniquete cambia de naturaleza según el capítulo: una lista ordenada de declaraciones en los sistemas de tipos, un conjunto de fórmulas en la lógica. La coma, el vacío y la inclusión significan cosas distintas en cada caso.',
    simbolos: [
      {
        id: 'contexto-tipos', nombre: 'Contexto de declaraciones Γ = x : σ, …', partes: [{ tex: 'x_1 : \\sigma_1', glosa: 'la variable x₁ tiene tipo σ₁', rol: 'supone' }, { tex: ',\\ \\ldots,', glosa: 'y así las demás', rol: 'neutro' }, { tex: 'x_n : \\sigma_n', glosa: 'la variable xₙ tiene tipo σₙ', rol: 'supone' }],
        seLee: 'La lista de lo que se asume: qué tipo tiene cada variable.',
        significan: [{ tex: 'x : \\alpha \\to \\alpha,\\; y : \\beta', frase: 'Se asume que x es una función de α en α y que y tiene tipo β.' }, { tex: '\\Gamma,\\; x : \\sigma', frase: 'Lo que ya se asumía en Γ y, además, que x tiene tipo σ.' }],
        tex: '\\Gamma \\;=\\; x_1 : \\sigma_1,\\, \\ldots,\\, x_n : \\sigma_n', lectura: 'el contexto Gamma',
        significado: 'En los sistemas de tipos, una lista finita de declaraciones con sujetos distintos. El orden importa en el cubo-λ, donde un tipo puede mencionar variables declaradas antes. $\\Gamma, x : \\sigma$ añade una declaración al final, y $\\operatorname{dom}(\\Gamma)$ es el conjunto de sus sujetos.',
        ejemplo: { tex: '\\alpha : *,\\; x : \\alpha \\qquad\\qquad \\operatorname{dom}(x : \\sigma,\\, y : \\tau) = \\{x, y\\}', texto: 'Primero se declara el tipo $\\alpha$ y después una variable de ese tipo; al revés no sería un contexto válido.' },
        donde: { texto: 'Definición 7.55: propiedades de contextos', href: `${L('02-tipos-simples/01-juicios')}#def-propiedades-contextos` },
      },
      {
        id: 'contexto-formulas', nombre: 'Contexto de fórmulas Γ, Δ, Γ,φ y ∅', partes: [{ tex: '\\Gamma', glosa: 'las hipótesis', rol: 'supone' }, { tex: ',\\ \\varphi', glosa: 'y además φ', rol: 'supone' }],
        seLee: 'El conjunto de hipótesis Γ con una más, φ.',
        significan: [{ tex: '\\Gamma, \\varphi \\vdash_{\\mathrm{ND}} \\psi', frase: 'Con las hipótesis de Γ y además φ, se deriva ψ.' }, { tex: '\\varnothing \\vdash_{\\mathrm{ND}} \\varphi', frase: 'Sin hipótesis, se deriva φ.' }, { tex: '\\Gamma \\subseteq \\Delta', frase: 'Toda hipótesis de Γ es también hipótesis de Δ.' }],
        tex: '\\Gamma,\\ \\Delta \\qquad \\Gamma, \\varphi \\qquad \\varnothing', lectura: 'Gamma, Delta; Gamma con fi; el vacío',
        significado: 'En la lógica, un conjunto de fórmulas. La coma abrevia la unión con un conjunto unitario, $\\Gamma, \\varphi := \\Gamma \\cup \\{\\varphi\\}$, de modo que el orden y la repetición de las hipótesis no cuentan. $\\varnothing$ es el contexto sin hipótesis.',
        ejemplo: { tex: '\\Gamma, \\varphi, \\varphi \\;=\\; \\Gamma, \\varphi \\qquad\\qquad \\Gamma \\subseteq \\Gamma \\cup \\{\\neg\\varphi\\}', texto: 'Repetir una hipótesis no cambia el contexto. Fuera de un secuente la tesis escribe la unión explícita, no la coma.' },
        noConfundir: 'Con $[\\,]$, la lista vacía. $\\varnothing$ es un conjunto; ninguna fórmula le pertenece.',
        lean: '`Set Formula`; `insert φ Γ`; `∅`',
        donde: { texto: 'Sección 11.3.2: convenios sobre el juicio', href: '/explorador/convenios-del-juicio' },
      },
      {
        id: 'contexto-literales', nombre: 'Literal y contexto de literales Γv(A)', partes: [{ tex: '\\Gamma_v', glosa: 'las hipótesis que describen la valuación v', rol: 'supone' }, { tex: '(A)', glosa: 'para los átomos de la lista A', rol: 'afirma' }],
        seLee: 'La fila de la tabla de verdad que corresponde a v, escrita como hipótesis: cada átomo de A tal cual si v lo hace verdadero, negado si lo hace falso.',
        significan: [{ tex: '\\Gamma_v([p, q]) = \\{p,\\; \\neg q\\}', frase: 'Si v hace verdadero a p y falso a q, las hipótesis son «p» y «no q».' }, { tex: '\\Gamma_v(A) \\vdash_{\\mathrm{ND}} \\varphi', frase: 'Suponiendo lo que v dice de cada átomo, se deriva φ.' }],
        tex: '\\mathrm{literal}_v(p) \\qquad \\Gamma_v(A)', lectura: 'el literal de p según v; el contexto de literales de A',
        significado: 'El literal de un átomo es el propio átomo si la valuación lo hace verdadero y su negación si lo hace falso. $\\Gamma_v(A)$ reúne los literales de una lista de átomos $A$: es la fila de la tabla de verdad escrita como conjunto de hipótesis.',
        ejemplo: { tex: 'v(p) = \\mathsf{V},\\; v(q) = \\mathsf{F} \\;\\;\\text{dan}\\;\\; \\Gamma_v([p, q]) = \\{p,\\; \\neg q\\}', texto: 'El lema de Kalmár (Lema 11.15) dice que este contexto demuestra $\\varphi$ o $\\neg\\varphi$, según el valor de $\\varphi$ en esa fila.' },
        lean: '`literal v p`; `contextoLiterales v listaAtomos`',
        donde: { texto: 'Definición 11.13: literal y contexto de literales', href: '/explorador/definicion-contexto-literales' },
      },
    ],
  },
  {
    id: 'lambda',
    titulo: 'Cálculo lambda',
    capitulos: 'Capítulo 7',
    entrada: 'Los términos, las operaciones sobre ellos y las tres relaciones que los comparan. Aquí está el otro lugar donde conviene distinguir símbolos parecidos: $\\equiv$, $=_\\alpha$ y $=_\\beta$ son cada vez más amplias, y $\\to_\\beta$ y $\\twoheadrightarrow_\\beta$ difieren en cuántos pasos permiten.',
    simbolos: [
      {
        id: 'terminos', nombre: 'Abstracción λx.M y aplicación M N', partes: [{ tex: '\\lambda x.', glosa: 'la función que a x le asigna', rol: 'signo' }, { tex: 'M', glosa: 'el resultado M', rol: 'afirma' }],
        seLee: 'La función que recibe x y devuelve M. Y «M N» es aplicar la función M al argumento N.',
        significan: [{ tex: '\\lambda x.\\, x', frase: 'La función que devuelve lo que recibe: la identidad.' }, { tex: '\\lambda x.\\, \\lambda y.\\, x', frase: 'La función que recibe x, luego y, y devuelve x.' }, { tex: 'M\\, N', frase: 'El resultado de entregar N a la función M.' }],
        tex: '\\lambda x.\\, M \\qquad M\\, N', lectura: 'lambda x punto M; M aplicado a N',
        significado: 'Las dos construcciones además de las variables: la abstracción $\\lambda x.\\, M$ es la función que a $x$ le asigna $M$, y la aplicación $M\\, N$ entrega el argumento $N$ a la función $M$. La aplicación asocia a la izquierda y la abstracción abarca todo lo que tiene a su derecha.',
        ejemplo: { tex: '\\lambda x.\\, \\lambda y.\\, x \\qquad\\qquad M\\, N\\, L = (M\\, N)\\, L', texto: 'La función «constante», que recibe dos argumentos y devuelve el primero.' },
        lean: '`fun x => M` y `M N`',
        donde: { texto: 'Definición 7.1: el conjunto Λ de los λ-términos', href: `${L('01-calculo-lambda/01-sintaxis')}#def-lambda-terminos` },
      },
      {
        id: 'fv-sub', nombre: 'Variables libres FV(M) y subtérminos Sub(M)', partes: [{ tex: 'FV', glosa: 'las variables libres de', rol: 'signo' }, { tex: '(M)', glosa: 'el término M', rol: 'afirma' }],
        seLee: 'Las variables de M que no están ligadas por ninguna λ.',
        significan: [{ tex: 'FV(\\lambda x.\\, x\\, y) = \\{y\\}', frase: 'En «λx. x y», la única variable libre es y; la x está ligada.' }, { tex: 'x \\notin FV(L)', frase: 'La variable x no aparece libre en L.' }],
        tex: 'FV(M) \\qquad \\operatorname{Sub}(M)', lectura: 'las variables libres de M; los subtérminos de M',
        significado: '$FV(M)$ es el conjunto de variables de $M$ que ninguna $\\lambda$ liga. $\\operatorname{Sub}(M)$ reúne los subtérminos de $M$, incluido el propio $M$.',
        ejemplo: { tex: 'FV(\\lambda x.\\, x\\, y) = \\{y\\} \\qquad\\qquad \\operatorname{Sub}(x\\, y) = \\{x\\, y,\\; x,\\; y\\}', texto: 'La $x$ está ligada por la $\\lambda$; la $y$ queda libre.' },
        donde: { texto: 'Definición 7.10: variables libres', href: `${L('01-calculo-lambda/01-sintaxis')}#def-variables-libres` },
      },
      {
        id: 'sustitucion', nombre: 'Sustitución M[x := N] y renombramiento', partes: [{ tex: 'M', glosa: 'en el término M', rol: 'afirma' }, { tex: '[x :=', glosa: 'poner, en lugar de x,', rol: 'signo' }, { tex: 'N]', glosa: 'el término N', rol: 'supone' }],
        seLee: 'El término M con N en el lugar de cada x libre.',
        significan: [{ tex: '(x\\, y)[x := z] \\equiv z\\, y', frase: 'En «x y», poner z en lugar de x da «z y».' }, { tex: '(\\lambda x.\\, x)[x := N] \\equiv \\lambda x.\\, x', frase: 'La x de «λx. x» está ligada, así que la sustitución no la toca.' }],
        tex: 'M[x := N] \\qquad M^{x \\to y}', lectura: 'M con N en lugar de x; M renombrando x como y',
        significado: 'La sustitución reemplaza por $N$ las apariciones libres de $x$ en $M$, renombrando antes las variables ligadas que capturarían variables de $N$. El renombramiento $M^{x \\to y}$ es el caso elemental: cambia $x$ por la variable $y$.',
        ejemplo: { tex: '(\\lambda y.\\, x)[x := y] \\;\\equiv\\; \\lambda z.\\, y \\qquad\\text{y no}\\qquad \\lambda y.\\, y', texto: 'Sin renombrar, la $y$ que entra quedaría capturada por la $\\lambda y$ y la función constante se volvería la identidad.' },
        noConfundir: 'El $:=$ dentro de los corchetes no define nada: es parte de la notación de sustitución.',
        donde: { texto: 'Definición 7.20: sustitución', href: `${L('01-calculo-lambda/02-sustitucion')}#def-sustitucion` },
      },
      {
        id: 'identidad-alfa', nombre: 'Identidad ≡ y α-equivalencia =α', partes: [{ tex: 'M', glosa: 'este término', rol: 'afirma' }, { tex: '=_\\alpha', glosa: 'es el mismo, salvo los nombres de las variables ligadas, que', rol: 'signo' }, { tex: 'N', glosa: 'este otro', rol: 'afirma' }],
        seLee: 'M y N son el mismo término escrito con otros nombres para sus variables ligadas.',
        significan: [{ tex: '\\lambda x.\\, x =_\\alpha \\lambda y.\\, y', frase: 'La identidad escrita con x es la misma función que escrita con y.' }, { tex: 'M \\equiv N', frase: 'M y N son idénticos; en la tesis, salvo los nombres de las variables ligadas.' }],
        tex: '\\equiv \\qquad =_\\alpha', lectura: 'idéntico a; alfa-equivalente a',
        significado: '$=_\\alpha$ relaciona términos que solo difieren en los nombres de sus variables ligadas. $\\equiv$ es la identidad sintáctica; a partir de la convención previa a la sustitución, la tesis identifica los términos α-equivalentes, y entonces $\\equiv$ se lee «el mismo término, salvo nombres ligados».',
        ejemplo: { tex: '\\lambda x.\\, x \\;=_\\alpha\\; \\lambda y.\\, y \\qquad\\qquad \\lambda x.\\, y \\;\\neq_\\alpha\\; \\lambda y.\\, y', texto: 'Renombrar la variable ligada no cambia la función; el segundo renombre es inválido porque captura la $y$ libre.' },
        donde: { texto: 'Definición 7.16: α-equivalencia', href: `${L('01-calculo-lambda/02-sustitucion')}#def-alfa-equivalencia` },
      },
      {
        id: 'beta', nombre: 'Reducción β: →β, ↠β y =β', partes: [{ tex: 'M', glosa: 'este término', rol: 'afirma' }, { tex: '\\to_\\beta', glosa: 'se convierte, en un paso de cómputo, en', rol: 'signo' }, { tex: 'N', glosa: 'este otro', rol: 'afirma' }],
        seLee: 'M se reduce a N en un paso: se aplica una función a su argumento en algún lugar de M.',
        significan: [{ tex: '(\\lambda x.\\, x)\\, y \\to_\\beta y', frase: 'Aplicar la identidad a y da y, en un paso.' }, { tex: 'M \\twoheadrightarrow_\\beta N', frase: 'M se reduce a N en cero o más pasos.' }, { tex: 'M =_\\beta N', frase: 'M y N se conectan por pasos de cómputo, hacia adelante o hacia atrás: calculan lo mismo.' }],
        tex: '\\to_\\beta \\qquad \\twoheadrightarrow_\\beta \\qquad =_\\beta', lectura: 'se reduce en un paso a; se reduce a; es beta-igual a',
        significado: 'Un paso de cómputo reemplaza un redex $(\\lambda x.\\, M)\\, N$ por $M[x := N]$, en cualquier lugar del término. $\\twoheadrightarrow_\\beta$ permite cero o más pasos. $=_\\beta$ permite además pasos hacia atrás: dos términos son β-iguales si se conectan por una cadena de pasos en cualquier sentido.',
        ejemplo: { tex: '(\\lambda x.\\, x)\\, y \\;\\to_\\beta\\; y \\qquad\\qquad (\\lambda x.\\, \\lambda y.\\, x)\\, a\\, b \\;\\twoheadrightarrow_\\beta\\; a', texto: 'Un paso y dos pasos. Cada relación contiene a la anterior: $\\to_\\beta\\ \\subseteq\\ \\twoheadrightarrow_\\beta\\ \\subseteq\\ =_\\beta$ (Lemas 7.31 y 7.32).' },
        noConfundir: 'Con la flecha $\\to$ de los tipos ($\\sigma \\to \\tau$) y la de las fórmulas ($\\varphi \\to \\psi$): el subíndice β distingue la reducción.',
        donde: { texto: 'Definición 7.24: β-reducción de un paso', href: `${L('01-calculo-lambda/03-beta-reduccion')}#def-beta-reduccion` },
      },
      {
        id: 'paralela', nombre: 'Reducción paralela M ⇒ N', partes: [{ tex: 'M', glosa: 'este término', rol: 'afirma' }, { tex: '\\Rightarrow', glosa: 'se convierte, contrayendo varios redexes a la vez, en', rol: 'signo' }, { tex: 'N', glosa: 'este otro', rol: 'afirma' }],
        seLee: 'M se reduce a N haciendo varios pasos de cómputo a la vez.',
        significan: [{ tex: '(\\lambda x.\\, x)\\, a\\; ((\\lambda y.\\, y)\\, b) \\Rightarrow a\\, b', frase: 'Las dos aplicaciones se resuelven a la vez.' }],
        tex: 'M \\Rightarrow N', lectura: 'M se reduce en paralelo a N',
        significado: 'Reducción paralela: contrae a la vez varios redexes de $M$. Es la herramienta de la demostración de confluencia, porque cumple la propiedad del diamante.',
        noConfundir: 'Con $\\Rightarrow$ como implicación de la lógica de Lean en los Capítulos 11 y 12. Los dos usos no coinciden nunca en una misma página.',
        donde: { texto: 'Definición 7.39: reducción paralela', href: `${L('01-calculo-lambda/05-confluencia')}#def-reduccion-paralela` },
      },
    ],
  },
  {
    id: 'tipos',
    titulo: 'Tipos, sorts y universos',
    capitulos: 'Capítulos 7, 8 y 10',
    entrada: 'El símbolo «:» y la flecha se repiten a lo largo de la teoría de tipos, cada vez un nivel más arriba: términos que tienen tipos, tipos que tienen sorts, y en Lean, universos.',
    simbolos: [
      {
        id: 'tipo-de', nombre: 'Tipado M : σ y tipo función σ → τ', partes: [{ tex: 'M', glosa: 'el término M', rol: 'afirma' }, { tex: ':', glosa: 'tiene tipo', rol: 'signo' }, { tex: '\\sigma', glosa: 'σ', rol: 'afirma' }],
        seLee: 'El término M es de tipo σ. Y «σ → τ» es el tipo de las funciones que reciben un σ y devuelven un τ.',
        significan: [{ tex: 'x : \\sigma', frase: 'x es una variable de tipo σ.' }, { tex: '\\lambda x.\\, M : \\sigma \\to \\tau', frase: 'La función «λx. M» toma un argumento de tipo σ y devuelve un resultado de tipo τ.' }, { tex: 'M\\, N : \\tau', frase: 'Aplicar M a N produce un resultado de tipo τ.' }],
        tex: 'M : \\sigma \\qquad \\sigma \\to \\tau', lectura: 'M tiene tipo sigma; el tipo de las funciones de sigma en tau',
        significado: 'El enunciado de tipado $M : \\sigma$ dice de qué clase es un término. $\\sigma \\to \\tau$ es el tipo de las funciones; la flecha asocia a la derecha. Bajo Curry–Howard, la misma flecha se lee como implicación y $M : \\sigma$ como «$M$ es una prueba de $\\sigma$».',
        ejemplo: { tex: '\\lambda x{:}\\sigma.\\, \\lambda y{:}\\tau.\\, x \\;:\\; \\sigma \\to \\tau \\to \\sigma \\qquad\\qquad \\sigma \\to \\tau \\to \\sigma = \\sigma \\to (\\tau \\to \\sigma)', texto: 'El tipo de la función constante; leído como fórmula, es el axioma $\\sigma \\to (\\tau \\to \\sigma)$.' },
        lean: '`M : σ` y `σ → τ`',
        donde: { texto: 'Definición 7.45: tipos simples', href: `${L('01-calculo-lambda/06-hacia-los-tipos')}#def-tipos-simples` },
      },
      {
        id: 'polimorfismo', nombre: 'Abstracción de tipo Λα y producto Πα', partes: [{ tex: '\\Lambda \\alpha{:}*.', glosa: 'para cualquier tipo α,', rol: 'signo' }, { tex: 'M', glosa: 'el término M', rol: 'afirma' }],
        seLee: 'Un término que primero recibe un tipo α y luego se comporta como M. Su tipo, «Πα:∗. A», se lee «para todo tipo α, A».',
        significan: [{ tex: '\\Lambda \\alpha{:}*.\\, \\lambda x{:}\\alpha.\\, x', frase: 'Para cualquier tipo α, la identidad sobre α.' }, { tex: '\\Pi \\alpha{:}*.\\, \\alpha \\to \\alpha', frase: 'Para todo tipo α, el tipo de las funciones de α en α.' }],
        tex: '\\Lambda \\alpha{:}*.\\, M \\qquad \\Pi \\alpha{:}*.\\, A', lectura: 'lambda mayúscula alfa; pi alfa',
        significado: 'En $\\lambda 2$, $\\Lambda$ abstrae sobre un tipo: el término resultante espera un tipo como argumento. Su tipo es un producto $\\Pi$, que dice «para todo tipo $\\alpha$». Con tipos dependientes, $\\Pi x{:}A.\\, B$ generaliza $A \\to B$ al caso en que $B$ depende de $x$.',
        ejemplo: { tex: '\\Lambda \\alpha{:}*.\\, \\lambda x{:}\\alpha.\\, x \\;:\\; \\Pi \\alpha{:}*.\\, \\alpha \\to \\alpha', texto: 'La identidad polimórfica (Ejemplo 8.5): una sola función que sirve para todo tipo.' },
        lean: '`fun (α : Type) (x : α) => x : (α : Type) → α → α`',
        donde: { texto: 'Definición 8.2: sintaxis de λ2', href: `${L('05-cubo-lambda/01-polimorfismo')}#def-sintaxis-l2` },
      },
      {
        id: 'sorts', nombre: 'Sorts ∗ y □', partes: [{ tex: 'A : *', glosa: 'A es un tipo', rol: 'afirma' }, { tex: '* : \\square', glosa: 'y «ser un tipo» es una clase de tipos', rol: 'neutro' }],
        seLee: '«A : ∗» se lee «A es un tipo». «∗ : □» dice que ∗ es, a su vez, una clase.',
        significan: [{ tex: '\\alpha : *', frase: 'α es un tipo.' }, { tex: '* \\to * : \\square', frase: '«De tipos en tipos» es una clase: la de los constructores como «lista de».' }],
        tex: '* \\qquad \\square', lectura: 'estrella; caja',
        significado: 'Los dos sorts del cubo-λ. $*$ es la clase de los tipos propiamente dichos; $\\square$, la de las clases de tipos (kinds). Forman una cadena de tres niveles: un término tiene un tipo, el tipo tiene sort $*$, y $*$ tiene sort $\\square$.',
        ejemplo: { tex: 'x : \\alpha \\qquad \\alpha : * \\qquad * : \\square \\qquad\\qquad * \\to * : \\square', texto: 'A la derecha, el kind de un constructor de tipos como «lista de».' },
        noConfundir: 'Con el cuadrado $\\blacksquare$ que cierra una demostración.',
        donde: { texto: 'Definición 8.7: niveles en λω', href: `${L('05-cubo-lambda/02-constructores')}#def-niveles` },
      },
      {
        id: 'universos', nombre: 'Universos Prop y Type u', partes: [{ tex: 'P : \\mathrm{Prop}', glosa: 'P es una proposición', rol: 'afirma' }, { tex: 'h : P', glosa: 'h es una prueba de P', rol: 'afirma' }],
        seLee: '«P : Prop» se lee «P es una proposición», y «h : P», «h es una prueba de P».',
        significan: [{ tex: '2 + 2 = 4 : \\mathrm{Prop}', frase: '«2 + 2 = 4» es una proposición.' }, { tex: '\\mathbb{N} : \\mathrm{Type}', frase: 'Los naturales son un tipo de datos.' }],
        tex: '\\mathrm{Prop} \\qquad \\mathrm{Type}_u', lectura: 'Prop; Type u',
        significado: 'Los universos de Lean. $\\mathrm{Prop}$ es el de las proposiciones: un término de tipo $P : \\mathrm{Prop}$ es una prueba de $P$. $\\mathrm{Type}_u$ son los universos de datos, indexados para evitar paradojas. Desempeñan el papel de $*$ y $\\square$ en el cubo.',
        ejemplo: { tex: '2 + 2 = 4 : \\mathrm{Prop} \\qquad \\mathbb{N} : \\mathrm{Type} \\qquad \\mathrm{Type}_u : \\mathrm{Type}_{u+1}', texto: 'Una proposición, un tipo de datos y la jerarquía de universos.' },
        lean: '`Prop`, `Type`, `Type u`',
        donde: { texto: 'Nota 10.3: las sorts Prop y Set', href: `${L('06-cic-y-lean/04-universos')}#nota-prop-set` },
      },
    ],
  },
  {
    id: 'listas',
    titulo: 'Listas y quicksort',
    capitulos: 'Capítulos 11 y 12',
    entrada: 'La notación de listas aparece dos veces: para las listas de átomos en la completitud y para las listas que se ordenan. Las etiquetas entre paréntesis nombran hechos elementales que las demostraciones del Capítulo 12 citan.',
    simbolos: [
      {
        id: 'listas-basicas', nombre: 'Listas: [], a :: r, s ++ t, |ℓ|', partes: [{ tex: 'a', glosa: 'el elemento a', rol: 'afirma' }, { tex: '::', glosa: 'seguido de', rol: 'signo' }, { tex: 'r', glosa: 'la lista r', rol: 'afirma' }],
        seLee: 'La lista cuyo primer elemento es a y cuyo resto es r.',
        significan: [{ tex: '1 :: [2, 3] = [1, 2, 3]', frase: '1 seguido de la lista [2, 3] es [1, 2, 3].' }, { tex: 's \\mathbin{+\\!\\!+} t', frase: 'La lista s y, a continuación, la lista t.' }, { tex: '|\\ell|', frase: 'El número de elementos de ℓ.' }, { tex: '[\\,]', frase: 'La lista sin elementos.' }],
        tex: '[\\,] \\qquad a :: r \\qquad s \\mathbin{+\\!\\!+} t \\qquad |\\ell|', lectura: 'lista vacía; a seguido de r; s concatenada con t; longitud de ele',
        significado: 'Una lista es una sucesión finita ordenada que admite repeticiones. $a :: r$ tiene cabeza $a$ y cola $r$; $s \\mathbin{+\\!\\!+} t$ pega dos listas conservando orden y repeticiones.',
        ejemplo: { tex: 'a :: [b, c] = [a, b, c] \\qquad [p, q] \\mathbin{+\\!\\!+} [p] = [p, q, p] \\qquad |[a, b, c]| = 3', texto: 'A diferencia de un conjunto, $[p, q, p]$ tiene tres elementos.' },
        noConfundir: 'Para listas, $s \\subseteq t$ significa solo que todo elemento de $s$ está en $t$: no compara orden ni repeticiones.',
        lean: '`[]`, `a :: r`, `s ++ t`, `l.length`',
        donde: { texto: 'Sección 11.5.1: notación de listas', href: '/explorador/notacion-de-listas' },
      },
      {
        id: 'permutacion', nombre: 'Permutación ℓ₁ ~ ℓ₂', partes: [{ tex: '\\ell_1', glosa: 'esta lista', rol: 'afirma' }, { tex: '\\sim', glosa: 'tiene los mismos elementos, quizá en otro orden, que', rol: 'signo' }, { tex: '\\ell_2', glosa: 'esta otra', rol: 'afirma' }],
        seLee: 'ℓ₁ y ℓ₂ difieren solo en el orden.',
        significan: [{ tex: '[2, 1, 2] \\sim [1, 2, 2]', frase: 'Las dos listas tienen un 1 y dos 2.' }, { tex: '\\mathsf{qsort}(\\ell) \\sim \\ell', frase: 'La salida de quicksort tiene exactamente los elementos de la entrada.' }],
        tex: '\\ell_1 \\sim \\ell_2', lectura: 'ele uno es una permutación de ele dos',
        significado: 'Las dos listas tienen los mismos elementos con las mismas multiplicidades, quizá en otro orden. Se define con $\\operatorname{cuenta}(a, \\ell)$, el número de veces que $a$ aparece en $\\ell$.',
        ejemplo: { tex: '[2, 1, 2] \\sim [1, 2, 2] \\qquad\\qquad [1, 2] \\not\\sim [1, 2, 2]', texto: 'El orden no importa; cuántas veces aparece cada elemento, sí.' },
        lean: '`l₁ ~ l₂` (`List.Perm`)',
        donde: { texto: 'Definición 12.3: permutación', href: '/explorador/definicion-permutacion' },
      },
      {
        id: 'ordenada', nombre: 'Ordenada y PorPares', partes: [{ tex: '\\mathsf{Ordenada}', glosa: 'está en orden no decreciente', rol: 'signo' }, { tex: '(\\ell)', glosa: 'la lista ℓ', rol: 'afirma' }],
        seLee: 'Cada elemento de ℓ es menor o igual que todos los que le siguen.',
        significan: [{ tex: '\\mathsf{Ordenada}([1, 2, 2, 5])', frase: '1 ≤ 2 ≤ 2 ≤ 5.' }, { tex: '\\mathsf{PorPares}\\, R\\, \\ell', frase: 'Cada elemento de ℓ está relacionado por R con todos los que le siguen.' }],
        tex: '\\mathsf{Ordenada}(\\ell) \\qquad \\mathsf{PorPares}\\, R\\, \\ell', lectura: 'ele está ordenada; R vale entre cada par de ele',
        significado: '$\\mathsf{PorPares}\\, R\\, \\ell$ afirma que cada elemento de $\\ell$ está relacionado por $R$ con todos los que le siguen. $\\mathsf{Ordenada}(\\ell)$ es el caso $R = {\\leq}$: la lista está en orden no decreciente.',
        ejemplo: { tex: '\\mathsf{Ordenada}([1, 2, 2, 5]) \\qquad\\qquad \\neg\\,\\mathsf{Ordenada}([2, 1])', texto: 'Las repeticiones están permitidas porque el orden es $\\leq$, no $<$.' },
        lean: '`Ordenada l`, definida como `l.Pairwise (· ≤ ·)`',
        donde: { texto: 'Definición 12.2: ordenada', href: '/explorador/definicion-ordenada' },
      },
      {
        id: 'quicksort', nombre: 'qsort y filtrar', partes: [{ tex: '\\mathsf{qsort}', glosa: 'el resultado de ordenar con quicksort', rol: 'signo' }, { tex: '(\\ell)', glosa: 'la lista ℓ', rol: 'afirma' }],
        seLee: 'La lista que devuelve quicksort al recibir ℓ.',
        significan: [{ tex: '\\mathsf{qsort}([3, 1, 2]) = [1, 2, 3]', frase: 'Quicksort de [3, 1, 2] es [1, 2, 3].' }, { tex: '\\operatorname{filtrar}(q)(\\ell)', frase: 'Los elementos de ℓ para los que q responde «verdadero», en su orden.' }],
        tex: '\\mathsf{qsort}(\\ell) \\qquad \\operatorname{filtrar}(q)(\\ell)', lectura: 'quicksort de ele; ele filtrada por q',
        significado: 'El algoritmo: toma la cabeza $p$ como pivote, filtra la cola en los elementos que cumplen $x \\leq p$ y los que no, ordena cada parte y las une con el pivote en medio. $\\operatorname{filtrar}(q)(\\ell)$ conserva los elementos de $\\ell$ cuyo predicado booleano $q$ vale $\\mathsf{V}$.',
        ejemplo: { tex: '\\mathsf{qsort}(\\ell) \\sim \\ell \\;\\;\\wedge\\;\\; \\mathsf{Ordenada}(\\mathsf{qsort}(\\ell))', texto: 'El teorema de corrección (Teorema 12.12): la salida tiene el mismo contenido que la entrada y está en orden.' },
        lean: '`quicksort l`; `List.filter q l`',
        donde: { texto: 'Definición 12.4: quicksort funcional', href: '/explorador/definicion-quicksort' },
      },
      {
        id: 'etiquetas', nombre: 'Etiquetas (O), (L), (C), (P), (F), (D)', partes: [{ tex: '\\text{(F)}', glosa: 'por el hecho elemental llamado F', rol: 'signo' }],
        seLee: 'Una letra entre paréntesis cita un hecho básico de los preliminares del Capítulo 12, en lugar de repetirlo.',
        significan: [{ tex: '\\text{por } (F_{\\in})', frase: 'Por la caracterización del filtro: x está en la lista filtrada si y solo si está en la lista y cumple el predicado.' }],
        tex: '\\text{(O)} \\quad \\text{(L)} \\quad \\text{(C)} \\quad \\text{(P)} \\quad \\text{(F)} \\quad (F_{\\in}) \\quad \\text{(D)}', lectura: 'las etiquetas de los preliminares',
        significado: 'Nombres de los hechos elementales del Capítulo 12: (O) orden estricto, (L) operaciones de listas, (C) cuenta, (P) PorPares, (F) y $(F_\\in)$ el filtro y su caracterización por pertenencia, (D) decidir. Las demostraciones los citan por su etiqueta en lugar de repetirlos.',
        donde: { texto: 'Sección 12.2: preliminares y notación', href: '/explorador/preliminares-quicksort' },
      },
    ],
  },
];

/** Qué denota cada letra, para no tener que adivinarlo por el contexto. */
export const LETRAS: { tex: string; uso: string }[] = [
  { tex: '\\varphi,\\ \\psi,\\ \\chi', uso: 'Fórmulas proposicionales.' },
  { tex: 'p,\\ q,\\ r', uso: 'Átomos (variables proposicionales). En el Capítulo 12, $p$ es el pivote y $q$ un predicado booleano.' },
  { tex: '\\Gamma,\\ \\Delta', uso: 'Contextos: listas de declaraciones en los sistemas de tipos, conjuntos de fórmulas en la lógica.' },
  { tex: 'v', uso: 'Valuación: asigna un valor de verdad a cada átomo.' },
  { tex: 'M,\\ N,\\ L,\\ P,\\ Q', uso: 'Términos del cálculo lambda.' },
  { tex: 'x,\\ y,\\ z', uso: 'Variables de término.' },
  { tex: '\\sigma,\\ \\tau', uso: 'Tipos simples.' },
  { tex: '\\alpha,\\ \\beta', uso: 'Variables de tipo. También nombran la conversión α y la reducción β, sin relación con las anteriores.' },
  { tex: 'A,\\ B', uso: 'Tipos y constructores en el cubo-λ. En el Capítulo 11, $A$ es una lista de átomos.' },
  { tex: 's', uso: 'Un sort: $*$ o $\\square$.' },
  { tex: '\\ell,\\ r,\\ s,\\ t', uso: 'Listas; $r$ suele ser la cola de $a :: r$.' },
  { tex: 'R', uso: 'Una relación binaria, como $\\leq$, en $\\mathsf{PorPares}$.' },
];
