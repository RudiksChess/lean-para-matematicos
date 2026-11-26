/**
 * CostoQuicksort — cuenta, en la simulación de JavaScript, cuántos elementos se
 * comparan con un pivote según cómo venga ordenada la entrada. Ninguna de estas
 * cifras está demostrada en Lean: la tesis no analiza el costo del algoritmo.
 */
import { useMemo, useState } from 'react';
import { promedioDeComparaciones } from '../../lib/listas/pasos';

const MINIMO = 2;
const MAXIMO = 40;
const TOPE = (MAXIMO * (MAXIMO - 1)) / 2;
const MUESTRAS = 200;

const entero = new Intl.NumberFormat('es', { maximumFractionDigits: 0 });

export default function CostoQuicksort() {
  const [n, setN] = useState(16);
  const peor = (n * (n - 1)) / 2;
  const medio = useMemo(() => promedioDeComparaciones(n, MUESTRAS), [n]);
  const referencia = n * Math.log2(n);

  const filas = [
    { nombre: 'Lista ya ordenada, o al revés', nota: 'exacto: n(n − 1)/2', valor: peor, clase: 'qs-barra' },
    { nombre: 'Lista mezclada', nota: `promedio de ${MUESTRAS} mezclas`, valor: medio, clase: 'qs-barra' },
    { nombre: 'Referencia: n · log₂ n', nota: 'no es una medición', valor: referencia, clase: 'qs-barra qs-barra-ref' },
  ];

  return (
    <div className="qs-costo">
      <label className="qs-costo-n">
        <span>
          Tamaño de la lista: <b>n = {n}</b>
        </span>
        <input type="range" min={MINIMO} max={MAXIMO} value={n} onChange={(e) => setN(Number(e.target.value))} />
      </label>
      <table className="qs-costo-tabla">
        <caption>Comparaciones con un pivote al ordenar una lista de {n} elementos distintos</caption>
        <tbody>
          {filas.map((f) => (
            <tr key={f.nombre} title={`${f.nombre}: ${entero.format(f.valor)} comparaciones`}>
              <th scope="row">
                {f.nombre}
                <small>{f.nota}</small>
              </th>
              <td>
                <span className="qs-pista">
                  <span className={f.clase} style={{ width: `calc((100% - 3.5rem) * ${f.valor / TOPE})` }} />
                  <span className="qs-costo-valor">{entero.format(f.valor)}</span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="qs-costo-pie">
        Conteos de esta simulación, no teoremas. La definición de Lean evalúa <code>x ≤ p</code> dos veces por elemento, una
        en cada filtro, así que hace el doble de estas comparaciones.
      </p>
    </div>
  );
}
