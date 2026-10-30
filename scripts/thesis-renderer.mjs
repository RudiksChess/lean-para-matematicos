import katex from 'katex';

/** Thesis files whose proofs the explorer shows verbatim: chapters 11, 12 and Appendix A. */
export const THESIS_SOURCE_FILES = [
  'documento/capitulos/4_practica.tex',
  'documento/capitulos/5_practica.tex',
  'documento/capitulos/apendice_correccion.tex',
];

const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export const macros = {
  '\\Provnd': '\\vdash_{\\mathrm{ND}}', '\\Not': '\\neg', '\\Imp': '\\rightarrow', '\\Or': '\\vee',
  '\\Falso': '\\bot', '\\Verdadero': '\\top', '\\Sat': '\\models', '\\Prov': '\\vdash',
  '\\sem': '\\llbracket #1\\rrbracket', '\\varempty': '\\varnothing',
  // The thesis writes a contradiction as (⇒⇐); KaTeX has \mkern but not \mspace.
  '\\Contra': '(\\Rightarrow\\mkern-3mu\\Leftarrow)',
  '\\Perm': '\\sim', '\\concat': '\\mathbin{+\\!\\!+}', '\\qs': '\\operatorname{\\mathsf{qsort}}',
  '\\filt': '\\operatorname{\\mathsf{filtrar}}', '\\len': '\\lvert #1\\rvert',
  '\\Sorted': '\\operatorname{\\mathsf{Ordenada}}', '\\Pairwise': '\\operatorname{\\mathsf{PorPares}}',
  '\\Lista': '\\operatorname{\\mathsf{Lista}}', '\\cuenta': '\\operatorname{\\mathsf{cuenta}}',
  '\\decidir': '\\operatorname{\\mathsf{decidir}}', '\\verd': '\\mathsf{V}', '\\fals': '\\mathsf{F}',
  '\\recSim': '\\operatorname{rec}_{\\mathrm{sim}}',
};

export function group(s, start) {
  if (s[start] !== '{') throw Error(`Expected group: ${s.slice(start, start + 60)}`);
  let depth = 1, i = start + 1;
  for (; i < s.length; i++) {
    if (s[i] === '\\') { i++; continue; }
    if (s[i] === '{') depth++;
    if (s[i] === '}') { depth--; if (depth === 0) break; }
  }
  if (depth) throw Error('Unclosed TeX group');
  return [s.slice(start + 1, i), i + 1];
}

