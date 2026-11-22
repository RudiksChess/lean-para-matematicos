/**
 * Formalización Lean de las demostraciones de los capítulos teóricos (7, 8 y 9).
 *
 * Estas formalizaciones son complementarias: se escribieron después de la
 * tesis y viven en `Thesis/Teoria/` de `lean_execution`. La tesis solo
 * formaliza los Capítulos 11 y 12 y el Apéndice A.
 *
 * Cada entrada dice qué declaraciones realizan el resultado y en qué difiere
 * el enunciado Lean del de la tesis. El código, los axiomas y los estados de
 * prueba no se escriben aquí: los importa `scripts/import-theory-lean.mjs` del
 * commit fijado, de la salida real de `#print axioms` y del artefacto
 * `artifacts/explorer/theory.json`, a `generated/theory-lean.json`.
 *
 * Los nombres son relativos al espacio de nombres del módulo
 * (`Thesis.Teoria.<Módulo>`), p. ej. `Lambda2.identidad_paso1`.
 */
export interface LeanDeTeoria {
  /** Clave de PRUEBAS_TEORIA y de generated/thesis-theory.json */
  id: string;
  /** Archivo del repositorio lean_execution */
  modulo: string;
  /** Teoremas que enuncian el resultado de la tesis */
  principal: string[];
  /** Lemas y pasos intermedios, en el orden en que la demostración los usa */
  pasos: string[];
  /** Definiciones sobre las que se enuncia */
  definiciones: string[];
  /** Si el enunciado Lean coincide con el de la tesis */
  fidelidad: 'idéntico' | 'con hipótesis explícita';
  /** Una frase: cómo corresponde el enunciado Lean al de la tesis */
  correspondencia: string;
  /** Cada punto en que la formalización se aparta del texto de la tesis */
  diferencias: string[];
  /** Cómo sigue la prueba Lean a la demostración en papel */
  estructura: string;
}

const LAMBDA = 'Thesis/Teoria/Lambda.lean';
const SUSTITUCION_ALFA = 'Thesis/Teoria/SustitucionAlfa.lean';
const TIPOS = 'Thesis/Teoria/TiposSimples.lean';
const CUBO = 'Thesis/Teoria/Cubo.lean';
const DEDUCCION = 'Thesis/Teoria/DeduccionNatural.lean';

const SIN_ALFA = 'Los términos son términos crudos con variables con nombre: no se identifican módulo α-conversión, como hace la tesis por convenio. Este resultado no usa esa identificación.';
const SUST_PARAMETRICA = 'La β-reducción se define para una función de sustitución arbitraria (un parámetro `sust`): el resultado no depende de ninguna propiedad de la sustitución y vale para cualquiera.';
const CADENAS = 'La tesis escribe «existen n ≥ 0 y términos M₀, …, Mₙ»; en Lean eso es una cadena inductiva `Cadena R n M N` de exactamente n pasos.';
const CONFLUENCIA = 'La confluencia (Teorema 7.37) es una hipótesis explícita, `hCR : Confluente sust`. La tesis la cita de la bibliografía sin demostrarla y la usa aquí; en Lean no se demuestra ni se postula como axioma.';
const CONTEXTO_VALIDO = 'La tesis pide en una nota que los sujetos de un contexto sean distintos; en Lean esa condición es una premisa de la regla de la variable, la única regla sin premisas de derivación.';
const VARIABLES_CADENA = 'Las variables son cadenas de caracteres con nombres concretos ("x", "y", "α", …), y los tipos σ, τ, α, β del enunciado son arbitrarios.';
const SUST_INGENUA = 'La sustitución del sistema no renombra variables ligadas; las dos reglas que sustituyen llevan la condición explícita de que no haya captura. No se define la α-equivalencia.';
const FORMULAS = 'p, q y r son fórmulas arbitrarias, no solo letras proposicionales: una generalización inocua.';

