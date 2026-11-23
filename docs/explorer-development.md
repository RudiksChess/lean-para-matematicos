# Explorador: desarrollo y fuentes

## Responsabilidades

- `tesis-mate`: argumento escrito y bibliografía; no se modifica desde este proyecto.
- `lean_execution`: declaraciones originales y exportación de estados reales de Lean.
- Este repositorio: interfaz, correspondencias editoriales y copias versionadas de los artefactos.

La versión inicial no ejecuta Lean en el navegador ni consulta modelos de IA. El
usuario navega por estados extraídos durante la compilación. Los laboratorios
educativos existentes se identifican como simulaciones, no como sesiones Lean.

## Idioma de los comentarios

Los comentarios de `lean_execution` pueden permanecer en inglés. El explorador
aplica `src/data/explorador/comentarios.ts` solo al texto de comentarios mostrado;
el artefacto original, sus hashes y sus estados no se modifican. Cada traducción
conserva el número de líneas. Las pruebas comparan todo el código no comentado
y comprueban que cada traducción corresponde a un comentario de la fuente fijada.
El enlace a GitHub permite consultar el original. Los listados de las lecciones
también usan comentarios españoles; su verificador sigue contrastando el código.

## Actualizar las fuentes

### Texto escrito: una sola versión

La columna escrita se genera desde las demostraciones TeX de `tesis-mate`, no desde
las paráfrasis históricas de `pilotos.ts` o `restantes.ts`. Estas últimas conservan
los rangos de navegación Lean, pero no se muestran como demostración. Tampoco se
añaden una leyenda, un método o una conclusión redactados aparte del documento.

`scripts/import-thesis-proofs.mjs /ruta/tesis-mate <commit>` extrae los enunciados
y las demostraciones completas de la revisión indicada, leyendo
`documento/capitulos/4_practica.tex`, `5_practica.tex` y `apendice_correccion.tex`
(el apéndice contiene desde la revisión `60ae62a` la corrección, sus corolarios y
la adecuación; el archivo de cada resultado se determina por su `\label`). Requiere
el `main.aux` de esa versión compilada (`cd documento && latexmk main.tex` en el
clon de la tesis; después `git checkout -- documento/main.pdf`) para conservar la
numeración, incluidas las etiquetas de ecuaciones como (R1)–(R17), (L), (F) o ($F_\in$).
El adaptador representa los entornos TeX, incluidas las inferencias de bussproofs,
sin resumir sus textos; soporta las convenciones de las demostraciones reescritas:
«A probar», `\Contra` ((⇒⇐)), ∴, `\tag`, `\Needspace` y las citas de reglas
`\eqref{r:…}`. Un comando no soportado detiene la importación. Las notas al pie se
mantienen desplegables. La columna escrita no añade botones; la selección del código
resalta el pasaje correspondiente y las fórmulas se ajustan al ancho disponible.
Los resultados reservados (`src/data/explorador/visibilidad.ts`, Foundation) no se
importan: la tesis los mantiene fuera del documento compilado.

`thesis-targets.ts` asocia los rangos Lean con los párrafos y expresiones originales.
Los resultados auxiliares que comparten una demostración en la tesis conservan
esa prueba conjunta. No se afirma una biyección entre líneas de código y fórmulas:
varias instrucciones pueden realizar una misma inferencia matemática.

Al actualizar la tesis hay que revisar los rangos y `THESIS_MAPPING_COMMIT`, importar
el manifiesto con la misma revisión y ejecutar el build. El verificador contrasta
el texto completo, los hashes, la representación HTML y los fragmentos de origen.
Los cambios de redacción se hacen en la tesis; no en el JSON generado.

1. Compilar y comprobar el exportador en `lean_execution`; revisar y fusionar su PR.
2. Actualizar el checkout local al commit fusionado.
3. Revisar las correspondencias españolas contra la tesis y los nuevos estados.
4. Ejecutar `npm run explorer:import -- /ruta/lean_execution /ruta/tesis-mate <commitTesis> <commitLean>`.
   El cuarto argumento fija la revisión del artefacto Lean (`git show`), de modo que una
   actualización solo de la tesis conserva los pins publicados de Lean. Después,
   `node scripts/import-thesis-proofs.mjs /ruta/tesis-mate <commitTesis>` y revisar
   `THESIS_TARGETS` y `THESIS_MAPPING_COMMIT` en `src/lib/explorador/thesis-targets.ts`
   (los índices de bloque cambian cuando la tesis reescribe una demostración).
5. Revisar el diff de los artefactos y los hashes editoriales; importar no equivale
   a aprobar matemáticamente los cambios.
