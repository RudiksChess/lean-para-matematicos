/** Port directo de simbolos.tex de la tesis. `tex` se renderiza con KaTeX. */
export interface Simbolo {
  tex: string;
  significado: string;
  /** Página del sitio donde se define o se usa. */
  href?: string;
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
  { tex: '\\text{(R1)–(R17)}', significado: 'Las reglas de la lógica de Lean con que la tesis escribe sus demostraciones (Nota 11.2).', href: '/reglas' },
  { tex: '\\text{(O)}', significado: 'Orden estricto asociado al orden lineal: a < b ⟺ a ≤ b ∧ a ≠ b; ¬(b ≤ a) ⟺ a < b (Capítulo 12).', href: '/modulos/08-quicksort/01-especificacion#nota-orden-lineal' },
  { tex: '\\text{(L)}', significado: 'Operaciones de listas: longitud, concatenación y pertenencia a [], a :: r y ℓ₁ ++ ℓ₂ (Capítulo 12).', href: '/modulos/08-quicksort/01-especificacion#nota-listas-qs' },
  { tex: '\\text{(C)}', significado: 'cuenta(a, ℓ): número de apariciones de a en ℓ, con el que se define la permutación.', href: '/modulos/08-quicksort/01-especificacion#nota-listas-qs' },
  { tex: '\\text{(P)}', significado: 'PorPares R: la lista vacía cumple, y a :: r cumple si a está relacionado con toda la cola y la cola cumple.', href: '/modulos/08-quicksort/01-especificacion#nota-pairwise' },
  { tex: '\\text{(F)},\\ \\text{(}F_{\\in}\\text{)}', significado: 'El filtro recursivo filtrar(q) y su caracterización por pertenencia: x ∈ filtrar(q)(ℓ) ⟺ x ∈ ℓ ∧ q(x) = V.', href: '/modulos/08-quicksort/01-especificacion#nota-filtro' },
  { tex: '\\text{(D)}', significado: 'decidir(P) = V ⟺ P y decidir(P) = F ⟺ ¬P, para P decidible.', href: '/modulos/08-quicksort/01-especificacion#nota-filtro' },
  { tex: '(\\dagger),\\ (\\ast)', significado: 'Las equivalencias auxiliares del Lema 12.10: la regla cons de PorPares y las de H y C sobre la concatenación.', href: '/explorador/pares-constructor' },
  { tex: '(\\Rightarrow\\mkern-3mu\\Leftarrow)', significado: 'Contradicción: se tienen P y ¬P, y la eliminación de negación (R10) da Falso.', href: '/reglas#R10' },
  { tex: '\\text{A probar},\\ \\therefore', significado: 'Apertura y cierre de cada demostración o parte de la tesis: la afirmación que se prueba y su conclusión (Nota 11.2).', href: '/reglas' },
];
