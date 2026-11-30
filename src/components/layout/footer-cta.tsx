'use client';

import { usePathname } from 'next/navigation';
import { contactHref } from '@/config/site';
import { ButtonLink } from '@/components/ui/button-link';

/** Chamada do rodapé. Na própria página de contato, aponta para as etapas em vez de recarregar a página. */
export function FooterCta() {
  const onContact = usePathname() === contactHref;
  return (
    <>
      <p className="max-w-md text-balance font-serif text-3xl leading-tight sm:text-4xl">
        {onContact ? 'Quer saber como uma clínica começa a usar o L.U.M.E.?' : 'Quer levar o L.U.M.E. para a rotina da sua clínica?'}
      </p>
      <ButtonLink href={onContact ? '/para-clinicas' : contactHref} variant="inverse" size="lg" arrow className="mt-8">
        {onContact ? 'Ver as etapas' : 'Informações de contato'}
      </ButtonLink>
    </>
  );
}
