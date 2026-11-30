'use client';

import * as m from 'motion/react-m';
import { routineFlow } from '@/content/platform';

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Linha do fluxo que se desenha ao entrar na tela; as etapas surgem em sequência.
 * Sequência inteira < 1 s: medido antes, a faixa ficava vazia por 600 ms+ e só
 * terminava em ~2 s após entrar na tela.
 */
export function RoutineFlow() {
  return (
    <m.ol
      className="relative mt-14 grid gap-8 sm:mt-20 md:grid-cols-5 md:gap-6"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
    >
      {/* Linha horizontal (desktop) / vertical (mobile). */}
      <m.span
        aria-hidden="true"
        className="absolute left-[0.6rem] top-2 h-[calc(100%-1rem)] w-px origin-top bg-white/25 md:left-0 md:top-[0.6rem] md:h-px md:w-full md:origin-left"
        variants={{ hidden: { scaleX: 0, scaleY: 0 }, shown: { scaleX: 1, scaleY: 1 } }}
        transition={{ duration: 0.8, ease: EASE }}
      />
      {routineFlow.map((step, index) => (
        <m.li
          key={step.label}
          className="relative pl-10 md:pl-0 md:pt-10"
          variants={{ hidden: { opacity: 0, y: 12 }, shown: { opacity: 1, y: 0 } }}
          transition={{ duration: 0.45, delay: 0.1 + index * 0.08, ease: EASE }}
        >
          <span aria-hidden="true" className="absolute left-0 top-0.5 grid size-5 place-items-center rounded-full bg-ink-band ring-1 ring-white/30">
            <span className="size-2 rounded-full bg-brand-amber" />
          </span>
          <span className="block font-mono text-xs text-ink-band-muted">{String(index + 1).padStart(2, '0')}</span>
          <span className="mt-2 block font-serif text-2xl text-ink-band-foreground">{step.label}</span>
          <span className="mt-1.5 block text-sm leading-relaxed text-ink-band-muted">{step.text}</span>
        </m.li>
      ))}
    </m.ol>
  );
}
