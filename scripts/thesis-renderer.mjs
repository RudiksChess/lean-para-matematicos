import katex from 'katex';

/** Thesis files whose proofs the explorer shows verbatim: chapters 11, 12 and Appendix A. */
export const THESIS_SOURCE_FILES = [
  'documento/capitulos/4_practica.tex',
  'documento/capitulos/5_practica.tex',
  'documento/capitulos/apendice_correccion.tex',
];

/** Earlier chapters whose proofs are shown verbatim (no Lean): file → thesis chapter number. */
export const THESIS_THEORY_FILES = {
  'documento/capitulos/1_contextohistorico_matematico_2.tex': 7,
  'documento/capitulos/1_contextohistorico_matematico_3.tex': 8,
  'documento/capitulos/2_linkeo.tex': 9,
};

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

/**
 * `options.ligatures` turns the TeX input ligatures `--` and `---` of running text into
 * the dashes LaTeX prints. It is opt-in so that the output already generated for
 * chapters 11, 12 and Appendix A stays byte-identical.
 */
export function renderThesis(tex, refs, links = {}, options = {}) {
  // Inside \begin{flagderiv}[prefix], \ref{x} means \ref{prefix:x}: the package redefines it so.
  let refPrefix = '';
  const resolve = key => { if (!(key in refs)) throw Error(`Unknown thesis reference: ${key}`); return refs[key]; };
  // Inside math, an equation tag such as $F_{\in}$ drops its own dollar signs.
  const mathRef = (command, key) => { const value = resolve(refPrefix + key).replace(/\$/g, ''); return command === 'eqref' ? `(${value})` : value; };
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
        if (['noindent','small','footnotesize','listingsfont','qedhere','clearpage','allowbreak','centering','leavevmode','medskip'].includes(cmd)) continue;
        if (cmd === 'quad') { html += ' '; continue; }
        if (cmd === 'begin' || cmd === 'end') {
          // \begin{em} … \end{em}: the environment form of \em, emphasis over a whole paragraph.
          const [name, end] = group(s, i);
          if (name !== 'em') throw Error(`Unsupported environment in prose: \\${cmd}{${name}}`);
          i = end; html += cmd === 'begin' ? '<em>' : '</em>'; continue;
        }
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
        if (['textbf','emph','textit','texttt','mathrm','ref','eqref','footnote','label','Needspace','paragraph','subsection','subsubsection','texorpdfstring'].includes(cmd)) {
          if (cmd === 'subsubsection' && s[i] === '*') i++;
          const [arg, end] = group(s, i); i = end;
          if (['label','Needspace'].includes(cmd)) continue;
          if (cmd === 'texorpdfstring') { const [, after] = group(s, i); i = after; html += inline(arg); continue; }
          if (['paragraph','subsection','subsubsection'].includes(cmd)) { html += `<strong class="ep-thesis-paragraph">${inline(arg)}</strong> `; continue; }
          if (['ref','eqref'].includes(cmd)) {
            // Tags written as math, e.g. ($F_{\in}$), keep their KaTeX rendering in prose.
            // Known labels become links (new tab): results, definitions, rules and notation tags.
            const key = refPrefix + arg, value = resolve(key);
            const rendered = value.includes('$') ? inline(value) : escape(value);
            const text = cmd === 'eqref' ? `(${rendered})` : rendered;
            html += links[key] ? `<a class="ep-thesis-ref" href="${escape(links[key])}" target="_blank" rel="noopener">${text}</a>` : text; continue;
          }
          if (cmd === 'footnote') { html += `<details class="ep-thesis-footnote"><summary>Nota al pie</summary>${inline(arg)}</details>`; continue; }
          const tag = { textbf:'strong', emph:'em', textit:'em', texttt:'code',mathrm:'span' }[cmd];
          html += `<${tag}>${inline(arg)}</${tag}>`; continue;
        }
        throw Error(`Unsupported prose command: \\${cmd} in ${s.slice(Math.max(0,i-35),i+50)}`);
      }
      if (options.ligatures && s.startsWith('--', i)) { const em = s[i + 2] === '-'; html += em ? '—' : '–'; i += em ? 3 : 2; continue; }
      html += s[i] === '~' ? ' ' : escape(s[i]); i++;
    }
    return html.replace(/\n/g, ' ');
  }
  // The site's flag-derivation markup (src/styles/matematica.css): a three-column table of
  // line label, formula and justification; every open flag or box is a vertical bar.
  const row = (label, formula, reason, bars, flag = false, rules = [false, false, false]) => {
    let cell = flag ? `<span class="bandera-intro">${formula}</span>` : formula;
    for (let n = 0; n < bars; n++) cell = `<span class="bandera-caja">${cell}</span>`;
    const top = n => rules[n] ? ' style="border-top:1.5px solid currentColor"' : '';
    return `<tr><td class="bandera-num"${top(0)}>${label}</td><td${top(1)}>${cell}</td><td class="bandera-razon"${top(2)}>${reason}</td></tr>`;
  };
  const table = rows => `<div class="banderas"><table><tbody>${rows.join('')}</tbody></table></div>`;
  // flagderiv (package flagderiv v0.10): each command is one row «label | formula | comment».
  // \introduce and \assume open a flag, \conclude[n] and \done[n] close n of them; the
  // unstarred commands are numbered (1), (2), …, the starred ones print their first argument.
  function flags(body, prefix) {
    const rows = []; let s = body, open = 0, step = 0;
    const command = /\\(introduce|assume|step|conclude|done|skipsteps)(?![a-zA-Z])/;
    const close = n => { open -= n; if (open < 0) throw Error('flagderiv closes more flags than it opened'); };
    refPrefix = prefix ? `${prefix}:` : '';
    try {
      while ((s = s.trimStart())) {
        const spacing = s.match(/^\\\\(\[[^\]]*\])?/);
        if (spacing) { s = s.slice(spacing[0].length); continue; }
        const m = s.match(/^\\(introduce|assume|step|conclude|done)(?![a-zA-Z])(\*?)(?:\[(\d+)\])?/);
        if (!m) {
          // Text the author wrote between two rows: LaTeX sets it as a row of its own.
          const next = s.search(new RegExp(`\\\\\\\\|${command.source}`));
          const text = s.slice(0, next < 0 ? s.length : next);
          if (!text.trim()) throw Error(`Unsupported flagderiv command: ${s.slice(0, 60)}`);
          s = s.slice(text.length);
          rows.push(`<tr><td colspan="3">${inline(text.trim())}</td></tr>`); continue;
        }
        const [, name, star, count] = m; s = s.slice(m[0].length);
        if (count && !['conclude', 'done'].includes(name)) throw Error(`Unexpected optional argument of \\${name}`);
        if (name === 'done') { if (star) throw Error('Unsupported \\done*'); close(Number(count ?? 1)); continue; }
        const args = [];
        for (let n = 0; n < 3; n++) { s = s.trimStart(); const [arg, end] = group(s, 0); args.push(arg); s = s.slice(end); }
        if (name === 'conclude') close(Number(count ?? 1));
        const label = star ? inline(args[0]) : `(${++step})`;
        const known = star || !args[0] ? undefined : refs[refPrefix + args[0]];
        if (known !== undefined && known !== label) throw Error(`flagderiv numbering differs from main.aux at ${refPrefix}${args[0]}`);
        const opens = name === 'introduce' || name === 'assume';
        // \introduce prefixes its declaration with the package's \introsymb, «var».
        const formula = math(name === 'introduce' ? `\\textbf{var}~${args[1]}` : args[1], false);
        if (opens) open++;
        rows.push(row(label, formula, inline(args[2]), open, opens));
      }
    } finally { refPrefix = ''; }
    return table(rows);
  }
  // tabular{lll} is how the thesis sets Fitch-style proofs: line number, formula, justification.
  // \multicolumn{1}{|l}{…} draws the left edge of a box and \cline{a-b} its top or bottom edge.
  function tabular(body) {
    const [spec, start] = group(body, 0);
    if (spec !== 'lll') throw Error(`Unsupported tabular columns: ${spec}`);
    const rows = [];
    for (let line of body.slice(start).split('\\\\')) {
      const rules = [false, false, false];
      for (;;) {
        line = line.trimStart();
        const rule = line.match(/^\\cline\{(\d)-(\d)\}/);
        if (!rule) break;
        for (let n = Number(rule[1]); n <= Number(rule[2]); n++) { if (n < 1 || n > 3) throw Error('Invalid \\cline'); rules[n - 1] = true; }
        line = line.slice(rule[0].length);
      }
      if (!line.trim()) { if (rules.some(Boolean)) throw Error('Unsupported trailing \\cline'); continue; }
      const cells = line.split('&').map(cell => cell.trim());
      if (cells.length !== 3) throw Error(`Unsupported tabular row: ${line.trim().slice(0, 60)}`);
      let bars = 0;
      const multi = cells[1].match(/^\\multicolumn\{1\}\{(\|?)l\}/);
      if (multi) {
        const [content, end] = group(cells[1], multi[0].length);
        if (cells[1].slice(end).trim()) throw Error('Unsupported \\multicolumn cell');
        cells[1] = content; bars = multi[1] ? 1 : 0;
      }
      rows.push(row(inline(cells[0]), inline(cells[1]), inline(cells[2]), bars, false, rules));
    }
    return table(rows);
  }
  // Each paragraph, display, and list item remains independently selectable.
  const tokens = tex.replace(/(?<!\\)%[^\n]*/g, '').split(/(\\begin\{flagderiv\}[\s\S]*?\\end\{flagderiv\}|\\begin\{tabular\}[\s\S]*?\\end\{tabular\}|\\begin\{align\*\}[\s\S]*?\\end\{align\*\}|\\\[[\s\S]*?\\\]|\\begin\{equation\}[\s\S]*?\\end\{equation\}|\\begin\{prooftree\}[\s\S]*?\\end\{prooftree\}|\\(?:begin|end)\{(?:enumerate|itemize|center)\}|\\item(?:\[[^\]]*\])?|\n\s*\n)/g);
  const blocks = []; let listDepth = 0, counter = [], pendingItem = false;
  for (const raw of tokens) {
    if (!raw.trim()) continue;
    if (/^\\begin\{(enumerate|itemize)\}$/.test(raw)) { listDepth++; counter.push(raw.includes('enumerate') ? 0 : -1); continue; }
    if (/^\\end\{(enumerate|itemize)\}$/.test(raw)) { listDepth--; counter.pop(); continue; }
    if (/^\\(begin|end)\{center\}$/.test(raw)) continue;
    if (raw.startsWith('\\item')) { pendingItem = true; if (counter.at(-1) >= 0) counter[counter.length-1]++; continue; }
    const html = raw.startsWith('\\[') ? math(raw.slice(2,-2),true)
      : raw.startsWith('\\begin{equation}') ? math(raw.slice(16,-14).replace(/\\label\{[^}]*\}/g, ''),true)
      : raw.startsWith('\\begin{prooftree}') ? tree(raw.slice(17,-15))
      : raw.startsWith('\\begin{align*}') ? math(raw, true)
      : raw.startsWith('\\begin{tabular}') ? tabular(raw.slice(15,-13))
      : raw.startsWith('\\begin{flagderiv}') ? flags(...(([, prefix = '', body]) => [body, prefix])(raw.match(/^\\begin\{flagderiv\}(?:\[([^\]]*)\])?([\s\S]*)\\end\{flagderiv\}$/)))
      : inline(raw.trim());
    // A paragraph made only of layout commands (\leavevmode before a list) prints nothing.
    if (!html) continue;
    const n=counter.at(-1), enumDepth=counter.filter(c=>c>=0).length;
    const marker = n < 0 ? '•' : enumDepth === 2 ? `(${String.fromCharCode(96+n)})`
      : enumDepth === 3 ? `${['','i','ii','iii','iv','v','vi','vii','viii','ix','x'][n]}.` : `${n}.`;
    blocks.push({ tex: raw.trim(), html, depth: listDepth, marker: pendingItem ? marker : '' });
    pendingItem = false;
  }
  return blocks;
}

/** Chapters 7–9: same renderer, with the dashes LaTeX prints for -- and ---. */
export const renderTheory = (tex, refs, links = {}) => renderThesis(tex, refs, links, { ligatures: true });
