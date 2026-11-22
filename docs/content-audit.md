# Auditoría editorial y de trazabilidad del contenido

## Resincronización de la numeración del Capítulo 9 (2026-11-22)

Fuente: `RudiksChess/tesis-mate` en `60ae62aa389198f28b146d22fdc34540cd2d2a2f`
(`documento/capitulos/2_linkeo.tex` y `main.aux`; contador único por capítulo, calibrado con
`nota:fragmento` 9.2, `nota:cajas` 9.5, `ej:distributividad` 9.6,
`def:provable_equivalence_classic` 9.8, `ej:kalmar-pp` 9.17 y `def:bhk` 9.19). Las lecciones
de los niveles 3 y 4 carecían de la Nota 9.5 y de la Proposición 9.6 de la tesis, de modo que
todos los números desde el 9.5 estaban desplazados en dos. Cambios aplicados:

- **Bloques añadidos** en `03-logica-y-deduccion/01-demostrabilidad`, en su posición de la
  tesis (tras las reglas de la negación): Nota 9.5 «La disciplina de las cajas»
  (`nota-disciplina-cajas`) y Proposición 9.6, $p \wedge (q \vee r) \vdash (p \wedge q) \vee
  (p \wedge r)$, con su demostración en cajas (`prop-distributividad`) y el enlace a
  `teoria-9-0` del explorador.
- **Renumeración (+2).** Nota «La regla clásica que se formaliza» 9.5→9.7, equivalencia
  demostrable 9.6→9.8, contrapositiva 9.7→9.9, verdad y valuación 9.8→9.10, consecuencia
  semántica 9.9→9.11, tautología 9.10→9.12, solidez 9.11→9.13, completitud 9.12→9.14, «La
  completitud como programa» 9.13→9.15, corolario de equivalencia 9.14→9.16, ejemplo de
  Kalmár $p\rightarrow p$ 9.15→9.17, «Lo clásico y lo constructivo» 9.16→9.18, BHK 9.17→9.19,
  tautologías bajo BHK 9.18→9.20, lenguaje intuicionista 9.19→9.21, Curry–Howard 9.20→9.22,
  nota de biyectividad 9.21→9.23, *swap* 9.22→9.24, reglas de reducción 9.23→9.25. Los números
  9.1–9.4 no cambian.
- **Referencias.** Se actualizaron todos los `<Ref texto="… 9.x">` que apuntan a esos bloques
  (niveles 3, 4, 5 y 7 y «Leyendo la tesis»).
- **Explorador.** `teoria-9-0` enlaza ahora a la lección (`prop-distributividad`) y su
  dependencia «Nota 9.5» a `nota-disciplina-cajas`; los rótulos de `teoria.ts` ya usaban la
  numeración de la tesis.

## Resincronización con la tesis (2026-10-29)

Fuente: `RudiksChess/tesis-mate` en `60ae62aa389198f28b146d22fdc34540cd2d2a2f`
(`documento/capitulos/4_practica.tex`, `5_practica.tex`, `apendice_correccion.tex` y
`main.aux` compilado localmente). Lean sigue fijado en `6eecf5a` (fuentes) y `0f768f9`
(artefacto del explorador); desde entonces solo cambiaron docstrings de `Quicksort.lean`
y la prueba de `pertenencia_quicksort` (reducida a `(quicksort_permutacion l).mem_iff`),
que la lección de permutación señala. Cambios aplicados:

- **Título.** La tesis ya no dice «de primer orden»; se actualizó en README, en el pie de
  página y en «Sobre la tesis».
- **Apéndice A.** La corrección, sus corolarios y la adecuación salieron del Capítulo 11:
  `lem:evalBot` 11.7→A.1, `lem:satinsert` 11.11→A.2, `thm:soundness` 11.12→A.3,
  `cor:taut` 11.13→A.4, `cor:consistency` 11.14→A.5, `thm:adequacy` 11.22→A.6. La lección
  «Corrección y consistencia» se presenta como material del Apéndice A.
