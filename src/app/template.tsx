'use client';

import { useEffect, type ReactNode } from 'react';

// O template é remontado a cada navegação. Na primeira carga não há animação
// (o HTML do servidor aparece imediatamente, sem atrasar o LCP); nas navegações
// seguintes a página entra com um fade curto em CSS, sem JavaScript de animação.
let hasNavigated = false;

export default function Template({ children }: { children: ReactNode }) {
  const animate = hasNavigated;

  useEffect(() => {
    hasNavigated = true;
  }, []);

  return <div className={animate ? 'motion-safe:animate-page-in' : undefined}>{children}</div>;
}