6. Ejecutar `npm run build`, `npm run test:e2e` y
   `node scripts/verify-explorer.mjs --remote`.

El manifiesto fija el commit del artefacto público, los módulos Lean, los hashes
de los capítulos de origen y los archivos editoriales revisados. El build
ordinario es independiente de la red y de Lean. CI compara además el artefacto
con el commit público fijado. La tesis privada se contrasta localmente durante
la importación: no requiere entregar credenciales privadas a Vercel.

Los cambios de `main` en los repositorios fuente no actualizan silenciosamente
la web. Se publica una versión concreta, no una afirmación de sincronía automática
con cualquier commit futuro.

## Modelos y trabajo acotado

| Modelo | Responsabilidad de esta entrega |
| --- | --- |
| Sol | Contrato técnico y exportador real de Lean/SubVerso |
| Terra | Interfaz y correspondencias; auditoría y actualización de contenido |
| Luna | Inventario inicial y comprobaciones mecánicas de referencias |
| Astra | Integración, revisión de riesgos y comprobación de correspondencia |

Se mantienen como máximo tres subtareas simultáneas, con archivos de propiedad
separada. Los modelos reciben fuentes y encargos acotados; no es necesario
reenviarles la conversación completa. Ante dos intentos fallidos sobre el mismo
problema, se comunica el reproductor y se escala la revisión.

La validación principal es determinista: compilación Lean, hashes, referencias,
TypeScript, Vitest y Playwright. Los modelos no certifican la validez de una prueba.
No hay un contador de tokens por subtarea expuesto en las herramientas de esta
sesión; por tanto, no se publican cifras de consumo ni porcentajes de ahorro.

## Publicación y reversión

El proyecto de Vercel (`cinco-is-team/lean-para-matematicos`) está conectado al
repositorio de GitHub desde el 30 de octubre de 2026: cada PR genera una preview y
cada fusión en `main` despliega producción (tesis.rudiks.com). Antes de esa fecha
los despliegues se hacían a mano con `vercel --prod`, por lo que el sitio podía
quedar atrás de `main`.

Publicar primero una preview de Vercel y comprobar el catálogo, navegación
directa por paso, móvil y tema oscuro. Fusionar únicamente con CI aprobada y sin
observaciones accionables pendientes. Comprobar después la URL de producción.
Una reversión restaura el despliegue anterior y su pareja de artefactos y
correspondencias; no hay base de datos ni migraciones.

## Ampliación a los capítulos 11 y 12

El catálogo contiene 27 declaraciones Lean, de las que 25 se publican (las dos de
Foundation quedan reservadas). Los resultados numerados conservan los números de la
tesis en la revisión `60ae62a`: Capítulo 11 (11.9–11.18), Capítulo 12 (12.5–12.12) y
Apéndice A (A.1–A.6: `evaluar_falsedad`, `satisfaccion_insertar`, `correccion`,
`tautologia_de_derivable`, `no_derivable_falsedad`, `correccion_completitud`); el
menú agrupa el apéndice aparte. El Lema 11.16 se divide en literales y contextos, y
la Proposición 12.6 en la cota auxiliar y las obligaciones de la definición.
La regla de `Pairwise.cons` está identificada como auxiliar del Lema 12.10.

## Catálogo e índice del explorador

`/explorador` es el catálogo (`CatalogoExplorador.astro`), no una prueba: qué ofrece una
página, los dos teoremas principales y, por capítulo en el orden de la tesis
(`#capitulo-7` … `#capitulo-12`, `#apendice-a`), todas las páginas agrupadas por clase
(«Definiciones y preliminares», «Demostraciones» en 7–9, «Pruebas» en 11, 12 y A) con su
número, nombre, resumen de una línea e insignias. El Lema 11.9, que antes ocupaba esa
ruta, sigue en `/explorador/debilitamiento`.

- `src/lib/explorador/catalogo.ts` (`CATALOGO`) deriva todo de `CHAPTERS`: no hay nada
  escrito por resultado. El resumen es `resumen` (definiciones), `metodo` (capítulos 7–9) o
  `summary` (pruebas). Las insignias salen de los datos: «Lean» y «Figuras» de
  `EntradaDefinicion.lean`/`.figura`; «Estados» de los pasos exportados (`proofs.json`,
  `theory-lean.json`); «Texto ↔ Lean» de `enlaces-teoria`. Solo se importa al generar el
  sitio (carga los JSON); `menu.ts` sigue siendo lo que usa la isla React.