- **Renumeración del Capítulo 11.** `def:formula-syntax` 11.2→11.3, `def:eval` 11.3→11.4,
  `def:tautology` 11.4→11.5, `def:sat` 11.6 (nueva en la guía), Nota de codificación 11.7,
  `def:falsedad` 11.6→11.8, `lem:weak` 11.8→11.9, `lem:dni` 11.9→11.10, `lem:bycases`
  11.10→11.11, `def:atoms` 11.15→11.12, `def:litctx` 11.16→11.13, `lem:litmem` 11.17→11.14,
  `lem:kalmar` 11.18→11.15, `lem:congr` 11.19→11.16, `lem:discharge` 11.20→11.17,
  `thm:completeness` 11.21→11.18. Los números del Capítulo 12 (12.1–12.12) no cambian.
- **Convenciones de las demostraciones.** Las lecciones siguen la Nota 11.2 de la tesis:
  «A probar», «Por <método>», partes con ∴ y citas de las reglas (R1)–(R17), publicadas
  en `/reglas` desde `src/data/reglas.ts`.
- **Foundation.** La tesis excluye la sección de validación cruzada (`foundationreservada`);
  el sitio reserva esas dos pruebas (`visibilidad.ts`) y «Sobre la tesis» ya no la anuncia.
  El ejemplo «La completitud como ejecución» de la guía no lleva número de la tesis.
- **Definiciones y propiedades añadidas.** Definición 11.6 ($v\models\Gamma$), cobertura,
  notación de listas e inclusión por pertenencia, Nodup y dedup, Convenios 1 y 2 sobre el
  juicio, la Nota 11.2 resumida en el panorama, las tablas (O), (L), (C), (P), (F), ($F_\in$)
  y (D) del Capítulo 12, la regla auxiliar `cons` de PorPares como Parte 1 del Lema 12.10 y
  las dos obligaciones de `decreasing_by` de la Proposición 12.6.
- **Explorador.** Además de las 25 pruebas, el explorador publica 19 entradas verbatim de
  definiciones, notas y preliminares (`definiciones.ts`, `thesis-definitions.json`), con la
  declaración Lean fijada y sus figuras; las citas sin fecha de apacite se muestran «s. f.».
- **Figuras.** Cada definición y resultado de los capítulos 11 y 12 y del Apéndice A tiene al
  menos una figura (grafos de dependencias de la tesis, estructura de cada demostración,
  árboles de derivación, Figura 11.2 «tres lecturas», Figura 11.3 de descarga, de la tabla
  de verdad a la derivación, Figuras 12.2–12.4 de quicksort, cuentas de permutación, medida
  decreciente, despliegue de PorPares y ejemplos concretos de las definiciones).


## Actualización de nombres (2026-09-15)

Los nombres propios y comentarios proceden ahora de la fuente Lean en español
`6eecf5afeba4af39280bd98d2667f295baa94973`. Se regeneraron los 27 recorridos con
estados reales; los 412 identificadores de pasos y las rutas permanecen iguales.
Los comentarios ya no requieren traducción de presentación. Los 22 listados anclados
y sus referencias se cotejaron de nuevo. La tesis actualiza exclusivamente los listados
y su nomenclatura, sin modificar título ni objetivos. Las anotaciones siguientes
documentan la auditoría anterior, no la revisión vigente de las fuentes.

La tabla `src/data/explorador/nombres.ts` separa los nombres de declaraciones de los
identificadores de navegación. Las claves de esos identificadores no se traducen.

## Auditoría anterior

Fecha de auditoría: 2026-09-14. La referencia documental fue la tesis en el commit
`1a4440e` (`documento/capitulos/4_practica.tex`, `5_practica.tex`, `glosario.tex`,
`simbolos.tex`, `bibliografia.bib` y `main.aux`). Para los listados se leyó la fuente pública
actual de `RudiksChess/lean_execution`, especialmente `Thesis/Prop/{Syntax,NaturalDeduction,
Completeness,Audit}.lean` y `Thesis/Sort/{Quicksort,Examples,Audit}.lean`.

Esto es una auditoría de contenido, no una certificación matemática independiente. La evidencia
de que Lean acepta un resultado es la compilación del proyecto Lean y su salida de auditoría; la
auditoría del sitio comprueba que el texto no convierte esa evidencia en una afirmación mayor.
Los números 11.2--11.24 y 12.1--12.12 se contrastaron con `main.aux`.

