# Correspondencia por instrucción

El texto matemático por caso se conserva. Dentro de cada caso, cada instrucción
tiene una ficha seleccionable propia: acción, referencias al contexto, término
justificativo cuando corresponde y resultado o metas pendientes. Los nombres y
tipos se toman literalmente de Lean, sin traducir ni reconstruir estados.

Se distinguen tres clases de selección:

- `tactic`: una de las 412 transiciones originales. Sus identificadores y
  estados se conservan, incluidos los enlaces compartidos anteriormente.
- `block`: instantáneas reales antes y después de ejecutar un bloque completo
  (por ejemplo, `have h : P := by …`). No representan el estado inmediatamente
  posterior a leer su encabezado. Las instrucciones internas conservan fichas
  separadas. Hay 50 bloques adicionales en esta exportación.
- `syntax`: firmas, patrones de casos y anotaciones de terminación. Su
  explicación procede del código original; no se presentan estados inventados.

Al pulsar una línea se selecciona la instrucción más específica. En
`have h := by simp`, el clic en la línea selecciona la declaración; `simp`
mantiene su ficha y su enlace propios para examinar su transición. La ficha
escrita también permite volver a la instrucción. Los comentarios no son
inferencias y no reciben estados.

La explicación puntual es una lectura técnica de la instrucción; no sustituye
la argumentación matemática ni la bibliografía del caso. Las referencias al
contexto se identifican por nombres presentes en el código, no por una supuesta
traza de dependencias del núcleo. La interfaz no afirma que esa lista sea una
auditoría exhaustiva de dependencias axiomáticas o de lemas transitivos.

Comprobaciones: cobertura de todas las líneas no comentadas en las 27 pruebas,
selección propia de cada `have` y `let`, igualdad de los estados con la
exportación, separación de bloques anidados y mantenimiento de identificadores.
El contrato valida los bloques con los mismos requisitos que las transiciones:
fuente original, rangos, hipótesis y metas. El exportador de `lean_execution`
debe reproducir el artefacto con `--check` antes de actualizar las fuentes fijadas.