- Cada página del explorador lleva en su cabecera (`CabeceraExplorador.astro`) las migas
  (catálogo › capítulo en el catálogo › resultado), el botón «Índice del explorador», el
  anterior/siguiente (`NavegacionTesis.astro`, cuya posición «15 de 60 · Capítulo 11» enlaza
  con el capítulo en el catálogo) y los saltos «En esta página». El mapa de dependencias
  es un desplegable aparte (capítulos 11, 12 y A).
- `IndiceExplorador.astro` es el único menú para saltar a otra página: un `<dialog>` modal
  (panel lateral en pantallas anchas, pantalla completa en el móvil) con los capítulos
  plegables, el del resultado actual abierto y su enlace con `aria-current="page"`. Sustituye
  al `<select>` de la cabecera de la prueba y al desplegable «Índice de la tesis»; los enlaces
  navegan en la misma pestaña.
- `src/lib/explorador/filtro.ts` es el filtro de ambos menús (sin mayúsculas ni
  diacríticos; todas las palabras deben aparecer en la etiqueta). Funciona por atributos
  `data-filtro-*`, descritos en el propio archivo. Intro abre la primera coincidencia;
  Escape borra el filtro en el catálogo y cierra el índice en el diálogo.
- Pruebas: `tests/explorador-catalogo.test.ts` (el catálogo coincide con
  `ORDEN_DE_LECTURA`, insignias y filtro) y `tests/e2e/explorer.spec.ts` (catálogo, índice,
  navegación en la misma pestaña y ausencia de desborde en el móvil).

## Definiciones, notas y preliminares

`src/data/explorador/definiciones.ts` cataloga las definiciones (11.3–11.8, 11.12,
11.13, 12.1–12.4), las Notas 11.1 y 11.7 y las secciones de notación (convenios del
juicio, listas, cobertura, Nodup, dedup y los preliminares (O)–(D) del Capítulo 12).
`scripts/import-thesis-definitions.mjs /ruta/tesis-mate <commit> /ruta/lean_execution`
recorta cada fragmento verbatim de `thesis-proofs.json` (por entorno y `\label`, por
título o entre dos cadenas literales) y toma la declaración Lean anclada del módulo
fijado (`sources.json`, o la revisión de `docs/lean-snippets.json` para `Syntax.lean`);
`verify-thesis-definitions.mjs` forma parte del build. Cada entrada tiene su ruta
`/explorador/<route>` (`PaginaDefinicion.astro`): texto de la tesis, Lean, figuras,
y lección; el catálogo y el índice del explorador las listan antes de las pruebas.

## Demostraciones de los capítulos teóricos (7, 8 y 9)

Las demostraciones de los Capítulos 7 (teoría de tipos y cálculo lambda), 8 (cubo-λ) y
9 (lógica proposicional y deducción natural) se publican con la misma estructura. La
tesis no las formaliza (solo los Capítulos 11 y 12 y el Apéndice A); su formalización
Lean es complementaria, posterior a la tesis, y vive en `Thesis/Teoria/` de
`lean_execution`. Sus páginas muestran el código fijado, los estados de prueba reales de
cada teorema, la correspondencia con el texto y los axiomas, y enlazan cada párrafo de
la demostración escrita con las líneas de Lean que lo realizan.

- `src/data/explorador/teoria.ts` es el catálogo editorial (`PRUEBAS_TEORIA`): una entrada
  por entorno `demostracion`, con identificador `teoria-<capítulo>-<n>`, ruta, etiqueta
  numerada, sección, resumen, método, lección (`pagina` y `ancla`, o `null`) y la lista «Usa».
- `scripts/import-thesis-theory.mjs` importa de `tesis-mate` el enunciado y la
  demostración verbatim a `src/data/explorador/generated/thesis-theory.json` (bloques con
  el mismo formato que las demás páginas, incluidas las derivaciones de banderas
  `.banderas`), y su verificador contrasta ese archivo con el catálogo y los hashes de
  origen. El JSON no se edita a mano.
- `PaginaPruebaTeoria.astro` es la página (estática, sin isla React): enunciado,
  demostración junto al panel Lean, y debajo la correspondencia con la tesis, los axiomas
  y el contexto (método, sección, «Usa», lección y fuentes). La página se desplaza entera;
  lo ancho se desplaza dentro de su bloque. `[id].astro` la enruta por `PruebaTeoria.route`.
- `menu.ts` añade los capítulos 7–9 a `CHAPTERS` (campo `theory`) y al orden de lectura
  (7, 8, 9, 11, 12, A). El catálogo y el índice del explorador las listan como «Demostraciones ·
  con Lean complementario» (véase «Catálogo e índice del explorador»). `CabeceraExplorador`
  omite el mapa de dependencias con `formalizado={false}`.
