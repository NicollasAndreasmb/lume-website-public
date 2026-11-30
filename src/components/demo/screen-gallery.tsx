'use client';

import { Info } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { TourStep } from '@/content/tour';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

/**
 * Galeria das telas do SaaS (reproduções com dados fictícios).
 *
 * Indicadores numerados (um por tela) abaixo da captura:
 * - mouse: passar sobre o indicador já troca a tela (sem precisar clicar);
 * - toque: tocar seleciona (não depende de hover);
 * - teclado: Tab chega ao indicador ativo; setas/Home/End movem o foco e o foco seleciona.
 * Semântica de abas (tablist/tab/tabpanel) com aria-selected; o ativo também muda
 * de tamanho, preenchimento e aparece por extenso — não só pela cor.
 *
 * Os destaques sobre a imagem usam letras (A, B, C) para não se confundirem com
 * os números das telas.
 *
 * Desempenho: as transições são CSS (opacidade da imagem; entrada dos destaques
 * e do texto por keyframes em elementos com `key`). Medido com CPU 4x: a versão
 * com AnimatePresence + escala na imagem levava ~240 ms por troca.
 */
export function ScreenGallery({ steps }: { steps: TourStep[] }) {
  const [active, setActive] = useState(0);
  // Destaques A/B/C: o clique/toque FIXA (alterna, e é o que vai para
  // aria-pressed); o hover do mouse só mostra temporariamente. Estados separados
  // porque a rolagem suave ao focar move o conteúdo sob o cursor parado e dispara
  // pointerleave — com um estado único, isso apagava o destaque recém-clicado.
  const [pinned, setPinned] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const spot = hovered ?? pinned;
  const togglePinned = (index: number) => setPinned(current => (current === index ? null : index));
  const hoverOn = (index: number) => (event: PointerEvent) => event.pointerType === 'mouse' && setHovered(index);
  const hoverOff = (event: PointerEvent) => event.pointerType === 'mouse' && setHovered(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();
  const step = steps[active];
  const panelId = `${baseId}-panel`;

  const [interacted, setInteracted] = useState(false);

  // Só a captura inicial entra no carregamento (é o LCP desta página). As demais
  // entram quando o navegador fica ocioso ou na primeira aproximação da galeria,
  // para não disputar banda com o LCP; depois disso a troca é instantânea.
  const [warm, setWarm] = useState(false);
  const warmUp = () => setWarm(true);
  useEffect(() => {
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(() => setWarm(true), { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(() => setWarm(true), 1200);
    return () => clearTimeout(id);
  }, []);

  const select = (index: number) => {
    if (index === active) return;
    setWarm(true);
    setInteracted(true);
    setActive(index);
    setPinned(null);
    setHovered(null);
  };

  const onPointerEnter = (index: number) => (event: PointerEvent<HTMLButtonElement>) => {
    // Só mouse/caneta com hover real; toque seleciona pelo clique.
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') select(index);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const last = steps.length - 1;
    const map: Record<string, number> = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowDown: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      ArrowUp: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    };
    if (event.key in map) {
      event.preventDefault();
      select(map[event.key]);
      tabRefs.current[map[event.key]]?.focus();
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-8">
        <div id={panelId} role="tabpanel" aria-labelledby={`${baseId}-tab-${active}`} tabIndex={0} className="rounded-2xl">
          {/* Captura: todas as telas empilhadas e pré-carregadas, troca por opacidade (sem salto de layout). */}
          <div className="overflow-hidden rounded-[14px] border border-border bg-surface shadow-deep">
            <div className="flex items-center gap-3 border-b border-border bg-surface-muted/80 px-3.5 py-2 sm:px-4">
              <span aria-hidden="true" className="flex gap-1.5">
                <span className="size-2.5 rounded-full bg-border-strong" />
                <span className="size-2.5 rounded-full bg-border-strong" />
                <span className="size-2.5 rounded-full bg-border-strong" />
              </span>
              <span className="min-w-0 truncate rounded-md bg-surface px-3 py-0.5 font-mono text-[0.68rem] text-muted">
                L.U.M.E. · {step.label.toLowerCase()}
              </span>
            </div>
            <div className="relative aspect-[16/10] bg-surface">
              {steps.map((item, index) =>
                index !== active && !warm ? null : (
                <Image
                  key={item.id}
                  src={item.image}
                  alt={index === active ? item.alt : ''}
                  aria-hidden={index === active ? undefined : true}
                  fill
                  quality={90}
                  priority={index === 0}
                  fetchPriority={index === 0 ? 'high' : undefined}
                  sizes="(min-width: 1312px) 820px, (min-width: 1024px) 62vw, 94vw"
                  className={`object-cover object-top transition-opacity duration-500 ease-[var(--ease-out-soft)] ${
                    index === active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                ),
              )}

              {step.hotspots.map((hotspot, index) => {
                  const on = spot === index;
                  return (
                    <button
                      key={`${step.id}-${hotspot.title}`}
                      type="button"
                      aria-label={`Destaque ${LETTERS[index]}: ${hotspot.title}`}
                      aria-pressed={pinned === index}
                      onClick={() => togglePinned(index)}
                      onPointerEnter={hoverOn(index)}
                      onPointerLeave={hoverOff}
                      style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%`, animationDelay: `${150 + index * 60}ms` }}
                      className="absolute z-10 -ml-4 -mt-4 grid size-8 place-items-center rounded-full motion-safe:animate-pop-in"
                    >
                      <span
                        aria-hidden="true"
                        className={`grid size-6 place-items-center rounded-full font-mono text-[0.7rem] font-medium shadow-float ring-4 transition-[transform,background-color] duration-300 sm:size-7 ${
                          on ? 'scale-110 bg-accent text-[#0a1220] ring-accent/35' : 'bg-primary text-primary-foreground ring-primary/20'
                        }`}
                      >
                        {LETTERS[index]}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Indicadores numerados das telas. */}
        <div className="mt-7">
          <div role="tablist" aria-label="Telas da demonstração" onPointerEnter={warmUp} onFocus={warmUp} onTouchStart={warmUp} className="relative flex items-center justify-between gap-0.5 sm:justify-start sm:gap-3">
            <span aria-hidden="true" className="absolute inset-x-5 top-1/2 h-px bg-border-strong sm:right-auto sm:w-[calc(100%-2.5rem)]" />
            {steps.map((item, index) => {
              const selected = index === active;
              return (
                <button
                  key={item.id}
                  ref={element => {
                    tabRefs.current[index] = element;
                  }}
                  id={`${baseId}-tab-${index}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={panelId}
                  aria-label={`${String(index + 1).padStart(2, '0')} — ${item.label}`}
                  tabIndex={selected ? 0 : -1}
                  onPointerEnter={onPointerEnter(index)}
                  onClick={() => select(index)}
                  onFocus={() => select(index)}
                  onKeyDown={onKeyDown}
                  title={item.label}
                  className="group relative grid size-11 shrink-0 place-items-center rounded-full"
                >
                  <span
                    aria-hidden="true"
                    className={`grid place-items-center rounded-full border font-mono text-xs transition-[width,height,background-color,border-color,color,box-shadow] duration-300 ease-[var(--ease-out-soft)] ${
                      selected
                        ? 'size-10 border-primary bg-primary text-primary-foreground shadow-float ring-4 ring-primary/15'
                        : 'size-8 border-border-strong bg-background text-muted group-hover:border-foreground/50 group-hover:text-foreground'
                    }`}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </button>
              );
            })}
          </div>
          <p aria-live="polite" className="mt-4 flex items-baseline gap-3 text-sm">
            <span className="font-mono text-xs text-muted">
              Tela {String(active + 1).padStart(2, '0')}/{String(steps.length).padStart(2, '0')}
            </span>
            <span className="font-medium text-foreground">{step.label}</span>
          </p>
          <p className="mt-1 text-xs text-muted">Passe o mouse ou toque em um número para trocar a tela.</p>
        </div>
      </div>

      {/* Explicação da tela ativa. */}
      <div className="lg:col-span-4">
        {/* Sem animação na primeira pintura; nas trocas, o bloco entra por CSS. */}
        <div key={step.id} className={interacted ? 'motion-safe:animate-fade-up' : undefined}>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted">{step.label}</p>
            <h2 className="mt-3 text-balance font-serif text-3xl leading-tight text-foreground">{step.title}</h2>
            <p className="mt-3 leading-relaxed text-muted">{step.summary}</p>

            <ul className="mt-7 border-t border-border">
              {step.hotspots.map((hotspot, index) => {
                const on = spot === index;
                return (
                  <li key={hotspot.title}>
                    <button
                      type="button"
                      aria-pressed={pinned === index}
                      onClick={() => togglePinned(index)}
                      onPointerEnter={hoverOn(index)}
                      onPointerLeave={hoverOff}
                      className={`flex w-full gap-4 border-b border-border py-4 text-left transition-colors ${on ? 'bg-accent-soft/70' : 'hover:bg-surface-muted/50'}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full font-mono text-[0.7rem] transition-colors ${
                          on ? 'bg-accent text-[#0a1220]' : 'bg-primary text-primary-foreground'
                        }`}
                      >
                        {LETTERS[index]}
                      </span>
                      <span>
                        <span className="block font-medium text-foreground">{hotspot.title}</span>
                        <span className="mt-1 block text-sm leading-relaxed text-muted">{hotspot.description}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
        </div>

        <p className="mt-7 flex items-start gap-2 text-xs leading-relaxed text-muted">
          <Info aria-hidden="true" className="mt-px size-4 shrink-0" />
          Reproduções das telas do L.U.M.E. com pessoas e dados fictícios, criados só para demonstração. Esta página não se conecta ao sistema nem a
          nenhum dado de clínica.
        </p>
      </div>
    </div>
  );
}
