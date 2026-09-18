# Correspondencia con la demostración matemática

La columna escrita conserva los párrafos y las fórmulas editoriales originales.
No se generan explicaciones de tácticas ni fichas técnicas. La Guía de Lean
contiene las explicaciones del lenguaje; el panel de metas, los estados reales.

Cada instrucción seleccionable apunta al enunciado, al método o al fragmento
matemático que justifica. Una fórmula se resalta individualmente cuando su
correspondencia está identificada. Varias tácticas pueden compartir una misma
expresión, sin duplicar el texto. Los pasajes de varias fórmulas se mantienen
íntegros si no se ha establecido un vínculo más fino; no se adivina una fórmula.

Se conservan las 412 transiciones originales y sus enlaces, más los 50 bloques
con estados reales antes y después de ejecutarse completos. Las estructuras
sintácticas no reciben estados inventados. En `have h := by simp`, la línea
selecciona el resultado; la navegación conserva también la táctica interior.

`math-targets.ts` contiene solo referencias al contenido existente. Las pruebas
comprueban que los destinos e índices de fórmula existen. La presentación no
modifica las fuentes, las demostraciones ni los estados exportados.
