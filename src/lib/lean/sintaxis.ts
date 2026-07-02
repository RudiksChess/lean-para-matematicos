/**
 * AST del subconjunto de Lean del Laboratorio: expresiones monomorfas sobre
 * Nat y Bool. Sin polimorfismo, sin implícitos, sin recursión: todo término
 * bien tipado termina, y la inferencia no necesita unificación.
 */

export type Tipo =
  | { t: 'Nat' }
  | { t: 'Bool' }
  | { t: 'flecha'; dominio: Tipo; codominio: Tipo };

export const NAT: Tipo = { t: 'Nat' };
export const BOOL: Tipo = { t: 'Bool' };
export const flecha = (dominio: Tipo, codominio: Tipo): Tipo => ({
  t: 'flecha',
  dominio,
  codominio,
});

export function tiposIguales(a: Tipo, b: Tipo): boolean {
  if (a.t !== b.t) return false;
  if (a.t === 'flecha' && b.t === 'flecha')
    return tiposIguales(a.dominio, b.dominio) && tiposIguales(a.codominio, b.codominio);
  return true;
}

export function tipoATexto(t: Tipo): string {
  switch (t.t) {
    case 'Nat':
      return 'Nat';
    case 'Bool':
      return 'Bool';
    case 'flecha': {
      const dom =
        t.dominio.t === 'flecha' ? `(${tipoATexto(t.dominio)})` : tipoATexto(t.dominio);
      return `${dom} → ${tipoATexto(t.codominio)}`; // → asocia a la derecha
    }
  }
}

export function tipoALatex(t: Tipo): string {
  return tipoATexto(t)
    .replaceAll('→', '\\to ')
    .replaceAll('Nat', '\\mathtt{Nat}')
    .replaceAll('Bool', '\\mathtt{Bool}');
}

export type OpAritmetica = '+' | '-' | '*';
export type OpComparacion = '==' | '≤' | '<';

export type Expr =
  | { e: 'nat'; valor: number }
  | { e: 'bool'; valor: boolean }
  | { e: 'var'; nombre: string }
  | { e: 'fun'; parametro: string; anotacion?: Tipo; cuerpo: Expr }
  | { e: 'app'; funcion: Expr; argumento: Expr }
  | { e: 'let'; nombre: string; anotacion?: Tipo; ligado: Expr; cuerpo: Expr }
  | { e: 'if'; condicion: Expr; entonces: Expr; sino: Expr }
  | { e: 'arit'; op: OpAritmetica; izq: Expr; der: Expr }
  | { e: 'comp'; op: OpComparacion; izq: Expr; der: Expr }
  | { e: 'ascripcion'; interior: Expr; tipo: Tipo };

/** Impresión con la sintaxis concreta de Lean. */
export function exprATexto(x: Expr): string {
  switch (x.e) {
    case 'nat':
      return String(x.valor);
    case 'bool':
      return String(x.valor);
    case 'var':
      return x.nombre;
    case 'fun': {
      const binder = x.anotacion ? `(${x.parametro} : ${tipoATexto(x.anotacion)})` : x.parametro;
      return `fun ${binder} => ${exprATexto(x.cuerpo)}`;
    }
    case 'app': {
      const f = precedencia(x.funcion) < precedencia(x) ? `(${exprATexto(x.funcion)})` : exprATexto(x.funcion);
      const a = precedencia(x.argumento) <= precedencia(x) ? `(${exprATexto(x.argumento)})` : exprATexto(x.argumento);
      return `${f} ${a}`;
    }
    case 'let':
      return `let ${x.nombre}${x.anotacion ? ` : ${tipoATexto(x.anotacion)}` : ''} := ${exprATexto(
        x.ligado,
      )}; ${exprATexto(x.cuerpo)}`;
    case 'if':
      return `if ${exprATexto(x.condicion)} then ${exprATexto(x.entonces)} else ${exprATexto(x.sino)}`;
    case 'arit':
    case 'comp': {
      const envolver = (h: Expr) =>
        precedencia(h) < precedencia(x) ? `(${exprATexto(h)})` : exprATexto(h);
      return `${envolver(x.izq)} ${x.op} ${envolver(x.der)}`;
    }
    case 'ascripcion':
      return `(${exprATexto(x.interior)} : ${tipoATexto(x.tipo)})`;
  }
}

function precedencia(x: Expr): number {
  switch (x.e) {
    case 'nat':
    case 'bool':
    case 'var':
    case 'ascripcion':
      return 6;
    case 'app':
      return 5;
    case 'arit':
      return x.op === '*' ? 4 : 3;
    case 'comp':
      return 2;
    case 'if':
    case 'let':
    case 'fun':
      return 1;
  }
}
