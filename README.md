# Lean para matemáticos — de cero a experto

Guía web interactiva (en español) sobre la matemática detrás del asistente de pruebas
**Lean 4**, adaptada de la tesis de licenciatura en Matemática Aplicada
*«Verificación formal del teorema de completitud para la deducción natural en el cálculo
proposicional de primer orden y verificación del algoritmo Quicksort mediante Lean»*, de
Rudik Roberto Rompich Cotzojay (Universidad del Valle de Guatemala, 2026).

- **Público:** matemáticos sin experiencia previa en Lean ni en ciencias de la computación.
- **Contrato:** rigor completo — cada paso justificado; la numeración de definiciones y
  teoremas coincide con la de la tesis.
- **Interactividad:** widgets matemáticos (β-reducción paso a paso, tablas de verdad,
  derivaciones de deducción natural) cuyos motores siguen las definiciones exactas del texto
  y están verificados con pruebas automatizadas.

El desarrollo Lean verificado que la tesis presenta vive en
[RudiksChess/lean_execution](https://github.com/RudiksChess/lean_execution).

## Desarrollo

```bash
npm install
npm run dev        # servidor local
npm run build      # tests + verificación de referencias + build estático
npm test           # vitest (motores de λ-cálculo y lógica)
```

Stack: Astro 5 + React (islas) + MDX, KaTeX en build, Tailwind 4, Expressive Code (Shiki).
100 % estático; se despliega en Vercel sin configuración.