export function renderThesis(tex, refs, links = {}) {
  const resolve = key => { if (!(key in refs)) throw Error(`Unknown thesis reference: ${key}`); return refs[key]; };
  // Inside math, an equation tag such as $F_{\in}$ drops its own dollar signs.
  const mathRef = (command, key) => { const value = resolve(key).replace(/\$/g, ''); return command === 'eqref' ? `(${value})` : value; };
  const math = (s, display) => katex.renderToString(s
    .replace(/\\(eqref|ref)\{([^}]+)\}/g, (_, command, key) => mathRef(command, key))
    .replace(/\\qedhere/g, '\\quad\\blacksquare'),
    { displayMode: display, macros, throwOnError: true, strict: false });
  // The only transforms here are TeX presentation commands. No mathematical
  // wording is authored or summarized. Unsupported commands stop the import.
  function tree(s) {
    let stack = [], label = '';
    const clean = t => t.replace(/^\$|\$$/g, '');
    while (s.trim()) {
      s = s.trimStart();
      const m = s.match(/^\\(AXM|UIM|BIM|TIM|RLM|DerivSup)/);
      if (!m) throw Error(`Unsupported proof-tree command: ${s.slice(0, 50)}`);
      let [arg, end] = group(s, m[0].length); s = s.slice(end);
      if (m[1] === 'DerivSup') {
        const [conclusion, next] = group(s, 0); s = s.slice(next);
        stack.push(arg ? `\\begin{gathered}${arg}\\\\${conclusion}\\end{gathered}` : conclusion); continue;
      }
      if (m[1] === 'RLM') { label = arg.includes('$') ? clean(arg) : `\\text{${arg}}`; continue; }
      if (m[1] === 'AXM') { stack.push(clean(arg)); continue; }
      const n = { UIM: 1, BIM: 2, TIM: 3 }[m[1]];
      if (stack.length < n) throw Error('Invalid proof tree');
      stack.push(`\\dfrac{\\displaystyle ${stack.splice(-n).join('\\qquad ')}}{\\displaystyle ${clean(arg)}}${label ? `\\;${label}` : ''}`); label = '';
    }
    if (stack.length !== 1) throw Error('Incomplete proof tree');
    return math(stack[0], true);
  }
  function inline(s) {
    let html = '', i = 0;
    while (i < s.length) {
      if (s[i] === '$') {
        let end = i + 1; while (end < s.length && (s[end] !== '$' || s[end - 1] === '\\')) end++;
        if (end === s.length) throw Error('Unclosed inline math');
        html += math(s.slice(i + 1, end), false); i = end + 1; continue;
      }
      if (s.startsWith('\\(', i)) { const end = s.indexOf('\\)', i); html += math(s.slice(i + 2, end), false); i = end + 2; continue; }
      if (s[i] === '\\') {
        const match = s.slice(i).match(/^\\([a-zA-Z]+|.)/s); const cmd = match[1]; i += match[0].length;
        if (['noindent','small','footnotesize','listingsfont','qedhere','clearpage','allowbreak','centering'].includes(cmd)) continue;
        if (['ldots','dots'].includes(cmd)) { html += '…'; continue; }
        if ([' ', ',', ';', '!'].includes(cmd)) { html += ' '; continue; }
        if (['_','%','&','{','}','#'].includes(cmd)) { html += escape(cmd); continue; }
        if (cmd === "'") { html += s[i++] + '́'; continue; }
        if (cmd === 'cite') {
          let pages = '';
          if (s[i] === '[') { const end=s.indexOf(']',i); pages=s.slice(i+1,end); i=end+1; }
          const [keys,end]=group(s,i); i=end;
          html += `<a href="/referencias">(${keys.split(',').map(key=>escape(resolve('cite:'+key))).join('; ')}${pages ? ', '+inline(pages) : ''})</a>`; continue;
        }
        if (['textbf','emph','textit','texttt','mathrm','ref','eqref','footnote','label','Needspace','paragraph','subsection','texorpdfstring'].includes(cmd)) {
          const [arg, end] = group(s, i); i = end;
          if (['label','Needspace'].includes(cmd)) continue;
          if (cmd === 'texorpdfstring') { const [, after] = group(s, i); i = after; html += inline(arg); continue; }
          if (['paragraph','subsection'].includes(cmd)) { html += `<strong class="ep-thesis-paragraph">${inline(arg)}</strong> `; continue; }
          if (['ref','eqref'].includes(cmd)) {
            // Tags written as math, e.g. ($F_{\in}$), keep their KaTeX rendering in prose.
            // Known labels become links (new tab): results, definitions, rules and notation tags.
            const value = resolve(arg);
            const rendered = value.includes('$') ? inline(value) : escape(value);
            const text = cmd === 'eqref' ? `(${rendered})` : rendered;
            html += links[arg] ? `<a class="ep-thesis-ref" href="${escape(links[arg])}" target="_blank" rel="noopener">${text}</a>` : text; continue;
          }
          if (cmd === 'footnote') { html += `<details class="ep-thesis-footnote"><summary>Nota al pie</summary>${inline(arg)}</details>`; continue; }
          const tag = { textbf:'strong', emph:'em', textit:'em', texttt:'code',mathrm:'span' }[cmd];
          html += `<${tag}>${inline(arg)}</${tag}>`; continue;
        }
        throw Error(`Unsupported prose command: \\${cmd} in ${s.slice(Math.max(0,i-35),i+50)}`);
      }
      html += s[i] === '~' ? ' ' : escape(s[i]); i++;
    }
    return html.replace(/\n/g, ' ');
  }
  // Each paragraph, display, and list item remains independently selectable.
  const tokens = tex.replace(/(?<!\\)%[^\n]*/g, '').split(/(\\\[[\s\S]*?\\\]|\\begin\{equation\}[\s\S]*?\\end\{equation\}|\\begin\{prooftree\}[\s\S]*?\\end\{prooftree\}|\\(?:begin|end)\{(?:enumerate|itemize|center)\}|\\item(?:\[[^\]]*\])?|\n\s*\n)/g);
  const blocks = []; let listDepth = 0, counter = [], pendingItem = false;
  for (const raw of tokens) {
    if (!raw.trim()) continue;
    if (/^\\begin\{(enumerate|itemize)\}$/.test(raw)) { listDepth++; counter.push(raw.includes('enumerate') ? 0 : -1); continue; }
    if (/^\\end\{(enumerate|itemize)\}$/.test(raw)) { listDepth--; counter.pop(); continue; }
    if (/^\\(begin|end)\{center\}$/.test(raw)) continue;
    if (raw.startsWith('\\item')) { pendingItem = true; if (counter.at(-1) >= 0) counter[counter.length-1]++; continue; }
    const html = raw.startsWith('\\[') ? math(raw.slice(2,-2),true)
      : raw.startsWith('\\begin{equation}') ? math(raw.slice(16,-14).replace(/\\label\{[^}]*\}/g, ''),true)
      : raw.startsWith('\\begin{prooftree}') ? tree(raw.slice(17,-15)) : inline(raw.trim());
    const n=counter.at(-1), enumDepth=counter.filter(c=>c>=0).length;
    const marker = n < 0 ? '•' : enumDepth === 2 ? `(${String.fromCharCode(96+n)})`
      : enumDepth === 3 ? `${['','i','ii','iii','iv','v','vi','vii','viii','ix','x'][n]}.` : `${n}.`;
    blocks.push({ tex: raw.trim(), html, depth: listDepth, marker: pendingItem ? marker : '' });
    pendingItem = false;
  }
  return blocks;
}
