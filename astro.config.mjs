// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import expressiveCode from 'astro-expressive-code';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://lean-para-matematicos.vercel.app',
  output: 'static',
  integrations: [
    react(),
    // expressiveCode DEBE ir antes de mdx()
    expressiveCode({
      themes: ['github-light', 'github-dark'],
      styleOverrides: {
        codeFontFamily: "'JuliaMono', ui-monospace, monospace",
        codeFontSize: '0.875rem',
        borderRadius: '0.625rem',
      },
      // El tema lo fija [data-theme] en <html> (véase Base.astro), no la preferencia del sistema.
      useDarkModeMediaQuery: false,
      themeCssSelector: (theme) => `[data-theme='${theme.type}']`,
      styleOverrides: undefined,
    }),
    mdx(),
    // La consola oculta (/terminal) no se anuncia en el mapa del sitio.
    sitemap({ filter: (pagina) => !pagina.includes('/terminal') }),
  ],
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [[rehypeKatex, { strict: false, trust: true, macros: { '\\Provnd': '\\vdash_{\\mathrm{ND}}' } }]],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