La comprobación reproducible de listados está en
`scripts/verify-lean-snippets.mjs`, con el manifiesto
`docs/lean-snippets.json`. Contra la revisión pública fijada
`9c0d16cc9f662de8a0b0bad69f3b3a3359c47b77` registró 22 bloques Lean anclados coincidentes y
7 bloques excluidos explícitamente por ser salidas de comandos, esquemas pedagógicos o ejemplos
contextuales. Se puede ejecutar con una copia local (`--lean /ruta/a/lean_execution`) o recuperar
esa revisión pública de manera temporal (`--remote`).

## Criterio

- **Actualizado**: el texto o un bloque Lean estaba desfasado y se ajustó a la fuente.
- **Revisado**: se contrastaron alcance, referencias internas, vocabulario y ejemplos; no se
  requirió una modificación de contenido.
- Los módulos introductorios conservan sus explicaciones didácticas: no pretenden ser una
  transcripción de los capítulos prácticos de la tesis.

## Inventario de las 52 páginas MDX

| Página | Estado y evidencia / alcance comprobado |
| --- | --- |
| `preambulo/01-expresiones` | Revisado: introducción al juicio y widget; alcance didáctico. |
| `preambulo/02-funciones` | Revisado: sintaxis elemental y enlaces de ruta. |
| `preambulo/03-currificacion` | Revisado: notación de aplicación y currificación. |
| `preambulo/04-tipos-inductivos` | Revisado: ejemplos Lean como lectura, no ejecución web. |
| `preambulo/05-prop` | Revisado: separación `Prop`/`Bool`. |
| `preambulo/06-pruebas-como-terminos` | Revisado: ejemplos de Curry--Howard y alcance del núcleo. |
| `preambulo/07-tacticas` | Revisado: el visor se describe como simulador de guiones curados. |
| `preambulo/08-leyendo-la-tesis` | Revisado: enlaces a tesis y repositorio público. |
| `00-por-que-verificar/01-el-problema` | Revisado: motivación y límites de los dos casos de estudio. |
| `00-por-que-verificar/02-historia` | Revisado: cronología y citas existentes. |
| `00-por-que-verificar/03-que-es-lean` | Actualizado: salida de axiomas de quicksort a `propext, Quot.sound`; límites de `#print axioms` explícitos. |
| `01-calculo-lambda/01-sintaxis` | Revisado: numeración interna 7.x y definiciones introductorias. |
| `01-calculo-lambda/02-sustitucion` | Revisado: α-equivalencia, captura y enlaces. |
| `01-calculo-lambda/03-beta-reduccion` | Revisado: β-reducción y referencias internas. |
| `01-calculo-lambda/04-formas-normales` | Revisado: normalización y referencias internas. |
| `01-calculo-lambda/05-confluencia` | Revisado: Church--Rosser y bibliografía. |
| `01-calculo-lambda/06-hacia-los-tipos` | Revisado: tránsito a tipos simples. |
| `02-tipos-simples/01-juicios` | Revisado: contextos, dominio, subcontexto y permutación. |
| `02-tipos-simples/02-reglas` | Revisado: derivaciones y variables libres. |
| `02-tipos-simples/03-church-y-curry` | Revisado: distinción Church/Curry. |
| `02-tipos-simples/04-decidibilidad` | Revisado: teorema 7.59 y referencias. |
| `03-logica-y-deduccion/01-demostrabilidad` | Revisado: secuentes, regla clásica y referencias. |
| `03-logica-y-deduccion/02-verdad` | Revisado: semántica de tablas. |
| `03-logica-y-deduccion/03-solidez` | Revisado: dirección demostrabilidad a validez. |
| `03-logica-y-deduccion/04-completitud-kalmar` | Revisado: presentación preparatoria, no sustituto del capítulo 11. |
| `03-logica-y-deduccion/05-bhk-y-nj` | Revisado: BHK, NJ y numeración 9.x. |
| `04-curry-howard/01-el-isomorfismo` | Revisado: teorema 9.22 y ejemplos. |
| `04-curry-howard/02-conectivos` | Revisado: interpretación de conectivos. |
| `04-curry-howard/03-normalizacion` | Revisado: normalización y alcance del chequeo de tipos. |
| `05-cubo-lambda/01-polimorfismo` | Revisado: λ2 y ejemplos Lean. |
| `05-cubo-lambda/02-constructores` | Revisado: clasificación de constructores. |
| `05-cubo-lambda/03-dependientes` | Revisado: familias de tipos y PAT. |
| `05-cubo-lambda/04-el-cubo` | Revisado: ejes y notación del cubo λ. |
| `05-cubo-lambda/05-propiedades` | Revisado: propiedades metateóricas y límites. |
| `06-cic-y-lean/01-coc-puro` | Revisado: CoC y ejemplos. |
| `06-cic-y-lean/02-tipos-inductivos` | Revisado: positividad, parámetros e índices. |
| `06-cic-y-lean/03-recursores` | Revisado: eliminadores y recursión. |
| `06-cic-y-lean/04-universos` | Revisado: `Prop`, universos y borrado de pruebas. |
| `06-cic-y-lean/05-tacticas` | Revisado: tácticas como construcción de términos. |
| `07-completitud/01-panorama` | Actualizado: aclara que `lit`/`litCtx` son no computables y no promete `#eval`. |
| `07-completitud/02-sintaxis` | Revisado: listado `Syntax.lean`, definiciones 11.2--11.4. |
| `07-completitud/03-deduccion` | Actualizado: `eval_Bot` y comentario de `classical` sincronizados con `NaturalDeduction.lean`. |
| `07-completitud/04-estructurales` | Actualizado: `weakening`, `dni` y `byCases` sincronizados; enlace al explorador de debilitamiento con alcance explícito. |
| `07-completitud/05-correccion` | Actualizado: `sat_insert`, `soundness`, `isTautology_of_provable` y `not_provable_Bot` sincronizados. |
| `07-completitud/06-kalmar` | Actualizado: `atoms`, literales, `lit_mem` y `kalmar` sincronizados; widget y texto distinguen modelo JS de comprobación Lean. |
| `07-completitud/07-completitud` | Actualizado: congruencia, descarga, completitud y adecuación sincronizadas con `Completeness.lean`; números 11.19--11.22 contrastados. |
| `07-completitud/08-auditoria` | Actualizado: `eval_tr` y la importación de completitud se sincronizaron con `BridgeLemma.lean`/`CompletenessViaFoundation.lean`; se limita la inferencia permitida por `#print axioms`. |
| `08-quicksort/01-especificacion` | Revisado: definición 12.1--12.3 y alcance funcional. |
| `08-quicksort/02-algoritmo` | Actualizado: obligaciones reales con `unattach_filter` y `filter_length_lt_cons`; widget marcado como ejemplo JS. |
| `08-quicksort/03-permutacion` | Actualizado: `q : α → Bool`, prueba actual con medidas explícitas, y enlace al explorador de permutación. |
| `08-quicksort/04-ordenamiento` | Actualizado: prueba actual (`small`/`large`, cotas y lemas `pairwise_*_iff`) y constructor final. |
| `08-quicksort/05-auditoria` | Actualizado: salida real de `Audit.lean` (`propext, Quot.sound`) y límites de esa auditoría. |

