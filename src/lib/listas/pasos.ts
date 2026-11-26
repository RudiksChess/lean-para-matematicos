/**
 * Traza paso a paso del quicksort funcional de la tesis (Definición 12.4):
 *
 *   qs []          = []
 *   qs (p :: cola) = qs (filter (· ≤ p) cola) ++ p :: qs (filter (· > p) cola)
 *
 * `trazar` ejecuta la definición una vez y registra cada decisión como un paso
 * que el laboratorio `/quicksort` puede reproducir hacia adelante y hacia atrás.
 * Es una simulación en JavaScript sobre números: sirve para mirar una ejecución
 * concreta, no sustituye a los teoremas de `Thesis/Sort/Quicksort.lean`.
 *
 * Cada elemento conserva su posición de entrada (`id`). Así dos valores iguales
 * siguen siendo distinguibles y se puede observar en qué orden salen.
 */

export interface Elem {
  /** Posición del elemento en la lista de entrada. */
  id: number;
  valor: number;
}

export type Lado = 'raiz' | 'izq' | 'der';

/** Una llamada `quicksort entrada`. */
export interface Llamada {
  id: number;
  padre: number | null;
  lado: Lado;
  /** 0 para la llamada inicial. */
  profundidad: number;
  /** Primera columna que ocupa: su posición en la salida final. */
  columna: number;
  entrada: Elem[];
  /** Ausente en el caso base (lista vacía). */
  pivote?: Elem;
  /** `filter (· ≤ p) cola`, en el orden en que el filtro los deja. */
  menores: Elem[];
  /** `filter (· > p) cola`. */
  mayores: Elem[];
  izq?: number;
  der?: number;
  salida: Elem[];
}

export type Fase = 'inicio' | 'pivote' | 'comparar' | 'partir' | 'base' | 'combinar' | 'fin';

export interface Paso {
  fase: Fase;
  /** Llamada a la que pertenece el paso (la inicial en `inicio` y `fin`). */
  llamada: number;
  /** En `comparar`: posición dentro de la cola del elemento examinado. */
  indice?: number;
  /** En `comparar`: a qué lado va el elemento. */
  destino?: 'izq' | 'der';
  /** Elementos examinados hasta este paso, incluido. */
  comparaciones: number;
}

export interface Traza {
  entrada: Elem[];
  llamadas: Llamada[];
  pasos: Paso[];
  salida: Elem[];
  /** Elementos comparados con un pivote (uno por elemento de cada cola). */
  comparaciones: number;
  /** Número de niveles del árbol de llamadas, contando los casos base. */
  niveles: number;
}

export function trazar(valores: readonly number[]): Traza {
  const entrada = valores.map((valor, id) => ({ id, valor }));
  const llamadas: Llamada[] = [];
  const pasos: Paso[] = [];
  let comparaciones = 0;
  let niveles = 0;

  const paso = (fase: Fase, llamada: number, extra: Partial<Paso> = {}) =>
    pasos.push({ fase, llamada, comparaciones, ...extra });

  function llamar(xs: Elem[], padre: number | null, lado: Lado, profundidad: number, columna: number): Llamada {
    const nodo: Llamada = { id: llamadas.length, padre, lado, profundidad, columna, entrada: xs, menores: [], mayores: [], salida: [] };
    llamadas.push(nodo);
    niveles = Math.max(niveles, profundidad + 1);
    if (xs.length === 0) {
      paso('base', nodo.id);
      return nodo;
    }
    const [p, ...cola] = xs;
    nodo.pivote = p;
    paso('pivote', nodo.id);
    cola.forEach((x, indice) => {
      const destino = x.valor <= p.valor ? 'izq' : 'der';
      (destino === 'izq' ? nodo.menores : nodo.mayores).push(x);
      comparaciones += 1;
      paso('comparar', nodo.id, { indice, destino });
    });
    paso('partir', nodo.id);
    const izq = llamar(nodo.menores, nodo.id, 'izq', profundidad + 1, columna);
    const der = llamar(nodo.mayores, nodo.id, 'der', profundidad + 1, columna + nodo.menores.length + 1);
    nodo.izq = izq.id;
    nodo.der = der.id;
    nodo.salida = [...izq.salida, p, ...der.salida];
    paso('combinar', nodo.id);
    return nodo;
  }

  paso('inicio', 0);
  const raiz = llamar(entrada, null, 'raiz', 0, 0);
  paso('fin', 0);
  return { entrada, llamadas, pasos, salida: raiz.salida, comparaciones, niveles };
}

