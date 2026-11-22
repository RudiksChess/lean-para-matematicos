/**
 * Catálogo editorial de las demostraciones de los capítulos teóricos de la
 * tesis (7, 8 y 9) que el explorador muestra verbatim. Cada entrada corresponde
 * a un entorno `demostracion` del capítulo, en el orden de la tesis; el texto
 * importado vive en `generated/thesis-theory.json` bajo la misma clave `id`.
 * Estas pruebas no tienen código Lean asociado.
 *
 * Los números siguen el contador de la tesis (uno por capítulo, compartido por
 * definiciones, notas, lemas, ejemplos, proposiciones, corolarios y teoremas).
 */

export interface PruebaTeoria {
  /** `teoria-<capítulo>-<n>`; coincide con la clave de generated/thesis-theory.json */
  id: string;
  /** Segmento de URL bajo /explorador/, en minúsculas con guiones, único y distinto de las rutas existentes */
  route: string;
  /** Etiqueta con el número de la tesis, p. ej. «Lema 7.23: lema de sustitución» */
  label: string;
  capitulo: 7 | 8 | 9;
  /** Sección de la tesis en que aparece, en texto plano */
  seccion: string;
  /** Una o dos frases: qué afirma el resultado y cómo procede la prueba (método), sin fórmulas LaTeX */
  resumen: string;
  /** Método de la demostración en pocas palabras, p. ej. «Inducción estructural sobre M» */
  metodo: string;
  /** Lección del sitio donde se explica: ruta de la página y ancla existente */
  leccion: { pagina: string; ancla: string } | null;
  /** Resultados y definiciones de la tesis que la prueba usa, con enlace a la lección cuando existe */
  usa: { texto: string; href?: string }[];
}

const L_SINTAXIS = '/modulos/01-calculo-lambda/01-sintaxis';
const L_SUSTITUCION = '/modulos/01-calculo-lambda/02-sustitucion';
const L_BETA = '/modulos/01-calculo-lambda/03-beta-reduccion';
const L_FORMAS = '/modulos/01-calculo-lambda/04-formas-normales';
const L_CONFLUENCIA = '/modulos/01-calculo-lambda/05-confluencia';
const L_JUICIOS = '/modulos/02-tipos-simples/01-juicios';
const L_REGLAS = '/modulos/02-tipos-simples/02-reglas';
const L_POLIMORFISMO = '/modulos/05-cubo-lambda/01-polimorfismo';
const L_CONSTRUCTORES = '/modulos/05-cubo-lambda/02-constructores';
const L_DEMOSTRABILIDAD = '/modulos/03-logica-y-deduccion/01-demostrabilidad';

const S_NO_TIPADO = 'Cálculo lambda no tipado';
const S_TIPADO = 'Cálculo lambda simple tipado';
const S_OMEGA = 'Sistema λω̲';
const S_SINTACTICO = 'El mundo sintáctico: la noción de demostrabilidad (⊢)';

