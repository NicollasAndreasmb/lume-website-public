'use client';

/*
 * Lista ordenada de etapas com um trilho vertical que se preenche conforme a
 * página rola, acendendo o marcador de cada etapa alcançada.
 *
 * - <ol> semântico; números e trilho são decorativos (aria-hidden) e cada
 *   título leva "Etapa N:" para leitores de tela.
 * - O preenchimento é um scaleY sobre o trilho inteiro: nada é medido em JS,
 *   então redimensionar a janela não desalinha nada, e só transform é animado.
 * - Com prefers-reduced-motion, trilho cheio e todos os marcadores acesos.
 */
import { useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef, useState, type ReactNode } from 'react';

export type ProgressStep = { title: string; content: ReactNode };

const RAIL = 'absolute bottom-6 left-[1.35rem] top-6 sm:left-[1.6rem]';

export function ProgressSteps({ steps }: { steps: ProgressStep[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const prefersReduced = useReducedMotion();
  const [litCount, setLitCount] = useState(0);

  // 0 quando o topo da lista passa de 70% da altura da tela; 1 quando o fim passa de 55%.
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 70%', 'end 55%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });

  useMotionValueEvent(scrollYProgress, 'change', progress => {
    // Uma etapa acende um pouco antes de o preenchimento chegar exatamente nela.
    const reached = Math.floor(progress * steps.length + 0.35);
    setLitCount(Math.max(0, Math.min(steps.length, reached)));
  });

  const lit = prefersReduced ? steps.length : litCount;

  return (
    <ol ref={listRef} className="relative">
      <span aria-hidden="true" className={`${RAIL} w-px bg-border-strong`} />
      <m.span
        aria-hidden="true"
        style={{ scaleY: prefersReduced ? 1 : fill }}
        className={`${RAIL} w-[2px] -translate-x-[0.5px] origin-top rounded-full bg-[linear-gradient(to_bottom,var(--color-brand-blue),var(--color-brand-green),var(--color-brand-purple),var(--color-brand-amber))]`}
      />

      {steps.map((step, index) => {
        const isLit = index < lit;
        return (
          <li
            key={step.title}
            className="relative grid grid-cols-[2.75rem_1fr] gap-5 pb-12 last:pb-0 sm:grid-cols-[3.25rem_1fr] sm:gap-8 md:grid-cols-[3.25rem_minmax(0,16rem)_1fr]"
          >
            <span
              aria-hidden="true"
              className={`relative z-10 grid size-11 place-items-center rounded-full border font-mono text-sm transition-[background-color,border-color,color,box-shadow] duration-500 sm:size-[3.25rem] ${
                isLit ? 'border-primary bg-primary text-primary-foreground shadow-float' : 'border-border-strong bg-background text-muted'
              }`}
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3 className="self-center font-serif text-2xl leading-tight text-foreground md:sticky md:top-32 md:self-start md:pt-2.5">
              <span className="sr-only">Etapa {index + 1}: </span>
              {step.title}
            </h3>
            <div className="col-start-2 md:col-start-3 md:pt-3">{step.content}</div>
          </li>
        );
      })}
    </ol>
  );
}
