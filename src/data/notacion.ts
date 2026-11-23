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
  tex: string;
  /** Cómo se lee en voz alta. */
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
        id: 'juicio-tipado', nombre: 'Juicio de tipado Γ ⊢ M : σ', tex: '\\Gamma \\vdash M : \\sigma', lectura: 'en el contexto Gamma, M tiene tipo sigma',
        significado: 'Juicio de tipado. $\\Gamma$ es una lista de declaraciones de variables con sujetos distintos, $M$ un término y $\\sigma$ un tipo. Se deriva con las reglas (variable), (aplicación) y (abstracción) de $\\lambda{\\to}$; en el cubo-λ la misma forma dice también que un tipo tiene un sort, como en $\\alpha : * \\vdash \\alpha \\to \\alpha : *$.',
        ejemplo: { tex: 'x : \\sigma,\\; y : \\tau \\;\\vdash\\; x : \\sigma \\qquad\\qquad \\varnothing \\vdash \\lambda x{:}\\sigma.\\, x \\;:\\; \\sigma \\to \\sigma', texto: 'Una variable declarada tiene el tipo que se le declaró; la identidad sobre $\\sigma$ tiene tipo $\\sigma \\to \\sigma$ sin suponer nada.' },
        noConfundir: 'Con la derivabilidad de fórmulas, que usa el mismo símbolo. Aquí a la derecha hay un término con su tipo, no una fórmula. La coincidencia no es casual: la correspondencia de Curry–Howard identifica las dos lecturas.',
        lean: '`Γ ⊢ M : σ` es `Deriva Γ M σ` en `Thesis/Teoria/TiposSimples.lean`',
        donde: { texto: 'Definición 7.51: enunciado, declaración, contexto, juicio', href: `${L('01-calculo-lambda/06-hacia-los-tipos')}#def-juicio` },
      },
      {
        id: 'derivabilidad', nombre: 'Derivabilidad Γ ⊢ φ (torniquete)', tex: '\\Gamma \\vdash \\varphi', lectura: 'Gamma demuestra fi; fi es derivable a partir de Gamma',
        significado: 'Secuente de la deducción natural. Existe una prueba formal de la fórmula $\\varphi$ que solo usa las premisas de $\\Gamma$ y las reglas de introducción y eliminación de los conectivos. Es una afirmación sintáctica: habla de manipular símbolos, no de verdad.',
        ejemplo: { tex: 'p \\to q \\;\\vdash\\; \\neg q \\to \\neg p \\qquad\\qquad p \\wedge (q \\vee r) \\;\\vdash\\; (p \\wedge q) \\vee (p \\wedge r)', texto: 'La contrapositiva (Proposición 9.9) y la distributividad (Proposición 9.6): a la izquierda la premisa, a la derecha lo que se deriva de ella.' },
        noConfundir: 'Con $\\Gamma \\vDash \\varphi$, que habla de verdad. Que coincidan es un teorema (solidez y completitud), no una definición.',
        donde: { texto: 'Definición 9.3: secuente y demostrabilidad', href: `${L('03-logica-y-deduccion/01-demostrabilidad')}#def-secuente` },
      },
      {
        id: 'teorema', nombre: 'Teorema ⊢ φ', tex: '\\vdash \\varphi', lectura: 'fi es un teorema',
        significado: 'Caso sin premisas: $\\varphi$ se deriva del conjunto vacío. Todo teorema es derivable en cualquier contexto.',
        ejemplo: { tex: '\\vdash p \\to p \\qquad\\qquad \\vdash \\varphi \\vee \\neg\\varphi', texto: 'La identidad es un teorema intuicionista; el tercero excluido lo es solo con la regla clásica (RAA).' },
        donde: { texto: 'Definición 9.4: teorema', href: `${L('03-logica-y-deduccion/01-demostrabilidad')}#def-teorema` },
      },
      {
        id: 'equivalencia-demostrable', nombre: 'Equivalencia demostrable φ ⊣⊢ ψ', tex: '\\varphi \\dashv\\vdash \\psi', lectura: 'fi y psi son demostrablemente equivalentes',
        significado: 'Abrevia dos secuentes: $\\varphi \\vdash \\psi$ y $\\psi \\vdash \\varphi$. El símbolo reúne los dos torniquetes, uno hacia cada lado.',
        ejemplo: { tex: 'p \\to q \\;\\dashv\\vdash\\; \\neg q \\to \\neg p', texto: 'Una implicación y su contrapositiva se derivan una de otra.' },
        donde: { texto: 'Definición 9.8: equivalencia demostrable', href: `${L('03-logica-y-deduccion/01-demostrabilidad')}#def-equivalencia-demostrable` },
      },
      {
        id: 'derivabilidad-nd', nombre: 'Derivabilidad en ND: Γ ⊢ND φ', tex: '\\Gamma \\vdash_{\\mathrm{ND}} \\varphi', lectura: 'Gamma demuestra fi en ND',
        significado: 'La derivabilidad del Capítulo 9, restringida al fragmento $\\{\\neg, \\to\\}$ y definida dentro de Lean como un predicado inductivo: cada regla es un constructor. El subíndice recuerda que es un objeto matemático concreto sobre el que se demuestran teoremas. $\\Gamma$ es un conjunto de fórmulas, no necesariamente finito, y $\\Gamma, \\varphi$ abrevia $\\Gamma \\cup \\{\\varphi\\}$.',
        ejemplo: { tex: '\\Gamma \\vdash_{\\mathrm{ND}} \\varphi \\;\\text{ y }\\; \\Gamma \\subseteq \\Delta \\;\\Longrightarrow\\; \\Delta \\vdash_{\\mathrm{ND}} \\varphi', texto: 'El debilitamiento (Lema 11.9). Los dos $\\vdash_{\\mathrm{ND}}$ son juicios del cálculo; la flecha larga y la «y» pertenecen a la lógica de Lean, en la que se enuncia el lema.' },
        noConfundir: 'Con el $\\vdash$ del Capítulo 9: es la misma idea, pero aquí solo hay dos conectivos y siete reglas, y $\\bot$ es una fórmula definida. Tampoco con la meta de Lean.',
        lean: '`ND Γ φ`, con `Γ : Set Formula`; `Γ, φ` es `insert φ Γ`',
        donde: { texto: 'Sección 11.3.2: convenios sobre el juicio', href: '/explorador/convenios-del-juicio' },
      },
      {
        id: 'consecuencia-semantica', nombre: 'Consecuencia semántica Γ ⊨ φ (doble torniquete)', tex: '\\Gamma \\vDash \\varphi', lectura: 'Gamma implica semánticamente fi; fi es consecuencia de Gamma',
        significado: 'Consecuencia semántica: toda valuación que hace verdaderas todas las fórmulas de $\\Gamma$ hace verdadera $\\varphi$. Es una afirmación sobre tablas de verdad.',
        ejemplo: { tex: 'p,\\; p \\to q \\;\\vDash\\; q', texto: 'En toda fila de la tabla donde $p$ y $p \\to q$ valen verdadero, $q$ también.' },
        noConfundir: 'Con $\\vdash$. La solidez dice $\\Gamma \\vdash \\varphi \\Rightarrow \\Gamma \\vDash \\varphi$; la completitud, el recíproco.',
        donde: { texto: 'Definición 9.11: consecuencia semántica', href: `${L('03-logica-y-deduccion/02-verdad')}#def-consecuencia-semantica` },
      },
      {
        id: 'tautologia', nombre: 'Tautología ⊨ φ, Taut(φ)', tex: '\\vDash \\varphi \\qquad \\mathrm{Taut}(\\varphi)', lectura: 'fi es una tautología',
        significado: 'Caso sin premisas: $\\varphi$ es verdadera bajo toda valuación. En el Capítulo 11 se escribe $\\mathrm{Taut}(\\varphi)$.',
        ejemplo: { tex: '\\vDash \\neg\\neg p \\to p \\qquad\\qquad \\mathrm{Taut}(\\varphi) \\;\\Longrightarrow\\; \\varnothing \\vdash_{\\mathrm{ND}} \\varphi', texto: 'A la derecha, el teorema de completitud (Teorema 11.18): de la verdad en toda valuación a una derivación sin premisas.' },
        lean: '`EsTautologia φ`',
        donde: { texto: 'Definición 11.5: tautología', href: '/explorador/definicion-tautologia' },
      },
      {
        id: 'evaluacion', nombre: 'Evaluación ⟦φ⟧v', tex: '[\\![\\varphi]\\!]_v', lectura: 'el valor de fi bajo la valuación v',
        significado: 'Evaluación de una fórmula bajo una valuación $v$, definida por recursión sobre la fórmula: $[\\![p]\\!]_v = v(p)$, $[\\![\\neg\\varphi]\\!]_v = \\neg [\\![\\varphi]\\!]_v$ y $[\\![\\varphi \\to \\psi]\\!]_v = ([\\![\\varphi]\\!]_v \\Rightarrow [\\![\\psi]\\!]_v)$.',
        ejemplo: { tex: 'v(p) = \\mathsf{V},\\; v(q) = \\mathsf{F} \\;\\;\\text{dan}\\;\\; [\\![p \\to q]\\!]_v = \\mathsf{F}', texto: 'Una fila de la tabla de verdad de la implicación.' },
        lean: '`evaluar v φ`, con `Valuacion := String → Prop`',
        donde: { texto: 'Definición 11.4: valuación y evaluación', href: '/explorador/definicion-valuacion' },
      },
      {
        id: 'satisfaccion', nombre: 'Satisfacción v ⊨ Γ', tex: 'v \\models \\Gamma', lectura: 'v satisface Gamma',
        significado: 'La valuación $v$ hace verdaderas todas las fórmulas del contexto: $[\\![\\psi]\\!]_v$ para toda $\\psi \\in \\Gamma$. Es la hipótesis del teorema de corrección.',
        ejemplo: { tex: '\\Gamma \\vdash_{\\mathrm{ND}} \\varphi \\;\\text{ y }\\; v \\models \\Gamma \\;\\Longrightarrow\\; [\\![\\varphi]\\!]_v', texto: 'La corrección (Teorema A.3): lo derivable es verdadero en toda valuación que satisface las premisas.' },
        noConfundir: 'Con $\\Gamma \\vDash \\varphi$: a la izquierda de $\\models$ hay aquí una valuación, no un conjunto de fórmulas.',
        donde: { texto: 'Definición 11.6: satisfacción de un contexto', href: '/explorador/definicion-satisfaccion' },
      },
      {
        id: 'meta-lean', nombre: 'Meta de Lean: h : P ⊢ Q', tex: '\\texttt{hPQ : P → Q, hP : P} \\;\\vdash\\; \\texttt{Q}', lectura: 'con estas hipótesis, falta probar Q',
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
        id: 'conectivos-objeto', nombre: 'Conectivos de las fórmulas ¬ y →', tex: '\\neg \\qquad \\to', lectura: 'no; implica',
        significado: 'Conectivos de las fórmulas: construyen datos de tipo `Formula`. Son los dos únicos primitivos del cálculo formalizado; $\\wedge$ y $\\vee$ aparecen solo en el Capítulo 9.',
        ejemplo: { tex: '\\neg(p \\to q) \\qquad\\qquad (\\neg q \\to \\neg p) \\to (p \\to q)', texto: 'Dos fórmulas: son objetos, ni verdaderas ni falsas hasta que se fija una valuación.' },
        lean: '`~φ` (`Formula.neg`) y `φ ⟶ ψ` (`Formula.impl`)',
        donde: { texto: 'Definición 11.3: fórmulas', href: '/explorador/definicion-formulas' },
      },
      {
        id: 'implicacion-meta', nombre: 'Implicación y equivalencia de Lean ⇒ y ⟺', tex: '\\Rightarrow \\qquad \\Longleftrightarrow', lectura: 'entonces; si y solo si',
        significado: 'Implicación y equivalencia en la lógica de Lean: relacionan afirmaciones sobre el cálculo, no fórmulas del cálculo. La tesis reserva $\\to$ y $\\leftrightarrow$ para los conectivos de las fórmulas.',
        ejemplo: { tex: '\\Gamma \\subseteq \\Delta \\;\\Rightarrow\\; (\\Gamma \\vdash_{\\mathrm{ND}} \\varphi \\Rightarrow \\Delta \\vdash_{\\mathrm{ND}} \\varphi)', texto: 'Ninguna de las dos flechas dobles forma parte de una fórmula: unen afirmaciones acerca de derivaciones.' },
        noConfundir: 'En el Capítulo 7, $M \\Rightarrow N$ es la reducción paralela de términos, sin relación con la implicación.',
        lean: '`→` y `↔` entre proposiciones (`Prop`)',
        donde: { texto: 'Nota 11.1: el cálculo y la lógica de Lean', href: '/explorador/nota-dos-niveles' },
      },
      {
        id: 'falsedad-objeto', nombre: 'La fórmula falsa ⊥', tex: '\\bot', lectura: 'falso; la contradicción',
        significado: 'La fórmula falsa del cálculo. En el Capítulo 9 es un símbolo primitivo; en el Capítulo 11 es una abreviatura, $\\bot := \\neg(p_0 \\to p_0)$ para un átomo fijo $p_0$, porque el fragmento solo tiene $\\neg$ y $\\to$.',
        ejemplo: { tex: '\\Gamma, \\neg\\varphi \\vdash_{\\mathrm{ND}} \\bot \\;\\Longrightarrow\\; \\Gamma \\vdash_{\\mathrm{ND}} \\varphi', texto: 'La regla clásica RAA: si suponer $\\neg\\varphi$ lleva a la fórmula falsa, se concluye $\\varphi$.' },
        noConfundir: 'Con $\\mathrm{Falso}$, que es la proposición falsa de la lógica de Lean. $\\bot$ es un dato; $\\mathrm{Falso}$, una proposición.',
        lean: '`Falsedad`',
        donde: { texto: 'Definición 11.8: la fórmula ⊥', href: '/explorador/definicion-falsedad' },
      },
      {
        id: 'verdadero-falso', nombre: 'Verdadero y Falso (lógica de Lean)', tex: '\\mathrm{Verdadero} \\qquad \\mathrm{Falso}', lectura: 'verdadero; falso',
        significado: 'Las proposiciones verdadera y falsa de la lógica de Lean. Aparecen al razonar acerca del cálculo, por ejemplo al llegar a una contradicción en una demostración.',
        ejemplo: { tex: 'p \\in [\\,] \\;\\Longleftrightarrow\\; \\mathrm{Falso}', texto: 'Nada pertenece a la lista vacía: una afirmación de la lógica de Lean, no una fórmula.' },
        lean: '`True` y `False`',
        donde: { texto: 'Nota 11.1: el cálculo y la lógica de Lean', href: '/explorador/nota-dos-niveles' },
      },
      {
        id: 'valores', nombre: 'Valores de verdad V y F', tex: '\\mathsf{V} \\qquad \\mathsf{F}', lectura: 'verdadero y falso, como valores',
        significado: 'Los dos valores de verdad que una valuación asigna a un átomo, o que devuelve un predicado booleano. No son fórmulas del cálculo: describen una fila de la tabla de verdad.',
        ejemplo: { tex: 'v(p) = \\mathsf{V} \\qquad\\qquad \\operatorname{decidir}(P) = \\mathsf{V} \\;\\Longleftrightarrow\\; P', texto: 'El valor de un átomo y, en el Capítulo 12, el puente entre un booleano y una proposición.' },
        lean: 'En las valuaciones, el valor de un átomo es una proposición (`Valuacion := String → Prop`); en los predicados del Capítulo 12, `true` y `false` (`Bool`)',
        donde: { texto: 'Nota 11.7: valores de verdad como Prop', href: '/explorador/nota-valores-prop' },
      },
      {
        id: 'definicion', nombre: 'Definición :=', tex: 'x := e \\qquad P := Q', lectura: 'x se define como e',
        significado: 'Definición: el lado izquierdo es un nombre nuevo para el derecho, sea un término o una proposición. No afirma una igualdad que haya que probar.',
        ejemplo: { tex: '\\Gamma, \\varphi := \\Gamma \\cup \\{\\varphi\\} \\qquad\\qquad \\bot := \\neg(p_0 \\to p_0)', texto: 'La coma del contexto y la fórmula falsa se introducen así.' },
        noConfundir: 'Con $=$, que es una proposición y puede ser la meta de una demostración. En Lean la diferencia es la misma: `:=` define, `=` afirma.',
        lean: '`:=`',
        donde: { texto: 'Guía de Lean: símbolos y declaraciones', href: '/guia-lean#simbolos' },
      },
      {
        id: 'reglas-objeto', nombre: 'Reglas del cálculo: →I, →E, ¬I, ¬E, ⊥E, RAA', tex: '{\\to}\\mathrm{I} \\quad {\\to}\\mathrm{E} \\quad \\neg\\mathrm{I} \\quad \\neg\\mathrm{E} \\quad \\bot\\mathrm{E} \\quad \\mathrm{RAA}', lectura: 'introducción y eliminación de cada conectivo; reducción al absurdo',
        significado: 'Nombres de las reglas del cálculo $\\vdash_{\\mathrm{ND}}$: aparecen como etiquetas en los árboles de derivación. En el Capítulo 9, con el estilo de las cajas, las mismas reglas se escriben en minúscula: $\\to$i, $\\to$e, $\\neg$i, $\\neg$e, $\\bot$e.',
        ejemplo: { tex: '\\dfrac{\\Gamma, \\varphi \\vdash_{\\mathrm{ND}} \\psi}{\\Gamma \\vdash_{\\mathrm{ND}} \\varphi \\to \\psi}\\;{\\to}\\mathrm{I}', texto: 'Para derivar una implicación se supone el antecedente y se deriva el consecuente; la regla descarga el supuesto.' },
        noConfundir: 'Con (R1)–(R17), que son las reglas de la lógica de Lean con las que se escriben las demostraciones acerca del cálculo.',
        lean: '`ND.impI`, `ND.impE`, `ND.negI`, `ND.negE`, `ND.botE`, `ND.classical`',
        donde: { texto: 'Lección: NaturalDeduction.lean, el cálculo', href: L('07-completitud/03-deduccion') },
      },
      {
        id: 'reglas-lean', nombre: 'Reglas de la lógica de Lean (R1)–(R17)', tex: '\\text{(R1)}\\ \\ldots\\ \\text{(R17)}', lectura: 'regla uno a regla diecisiete',
        significado: 'Las diecisiete reglas de la lógica de Lean, agrupadas en implicación, conjunción, disyunción, bicondicional, negación y falsedad, principios clásicos, cuantificador universal e igualdad. Cada paso de una demostración de los Capítulos 11 y 12 cita la suya.',
        ejemplo: { tex: '\\text{Por introducción de implicación (R1), se supone } \\Gamma \\subseteq \\Delta.', texto: 'Así empieza un paso típico: la regla dice qué movimiento lógico se hace.' },
        donde: { texto: 'Reglas (R1)–(R17) y convenios', href: '/reglas' },
      },
      {
        id: 'marcas-demostracion', nombre: 'A probar, ∴ y contradicción (⇒⇐)', tex: '\\text{A probar} \\qquad \\therefore \\qquad (\\Rightarrow\\mkern-3mu\\Leftarrow)', lectura: 'a probar; por lo tanto; contradicción',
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
        id: 'contexto-tipos', nombre: 'Contexto de declaraciones Γ = x : σ, …', tex: '\\Gamma \\;=\\; x_1 : \\sigma_1,\\, \\ldots,\\, x_n : \\sigma_n', lectura: 'el contexto Gamma',
        significado: 'En los sistemas de tipos, una lista finita de declaraciones con sujetos distintos. El orden importa en el cubo-λ, donde un tipo puede mencionar variables declaradas antes. $\\Gamma, x : \\sigma$ añade una declaración al final, y $\\operatorname{dom}(\\Gamma)$ es el conjunto de sus sujetos.',
        ejemplo: { tex: '\\alpha : *,\\; x : \\alpha \\qquad\\qquad \\operatorname{dom}(x : \\sigma,\\, y : \\tau) = \\{x, y\\}', texto: 'Primero se declara el tipo $\\alpha$ y después una variable de ese tipo; al revés no sería un contexto válido.' },
        donde: { texto: 'Definición 7.55: propiedades de contextos', href: `${L('02-tipos-simples/01-juicios')}#def-propiedades-contextos` },
      },
      {
        id: 'contexto-formulas', nombre: 'Contexto de fórmulas Γ, Δ, Γ,φ y ∅', tex: '\\Gamma,\\ \\Delta \\qquad \\Gamma, \\varphi \\qquad \\varnothing', lectura: 'Gamma, Delta; Gamma con fi; el vacío',
        significado: 'En la lógica, un conjunto de fórmulas. La coma abrevia la unión con un conjunto unitario, $\\Gamma, \\varphi := \\Gamma \\cup \\{\\varphi\\}$, de modo que el orden y la repetición de las hipótesis no cuentan. $\\varnothing$ es el contexto sin hipótesis.',
        ejemplo: { tex: '\\Gamma, \\varphi, \\varphi \\;=\\; \\Gamma, \\varphi \\qquad\\qquad \\Gamma \\subseteq \\Gamma \\cup \\{\\neg\\varphi\\}', texto: 'Repetir una hipótesis no cambia el contexto. Fuera de un secuente la tesis escribe la unión explícita, no la coma.' },
        noConfundir: 'Con $[\\,]$, la lista vacía. $\\varnothing$ es un conjunto; ninguna fórmula le pertenece.',
        lean: '`Set Formula`; `insert φ Γ`; `∅`',
        donde: { texto: 'Sección 11.3.2: convenios sobre el juicio', href: '/explorador/convenios-del-juicio' },
      },
      {
        id: 'contexto-literales', nombre: 'Literal y contexto de literales Γv(A)', tex: '\\mathrm{literal}_v(p) \\qquad \\Gamma_v(A)', lectura: 'el literal de p según v; el contexto de literales de A',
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
        id: 'terminos', nombre: 'Abstracción λx.M y aplicación M N', tex: '\\lambda x.\\, M \\qquad M\\, N', lectura: 'lambda x punto M; M aplicado a N',
        significado: 'Las dos construcciones además de las variables: la abstracción $\\lambda x.\\, M$ es la función que a $x$ le asigna $M$, y la aplicación $M\\, N$ entrega el argumento $N$ a la función $M$. La aplicación asocia a la izquierda y la abstracción abarca todo lo que tiene a su derecha.',
        ejemplo: { tex: '\\lambda x.\\, \\lambda y.\\, x \\qquad\\qquad M\\, N\\, L = (M\\, N)\\, L', texto: 'La función «constante», que recibe dos argumentos y devuelve el primero.' },
        lean: '`fun x => M` y `M N`',
        donde: { texto: 'Definición 7.1: el conjunto Λ de los λ-términos', href: `${L('01-calculo-lambda/01-sintaxis')}#def-lambda-terminos` },
      },
      {
        id: 'fv-sub', nombre: 'Variables libres FV(M) y subtérminos Sub(M)', tex: 'FV(M) \\qquad \\operatorname{Sub}(M)', lectura: 'las variables libres de M; los subtérminos de M',
        significado: '$FV(M)$ es el conjunto de variables de $M$ que ninguna $\\lambda$ liga. $\\operatorname{Sub}(M)$ reúne los subtérminos de $M$, incluido el propio $M$.',
        ejemplo: { tex: 'FV(\\lambda x.\\, x\\, y) = \\{y\\} \\qquad\\qquad \\operatorname{Sub}(x\\, y) = \\{x\\, y,\\; x,\\; y\\}', texto: 'La $x$ está ligada por la $\\lambda$; la $y$ queda libre.' },
        donde: { texto: 'Definición 7.10: variables libres', href: `${L('01-calculo-lambda/01-sintaxis')}#def-variables-libres` },
      },
      {
        id: 'sustitucion', nombre: 'Sustitución M[x := N] y renombramiento', tex: 'M[x := N] \\qquad M^{x \\to y}', lectura: 'M con N en lugar de x; M renombrando x como y',
        significado: 'La sustitución reemplaza por $N$ las apariciones libres de $x$ en $M$, renombrando antes las variables ligadas que capturarían variables de $N$. El renombramiento $M^{x \\to y}$ es el caso elemental: cambia $x$ por la variable $y$.',
        ejemplo: { tex: '(\\lambda y.\\, x)[x := y] \\;\\equiv\\; \\lambda z.\\, y \\qquad\\text{y no}\\qquad \\lambda y.\\, y', texto: 'Sin renombrar, la $y$ que entra quedaría capturada por la $\\lambda y$ y la función constante se volvería la identidad.' },
        noConfundir: 'El $:=$ dentro de los corchetes no define nada: es parte de la notación de sustitución.',
        donde: { texto: 'Definición 7.20: sustitución', href: `${L('01-calculo-lambda/02-sustitucion')}#def-sustitucion` },
      },
      {
        id: 'identidad-alfa', nombre: 'Identidad ≡ y α-equivalencia =α', tex: '\\equiv \\qquad =_\\alpha', lectura: 'idéntico a; alfa-equivalente a',
        significado: '$=_\\alpha$ relaciona términos que solo difieren en los nombres de sus variables ligadas. $\\equiv$ es la identidad sintáctica; a partir de la convención previa a la sustitución, la tesis identifica los términos α-equivalentes, y entonces $\\equiv$ se lee «el mismo término, salvo nombres ligados».',
        ejemplo: { tex: '\\lambda x.\\, x \\;=_\\alpha\\; \\lambda y.\\, y \\qquad\\qquad \\lambda x.\\, y \\;\\neq_\\alpha\\; \\lambda y.\\, y', texto: 'Renombrar la variable ligada no cambia la función; el segundo renombre es inválido porque captura la $y$ libre.' },
        donde: { texto: 'Definición 7.16: α-equivalencia', href: `${L('01-calculo-lambda/02-sustitucion')}#def-alfa-equivalencia` },
      },
      {
        id: 'beta', nombre: 'Reducción β: →β, ↠β y =β', tex: '\\to_\\beta \\qquad \\twoheadrightarrow_\\beta \\qquad =_\\beta', lectura: 'se reduce en un paso a; se reduce a; es beta-igual a',
        significado: 'Un paso de cómputo reemplaza un redex $(\\lambda x.\\, M)\\, N$ por $M[x := N]$, en cualquier lugar del término. $\\twoheadrightarrow_\\beta$ permite cero o más pasos. $=_\\beta$ permite además pasos hacia atrás: dos términos son β-iguales si se conectan por una cadena de pasos en cualquier sentido.',
        ejemplo: { tex: '(\\lambda x.\\, x)\\, y \\;\\to_\\beta\\; y \\qquad\\qquad (\\lambda x.\\, \\lambda y.\\, x)\\, a\\, b \\;\\twoheadrightarrow_\\beta\\; a', texto: 'Un paso y dos pasos. Cada relación contiene a la anterior: $\\to_\\beta\\ \\subseteq\\ \\twoheadrightarrow_\\beta\\ \\subseteq\\ =_\\beta$ (Lemas 7.31 y 7.32).' },
        noConfundir: 'Con la flecha $\\to$ de los tipos ($\\sigma \\to \\tau$) y la de las fórmulas ($\\varphi \\to \\psi$): el subíndice β distingue la reducción.',
        donde: { texto: 'Definición 7.24: β-reducción de un paso', href: `${L('01-calculo-lambda/03-beta-reduccion')}#def-beta-reduccion` },
      },
      {
        id: 'paralela', nombre: 'Reducción paralela M ⇒ N', tex: 'M \\Rightarrow N', lectura: 'M se reduce en paralelo a N',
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
        id: 'tipo-de', nombre: 'Tipado M : σ y tipo función σ → τ', tex: 'M : \\sigma \\qquad \\sigma \\to \\tau', lectura: 'M tiene tipo sigma; el tipo de las funciones de sigma en tau',
        significado: 'El enunciado de tipado $M : \\sigma$ dice de qué clase es un término. $\\sigma \\to \\tau$ es el tipo de las funciones; la flecha asocia a la derecha. Bajo Curry–Howard, la misma flecha se lee como implicación y $M : \\sigma$ como «$M$ es una prueba de $\\sigma$».',
        ejemplo: { tex: '\\lambda x{:}\\sigma.\\, \\lambda y{:}\\tau.\\, x \\;:\\; \\sigma \\to \\tau \\to \\sigma \\qquad\\qquad \\sigma \\to \\tau \\to \\sigma = \\sigma \\to (\\tau \\to \\sigma)', texto: 'El tipo de la función constante; leído como fórmula, es el axioma $\\sigma \\to (\\tau \\to \\sigma)$.' },
        lean: '`M : σ` y `σ → τ`',
        donde: { texto: 'Definición 7.45: tipos simples', href: `${L('01-calculo-lambda/06-hacia-los-tipos')}#def-tipos-simples` },
      },
      {
        id: 'polimorfismo', nombre: 'Abstracción de tipo Λα y producto Πα', tex: '\\Lambda \\alpha{:}*.\\, M \\qquad \\Pi \\alpha{:}*.\\, A', lectura: 'lambda mayúscula alfa; pi alfa',
        significado: 'En $\\lambda 2$, $\\Lambda$ abstrae sobre un tipo: el término resultante espera un tipo como argumento. Su tipo es un producto $\\Pi$, que dice «para todo tipo $\\alpha$». Con tipos dependientes, $\\Pi x{:}A.\\, B$ generaliza $A \\to B$ al caso en que $B$ depende de $x$.',
        ejemplo: { tex: '\\Lambda \\alpha{:}*.\\, \\lambda x{:}\\alpha.\\, x \\;:\\; \\Pi \\alpha{:}*.\\, \\alpha \\to \\alpha', texto: 'La identidad polimórfica (Ejemplo 8.5): una sola función que sirve para todo tipo.' },
        lean: '`fun (α : Type) (x : α) => x : (α : Type) → α → α`',
        donde: { texto: 'Definición 8.2: sintaxis de λ2', href: `${L('05-cubo-lambda/01-polimorfismo')}#def-sintaxis-l2` },
      },
      {
        id: 'sorts', nombre: 'Sorts ∗ y □', tex: '* \\qquad \\square', lectura: 'estrella; caja',
        significado: 'Los dos sorts del cubo-λ. $*$ es la clase de los tipos propiamente dichos; $\\square$, la de las clases de tipos (kinds). Forman una cadena de tres niveles: un término tiene un tipo, el tipo tiene sort $*$, y $*$ tiene sort $\\square$.',
        ejemplo: { tex: 'x : \\alpha \\qquad \\alpha : * \\qquad * : \\square \\qquad\\qquad * \\to * : \\square', texto: 'A la derecha, el kind de un constructor de tipos como «lista de».' },
        noConfundir: 'Con el cuadrado $\\blacksquare$ que cierra una demostración.',
        donde: { texto: 'Definición 8.7: niveles en λω', href: `${L('05-cubo-lambda/02-constructores')}#def-niveles` },
      },
      {
        id: 'universos', nombre: 'Universos Prop y Type u', tex: '\\mathrm{Prop} \\qquad \\mathrm{Type}_u', lectura: 'Prop; Type u',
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
        id: 'listas-basicas', nombre: 'Listas: [], a :: r, s ++ t, |ℓ|', tex: '[\\,] \\qquad a :: r \\qquad s \\mathbin{+\\!\\!+} t \\qquad |\\ell|', lectura: 'lista vacía; a seguido de r; s concatenada con t; longitud de ele',
        significado: 'Una lista es una sucesión finita ordenada que admite repeticiones. $a :: r$ tiene cabeza $a$ y cola $r$; $s \\mathbin{+\\!\\!+} t$ pega dos listas conservando orden y repeticiones.',
        ejemplo: { tex: 'a :: [b, c] = [a, b, c] \\qquad [p, q] \\mathbin{+\\!\\!+} [p] = [p, q, p] \\qquad |[a, b, c]| = 3', texto: 'A diferencia de un conjunto, $[p, q, p]$ tiene tres elementos.' },
        noConfundir: 'Para listas, $s \\subseteq t$ significa solo que todo elemento de $s$ está en $t$: no compara orden ni repeticiones.',
        lean: '`[]`, `a :: r`, `s ++ t`, `l.length`',
        donde: { texto: 'Sección 11.5.1: notación de listas', href: '/explorador/notacion-de-listas' },
      },
      {
        id: 'permutacion', nombre: 'Permutación ℓ₁ ~ ℓ₂', tex: '\\ell_1 \\sim \\ell_2', lectura: 'ele uno es una permutación de ele dos',
        significado: 'Las dos listas tienen los mismos elementos con las mismas multiplicidades, quizá en otro orden. Se define con $\\operatorname{cuenta}(a, \\ell)$, el número de veces que $a$ aparece en $\\ell$.',
        ejemplo: { tex: '[2, 1, 2] \\sim [1, 2, 2] \\qquad\\qquad [1, 2] \\not\\sim [1, 2, 2]', texto: 'El orden no importa; cuántas veces aparece cada elemento, sí.' },
        lean: '`l₁ ~ l₂` (`List.Perm`)',
        donde: { texto: 'Definición 12.3: permutación', href: '/explorador/definicion-permutacion' },
      },
      {
        id: 'ordenada', nombre: 'Ordenada y PorPares', tex: '\\mathsf{Ordenada}(\\ell) \\qquad \\mathsf{PorPares}\\, R\\, \\ell', lectura: 'ele está ordenada; R vale entre cada par de ele',
        significado: '$\\mathsf{PorPares}\\, R\\, \\ell$ afirma que cada elemento de $\\ell$ está relacionado por $R$ con todos los que le siguen. $\\mathsf{Ordenada}(\\ell)$ es el caso $R = {\\leq}$: la lista está en orden no decreciente.',
        ejemplo: { tex: '\\mathsf{Ordenada}([1, 2, 2, 5]) \\qquad\\qquad \\neg\\,\\mathsf{Ordenada}([2, 1])', texto: 'Las repeticiones están permitidas porque el orden es $\\leq$, no $<$.' },
        lean: '`Ordenada l`, definida como `l.Pairwise (· ≤ ·)`',
        donde: { texto: 'Definición 12.2: ordenada', href: '/explorador/definicion-ordenada' },
      },
      {
        id: 'quicksort', nombre: 'qsort y filtrar', tex: '\\mathsf{qsort}(\\ell) \\qquad \\operatorname{filtrar}(q)(\\ell)', lectura: 'quicksort de ele; ele filtrada por q',
        significado: 'El algoritmo: toma la cabeza $p$ como pivote, filtra la cola en los elementos que cumplen $x \\leq p$ y los que no, ordena cada parte y las une con el pivote en medio. $\\operatorname{filtrar}(q)(\\ell)$ conserva los elementos de $\\ell$ cuyo predicado booleano $q$ vale $\\mathsf{V}$.',
        ejemplo: { tex: '\\mathsf{qsort}(\\ell) \\sim \\ell \\;\\;\\wedge\\;\\; \\mathsf{Ordenada}(\\mathsf{qsort}(\\ell))', texto: 'El teorema de corrección (Teorema 12.12): la salida tiene el mismo contenido que la entrada y está en orden.' },
        lean: '`quicksort l`; `List.filter q l`',
        donde: { texto: 'Definición 12.4: quicksort funcional', href: '/explorador/definicion-quicksort' },
      },
      {
        id: 'etiquetas', nombre: 'Etiquetas (O), (L), (C), (P), (F), (D)', tex: '\\text{(O)} \\quad \\text{(L)} \\quad \\text{(C)} \\quad \\text{(P)} \\quad \\text{(F)} \\quad (F_{\\in}) \\quad \\text{(D)}', lectura: 'las etiquetas de los preliminares',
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
