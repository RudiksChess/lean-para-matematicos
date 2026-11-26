# Historial de cambios

Este proyecto sigue [Versionado Semántico](https://semver.org/lang/es/).

## [Sin publicar]

### Añade

- Página `/quicksort`: laboratorio que reproduce una ejecución del quicksort de la tesis
  decisión por decisión (pivote, comparaciones, partición, llamadas y concatenación), con la
  línea de la definición de Lean que realiza cada paso y las tres garantías comprobadas en el
  ejemplo. Incluye una sección de límites: costo, pivote, memoria, estabilidad, tipo de los
  datos y alcance de «verificado», con un contador de comparaciones.

### Cambia

- Rediseño de la interfaz: sistema de diseño con fichas de color y tipografía en
  `src/styles/global.css`, nueva paleta (papel cálido, azul ultramar y un color por tipo de
  bloque matemático), tipografías Source Serif 4 e Inter servidas desde el propio sitio.
- Tema claro y oscuro con conmutador; por defecto sigue la preferencia del sistema.
- Cabecera fija con la navegación agrupada (aprender, consulta, origen) y menú móvil.
- Lecciones con barra lateral del módulo, migas, índice «En esta página», tiempo de lectura y
  navegación anterior/siguiente; portada, ruta, índices de módulo y páginas de consulta nuevas.
- Glosario en orden alfabético con buscador.
- Revisión editorial de claridad de las 52 lecciones (términos definidos en su primer uso,
  motivación antes de las definiciones, puentes entre páginas).
- El explorador incluye las 16 demostraciones de los capítulos 7, 8 y 9 de la tesis, con su
  formalización Lean complementaria (`Thesis/Teoria/` de `lean_execution`): código fijado,
  axiomas tal como los imprime Lean y diferencias con el enunciado de la tesis.
- Las páginas de los capítulos 7, 8 y 9 muestran los estados de prueba reales de cada
  teorema, paso a paso. El Lema 7.23 se muestra en su versión fiel a la tesis (sustitución
  que evita la captura, módulo α).
- La numeración del capítulo 9 en las lecciones coincide con la de la tesis; se añaden la
  Nota 9.5 y la Proposición 9.6.
- En los capítulos 7, 8 y 9, cada párrafo de la demostración escrita se enlaza con las
  líneas de Lean que lo realizan, en los dos sentidos.
- Pruebas con cajas cerradas (estilo de la tesis) para las Proposiciones 9.6 y 9.9 de la
  lección; títulos de las Notas 9.2 y 9.23 como en la tesis; el índice «En esta página»
  compone las fórmulas de los encabezados.
- Menús: el encabezado ofrece «Aprender» con todos los módulos, un buscador de todo el
  sitio (`/` o ⌘K) y menús que se abren al pasar el ratón y se recorren con el teclado.
- `/explorador` es un catálogo de sus 60 páginas con filtro; cada página del explorador
  tiene un único índice con filtro que navega en la misma pestaña, y migas de pan.
- «Símbolos y notación» pasa de una tabla a una guía: los cuatro usos del torniquete y cómo
  se relacionan, los dos niveles lógicos, contextos, cálculo lambda, tipos y listas, con
  lectura, ejemplo, confusiones frecuentes, nombre en Lean y enlace a cada definición.

## [0.1.0] - 2026-08-12

Primera versión pública completa de la guía.

### Incluye

- Ruta pedagógica de nueve niveles, desde la introducción a Lean hasta los módulos expertos.
- Formalización explicada del teorema de completitud para deducción natural proposicional.
- Demostración de la corrección de Quicksort mediante permutación y ordenamiento.
- Laboratorios interactivos de cálculo lambda, lógica, Lean y listas.
- Glosario, lista de símbolos, referencias y trazabilidad con la tesis.
- Sincronización con las pruebas condensadas y las explicaciones ampliadas de `tesis-mate`.
- Título oficial y metadatos actualizados de la tesis.

[0.1.0]: https://github.com/RudiksChess/lean-para-matematicos/releases/tag/v0.1.0
