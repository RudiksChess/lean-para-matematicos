/**
 * Sustitución M[x := N] evitando captura, EXACTAMENTE según la Definición de
 * la tesis (con la condición corregida z ∉ FV(N) ∪ {x}):
 *
 *   (1a) x[x := N] ≡ N
 *   (1b) y[x := N] ≡ y                                  si x ≢ y
 *   (2)  (P Q)[x := N] ≡ (P[x := N]) (Q[x := N])
 *   (3)  (λy. P)[x := N] ≡ λz. (P^{y→z}[x := N])        con z ∉ FV(N) ∪ {x}
 *
 * Cada renombramiento forzado se REGISTRA para que el widget muestre la
 * advertencia α («y ↦ y₁ porque y ∈ FV(N)»).
 */
import {
  type Termino,
  abs,
  app,
  nombreFresco,
  todasLasVariables,
  v,
  variablesLibres,
} from './terminos';

export interface Renombramiento {
  de: string;
  a: string;
  motivo: 'captura' | 'coincide-con-x';
}

export interface ResultadoSustitucion {
  resultado: Termino;
  renombramientos: Renombramiento[];
}

/** Renombramiento M^{y→z} de la variable de enlace en un solo nivel. */
function renombrar(cuerpo: Termino, de: string, a: string): Termino {
  function r(m: Termino): Termino {
    switch (m.tipo) {
      case 'var':
        return m.nombre === de ? v(a) : m;
      case 'app':
        return app(r(m.funcion), r(m.argumento));
      case 'abs':
        // Una λ interior que re-liga `de` corta el alcance del renombre.
        return m.parametro === de ? m : abs(m.parametro, r(m.cuerpo));
    }
  }
  return r(cuerpo);
}

export function sustituir(m: Termino, x: string, n: Termino): ResultadoSustitucion {
  const renombramientos: Renombramiento[] = [];
  const fvN = variablesLibres(n);

  function s(t: Termino): Termino {
    switch (t.tipo) {
      case 'var':
        return t.nombre === x ? n : t; // (1a) / (1b)
      case 'app':
        return app(s(t.funcion), s(t.argumento)); // (2)
      case 'abs': {
        // (3) con sus dos casos triviales:
        if (t.parametro === x) {
          // x queda ligada: la sustitución no entra.
          return t;
        }
        const fvCuerpo = variablesLibres(t.cuerpo);
        if (t.parametro !== x && fvN.has(t.parametro) && fvCuerpo.has(x)) {
          // Captura inminente: y ∈ FV(N) y hay x libre que sustituir.
          const usadas = new Set<string>([
            ...fvN,
            ...todasLasVariables(t.cuerpo),
            x,
          ]);
          const z = nombreFresco(t.parametro, usadas);
          renombramientos.push({ de: t.parametro, a: z, motivo: 'captura' });
          return abs(z, s(renombrar(t.cuerpo, t.parametro, z)));
        }
        return abs(t.parametro, s(t.cuerpo));
      }
    }
  }

  return { resultado: s(m), renombramientos };
}