export const LEAN_DE_TEORIA: LeanDeTeoria[] = [
  {
    id: 'teoria-7-0', modulo: LAMBDA, principal: ['lema_7_6'], pasos: ['sub_reflexiva', 'sub_transitiva'], definiciones: ['Termino', 'Sub'],
    fidelidad: 'idéntico',
    correspondencia: 'El teorema es la conjunción de las dos partes del lema: M ∈ Sub(M) para todo M, y de L ∈ Sub(M) y M ∈ Sub(N) se sigue L ∈ Sub(N).',
    diferencias: [SIN_ALFA],
    estructura: 'La reflexividad se prueba por casos sobre la forma de M. La transitividad, por inducción estructural sobre N con los mismos subcasos de la tesis (variable, aplicación y abstracción).',
  },
  {
    id: 'teoria-7-1', modulo: SUSTITUCION_ALFA, principal: ['lema_sustitucion_tesis', 'lema_sustitucion_alfa'],
    pasos: ['alfaEq_iff_alfaTesis', 'aDeBruijn_sustitucion', 'sustLibre_conmuta', 'sustLibre_aDeBruijn_sin_libre', 'alfa_renombre'],
    definiciones: ['Termino', 'libres', 'ligadas', 'renombrar', 'fresca', 'variableFresca', 'sustitucion', 'AlfaTesis', 'TerminoDB', 'aDeBruijn', 'sustLibre', 'AlfaEq'],
    fidelidad: 'idéntico',
    correspondencia: 'Con solo x ≠ y y x ∉ FV(L), M[x := N][y := L] y M[y := L][x := N[y := L]] son α-equivalentes: el enunciado de la tesis, con la sustitución que evita la captura y sin ninguna hipótesis de frescura sobre M.',
    diferencias: [
      'La sustitución es la de la Definición 7.20: cuando la variable ligada z capturaría una variable libre de N, se renombra antes a una variable fresca (`variableFresca`, una cadena que no aparece en N ni en el cuerpo y es distinta de x). La tesis no fija cuál es esa variable; Lean necesita una elección concreta, y el resultado no depende de ella porque la conclusión es módulo α.',
      'El símbolo ≡ de la tesis es aquí `AlfaTesis`, la relación generada exactamente por las reglas de la Definición 7.16: renombramiento (con y ∉ FV(M) e y no ligada en M), compatibilidad, reflexividad, simetría y transitividad.',
      'La demostración no razona directamente sobre `AlfaTesis`: traduce los términos a índices de De Bruijn (`aDeBruijn`) y define `AlfaEq` como la igualdad de las traducciones. `alfaEq_iff_alfaTesis` prueba que las dos relaciones coinciden, así que no se gana ni se pierde nada con el cambio.',
      'La tesis demuestra el lema por inducción sobre M renombrando «sin pérdida de generalidad» la variable ligada. En Lean ese paso informal se sustituye por la traducción: el renombramiento no cambia la traducción (`aDeBruijn_renombrar`), y la inducción con los tres subcasos de la variable se hace sobre los términos traducidos (`sustLibre_conmuta`).',
      'Existe además una versión previa, en `Thesis/Teoria/Sustitucion.lean`: la misma ecuación como igualdad literal de términos, bajo la convención de variables y con la sustitución que no renombra.',
    ],
    estructura: 'Tres pasos. Primero, `aDeBruijn_sustitucion`: la traducción convierte la sustitución con nombres en la sustitución de una variable libre sobre términos de De Bruijn (inducción sobre el tamaño de M, con el caso del renombramiento). Segundo, `sustLibre_conmuta`: el lema de sustitución para esos términos, por inducción estructural con los tres subcasos de la tesis para la variable (z = x, z = y, ninguno) y `sustLibre_aDeBruijn_sin_libre` para x ∉ FV(L). Tercero, `lema_sustitucion_alfa` encadena los dos y `lema_sustitucion_tesis` lo traslada a la relación de la tesis con `alfaEq_iff_alfaTesis`.',
  },
  {
    id: 'teoria-7-2', modulo: LAMBDA, principal: ['lema_7_31'], pasos: ['reduceBeta_de_paso', 'reduceBeta_reflexiva', 'reduceBeta_transitiva', 'Cadena.concatenar'],
    definiciones: ['Cadena', 'PasoBeta', 'ReduceBeta'],
    fidelidad: 'idéntico',
    correspondencia: 'El teorema reúne las tres partes del lema: todo paso →β es una reducción ↠β, y ↠β es reflexiva y transitiva.',
    diferencias: [SUST_PARAMETRICA, CADENAS, SIN_ALFA],
    estructura: 'Como en la tesis: un paso es una cadena de longitud 1; la reflexividad, una de longitud 0; la transitividad concatena una cadena de r pasos con una de s pasos (`Cadena.concatenar`).',
  },
  {
    id: 'teoria-7-3', modulo: LAMBDA, principal: ['lema_7_32'],
    pasos: ['igualBeta_de_reduceBeta', 'igualBeta_reflexiva', 'igualBeta_simetrica', 'igualBeta_transitiva', 'Cadena.cambiar', 'Cadena.invertir'],
    definiciones: ['PasoConversion', 'IgualBeta', 'ReduceBeta', 'Cadena'],
    fidelidad: 'idéntico',
    correspondencia: 'El teorema reúne las partes del lema: =β extiende a ↠β en ambos sentidos y es reflexiva, simétrica y transitiva.',
    diferencias: [SUST_PARAMETRICA, CADENAS, 'Un eslabón de =β es `PasoConversion M N`, es decir M →β N o N →β M, como en la definición de la tesis.', SIN_ALFA],
    estructura: 'Si M ↠β N, la misma cadena sirve para =β (`Cadena.cambiar`); si N ↠β M, y para la simetría, la cadena se recorre al revés (`Cadena.invertir`); la transitividad concatena las dos cadenas.',
  },
  {
    id: 'teoria-7-4', modulo: LAMBDA, principal: ['church_rosser_conversion'], pasos: [], definiciones: ['Confluente', 'IgualBeta', 'ReduceBeta', 'PasoConversion'],
    fidelidad: 'con hipótesis explícita',
    correspondencia: 'Si M =β N, existe L con M ↠β L y N ↠β L: el enunciado de la tesis, con la confluencia como hipótesis.',
    diferencias: [CONFLUENCIA, SUST_PARAMETRICA, SIN_ALFA],
    estructura: 'Inducción sobre la longitud k de la cadena de conversión. Para k = 0 se toma L ≡ M. En el paso inductivo se distingue el sentido del último eslabón, como en la tesis, y la confluencia cierra el diagrama.',
  },
  {
    id: 'teoria-7-5', modulo: LAMBDA, principal: ['unicidad_forma_normal'], pasos: ['formaNormal_sin_paso', 'formaNormal_reduce_igual'],
    definiciones: ['EsRedex', 'FormaNormalBeta', 'EsFormaNormalDe', 'Confluente'],
    fidelidad: 'con hipótesis explícita',
    correspondencia: '«A lo sumo una forma normal» se enuncia así: si N₁ y N₂ son formas normales de M, entonces N₁ = N₂.',
    diferencias: [
      CONFLUENCIA,
      'La igualdad N₁ = N₂ es la igualdad literal de términos crudos, no la identidad módulo α de la tesis.',
      'La tesis da por inmediato que una forma normal solo se reduce a sí misma; en Lean se demuestra (`formaNormal_sin_paso`, `formaNormal_reduce_igual`).',
      SUST_PARAMETRICA,
    ],
    estructura: 'Por simetría y transitividad de =β (Lema 7.32), N₁ =β N₂. El Corolario 7.43 da un L común al que ambas se reducen; como son formas normales, N₁ = L = N₂.',
  },
  {
    id: 'teoria-7-6', modulo: TIPOS, principal: ['ejemplo_constante'], pasos: [], definiciones: ['Tipo', 'Termino', 'Contexto', 'BienFormado', 'extender', 'Deriva'],
    fidelidad: 'idéntico',
    correspondencia: 'Se deriva el juicio ∅ ⊢ λx:σ. λy:τ. x : σ → τ → σ, el de la tesis.',
    diferencias: [VARIABLES_CADENA, CONTEXTO_VALIDO],
    estructura: 'Los tres pasos de la derivación en papel, en el mismo orden: (variable), (abstracción) y (abstracción). Cada paso es un `have` con el juicio de esa línea.',
  },
  {
    id: 'teoria-7-7', modulo: TIPOS, principal: ['ejemplo_aplicacion'], pasos: [], definiciones: ['Tipo', 'Termino', 'Contexto', 'BienFormado', 'extender', 'Deriva'],
    fidelidad: 'idéntico',
    correspondencia: 'Se deriva el juicio ∅ ⊢ λy:α→β. λz:α. y z : (α → β) → α → β, el de la tesis.',
    diferencias: [VARIABLES_CADENA, CONTEXTO_VALIDO],
    estructura: 'Los cinco pasos numerados de la tesis: (variable) para y, (variable) para z, (aplicación) de 1 y 2, (abstracción) de 3 y (abstracción) de 4.',
  },
  {
    id: 'teoria-7-8', modulo: TIPOS, principal: ['variables_libres'], pasos: ['dominio_extender', 'Deriva.bienFormado'], definiciones: ['variablesLibres', 'dominio', 'Contexto', 'Deriva'],
    fidelidad: 'idéntico',
    correspondencia: 'Si Γ ⊢ L : σ, entonces FV(L) ⊆ dom(Γ): el enunciado de la tesis, sin hipótesis adicionales.',
    diferencias: [CONTEXTO_VALIDO, '`Deriva.bienFormado` añade una comprobación que la tesis no enuncia: todo juicio derivable tiene un contexto con sujetos distintos.'],
    estructura: 'Inducción sobre la derivación con los tres casos de la tesis: (variable), (aplicación) y (abstracción). El caso de la abstracción usa `dominio_extender`: dom(Γ, x:σ) = dom(Γ) ∪ {x}.',
  },
  {
    id: 'teoria-8-0', modulo: CUBO, principal: ['Lambda2.identidad_polimorfica'], pasos: ['Lambda2.ctxAlfaX_valido', 'Lambda2.identidad_paso1', 'Lambda2.identidad_paso2'],
    definiciones: ['Lambda2.Tipo', 'Lambda2.Termino', 'Lambda2.Declaracion', 'Lambda2.Contexto', 'Lambda2.Contexto.Valido', 'Lambda2.Deriva'],
    fidelidad: 'idéntico',
    correspondencia: 'Se deriva ∅ ⊢ Λα:∗. λx:α. x : Πα:∗. α → α en λ2, con los tres pasos de la tesis.',
    diferencias: [
      'La tesis no da una regla de formación de contextos para λ2: la validez (sujetos distintos, variables de tipo declaradas antes de usarse) está solo en una nota. En Lean es el predicado `Contexto.Valido`, premisa de la regla de la variable.',
      'El enunciado del ejemplo escribe «Λα.» sin «: ∗», mientras que la gramática, el paso 3 y el árbol escriben «Λα:∗.»; Lean usa la segunda forma.',
      'La tesis escribe el contexto del paso 1 como un conjunto, {α:∗, x:α}; en Lean es una lista, como en la definición de contexto, porque el orden importa.',
    ],
    estructura: 'Paso 1 por (variable), paso 2 por (abstracción) y paso 3 por (abstracción de segundo orden). `ctxAlfaX_valido` descarga la premisa de validez del paso 1.',
  },
  {
    id: 'teoria-8-1', modulo: CUBO, principal: ['LambdaOmega.variable_termino'], pasos: ['LambdaOmega.variable_paso1', 'LambdaOmega.variable_paso2'],
    definiciones: ['LambdaOmega.Clase', 'LambdaOmega.Expr', 'LambdaOmega.Contexto', 'LambdaOmega.Contexto.dominio', 'LambdaOmega.Deriva'],
    fidelidad: 'idéntico',
    correspondencia: 'Se deriva α : ∗, x : α ⊢ x : α con las reglas (sort) y (variable) de λω̲.',
    diferencias: ['La condición «x ∉ Γ» se lee como: x no es el sujeto de ninguna declaración de Γ (`x ∉ Γ.dominio`).', 'Las variables de término y de tipo comparten un solo espacio de nombres (cadenas de caracteres).'],
    estructura: 'Los pasos de la derivación de banderas: ∅ ⊢ ∗ : □ por (sort); α : ∗ ⊢ α : ∗ por (variable); y el juicio final por (variable).',
  },
  {
    id: 'teoria-8-2', modulo: CUBO,
    principal: ['LambdaOmega.debilitamiento_a', 'LambdaOmega.debilitamiento_b', 'LambdaOmega.debilitamiento_c', 'LambdaOmega.debilitamiento_d'],
    pasos: ['LambdaOmega.debilitamiento_paso1', 'LambdaOmega.debilitamiento_paso2', 'LambdaOmega.debilitamiento_paso3', 'LambdaOmega.debilitamiento_paso4', 'LambdaOmega.debilitamiento_paso5', 'LambdaOmega.debilitamiento_paso6'],
    definiciones: ['LambdaOmega.Contexto', 'LambdaOmega.Deriva'],
    fidelidad: 'idéntico',
    correspondencia: 'Los cuatro juicios (a)–(d) del ejemplo son cuatro teoremas, obtenidos de los seis pasos de la derivación de banderas.',
    diferencias: ['La condición «x ∉ Γ» de (variable) y (debilitamiento) se lee como `x ∉ Γ.dominio`.'],
    estructura: 'Cada paso numerado de la tesis es un teorema con el juicio de esa línea y las mismas premisas que cita el texto («de 1, 1», «de 2, 2», «de 2, 3», «de 3»). (d) es el paso 3, (a) el paso 4, (b) el paso 5 y (c) el paso 6.',
  },
  {
    id: 'teoria-8-3', modulo: CUBO, principal: ['LambdaOmega.derivacion_completa'],
    pasos: ['LambdaOmega.completa_paso1', 'LambdaOmega.completa_paso2', 'LambdaOmega.completa_paso3', 'LambdaOmega.completa_paso4', 'LambdaOmega.completa_paso5', 'LambdaOmega.completa_paso6'],
    definiciones: ['LambdaOmega.ctxBeta', 'LambdaOmega.constructorFlecha', 'LambdaOmega.Deriva'],
    fidelidad: 'idéntico',
    correspondencia: 'Se deriva β : ∗ ⊢ (λα:∗. α → α) β : ∗ con los siete pasos de la derivación completa.',
    diferencias: ['El paso 2 necesita α ∉ (β : ∗), es decir α ≠ β. Se cumple, pero la tesis no lo menciona; Lean lo comprueba.', SUST_INGENUA],
    estructura: 'Siete pasos, uno por línea de la tesis y con la regla que cita cada una: (sort) y (debilitamiento), (variable), (formación), (formación), (abstracción), (variable) y (aplicación).',
  },
  {
    id: 'teoria-8-4', modulo: CUBO, principal: ['LambdaOmega.derivacion_abreviada'], pasos: ['LambdaOmega.abreviada_paso1', 'LambdaOmega.abreviada_paso2'],
    definiciones: ['LambdaOmega.ctxBeta', 'LambdaOmega.constructorFlecha', 'LambdaOmega.Deriva'],
    fidelidad: 'idéntico',
    correspondencia: 'Las tres líneas de la derivación abreviada son tres teoremas con el mismo enunciado que los pasos 3, 5 y 7 de la derivación completa.',
    diferencias: [
      'La correspondencia entre las dos derivaciones es una observación sobre dos presentaciones de la misma derivación, no un teorema aparte. Lean comprueba lo que sí es comprobable: cada línea abreviada tiene literalmente el mismo enunciado que el paso completo correspondiente.',
      'El paso 2 abreviado, «(abstracción) de 1», omite la segunda premisa de la regla, β : ∗ ⊢ ∗ → ∗ : □, conforme al convenio de abreviación. En Lean esa premisa se toma del paso 4 de la derivación completa.',
    ],
    estructura: 'Cada línea abreviada se prueba con la regla que cita la tesis; las premisas que la abreviatura deja implícitas (la bandera (b), la premisa de clase de la abstracción y la bandera (a)) son los pasos 2, 4 y 6 de la derivación completa.',
  },
  {
    id: 'teoria-9-0', modulo: DEDUCCION, principal: ['distributividad_conj_disy'], pasos: ['debilitamiento', 'reiterar'], definiciones: ['Formula', 'Derivable'],
    fidelidad: 'idéntico',
    correspondencia: 'Se deriva p ∧ (q ∨ r) ⊢ (p ∧ q) ∨ (p ∧ r) con las diez líneas de la prueba con cajas.',
    diferencias: [
      FORMULAS,
      'Una caja que se abre con la suposición φ es una derivación en el contexto Γ ∪ {φ}.',
      'Las líneas 5 y 8 citan la línea 2 (p), que está fuera de las cajas. La tesis lo permite por la disciplina de las cajas; en forma de secuentes hace falta el debilitamiento, que no figura entre las reglas del capítulo. No se añade como regla: se demuestra como lema admisible (`debilitamiento`, `reiterar`).',
      'El cálculo tiene las reglas de introducción y eliminación que enumera el capítulo y, como única regla clásica, la reducción al absurdo (RAA).',
    ],
    estructura: 'Cada línea numerada de la tesis es un `have` (l1, …, l10) con el juicio de esa línea en el contexto de las cajas abiertas, y la regla que cita: ∧e, ∨e, ∧i y ∨i.',
  },
  {
    id: 'teoria-9-1', modulo: DEDUCCION, principal: ['contrapositiva'],
    pasos: ['contrapositiva_ida', 'contrapositiva_vuelta', 'contrapositiva_ida_ND', 'contrapositiva_vuelta_ND'], definiciones: ['EquivalenciaDemostrable', 'Formula', 'Derivable'],
    fidelidad: 'idéntico',
    correspondencia: 'Se demuestran los dos secuentes, p → q ⊢ ¬q → ¬p y ¬q → ¬p ⊢ p → q, y con ellos la equivalencia demostrable.',
    diferencias: [
      FORMULAS,
      'La tesis escribe «→e 1, 3» con la implicación primero, aunque su regla →e enumera primero el antecedente. Es solo el orden de la cita; Lean sigue el orden de la regla.',
      'Las dos direcciones se demuestran además en el cálculo ND del Capítulo 11 (`contrapositiva_ida_ND`, `contrapositiva_vuelta_ND`), cuyo fragmento {¬, →} basta para este resultado.',
    ],
    estructura: 'Cada dirección sigue las siete líneas de su prueba con cajas. La primera usa solo reglas de la implicación y la negación; la segunda supone ¬q, llega a una contradicción y concluye q por RAA en la línea 6.',
  },
];

export const leanDeTeoria = (id: string) => LEAN_DE_TEORIA.find((l) => l.id === id);
