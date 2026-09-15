/** Port directo de simbolos.tex de la tesis. `tex` se renderiza con KaTeX. */
export interface Simbolo {
  tex: string;
  significado: string;
}

export const SIMBOLOS: Simbolo[] = [
  { tex: '\\Gamma \\vdash \\varphi', significado: 'Derivabilidad sintáctica: φ se demuestra a partir del contexto Γ.' },
  { tex: '\\Gamma \\vDash \\varphi', significado: 'Consecuencia semántica: toda valuación que satisface Γ satisface φ.' },
  { tex: '\\Gamma \\vdash_{\\mathrm{ND}} \\varphi', significado: 'Derivabilidad en el cálculo de deducción natural formalizado en Lean.' },
  { tex: '\\neg,\\ \\rightarrow', significado: 'Negación e implicación (el fragmento {¬, →} usado en la formalización).' },
  { tex: '\\wedge,\\ \\vee', significado: 'Conjunción y disyunción.' },
  { tex: '\\bot', significado: 'Falso; la contradicción.' },
  { tex: '\\Gamma', significado: 'Contexto de hipótesis. En sistemas de tipos es una secuencia de declaraciones; en ND, un conjunto de fórmulas, no necesariamente finito.' },
  { tex: '\\varphi,\\ \\psi,\\ \\chi', significado: 'Fórmulas proposicionales.' },
  { tex: 'v', significado: 'Valuación: asignación de verdad a las variables proposicionales.' },
  { tex: '\\mathrm{Taut}(\\varphi)', significado: 'φ es una tautología (verdadera bajo toda valuación).' },
  { tex: '\\lambda x.\\,t', significado: 'Abstracción lambda (función que liga la variable x).' },
  { tex: '\\Lambda \\alpha.\\,t', significado: 'Abstracción de tipo (polimorfismo, sistema λ2).' },
  { tex: '\\Pi x{:}A.\\,B \\ \\text{ó}\\ (x{:}A)\\,B', significado: 'Producto dependiente; generaliza A → B cuando B depende de x.' },
  { tex: '\\Sigma x{:}A.\\,B', significado: 'Suma dependiente (par dependiente).' },
  { tex: '*,\\ \\square', significado: 'Sorts del cubo-λ (tipos y kinds).' },
  { tex: '\\mathrm{Prop},\\ \\mathrm{Type}_u', significado: 'Proposiciones y universos de datos en Lean. En la notación de Coq también aparece el universo Set.' },
  { tex: '\\longrightarrow_{\\beta},\\ \\longrightarrow_{\\iota}', significado: 'Reducción β (aplicación) y ι (cómputo del recursor).' },
  { tex: '\\equiv', significado: 'Identidad sintáctica, módulo α desde la convención previa a la sustitución; en reglas de tipos, igualdad definicional según el cálculo indicado.' },
  { tex: '=_\\alpha,\\ =_\\beta', significado: 'Equivalencia por renombramiento de variables ligadas y convertibilidad β, respectivamente.' },
  { tex: '\\mathrm{RAA}', significado: 'Reducción al absurdo clásica: descarga de ¬A tras derivar ⊥, para concluir A.' },
  { tex: '\\mathrm{DNE},\\ \\mathrm{DNI}', significado: 'Eliminación e introducción de doble negación. El subíndice distingue el nivel objeto del metanivel.' },
  { tex: '\\vec{x}', significado: 'Secuencia finita (notación vectorial) de variables o términos.' },
  { tex: '\\mathrm{qs}', significado: 'La función quicksort.' },
  { tex: '\\mathrm{Perm}(xs, ys)', significado: 'ys es una permutación de xs.' },
  { tex: '\\mathrm{Ordenada}(xs)', significado: 'La lista xs está ordenada de forma no decreciente.' },
  { tex: '|xs|', significado: 'Longitud de la lista xs.' },
  { tex: 'x :: xs,\\ \\ xs \\mathbin{+\\!\\!+} ys', significado: 'Constructor «cons» y concatenación de listas.' },
];
