# Lean para matemáticos

Guía web interactiva y en español para aprender la matemática que sostiene a **Lean 4**, desde
el cálculo lambda y la teoría de tipos hasta dos desarrollos verificados: el teorema de
completitud y la corrección de Quicksort.

## Enlaces principales

| Recurso | Enlace |
| --- | --- |
| Sitio web | [lean-para-matematicos.vercel.app](https://lean-para-matematicos.vercel.app) |
| Documentación y ruta de aprendizaje | [Ver los nueve niveles](https://lean-para-matematicos.vercel.app/ruta) |
| Tesis y datos del trabajo | [Sobre la tesis](https://lean-para-matematicos.vercel.app/sobre-la-tesis) |
| Código Lean verificado | [RudiksChess/lean_execution](https://github.com/RudiksChess/lean_execution) |
| Versiones publicadas | [Releases](https://github.com/RudiksChess/lean-para-matematicos/releases) |

## Qué contiene

- Una ruta de cero a experto que no presupone experiencia con Lean ni con ciencias de la
  computación.
- Explicaciones paralelas de la matemática y su realización en Lean 4.
- Módulos sobre cálculo lambda, tipos simples, deducción natural, Curry–Howard, el cubo lambda y
  el Cálculo de Construcciones Inductivas.
- Las pruebas completas de completitud para deducción natural proposicional y de corrección de
  Quicksort.
- Laboratorios interactivos para reducción β, tablas de verdad, árboles de tipado, deducción
  natural, Kalmár, Lean y Quicksort.
- Referencias cruzadas verificadas automáticamente entre definiciones, lemas y teoremas.
- Las demostraciones de los capítulos teóricos (7, 8 y 9) con su formalización Lean
  complementaria: código fijado, axiomas y diferencias con el texto de la tesis.
- Un [explorador de pruebas](https://lean-para-matematicos.vercel.app/explorador) para
  los resultados de los capítulos 11 y 12: argumento escrito, código original y estados
  extraídos de Lean, con enlaces por paso, menú numerado y navegación por subdemostraciones.

El explorador muestra estados precalculados; no ejecuta Lean en el navegador. Los laboratorios
son simulaciones educativas independientes y se identifican como tales.

La guía conserva la numeración de la tesis para que cada resultado pueda contrastarse con el
documento original.

## Tesis de origen

Este proyecto adapta la tesis de licenciatura en Matemática Aplicada:

> **Verificación formal del teorema de completitud para la deducción natural en el cálculo
> proposicional y verificación del algoritmo Quicksort mediante Lean**

- **Autor:** Rudik Roberto Rompich Cotzojay
- **Institución:** Universidad del Valle de Guatemala, Facultad de Ciencias y Humanidades
- **Asesor:** MSc. Paulo Mejía Castillo
- **Entrega:** septiembre de 2026

## Desarrollo local

Se necesita una versión vigente de Node.js. Instala exactamente las dependencias fijadas en el
lockfile y levanta el servidor local:

```bash
npm ci
npm run dev
```

Comandos disponibles:

| Comando | Función |
| --- | --- |
| `npm run dev` | Inicia Astro en modo de desarrollo. |
| `npm run build` | Ejecuta las pruebas, verifica referencias y genera el sitio estático. |
| `npm run preview` | Sirve localmente el resultado de producción. |
| `npm run test:run` | Ejecuta una vez la suite de Vitest. |
| `npm test` | Ejecuta Vitest en modo interactivo. |
| `npm run check` | Comprueba Astro y TypeScript. |
| `npm run test:e2e` | Comprueba escritorio y móvil con Playwright (requiere Chromium). |
| `npm run explorer:verify` | Valida estados, fuentes fijadas y correspondencias editoriales. |

## Estructura del repositorio

```text
src/content/modulos/   lecciones en MDX
src/components/        bloques matemáticos y laboratorios interactivos
src/lib/               motores de cálculo lambda, lógica, Lean y listas
src/data/              ruta, glosario, símbolos y referencias
src/layouts/           cabecera, navegación y pie (Base) y plantilla de lección (Modulo)
src/styles/            sistema de diseño: fichas de color y tipografía (global.css), piezas
                       del sitio (sitio.css), bloques matemáticos, figuras y explorador
src/pages/             páginas y rutas de Astro
tests/                 pruebas automatizadas de los motores
scripts/               verificación de referencias internas
```

## Verificación y despliegue

`npm run build` constituye la comprobación integral del repositorio: ejecuta Vitest, revisa la
integridad de las referencias internas y construye todas las páginas estáticas con Astro. El mismo
comando se ejecuta en GitHub Actions para cada pull request y cada cambio en `main`.

CI comprueba además las fuentes Lean públicas fijadas y la navegación en Chromium.
Los artefactos se generan en `lean_execution`, no durante el despliegue de Vercel.
El procedimiento de actualización y publicación está en
[docs/explorer-development.md](docs/explorer-development.md); la auditoría de las 52 lecciones,
en [docs/content-audit.md](docs/content-audit.md).

El sitio se despliega en Vercel desde `main`. La URL canónica está configurada en
[`astro.config.mjs`](astro.config.mjs).

## Tecnología

Astro 5, React 19, MDX, KaTeX, Tailwind CSS 4, Expressive Code, TypeScript y Vitest.
