import { thesisTarget, type ThesisProof } from '../../lib/explorador/thesis-targets';
import type { ReadingStep } from '../../lib/explorador/correspondence';
import { useEffect, useRef } from 'react';

export default function PruebaDeLaTesis({ proof, id, step }: {
  proof: ThesisProof; id:string; step:ReadingStep;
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
  return <>
    {proof.statement && <section className="ep-thesis-statement" data-math-active={target === 'statement'}>
      {proof.statementBlocks.map((block,i)=><div key={i} dangerouslySetInnerHTML={{__html:block.html}} />)}
    </section>}
    <div ref={root} className="ep-proof-sections ep-verbatim" aria-label="Demostración original de la tesis">
      {proof.blocks.map((block,index)=> {
        const active = target !== 'statement' && index >= target[0] && index <= target[1];
        return <div key={index} className={`ep-thesis-block ${active ? 'is-active' : ''}`}
          data-thesis-block={index} data-math-active={target !== 'statement' && index === target[0]}
          style={{paddingInlineStart:`${0.75 + block.depth * 0.75}rem`}}>
          {block.marker && <span className="ep-thesis-marker">{block.marker}</span>}
          <div dangerouslySetInnerHTML={{__html:block.html}} />
        </div>;
      })}
    </div>
  </>;
}