## Datos transversales y widgets

- `src/data/glosario.ts`: se alinearon CIC, Kalmár y auditoría de axiomas con `glosario.tex`.
- `src/data/simbolos.ts`: se alinearon el significado de contexto, universos, igualdad, RAA y
  DNE/DNI con `simbolos.tex`.
- `src/data/referencias.ts`: Kalmár y Stansifer se contrastaron con `bibliografia.bib`; se
  corrigió la clase de publicación de Stansifer y se añadieron URLs de procedencia.
- `LaboratorioLean`, `VisorDeMetas`, `AlgoritmoKalmar` y `QuicksortVerificado`: se rotularon
  como modelos o visualizaciones locales. Ninguno ejecuta Lean ni sustituye la compilación.

## Resultado de las fuentes prácticas

Los bloques actualizados de quicksort corresponden a `Thesis.Sort.Quicksort`: `quicksort`,
`quicksort_perm`, `mem_quicksort`, `quicksort_sorted` y `quicksort_correct`. Los resultados de
auditoría consultados en los informes versionados son:

- `Thesis.Prop.completeness_ND`: `propext, Classical.choice, Quot.sound`.
- `Thesis.Sort.quicksort_correct`, `quicksort_perm`, `quicksort_sorted`: `propext, Quot.sound`.

Una diferencia entre resultados no es una inconsistencia: `#print axioms` informa el grafo
transitivo del teorema consultado, no el de todas las definiciones del proyecto.