- `src/data/explorador/teoria-lean.ts` es el catálogo editorial de la formalización: por
  demostración, el módulo, las declaraciones (principal, pasos, definiciones), la fidelidad
  del enunciado, las diferencias con la tesis y cómo sigue la prueba en papel.
- `node scripts/import-theory-lean.mjs /ruta/lean_execution <commitFuentes> <commitArtefacto>`
  recorta el código de cada declaración en `<commitFuentes>`, ejecuta `#print axioms` en
  ese checkout (que debe tener esas fuentes y `lake build Thesis.Teoria` hecho) y toma los
  estados de prueba de `artifacts/explorer/theory.json` en `<commitArtefacto>` (lo genera
  `make proof-explorer-theory` en `lean_execution`; debe fijar las mismas fuentes). Todo
  queda en `generated/theory-lean.json`. La importación falla si aparece un axioma fuera
  de los tres estándar o si el artefacto describe otra revisión de un teorema.
  `scripts/verify-theory-lean.mjs` comprueba el archivo sin red en el build, y con
  `--remote` contrasta cada recorte y cada estado con el repositorio público.
- `DeclaracionesLean.tsx` es la isla que muestra cada declaración: las líneas que
  corresponden a un paso se pueden pulsar y bajo el código se lee el estado antes y
  después. Las pruebas en modo término tienen un único paso (`kind: "term"`) con el
  contexto y el tipo esperado del cuerpo.
- `src/data/explorador/enlaces-teoria/` enlaza cada párrafo de la demostración escrita con
  un rango de líneas de una declaración Lean (`EnlaceTeoria` en `tipos.ts`; un archivo por
  grupo de capítulos, reunidos en `index.ts`). `node scripts/mostrar-teoria.mjs teoria-7-0`
  lista los bloques con su índice y el código con sus líneas para redactarlos. La página
  marca los párrafos enlazados; al pulsar uno emite `teoria:bloque` y la isla resalta sus
  líneas y elige el paso, y al elegir un paso la isla emite `teoria:paso` y la página
  resalta el párrafo. Son juicios editoriales: `tests/explorador-teoria.test.ts` solo
  comprueba que bloques y líneas existen.
- `<EnlaceExplorador id="teoria-…" />` enlaza desde la lección. `tests/explorador-teoria.test.ts` comprueba la correspondencia
  entre catálogo y JSON, la unicidad de rutas y el orden de lectura.

## Figuras

Cada resultado tiene figuras SVG generadas en el servidor (`src/components/figuras/`),
con texto Unicode y variables CSS para ambos temas. `FigurasDelResultado.astro` es el
registro por identificador (definiciones `def:*` y pruebas del explorador); las
lecciones lo invocan junto a cada enunciado y `PaginaExplorador.astro` lo muestra bajo
el explorador. La estructura de cada demostración («A probar», método, partes o casos,
reglas (R1)–(R17), ∴) está transcrita en `src/data/figuras/estructuras.ts` y los
grafos de dependencias (Figuras 11.1, 12.1, A.1 y el mapa global) en
`src/data/figuras/dependencias.ts`. Las figuras se derivan de la demostración de la
tesis; no añaden pasos que la tesis no dé. La tabla de reglas de la Nota 11.2 vive en
`src/data/reglas.ts` y se publica en `/reglas`.

`restantes.ts` contiene las explicaciones y rangos revisados de los módulos
originales. Cada transición debe corresponder a exactamente un bloque escrito;
ningún bloque puede carecer de estados. Vitest comprueba esta cobertura, todas
las fórmulas KaTeX y la igualdad entre catálogo editorial y catálogo exportado.
Los rangos están ligados a módulos inmutables mediante los hashes de fuentes.

Los estados de las tácticas hoja conservan las subdemostraciones locales: al
cerrar una de ellas, el siguiente estado puede volver al contexto exterior con
el resultado ya incorporado. Un cierre local no significa que todo el teorema
haya terminado. No se interpolan estados entre tácticas.

Cada ruta entrega únicamente los estados del resultado seleccionado. El índice del
explorador cambia de ruta; los enlaces antiguos por fragmento siguen redirigiendo al
resultado correspondiente. Las pruebas de la tesis y los módulos Lean originales no se editaron.

## Dependencias

La revisión inicial de `npm audit` detectó avisos heredados en Astro 5 y su cadena
de herramientas, algunos con correcciones que requieren versiones mayores. Esta
entrega conserva el stack acordado y añade pruebas; no declara esos avisos
resueltos ni aplica automáticamente `npm audit fix --force`. El sitio se publica
como archivos estáticos, sin servidor de ejecución ni entrada de código remoto.
Una actualización mayor de dependencias requiere una revisión separada.
