import type { EnlacesPorPrueba } from './tipos';

/**
 * Enlaces texto ↔ Lean de las demostraciones del capítulo 7 sobre el cálculo λ
 * sin tipos (Lema 7.6, Lema 7.23, Lemas 7.31 y 7.32, Corolarios 7.43 y 7.44).
 */
export const ENLACES_LAMBDA: EnlacesPorPrueba = {
  // Lema 7.6: Sub es reflexiva y transitiva.
  'teoria-7-0': [
    {
      bloques: [1, 2, 3],
      declaracion: 'sub_reflexiva',
      lineas: [54, 67],
      nota: 'Lean no necesita hipótesis de inducción: basta revisar las tres formas de M, que son las tres líneas del sistema de la tesis.',
    },
    { bloques: [4], declaracion: 'sub_transitiva', lineas: [73, 74] },
    { bloques: [5, 6], declaracion: 'sub_transitiva', lineas: [76, 77] },
    { bloques: [7], declaracion: 'sub_transitiva', lineas: [78, 79] },
    { bloques: [8], declaracion: 'sub_transitiva', lineas: [80, 83] },
    { bloques: [9, 10, 11, 12, 13], declaracion: 'sub_transitiva', lineas: [85, 88] },
    { bloques: [14], declaracion: 'sub_transitiva', lineas: [89, 90] },
    { bloques: [15], declaracion: 'sub_transitiva', lineas: [91, 92] },
    { bloques: [16], declaracion: 'sub_transitiva', lineas: [93, 95] },
    { bloques: [18, 19, 20, 21, 22], declaracion: 'sub_transitiva', lineas: [97, 100] },
    { bloques: [23], declaracion: 'sub_transitiva', lineas: [101, 102] },
    { bloques: [24], declaracion: 'sub_transitiva', lineas: [103, 105] },
  ],

  // Lema 7.23: lema de sustitución.
  'teoria-7-1': [
    {
      bloques: [0],
      declaracion: 'sustLibre_conmuta',
      lineas: [493, 494],
      nota: 'La inducción de Lean no es sobre M sino sobre su traducción a índices de De Bruijn, el término m.',
    },
    {
      bloques: [1, 2],
      declaracion: 'sustLibre_conmuta',
      lineas: [496, 497],
      nota: 'La variable z de la tesis es aquí una variable libre v del término traducido; las variables ligadas son índices y se resuelven aparte, en la línea 495.',
    },
    {
      bloques: [3, 4, 5],
      declaracion: 'sustLibre_conmuta',
      lineas: [498, 500],
      nota: 'El mismo subcaso, sobre el término traducido: `simp` calcula los dos lados que la tesis desarrolla paso a paso, usando x ≢ y.',
    },
    {
      bloques: [6, 7, 8],
      declaracion: 'sustLibre_conmuta',
      lineas: [502, 504],
      nota: 'El mismo subcaso, sobre el término traducido: la hipótesis x ∉ FV(L) entra como `hxl`, que dice que sustituir x en l no lo cambia.',
    },
    {
      bloques: [9, 10, 11],
      declaracion: 'sustLibre_conmuta',
      lineas: [505, 506],
      nota: 'El mismo subcaso, sobre el término traducido: `simp` comprueba que ninguna de las sustituciones actúa sobre v.',
    },
    {
      bloques: [12, 13, 14, 15, 16, 17, 18, 19, 20, 21],
      declaracion: 'sustLibre_conmuta',
      lineas: [507, 507],
      nota: 'Sobre términos traducidos, un solo `simp` despliega la sustitución en la aplicación y reescribe con las dos hipótesis inductivas.',
    },
    {
      bloques: [22, 23, 24, 26],
      declaracion: 'sustLibre_conmuta',
      lineas: [508, 508],
      nota: 'En el término traducido la variable ligada es un índice: la sustitución entra bajo la abstracción sin condiciones y basta la hipótesis inductiva.',
    },
    {
      bloques: [25],
      declaracion: 'aDeBruijn_sustitucion',
      lineas: [479, 482],
      nota: 'El renombramiento informal de la tesis no tiene una línea propia: lo absorbe este lema, que prueba que traducir conmuta con la sustitución que renombra para evitar capturas.',
    },
    {
      bloques: [27, 28],
      declaracion: 'lema_sustitucion_alfa',
      lineas: [775, 783],
      nota: 'La conclusión se obtiene encadenando la traducción de las sustituciones con el lema para términos de De Bruijn; el ≡ de la tesis es aquí la α-equivalencia.',
    },
  ],

  // Lema 7.31: ↠β extiende →β y es reflexiva y transitiva.
  'teoria-7-2': [
    { bloques: [2], declaracion: 'reduceBeta_de_paso', lineas: [204, 205] },
    { bloques: [4], declaracion: 'reduceBeta_reflexiva', lineas: [209, 210] },
    { bloques: [5], declaracion: 'reduceBeta_transitiva', lineas: [213, 214] },
    { bloques: [6, 7], declaracion: 'reduceBeta_transitiva', lineas: [215, 216] },
    { bloques: [8, 9], declaracion: 'reduceBeta_transitiva', lineas: [217, 218] },
    {
      bloques: [10, 11, 12],
      declaracion: 'reduceBeta_transitiva',
      lineas: [219, 220],
      nota: 'La concatenación que la tesis describe con puntos suspensivos es el lema `Cadena.concatenar`, probado por inducción sobre la segunda cadena.',
    },
  ],

  // Lema 7.32: =β extiende ↠β y es una relación de equivalencia.
  'teoria-7-3': [
    { bloques: [0], declaracion: 'igualBeta_de_reduceBeta', lineas: [235, 235] },
    {
      bloques: [1, 2, 3],
      declaracion: 'igualBeta_de_reduceBeta',
      lineas: [236, 239],
      nota: 'Que la misma cadena sirva para =β es el lema `Cadena.cambiar`.',
    },
    {
      bloques: [4, 5, 6, 7, 8],
      declaracion: 'igualBeta_de_reduceBeta',
      lineas: [240, 243],
      nota: 'La inversión de la cadena es el lema `Cadena.invertir`.',
    },
    { bloques: [11], declaracion: 'igualBeta_reflexiva', lineas: [247, 248] },
    { bloques: [12, 13], declaracion: 'igualBeta_simetrica', lineas: [253, 254] },
    { bloques: [14], declaracion: 'igualBeta_simetrica', lineas: [255, 256] },
    { bloques: [15, 16], declaracion: 'igualBeta_transitiva', lineas: [261, 263] },
    { bloques: [17, 18, 19], declaracion: 'igualBeta_transitiva', lineas: [264, 265] },
  ],

  // Corolario 7.43: Church–Rosser para la conversión.
  'teoria-7-4': [
    {
      bloques: [0],
      declaracion: 'church_rosser_conversion',
      lineas: [380, 396],
      nota: 'La demostración de la tesis es un solo párrafo; Lean sigue los mismos pasos, pero trata los dos sentidos del último eslabón en el orden contrario.',
    },
  ],

  // Corolario 7.44: unicidad de la forma normal.
  'teoria-7-5': [
    { bloques: [0, 1], declaracion: 'unicidad_forma_normal', lineas: [402, 409] },
    {
      bloques: [2, 3],
      declaracion: 'unicidad_forma_normal',
      lineas: [410, 412],
      nota: 'La tesis lo da por inmediato; Lean lo demuestra aparte, en `formaNormal_reduce_igual` y `formaNormal_sin_paso`.',
    },
    { bloques: [4], declaracion: 'unicidad_forma_normal', lineas: [413, 414] },
  ],
};