/** Lo que se ve de una llamada en un instante de la reproducción. */
export interface Vista {
  /** La llamada ya se hizo. */
  abierta: boolean;
  /** Elementos de la cola ya comparados con el pivote. */
  clasificados: number;
  /** El filtro ya separó la cola en `menores` y `mayores`. */
  partida: boolean;
  /** La llamada ya devolvió su salida. */
  devuelta: boolean;
}

/** Estado de todas las llamadas tras ejecutar los pasos `0..k`. */
export function vistaEn(traza: Traza, k: number): Vista[] {
  const vistas: Vista[] = traza.llamadas.map(() => ({ abierta: false, clasificados: 0, partida: false, devuelta: false }));
  const hasta = Math.min(Math.max(k, 0), traza.pasos.length - 1);
  for (let i = 0; i <= hasta; i++) {
    const { fase, llamada, indice } = traza.pasos[i];
    const v = vistas[llamada];
    if (fase === 'pivote') v.abierta = true;
    else if (fase === 'comparar') v.clasificados = indice! + 1;
    else if (fase === 'partir') v.partida = true;
    else if (fase === 'base') { v.abierta = true; v.devuelta = true; }
    else if (fase === 'combinar') v.devuelta = true;
  }
  return vistas;
}

/** Longitudes de las listas desde la llamada inicial hasta `id`: la medida que decrece. */
export function cadenaDeLongitudes(traza: Traza, id: number): number[] {
  const cadena: number[] = [];
  for (let n: number | null = id; n !== null; n = traza.llamadas[n].padre) cadena.unshift(traza.llamadas[n].entrada.length);
  return cadena;
}

/** Orden en que la llamada muestra sus elementos según lo avanzada que esté. */
export function ordenVisible(nodo: Llamada, vista: Vista): Elem[] {
  if (!nodo.pivote) return [];
  if (vista.devuelta) return nodo.salida;
  if (vista.partida) return [...nodo.menores, nodo.pivote, ...nodo.mayores];
  return nodo.entrada;
}

/**
 * Lee una lista escrita por el usuario. Acepta enteros separados por comas o
 * espacios, con corchetes opcionales.
 */
export function leerLista(texto: string, maximo: number): { valores: number[] } | { error: string } {
  const limpio = texto.replace(/[[\]]/g, ' ').trim();
  if (limpio === '') return { valores: [] };
  const partes = limpio.split(/[,;\s]+/).filter(Boolean);
  const valores = partes.map(Number);
  if (valores.some((v) => !Number.isInteger(v))) return { error: 'Escribe números enteros separados por comas.' };
  if (valores.some((v) => v < -99 || v > 99)) return { error: 'Usa números entre −99 y 99.' };
  if (valores.length > maximo) return { error: `Como máximo ${maximo} elementos, para que el árbol quepa en pantalla.` };
  return { valores };
}

/** Elementos examinados al ordenar `valores`, sin guardar la traza. */
export function contarComparaciones(valores: readonly number[]): number {
  if (valores.length === 0) return 0;
  const [p, ...cola] = valores;
  return cola.length + contarComparaciones(cola.filter((x) => x <= p)) + contarComparaciones(cola.filter((x) => x > p));
}

/**
 * Promedio de comparaciones sobre `muestras` permutaciones de `1..n`, generadas
 * con una semilla fija para que el resultado sea reproducible.
 */
export function promedioDeComparaciones(n: number, muestras = 200, semilla = 12345): number {
  let estado = semilla >>> 0;
  const azar = () => {
    // xorshift32
    estado ^= estado << 13; estado >>>= 0;
    estado ^= estado >>> 17;
    estado ^= estado << 5; estado >>>= 0;
    return estado / 4294967296;
  };
  let total = 0;
  for (let m = 0; m < muestras; m++) {
    const xs = Array.from({ length: n }, (_, i) => i + 1);
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(azar() * (i + 1));
      [xs[i], xs[j]] = [xs[j], xs[i]];
    }
    total += contarComparaciones(xs);
  }
  return total / muestras;
}