export const PRUEBAS_TEORIA: PruebaTeoria[] = [
  // ── Capítulo 7: Teoría de tipos y cálculo lambda ─────────────────────────
  {
    id: 'teoria-7-0', route: 'subterminos-reflexividad-transitividad',
    label: 'Lema 7.6: reflexividad y transitividad de Sub', capitulo: 7,
    seccion: `${S_NO_TIPADO} · Subtérminos de λ-términos`,
    resumen: 'Todo término es subtérmino de sí mismo, y un subtérmino de un subtérmino de N es subtérmino de N. La reflexividad se comprueba en cada una de las tres formas de M; la transitividad, por inducción estructural sobre N, distinguiendo en cada caso a cuál de los conjuntos de la unión que define Sub(N) pertenece M.',
    metodo: 'Análisis de casos sobre M (reflexividad) e inducción estructural sobre N (transitividad)',
    leccion: { pagina: L_SINTAXIS, ancla: 'lem-subterminos' },
    usa: [
      { texto: 'Definición 7.3: conjunto de subtérminos', href: `${L_SINTAXIS}#def-subterminos` },
      { texto: 'Nota 7.5: demostraciones por inducción estructural' },
    ],
  },
  {
    id: 'teoria-7-1', route: 'lema-sustitucion',
    label: 'Lema 7.23: lema de sustitución', capitulo: 7,
    seccion: `${S_NO_TIPADO} · Sustituciones secuenciales`,
    resumen: 'Si x e y son variables distintas y x no es libre en L, dos sustituciones sucesivas pueden intercambiarse a condición de aplicar la segunda también al término sustituido. La prueba es por inducción sobre la estructura de M: tres subcasos para la variable, las hipótesis inductivas en la aplicación y, en la abstracción, un renombramiento previo de la variable ligada para evitar la captura.',
    metodo: 'Inducción estructural sobre M',
    leccion: { pagina: L_SUSTITUCION, ancla: 'lem-sustitucion' },
    usa: [
      { texto: 'Definición 7.20: sustitución', href: `${L_SUSTITUCION}#def-sustitucion` },
      { texto: 'Hipótesis del lema: x distinta de y, y x no libre en L' },
      { texto: 'Renombramiento de la variable ligada para evitar la captura', href: `${L_SUSTITUCION}#def-captura` },
    ],
  },
  {
    id: 'teoria-7-2', route: 'reduccion-beta-reflexiva-transitiva',
    label: 'Lema 7.31: la reducción ↠β extiende →β y es reflexiva y transitiva', capitulo: 7,
    seccion: `${S_NO_TIPADO} · Reducción β · Propiedades de β-reducción y β-igualdad`,
    resumen: 'La reducción en cero o más pasos contiene a la de un paso y es reflexiva y transitiva. Todo se obtiene de la definición por secuencias finitas de pasos: un paso es una secuencia de longitud uno, la secuencia vacía da la reflexividad y la concatenación de dos secuencias da la transitividad.',
    metodo: 'Directa, a partir de la definición por secuencias de reducción (longitud 1, longitud 0 y concatenación)',
    leccion: null,
    usa: [
      { texto: 'Definición 7.27: reducción β en cero o más pasos', href: `${L_BETA}#def-reduccion-multipaso` },
    ],
  },
  {
    id: 'teoria-7-3', route: 'igualdad-beta-equivalencia',
    label: 'Lema 7.32: la igualdad =β extiende ↠β y es una relación de equivalencia', capitulo: 7,
    seccion: `${S_NO_TIPADO} · Reducción β · Propiedades de β-reducción y β-igualdad`,
    resumen: 'Si M se reduce a N, o N a M, entonces ambos son β-iguales; además, la igualdad β es reflexiva, simétrica y transitiva. Una secuencia de reducción es ya una cadena de conversión, recorrida en un sentido o en el inverso; la reflexividad sale de la cadena vacía, la simetría de invertir la cadena y la transitividad de concatenar dos cadenas.',
    metodo: 'Directa, a partir de las definiciones: las cadenas de conversión se invierten y se concatenan',
    leccion: null,
    usa: [
      { texto: 'Definición 7.27: reducción β en cero o más pasos', href: `${L_BETA}#def-reduccion-multipaso` },
      { texto: 'Definición 7.28: conversión β, igualdad β', href: `${L_BETA}#def-igualdad-beta` },
    ],
  },
  {
    id: 'teoria-7-4', route: 'church-rosser-conversion',
    label: 'Corolario 7.43: Church–Rosser para la conversión', capitulo: 7,
    seccion: `${S_NO_TIPADO} · Formas normales y confluencia`,
    resumen: 'Dos términos β-iguales tienen un reducto común. La prueba es por inducción sobre la longitud de la cadena de conversión: si el último eslabón apunta hacia atrás, sirve el reducto común dado por la hipótesis de inducción; si apunta hacia delante, el teorema de Church–Rosser aplicado al penúltimo término proporciona uno nuevo.',
    metodo: 'Inducción sobre la longitud de la cadena de conversión',
    leccion: { pagina: L_CONFLUENCIA, ancla: 'cor-cr-conversion' },
    usa: [
      { texto: 'Teorema 7.37: Church–Rosser o confluencia', href: `${L_CONFLUENCIA}#teo-church-rosser` },
      { texto: 'Definición 7.28: conversión β, igualdad β', href: `${L_BETA}#def-igualdad-beta` },
    ],
  },
  {
    id: 'teoria-7-5', route: 'unicidad-forma-normal',
    label: 'Corolario 7.44: unicidad de la forma normal', capitulo: 7,
    seccion: `${S_NO_TIPADO} · Formas normales y confluencia`,
    resumen: 'Un λ-término tiene a lo sumo una forma normal β. Dos formas normales del mismo término son β-iguales por simetría y transitividad, de modo que tienen un reducto común; como una forma normal carece de redexes y solo se reduce a sí misma, ambas coinciden con ese reducto.',
    metodo: 'Directa, por el Corolario 7.43 y la ausencia de redexes en una forma normal',
    leccion: { pagina: L_CONFLUENCIA, ancla: 'cor-unicidad-fn' },
    usa: [
      { texto: 'Corolario 7.43: Church–Rosser para la conversión', href: `${L_CONFLUENCIA}#cor-cr-conversion` },
      { texto: 'Definición 7.33: forma normal β', href: `${L_FORMAS}#def-forma-normal` },
      { texto: 'Simetría y transitividad de la igualdad β (Lema 7.32)' },
    ],
  },
  {
    id: 'teoria-7-6', route: 'derivacion-funcion-constante',
    label: 'Ejemplo 7.52: derivación simbólica de la función «constante»', capitulo: 7,
    seccion: `${S_TIPADO} · Reglas de derivación para λ→`,
    resumen: 'Deriva, en el contexto vacío, que λx:σ. λy:τ. x tiene tipo σ → (τ → σ). La derivación parte del juicio de la variable x en el contexto x:σ, y:τ y aplica dos veces la regla de abstracción, que descarga primero a y y después a x.',
    metodo: 'Derivación directa: regla (variable) seguida de dos aplicaciones de (abstracción)',
    leccion: { pagina: L_REGLAS, ancla: 'ej-constante' },
    usa: [
      { texto: 'Regla (variable) de λ→' },
      { texto: 'Regla (abstracción) de λ→' },
    ],
  },
  {
    id: 'teoria-7-7', route: 'derivacion-tres-reglas',
    label: 'Ejemplo 7.53: derivación de λy:α→β. λz:α. y z', capitulo: 7,
    seccion: `${S_TIPADO} · Reglas de derivación para λ→`,
    resumen: 'Deriva, en el contexto vacío, que λy:α→β. λz:α. y z tiene tipo (α → β) → (α → β). En el contexto y:α→β, z:α se obtienen los tipos de y y de z con la regla de variable, se tipa y z con la de aplicación y se abstraen sucesivamente z e y.',
    metodo: 'Derivación directa: (variable) dos veces, (aplicación) y (abstracción) dos veces',
    leccion: { pagina: L_REGLAS, ancla: 'ej-derivacion-yz' },
    usa: [
      { texto: 'Regla (variable) de λ→' },
      { texto: 'Regla (aplicación) de λ→' },
      { texto: 'Regla (abstracción) de λ→' },
    ],
  },
  {
    id: 'teoria-7-8', route: 'lema-variables-libres',
    label: 'Lema 7.57: variables libres', capitulo: 7,
    seccion: `${S_TIPADO} · Propiedades generales de λ→`,
    resumen: 'Si Γ ⊢ L : σ, toda variable libre de L está declarada en Γ. La prueba es por inducción sobre la derivación del juicio, con un caso por regla de tipado; en la abstracción, la variable ligada se retira a la vez de las variables libres del cuerpo y del dominio del contexto extendido.',
    metodo: 'Inducción estructural sobre la derivación de Γ ⊢ L : σ',
    leccion: { pagina: L_REGLAS, ancla: 'lem-variables-libres' },
    usa: [
      { texto: 'Definición 7.10: conjunto de variables libres', href: `${L_SINTAXIS}#def-variables-libres` },
      { texto: 'Reglas (variable), (aplicación) y (abstracción) de λ→' },
      { texto: 'Dominio de un contexto (Definición 7.55)', href: `${L_JUICIOS}#def-propiedades-contextos` },
    ],
  },

  // ── Capítulo 8: El cubo-λ ────────────────────────────────────────────────
  {
    id: 'teoria-8-0', route: 'derivacion-identidad-polimorfica',
    label: 'Ejemplo 8.5: derivación formal de la identidad polimórfica', capitulo: 8,
    seccion: 'Polimorfismo (sistema λ2) · El sistema formal λ2',
    resumen: 'Deriva, en el contexto vacío, que Λα. λx:α. x tiene tipo Πα:∗. α → α. Desde el contexto α:∗, x:α se obtiene x : α con la regla de variable, se abstrae x con la abstracción de λ→ y, por último, la variable de tipo α con la abstracción de segundo orden.',
    metodo: 'Derivación directa: (variable), (abstracción) y (abstracción₂)',
    leccion: { pagina: L_POLIMORFISMO, ancla: 'ej-derivacion-identidad' },
    usa: [
      { texto: 'Reglas (variable) y (abstracción) de λ→' },
      { texto: 'Definición 8.4: reglas de derivación clave de λ2, regla (abstracción₂)', href: `${L_POLIMORFISMO}#def-reglas-l2` },
    ],
  },
  {
    id: 'teoria-8-1', route: 'derivacion-sort-variable',
    label: 'Ejemplo 8.13: derivación de α : ∗, x : α ⊢ x : α', capitulo: 8,
    seccion: `${S_OMEGA} · Reglas fundamentales de derivación`,
    resumen: 'Deriva el juicio α : ∗, x : α ⊢ x : α en λω̲. Se parte de la regla de sort y se aplica dos veces la regla de variable, primero para introducir α y después para introducir x; la derivación se presenta en formato de árbol y en formato de banderas.',
    metodo: 'Derivación directa: (sort) y dos aplicaciones de (variable)',
    leccion: { pagina: L_CONSTRUCTORES, ancla: 'ej-sort-variable' },
    usa: [
      { texto: 'Definición 8.10: regla de sort', href: `${L_CONSTRUCTORES}#def-sort` },
      { texto: 'Definición 8.11: regla de variable', href: `${L_CONSTRUCTORES}#def-variable` },
    ],
  },
  {
    id: 'teoria-8-2', route: 'derivaciones-con-debilitamiento',
    label: 'Ejemplo 8.15: cuatro juicios derivados con la regla de debilitamiento', capitulo: 8,
    seccion: `${S_OMEGA} · Regla de debilitamiento`,
    resumen: 'Deriva cuatro juicios que la regla de variable no alcanza por sí sola: que α sigue siendo un tipo tras añadir x : α o β : ∗, que β es un tipo en el contexto α : ∗, β : ∗, y que ∗ : □ se conserva bajo α : ∗. Una sola derivación en formato de banderas parte de la regla de sort, abre contextos anidados y obtiene cada juicio con las reglas de variable y de debilitamiento, indicando las dos premisas de cada aplicación.',
    metodo: 'Derivación en formato de banderas: (sort), (variable) y (debilitamiento)',
    leccion: null,
    usa: [
      { texto: 'Definición 8.10: regla de sort', href: `${L_CONSTRUCTORES}#def-sort` },
      { texto: 'Definición 8.11: regla de variable', href: `${L_CONSTRUCTORES}#def-variable` },
      { texto: 'Definición 8.14: regla de debilitamiento', href: `${L_CONSTRUCTORES}#def-debilitamiento` },
    ],
  },
  {
    id: 'teoria-8-3', route: 'derivacion-formal-completa',
    label: 'Ejemplo 8.20: derivación formal completa de (λα:∗. α → α) β : ∗', capitulo: 8,
    seccion: `${S_OMEGA} · Reglas adicionales y convenciones · Derivaciones abreviadas`,
    resumen: 'Justifica uno a uno los siete pasos de la derivación completa, en el contexto β : ∗, de que el constructor λα:∗. α → α aplicado a β tiene kind ∗. Se forman el tipo α → α y el kind ∗ → ∗, se abstrae α para obtener el constructor y se aplica a β.',
    metodo: 'Derivación paso a paso: (sort), (debilitamiento), (variable), (formación), (abstracción) y (aplicación)',
    leccion: { pagina: L_CONSTRUCTORES, ancla: 'ej-derivacion-abreviada' },
    usa: [
      { texto: 'Definición 8.10: regla de sort', href: `${L_CONSTRUCTORES}#def-sort` },
      { texto: 'Definición 8.11: regla de variable', href: `${L_CONSTRUCTORES}#def-variable` },
      { texto: 'Definición 8.14: regla de debilitamiento', href: `${L_CONSTRUCTORES}#def-debilitamiento` },
      { texto: 'Definición 8.16: regla de formación', href: `${L_CONSTRUCTORES}#def-formacion` },
      { texto: 'Definición 8.18: reglas de aplicación y abstracción en λω̲', href: `${L_CONSTRUCTORES}#def-apl-abs` },
    ],
  },
  {
    id: 'teoria-8-4', route: 'derivacion-abreviada',
    label: 'Ejemplo 8.20: correspondencia entre la derivación abreviada y la completa', capitulo: 8,
    seccion: `${S_OMEGA} · Reglas adicionales y convenciones · Derivaciones abreviadas`,
    resumen: 'Relaciona la derivación abreviada de (λα:∗. α → α) β : ∗ con la completa: se omiten los pasos 1, 2, 4 y 6, que son aplicaciones de sort, variable, debilitamiento y formación de kinds, y los tres pasos restantes corresponden a los pasos 3, 5 y 7. Quedan la formación del tipo función, la abstracción que crea el constructor y su aplicación.',
    metodo: 'Comparación paso a paso con la derivación formal completa',
    leccion: { pagina: L_CONSTRUCTORES, ancla: 'ej-derivacion-abreviada' },
    usa: [
      { texto: 'Derivación formal completa del Ejemplo 8.20', href: `${L_CONSTRUCTORES}#ej-derivacion-abreviada` },
      { texto: 'Reglas (sort), (variable) y (debilitamiento), que la versión abreviada omite' },
      { texto: 'Reglas (formación), (abstracción) y (aplicación), que la versión abreviada conserva' },
    ],
  },

  // ── Capítulo 9: Lógica proposicional y deducción natural ─────────────────
  {
    id: 'teoria-9-0', route: 'distributividad-conjuncion-disyuncion',
    label: 'Proposición 9.6: p ∧ (q ∨ r) ⊢ (p ∧ q) ∨ (p ∧ r)', capitulo: 9,
    seccion: `${S_SINTACTICO} · Reglas para cada conectivo`,
    resumen: 'De p ∧ (q ∨ r) se deriva (p ∧ q) ∨ (p ∧ r) en deducción natural. La premisa se descompone con la eliminación de la conjunción y la disyunción obtenida se trata por casos: en cada caja se forma la conjunción correspondiente y se introduce la misma disyunción, de modo que la eliminación de la disyunción pueda cerrar ambas ramas.',
    metodo: 'Derivación con cajas en deducción natural: ∧e, análisis por casos (∨e), ∧i y ∨i',
    leccion: { pagina: L_DEMOSTRABILIDAD, ancla: 'prop-distributividad' },
    usa: [
      { texto: 'Reglas de la conjunción: ∧e₁, ∧e₂ y ∧i' },
      { texto: 'Reglas de la disyunción: ∨i₁, ∨i₂ y ∨e (prueba por casos)' },
      { texto: 'Nota 9.5: la disciplina de las cajas', href: `${L_DEMOSTRABILIDAD}#nota-disciplina-cajas` },
    ],
  },
  {
    id: 'teoria-9-1', route: 'contrapositiva',
    label: 'Proposición 9.9: p → q ⊣⊢ ¬q → ¬p', capitulo: 9,
    seccion: `${S_SINTACTICO} · Reglas derivadas y el principio clásico`,
    resumen: 'Una implicación y su contrapositiva son demostrablemente equivalentes. Se prueban los dos secuentes por separado: el primero solo con las reglas de la implicación y la negación; el segundo supone ¬q, llega a una contradicción y concluye q por reducción al absurdo clásica.',
    metodo: 'Dos derivaciones con cajas en deducción natural, una por dirección; la segunda usa RAA',
    leccion: { pagina: L_DEMOSTRABILIDAD, ancla: 'prop-contrapositiva' },
    usa: [
      { texto: 'Definición 9.8: equivalencia demostrable', href: `${L_DEMOSTRABILIDAD}#def-equivalencia-demostrable` },
      { texto: 'Reglas de la implicación: →i y →e' },
      { texto: 'Reglas de la negación: ¬i y ¬e' },
      { texto: 'Reducción al absurdo clásica (RAA)' },
    ],
  },
];

export const pruebaTeoriaPorId = (id: string) => PRUEBAS_TEORIA.find((p) => p.id === id);
export const pruebaTeoriaPorRuta = (route: string) => PRUEBAS_TEORIA.find((p) => p.route === route);
