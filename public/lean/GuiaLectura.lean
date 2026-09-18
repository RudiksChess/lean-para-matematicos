import Mathlib

namespace GuiaLectura

-- La implicación se aplica a una prueba de su premisa.
theorem encadenar (P Q R : Prop)
    (hPQ : P → Q) (hQR : Q → R) : P → R := by
  intro hP
  have hQ : Q := hPQ hP
  exact hQR hQ

-- La misma conclusión, con un bloque local de tácticas.
example (P Q R : Prop) (hPQ : P → Q) (hQR : Q → R) : P → R := by
  intro hP
  have hQ : Q := by
    apply hPQ
    exact hP
  exact hQR hQ

-- Una definición local conserva su valor para la reducción.
example (n : Nat) : n + 1 = Nat.succ n := by
  let siguiente := n + 1
  have h : siguiente = Nat.succ n := by rfl
  exact h

-- Descomposición e introducción de una conjunción.
example (P Q : Prop) : P ∧ Q → Q ∧ P := by
  rintro ⟨hP, hQ⟩
  constructor
  · exact hQ
  · exact hP

-- Reescritura y cierre por reflexividad.
example (a b c : Nat) (h : a = b) (hBC : b = c) : a = c := by
  rw [h]
  exact hBC

-- Las dos direcciones de una equivalencia.
example (P Q : Prop) (h : P ↔ Q) (hP : P) : Q := by
  exact h.mp hP

-- La hipótesis inductiva corresponde a la cola.
example {α : Type} (lista : List α) : lista ++ [] = lista := by
  induction lista with
  | nil => rfl
  | cons cabeza cola hipInd =>
    change cabeza :: (cola ++ []) = cabeza :: cola
    rw [hipInd]

end GuiaLectura
