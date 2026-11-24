import { thesisTarget, type ThesisProof } from '../../lib/explorador/thesis-targets';
import type { ReadingStep } from '../../lib/explorador/correspondence';
import { useEffect, useRef } from 'react';

/**
 * Texto literal de la tesis: enunciado y demostración, a toda su longitud.
 * El párrafo (o rango de párrafos) que corresponde al paso de Lean elegido se
 * resalta; los párrafos que tienen un paso asociado (`pickable`) se pueden
 * pulsar para elegirlo.
 */
export default function PruebaDeLaTesis({ proof, id, step, pickable, onPick }: {
  proof: ThesisProof; id:string; step:ReadingStep;
  pickable?: (block: number | 'statement') => boolean; onPick?: (block: number | 'statement') => void;
}) {
  const target = thesisTarget(id,step);
  const root = useRef<HTMLDivElement>(null);
  useEffect(()=> {
    const node=root.current;
    if (!node) return;
    const fit=()=> {
      node.querySelectorAll<HTMLElement>('.katex-display').forEach(display=> {
        display.style.fontSize='';
        const width=display.clientWidth;
        if (width > 0 && display.scrollWidth > width) {
          const size=parseFloat(getComputedStyle(display).fontSize);
          display.style.fontSize=`${size * (width-2) / display.scrollWidth}px`;
        }
      });
    };
    const observer=new ResizeObserver(fit); observer.observe(node); fit();
    return ()=>observer.disconnect();
  },[proof]);
  // Un clic elige el párrafo, salvo que se pulse un enlace o se esté seleccionando texto.
  const pick = (block: number | 'statement') => (event: React.MouseEvent) => {
    if (!onPick || !pickable?.(block)) return;
    if ((event.target as HTMLElement).closest('a, summary, details') || window.getSelection()?.toString()) return;
    onPick(block);
  };
  return <>
    {proof.statement && <section className={`ep-thesis-statement ${pickable?.('statement') ? 'is-pickable' : ''}`} data-math-active={target === 'statement'} onClick={pick('statement')}>
      {proof.statementBlocks.map((block,i)=><div key={i} dangerouslySetInnerHTML={{__html:block.html}} />)}
    </section>}
    <div ref={root} className="ep-proof-sections ep-verbatim" aria-label="Demostración original de la tesis">
      {proof.blocks.map((block,index)=> {
        const active = target !== 'statement' && index >= target[0] && index <= target[1];
        return <div key={index} className={`ep-thesis-block ${active ? 'is-active' : ''} ${pickable?.(index) ? 'is-pickable' : ''}`}
          data-thesis-block={index} data-math-active={target !== 'statement' && index === target[0]}
          style={{paddingInlineStart:`${0.75 + block.depth * 0.75}rem`}} onClick={pick(index)}>
          {block.marker && <span className="ep-thesis-marker">{block.marker}</span>}
          <div dangerouslySetInnerHTML={{__html:block.html}} />
        </div>;
      })}
    </div>
  </>;
}
