/**
 * Parser de términos lambda. Acepta `λ` o `\`, aplicación por yuxtaposición
 * (asociativa a la izquierda), paréntesis y abstracciones multi-variable
 * (λx y. M ≡ λx. λy. M). Variables: letras latinas o griegas, con
 * subíndices opcionales (x1, y₂).
 */
import { type Termino, abs, app, v } from './terminos';

export class ErrorDeParseo extends Error {}

type Token =
  | { t: 'lambda' }
  | { t: 'punto' }
  | { t: 'abre' }
  | { t: 'cierra' }
  | { t: 'var'; nombre: string };

function tokenizar(s: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) {
      i++;
    } else if (c === 'λ' || c === '\\') {
      tokens.push({ t: 'lambda' });
      i++;
    } else if (c === '.') {
      tokens.push({ t: 'punto' });
      i++;
    } else if (c === '(') {
      tokens.push({ t: 'abre' });
      i++;
    } else if (c === ')') {
      tokens.push({ t: 'cierra' });
      i++;
    } else {
      const m = s.slice(i).match(/^[a-zA-Zα-ωΑ-Ω][a-zA-Zα-ωΑ-Ω]*(?:[₀-₉]+|_?\d+|')*/u);
      if (!m) throw new ErrorDeParseo(`Carácter inesperado «${c}» en la posición ${i + 1}.`);
      tokens.push({ t: 'var', nombre: m[0] });
      i += m[0].length;
    }
  }
  return tokens;
}

export function parsear(entrada: string): Termino {
  const tokens = tokenizar(entrada);
  let pos = 0;

  const mirar = () => tokens[pos];
  const consumir = () => tokens[pos++];

  function termino(): Termino {
    if (mirar()?.t === 'lambda') return abstraccion();
    return aplicacion();
  }

  function abstraccion(): Termino {
    consumir(); // λ
    const parametros: string[] = [];
    while (mirar()?.t === 'var') {
      parametros.push((consumir() as any).nombre);
    }
    if (parametros.length === 0)
      throw new ErrorDeParseo('Se esperaba al menos una variable tras λ.');
    if (mirar()?.t !== 'punto')
      throw new ErrorDeParseo('Se esperaba «.» tras las variables de la abstracción.');
    consumir(); // .
    let cuerpo = termino();
    for (let i = parametros.length - 1; i >= 0; i--) {
      cuerpo = abs(parametros[i], cuerpo);
    }
    return cuerpo;
  }

  function aplicacion(): Termino {
    let resultado = atomo();
    for (;;) {
      const t = mirar();
      if (!t) break;
      if (t.t === 'var' || t.t === 'abre' || t.t === 'lambda') {
        // λ como argumento solo con paréntesis explícitos; pero permitimos
        // `x λy. y` interpretándolo como x (λy. y) — el punto absorbe el resto.
        resultado = app(resultado, atomo());
      } else break;
    }
    return resultado;
  }

  function atomo(): Termino {
    const t = mirar();
    if (!t) throw new ErrorDeParseo('Fin de entrada inesperado.');
    if (t.t === 'var') {
      consumir();
      return v(t.nombre);
    }
    if (t.t === 'abre') {
      consumir();
      const interior = termino();
      if (mirar()?.t !== 'cierra') throw new ErrorDeParseo('Falta «)».');
      consumir();
      return interior;
    }
    if (t.t === 'lambda') return abstraccion();
    throw new ErrorDeParseo('Se esperaba una variable, «(» o λ.');
  }

  const resultado = termino();
  if (pos !== tokens.length)
    throw new ErrorDeParseo('Entrada sobrante tras un término completo.');
  return resultado;
}
