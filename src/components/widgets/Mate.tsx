/** Render KaTeX dentro de widgets React (cliente). */
import katex from 'katex';

export function Mate({ tex, bloque = false }: { tex: string; bloque?: boolean }) {
  const html = katex.renderToString(tex, {
    throwOnError: false,
    strict: false,
    displayMode: bloque,
  });
  // eslint-disable-next-line react/no-danger
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}
