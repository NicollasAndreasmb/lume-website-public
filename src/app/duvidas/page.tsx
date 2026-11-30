import { Plus } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button-link';
import { Container, Eyebrow } from '@/components/ui/layout-primitives';
import { contactHref } from '@/config/site';
import { faqItems } from '@/content/faq';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Dúvidas frequentes',
  description: 'Respostas sobre o L.U.M.E.: decisões clínicas, separação de dados entre clínicas, perfis de acesso, convites, relatórios, LGPD e condições comerciais.',
  path: '/duvidas',
});

// Dados estruturados (schema.org FAQPage) a partir do mesmo conteúdo exibido.
// O JSON é serializado com "<" escapado para não fechar a tag <script>.
const faqJsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqItems.map(item => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
}).replace(/</g, '\\u003c');

export default function FaqPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd }} />
      <section aria-labelledby="page-title" className="pb-20 pt-14 sm:pb-28 sm:pt-20">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <Eyebrow className="motion-safe:animate-rise">Dúvidas frequentes</Eyebrow>
              <h1
                id="page-title"
                className="mt-6 text-balance font-serif type-title-sm font-normal text-foreground motion-safe:animate-rise"
              >
                Perguntas que <em className="italic">costumamos ouvir.</em>
              </h1>
              <p className="mt-6 leading-relaxed text-muted">Não encontrou o que procura? Veja a disponibilidade do canal de contato.</p>
              <ButtonLink href={contactHref} variant="secondary" size="lg" arrow className="mt-8">
                Informações de contato
              </ButtonLink>
            </div>
          </div>

          <div className="border-t border-foreground/70 lg:col-span-8">
            {faqItems.map((item, index) => (
              <details key={item.question} className="faq-item group border-b border-border">
                <summary className="flex cursor-pointer list-none items-start gap-5 py-6 text-left transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
                  <span aria-hidden="true" className="w-7 shrink-0 pt-1.5 font-mono text-xs text-muted">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="flex-1 font-serif text-xl leading-snug text-foreground sm:text-2xl">{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full border border-border-strong text-muted transition-[transform,background-color,color] duration-300 ease-[var(--ease-out-soft)] group-open:rotate-45 group-open:bg-foreground group-open:text-background"
                  >
                    <Plus className="size-4" />
                  </span>
                </summary>
                <p className="max-w-2xl pb-7 pl-12 pr-4 text-pretty leading-relaxed text-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
