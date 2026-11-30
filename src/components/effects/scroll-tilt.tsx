'use client';

/*
 * Moldura que "assenta" conforme a página rola: chega levemente inclinada para
 * trás e menor, e fica plana quando o centro dela alcança o meio da tela.
 *
 * - Movimento só com tela larga e ponteiro com hover (mouse/trackpad). Em
 *   celulares, tablets touch e celulares em paisagem, a moldura fica parada.
 * - Com prefers-reduced-motion, nenhum transform ligado à rolagem.
 * - Inclinação máxima de 12° com perspectiva de 1200 px: a borda inferior
 *   alarga só ~4% (ângulos maiores causavam rolagem horizontal em 1280 px).
 * - Usa `m` (LazyMotion) para não carregar o Motion completo.
 */
import { useReducedMotion, useScroll, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef, useSyncExternalStore, type ReactNode } from 'react';

const MOTION_CAPABLE = '(min-width: 768px) and (hover: hover) and (pointer: fine)';

function subscribeToCapability(onChange: () => void) {
  const query = window.matchMedia(MOTION_CAPABLE);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

const readCapability = () => window.matchMedia(MOTION_CAPABLE).matches;
const serverCapability = () => false;

const MAX_TILT_DEG = 12;
const START_SCALE = 0.92;
const START_OFFSET_PX = 40;

export function ScrollTilt({ children, className = '' }: { children: ReactNode; className?: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const capable = useSyncExternalStore(subscribeToCapability, readCapability, serverCapability);
  const moves = capable && !prefersReduced;

  // 0 quando o topo da moldura entra pela base da tela; 1 quando o centro dela chega ao meio.
  const { scrollYProgress } = useScroll({ target: frameRef, offset: ['start end', 'center center'] });
  const remaining = useTransform(scrollYProgress, progress => (moves ? 1 - progress : 0));
  const rotateX = useTransform(remaining, value => value * MAX_TILT_DEG);
  const scale = useTransform(remaining, value => 1 - value * (1 - START_SCALE));
  const y = useTransform(remaining, value => value * START_OFFSET_PX);

  return (
    <div ref={frameRef} className={`relative [perspective:1200px] ${className}`}>
      <m.div
        style={{ rotateX, scale, y, transformOrigin: '50% 0%' }}
        className="mx-auto w-full rounded-[22px] border border-border-strong/70 bg-surface-muted p-1.5 shadow-deep will-change-transform sm:p-2.5"
      >
        <div className="overflow-hidden rounded-[16px] border border-border bg-surface">{children}</div>
      </m.div>
    </div>
  );
}
