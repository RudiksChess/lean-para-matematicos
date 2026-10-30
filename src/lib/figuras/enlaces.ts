/**
 * Destino de las fichas que citan las figuras de estructura: «Lema 11.9»,
 * «Def. 12.4», «(L)», «(F)», «(†)», «Parte 1»… Cada ficha enlaza a la página del
 * explorador del resultado, a la definición o a la sección de notación donde
 * la tesis la introduce; así (L) o (F) nunca quedan sin definir.
 */
import { PILOTOS } from '../../data/explorador/pilotos';
import { pruebaVisible } from '../../data/explorador/visibilidad';
import { DEFINICIONES } from '../../data/explorador/definiciones';

const ETIQUETAS: Record<string, string> = {
  '(O)': '/modulos/08-quicksort/01-especificacion#nota-orden-lineal',
  '(L)': '/modulos/08-quicksort/01-especificacion#nota-listas-qs',
  '(C)': '/modulos/08-quicksort/01-especificacion#nota-listas-qs',
  '(P)': '/modulos/08-quicksort/01-especificacion#nota-pairwise',
  '(F)': '/modulos/08-quicksort/01-especificacion#nota-filtro',
  '(F∈)': '/modulos/08-quicksort/01-especificacion#nota-filtro',
  '(D)': '/modulos/08-quicksort/01-especificacion#nota-filtro',
  '(†)': '/explorador/pares-constructor',
  '(∗)': '/explorador/pares-concatenacion',
  '(⇒⇐)': '/reglas#R10',
};

/** Número de un resultado o definición («11.9», «A.3», «12.4») tal como aparece en su etiqueta. */
const numero = (texto: string) => texto.match(/\b(?:\d+|A)\.\d+\b/)?.[0];

const porNumero = new Map<string, string>();
for (const d of DEFINICIONES) { const n = numero(d.label); if (n) porNumero.set(n, `/explorador/${d.route}`); }
for (const p of PILOTOS.filter(pruebaVisible)) { const n = numero(p.thesis.label); if (n && !porNumero.has(n)) porNumero.set(n, `/explorador/${p.route}`); }

/** Enlace de una ficha de figura, o undefined si la ficha es solo texto («Parte 1», «HI»). */
export function enlaceDeFicha(texto: string): string | undefined {
  if (ETIQUETAS[texto]) return ETIQUETAS[texto];
  if (/^\(R\d+\)$/.test(texto)) return `/reglas#${texto.slice(1, -1)}`;
  const n = numero(texto);
  return n ? porNumero.get(n) : undefined;
}

/** Explicación breve de las etiquetas de notación, para el título de la ficha y la página de símbolos. */
export const ETIQUETAS_NOTACION: { tag: string; significado: string; href: string }[] = [
  { tag: '(O)', significado: 'Orden estricto asociado al orden lineal: a < b ⟺ a ≤ b ∧ a ≠ b, a < b ⇒ a ≤ b, ¬(b ≤ a) ⟺ a < b.', href: ETIQUETAS['(O)'] },
  { tag: '(L)', significado: 'Operaciones de listas: longitud, concatenación y pertenencia a [], a :: r y ℓ₁ ++ ℓ₂.', href: ETIQUETAS['(L)'] },
  { tag: '(C)', significado: 'cuenta(a, ℓ): número de apariciones de a en ℓ, por recursión.', href: ETIQUETAS['(C)'] },
  { tag: '(P)', significado: 'PorPares R: PorPares R [] ⟺ ⊤ y PorPares R (a :: r) ⟺ (∀x ∈ r, R a x) ∧ PorPares R r.', href: ETIQUETAS['(P)'] },
  { tag: '(F)', significado: 'filtrar(q): conserva a cuando q(a) = V y lo descarta cuando q(a) = F.', href: ETIQUETAS['(F)'] },
  { tag: '(F∈)', significado: 'x ∈ filtrar(q)(ℓ) ⟺ x ∈ ℓ ∧ q(x) = V.', href: ETIQUETAS['(F∈)'] },
  { tag: '(D)', significado: 'decidir(P) = V ⟺ P y decidir(P) = F ⟺ ¬P, para P decidible.', href: ETIQUETAS['(D)'] },
  { tag: '(†)', significado: 'Parte 1 del Lema 12.10: PorPares R (a :: ℓ) ⟺ (∀b ∈ ℓ, R a b) ∧ PorPares R ℓ.', href: ETIQUETAS['(†)'] },
  { tag: '(∗)', significado: 'Las dos equivalencias auxiliares H(r ++ ℓ₂) ⟺ H(r) ∧ H(ℓ₂) y C(a :: r, ℓ₂) ⟺ H(ℓ₂) ∧ C(r, ℓ₂) del Lema 12.10.', href: ETIQUETAS['(∗)'] },
  { tag: '(⇒⇐)', significado: 'Contradicción: se tienen P y ¬P; la eliminación de negación (R10) da Falso.', href: ETIQUETAS['(⇒⇐)'] },
];
