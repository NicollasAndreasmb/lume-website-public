'use client';

import { useEffect, useState } from 'react';
import type { Domain } from '@/content/features';

/** Navegação fixa entre as frentes; marca a frente visível (aria-current). */
export function DomainNav({ domains }: { domains: Pick<Domain, 'id' | 'number' | 'name' | 'tone'>[] }) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const sections = domains.map(domain => document.getElementById(domain.id)).filter((el): el is HTMLElement => !!el);
    // O observador só avisa quando uma seção cruza a faixa de 35% a 45% da
    // altura; a decisão relê a posição de todas as seções. Com CPU lenta ou
    // rolagem rápida, duas seções podem entrar no mesmo aviso e a de cima sair
    // num aviso seguinte sem nenhuma seção visível — olhar só as entradas do
    // aviso deixava o destaque preso na seção anterior. Acima da primeira ou
    // abaixo da última seção, nenhuma fica destacada.
    const pick = () => {
      const line = window.innerHeight * 0.35;
      const active = sections.find(section => {
        const rect = section.getBoundingClientRect();
        return rect.top <= line && rect.bottom > line;
      });
      setCurrent(active?.id ?? null);
    };
    const observer = new IntersectionObserver(pick, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, [domains]);

  return (
    <nav aria-label="Frentes do produto" className="sticky top-16 z-30 border-b border-border bg-background/90 backdrop-blur-md sm:top-[4.5rem]">
      <ul className="mx-auto flex w-full max-w-[82rem] gap-1 overflow-x-auto px-4 py-2.5 [scrollbar-width:none] sm:px-6 lg:px-10">
        {domains.map(domain => {
          const active = current === domain.id;
          return (
            <li key={domain.id} className="shrink-0">
              <a
                href={`#${domain.id}`}
                aria-current={active ? 'location' : undefined}
                className={`flex min-h-11 items-center gap-2.5 rounded-full px-3.5 py-2 text-sm transition-colors duration-300 ${
                  active ? 'bg-foreground text-background' : 'text-muted hover:bg-surface-muted hover:text-foreground'
                }`}
              >
                <span aria-hidden="true" className={`size-2 rounded-full ${domain.tone.dot}`} />
                <span className="font-mono text-xs">{domain.number}</span>
                {domain.name}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
