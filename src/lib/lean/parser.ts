/**
 * Parser del subconjunto de Lean del Laboratorio.
 *
 *   tipo   := 'Nat' | 'Bool' | tipo '→' tipo          (derecha; acepta '->')
 *   expr   := 'fun' binder+ '=>' expr
 *           | 'let' ident (':' tipo)? ':=' expr ';' expr
 *           | 'if' expr 'then' expr 'else' expr
 *           | comp
 *   binder := '(' ident ':' tipo ')' | ident
 *   comp   := arit (('==' | '≤' | '<=' | '<') arit)?
 *   arit   := term (('+' | '-') term)*
 *   term   := app ('*' app)*
 *   app    := atom atom*
 *   atom   := numeral | 'true' | 'false' | ident | '(' expr (':' tipo)? ')'
 */
import { type Expr, type Tipo, BOOL, NAT, flecha } from './sintaxis';

export class ErrorDeParseo extends Error {
  constructor(
    mensaje: string,
    public posicion: number,
  ) {
    super(`${mensaje} (posición ${posicion + 1})`);
  }
}

type Token =
  | { k: 'num'; valor: number; pos: number }
  | { k: 'ident'; nombre: string; pos: number }
  | { k: 'kw'; palabra: 'fun' | 'let' | 'if' | 'then' | 'else' | 'true' | 'false' | 'Nat' | 'Bool'; pos: number }
  | { k: 'sym'; simbolo: '=>' | ':=' | '==' | '≤' | '<' | '+' | '-' | '*' | '(' | ')' | ':' | ';' | '→'; pos: number };

const PALABRAS = new Set(['fun', 'let', 'if', 'then', 'else', 'true', 'false', 'Nat', 'Bool']);

