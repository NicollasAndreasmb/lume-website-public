'use client';

import { LazyMotion, MotionConfig } from 'motion/react';
import { ThemeProvider } from 'next-themes';
import type { ReactNode } from 'react';

const loadFeatures = () => import('./motion-features').then(module => module.default);

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange storageKey="lume-theme">
      {/* strict: só o componente leve `m` é permitido (o `motion` completo quebraria a divisão do bundle). */}
      <LazyMotion features={loadFeatures} strict>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </LazyMotion>
    </ThemeProvider>
  );
}
