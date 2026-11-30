import { Mail, MessageSquareText, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { ContactForm } from '@/components/forms/contact-form';
import { Container, Eyebrow } from '@/components/ui/layout-primitives';
import { onboardingSteps } from '@/content/onboarding';
import { isContactConfigured } from '@/lib/contact/email';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Contato',
  description: 'Informações de contato da equipe L.U.M.E. e disponibilidade do canal de mensagens do site.',
  path: '/contato',
});

const NOTES = [
  { icon: MessageSquareText, text: 'Conte um pouco sobre a rotina da clínica — isso ajuda a preparar a conversa.' },
  { icon: Mail, text: 'A resposta chega pelo e‑mail que você informar.' },
  { icon: ShieldCheck, text: 'Não envie dados de pacientes por este formulário.' },
];

export default function ContactPage() {
  // A página é estática: o estado vem do ambiente do build (na Vercel, o mesmo
  // do POST; mudar as variáveis exige novo deploy). Só o booleano chega ao
  // navegador. O formulário ainda confere em GET /api/contact ao carregar.
  const configured = isContactConfigured({
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    CONTACT_FROM_EMAIL: process.env.CONTACT_FROM_EMAIL,
    CONTACT_TO_EMAIL: process.env.CONTACT_TO_EMAIL,
  });
  return (
    <section aria-labelledby="page-title" className="relative pb-20 pt-12 sm:pb-28 sm:pt-16">
      {/*
        Ordem do DOM = ordem no mobile: título, formulário, informações de apoio.
        No desktop, título e apoio ficam na coluna esquerda, formulário à direita.
      */}
      <Container className="grid gap-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-10">
        <div className="lg:col-span-5">
          <Eyebrow className="motion-safe:animate-rise">Contato</Eyebrow>
          <h1
            id="page-title"
            className="mt-6 text-balance font-serif type-title-sm font-normal text-foreground motion-safe:animate-rise"
          >
            Fale com a <em className="italic">equipe L.U.M.E.</em>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted [animation-delay:120ms] motion-safe:animate-rise">
            {configured
              ? 'Quer conhecer a plataforma ou entender como ela se encaixa na sua clínica? Envie uma mensagem.'
              : 'Quer conhecer a plataforma ou entender como ela se encaixa na sua clínica? O contato por este site ainda não está disponível.'}
          </p>
        </div>

        <div className="[animation-delay:160ms] motion-safe:animate-rise lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
          <ContactForm configured={configured} />
        </div>

        {/* Orientações de preenchimento e próximos passos só fazem sentido com o envio disponível. */}
        {configured && (
          <div className="lg:col-span-5">
            <ul className="space-y-4 border-t border-border pt-8">
              {NOTES.map(({ icon: Icon, text }) => (
                <li key={text} className="flex gap-3 text-sm leading-relaxed text-foreground/90">
                  <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted" />
                  {text}
                </li>
              ))}
            </ul>

            <div className="mt-10 rounded-2xl border border-border bg-surface-muted/60 p-6">
              <p className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted">Depois do envio</p>
              <ol className="mt-4 space-y-3">
                {onboardingSteps.slice(0, 2).map((step, index) => (
                  <li key={step.title} className="flex gap-3 text-sm">
                    <span className="font-mono text-xs text-muted">{String(index + 1).padStart(2, '0')}</span>
                    <span>
                      <span className="font-medium text-foreground">{step.title}.</span> <span className="text-muted">{step.description}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <Link href="/para-clinicas" className="link-underline mt-4 inline-block text-sm font-medium text-foreground">
                Ver todas as etapas
              </Link>
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