function tokenizar(s: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    // símbolos de dos caracteres primero
    const dos = s.slice(i, i + 2);
    if (dos === '=>' || dos === ':=' || dos === '==' || dos === '<=' || dos === '->') {
      tokens.push({
        k: 'sym',
        simbolo: dos === '<=' ? '≤' : dos === '->' ? '→' : (dos as any),
        pos: i,
      });
      i += 2;
      continue;
    }
    if ('≤<+-*():;→λ'.includes(c)) {
      if (c === 'λ') {
        tokens.push({ k: 'kw', palabra: 'fun', pos: i });
      } else {
        tokens.push({ k: 'sym', simbolo: c as any, pos: i });
      }
      i++;
      continue;
    }
    if (/\d/.test(c)) {
      const m = s.slice(i).match(/^\d+/)!;
      tokens.push({ k: 'num', valor: parseInt(m[0], 10), pos: i });
      i += m[0].length;
      continue;
    }
    const m = s.slice(i).match(/^[a-zA-Z_][a-zA-Z0-9_']*/u);
    if (m) {
      if (PALABRAS.has(m[0])) tokens.push({ k: 'kw', palabra: m[0] as any, pos: i });
      else tokens.push({ k: 'ident', nombre: m[0], pos: i });
      i += m[0].length;
      continue;
    }
    if (c === '=') throw new ErrorDeParseo('«=» suelto: el laboratorio usa «==» (igualdad booleana); el «=» proposicional queda fuera de este subconjunto', i);
    throw new ErrorDeParseo(`Carácter inesperado «${c}»`, i);
  }
  return tokens;
}

export function parsearExpr(entrada: string): Expr {
  // aceptar prefijos #eval / #check (seleccionan pestaña en el widget; aquí se ignoran)
  const limpia = entrada.replace(/^\s*#(eval|check)\s+/, '');
  const tokens = tokenizar(limpia);
  let pos = 0;
  const finPos = limpia.length;

  const mirar = () => tokens[pos];
  const consumir = () => tokens[pos++];
  const posActual = () => mirar()?.pos ?? finPos;
  const esSym = (x: string) => mirar()?.k === 'sym' && (mirar() as any).simbolo === x;
  const esKw = (x: string) => mirar()?.k === 'kw' && (mirar() as any).palabra === x;
  const exigirSym = (x: string, ctx: string) => {
    if (!esSym(x)) throw new ErrorDeParseo(`Se esperaba «${x}» ${ctx}`, posActual());
    consumir();
  };

  function tipo(): Tipo {
    let izq = tipoAtomo();
    if (esSym('→')) {
      consumir();
      return flecha(izq, tipo()); // derecha
    }
    return izq;
  }
  function tipoAtomo(): Tipo {
    if (esKw('Nat')) return consumir(), NAT;
    if (esKw('Bool')) return consumir(), BOOL;
    if (esSym('(')) {
      consumir();
      const t = tipo();
      exigirSym(')', 'para cerrar el tipo');
      return t;
    }
    throw new ErrorDeParseo('Se esperaba un tipo: Nat, Bool o (…)', posActual());
  }

  function expr(): Expr {
    if (esKw('fun')) return funcion();
    if (esKw('let')) return letE();
    if (esKw('if')) return ifE();
    return comp();
  }

  function funcion(): Expr {
    consumir(); // fun
    const binders: { nombre: string; anotacion?: Tipo }[] = [];
    for (;;) {
      if (mirar()?.k === 'ident') {
        binders.push({ nombre: (consumir() as any).nombre });
      } else if (esSym('(')) {
        consumir();
        if (mirar()?.k !== 'ident')
          throw new ErrorDeParseo('Se esperaba el nombre de la variable del binder', posActual());
        const nombre = (consumir() as any).nombre;
        exigirSym(':', 'en el binder anotado (x : T)');
        const t = tipo();
        exigirSym(')', 'para cerrar el binder');
        binders.push({ nombre, anotacion: t });
      } else break;
    }
    if (binders.length === 0)
      throw new ErrorDeParseo('fun necesita al menos una variable', posActual());
    if (!esSym('=>'))
      throw new ErrorDeParseo('Se esperaba «=>» tras las variables de fun', posActual());
    consumir();
    let cuerpo = expr();
    for (let i = binders.length - 1; i >= 0; i--) {
      cuerpo = { e: 'fun', parametro: binders[i].nombre, anotacion: binders[i].anotacion, cuerpo };
    }
    return cuerpo;
  }

  function letE(): Expr {
    consumir(); // let
    if (mirar()?.k !== 'ident')
      throw new ErrorDeParseo('Se esperaba un nombre tras let', posActual());
    const nombre = (consumir() as any).nombre;
    let anotacion: Tipo | undefined;
    if (esSym(':')) {
      consumir();
      anotacion = tipo();
    }
    if (!esSym(':='))
      throw new ErrorDeParseo('Se esperaba «:=» en el let', posActual());
    consumir();
    const ligado = expr();
    exigirSym(';', 'para separar el let de su cuerpo');
    return { e: 'let', nombre, anotacion, ligado, cuerpo: expr() };
  }

  function ifE(): Expr {
    consumir(); // if
    const condicion = expr();
    if (!esKw('then')) throw new ErrorDeParseo('Se esperaba «then»', posActual());
    consumir();
    const entonces = expr();
    if (!esKw('else')) throw new ErrorDeParseo('Se esperaba «else»', posActual());
    consumir();
    return { e: 'if', condicion, entonces, sino: expr() };
  }

  function comp(): Expr {
    const izq = arit();
    if (esSym('==') || esSym('≤') || esSym('<')) {
      const op = (consumir() as any).simbolo;
      return { e: 'comp', op, izq, der: arit() };
    }
    return izq;
  }

  function arit(): Expr {
    let izq = term();
    while (esSym('+') || esSym('-')) {
      const op = (consumir() as any).simbolo;
      izq = { e: 'arit', op, izq, der: term() };
    }
    return izq;
  }

  function term(): Expr {
    let izq = app();
    while (esSym('*')) {
      consumir();
      izq = { e: 'arit', op: '*', izq, der: app() };
    }
    return izq;
  }

  function app(): Expr {
    let f = atomo();
    for (;;) {
      const t = mirar();
      if (!t) break;
      if (t.k === 'num' || t.k === 'ident' || (t.k === 'sym' && t.simbolo === '(') ||
          (t.k === 'kw' && (t.palabra === 'true' || t.palabra === 'false'))) {
        f = { e: 'app', funcion: f, argumento: atomo() };
      } else break;
    }
    return f;
  }

  function atomo(): Expr {
    const t = mirar();
    if (!t) throw new ErrorDeParseo('Fin de entrada inesperado', finPos);
    if (t.k === 'num') return consumir(), { e: 'nat', valor: (t as any).valor };
    if (t.k === 'kw' && t.palabra === 'true') return consumir(), { e: 'bool', valor: true };
    if (t.k === 'kw' && t.palabra === 'false') return consumir(), { e: 'bool', valor: false };
    if (t.k === 'ident') return consumir(), { e: 'var', nombre: (t as any).nombre };
    if (t.k === 'sym' && t.simbolo === '(') {
      consumir();
      const interior = expr();
      if (esSym(':')) {
        consumir();
        const tp = tipo();
        exigirSym(')', 'para cerrar la ascripción');
        return { e: 'ascripcion', interior, tipo: tp };
      }
      exigirSym(')', 'para cerrar el paréntesis');
      return interior;
    }
    if (t.k === 'kw' && (t.palabra === 'fun' || t.palabra === 'let' || t.palabra === 'if'))
      return expr();
    throw new ErrorDeParseo('Se esperaba una expresión', t.pos);
  }

  const resultado = expr();
  if (pos !== tokens.length)
    throw new ErrorDeParseo('Entrada sobrante tras una expresión completa', posActual());
  return resultado;
}
