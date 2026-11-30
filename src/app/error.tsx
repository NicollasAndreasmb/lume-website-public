'use client';

import Link from 'next/link';
import { buttonClasses } from '@/components/ui/button-link';
import { Container, Eyebrow } from '@/components/ui/layout-primitives';

// Erro inesperado ao renderizar uma página. Nenhum detalhe técnico é exibido.
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Container className="flex min-h-[60dvh] flex-col items-start justify-center py-20">
      <Eyebrow>Algo deu errado</Eyebrow>
      <h1 className="mt-6 font-serif text-[2.4rem] leading-[1.05] text-foreground sm:text-5xl">Não foi possível carregar esta página.</h1>
      <p className="mt-4 max-w-md text-lg text-muted">Tente novamente. Se o problema continuar, volte mais tarde.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={reset} className={buttonClasses('primary', 'lg')}>
          Tentar novamente
        </button>
        <Link href="/" className={buttonClasses('secondary', 'lg')}>
          Voltar para o início
        </Link>
      </div>
    </Container>
  );
}
