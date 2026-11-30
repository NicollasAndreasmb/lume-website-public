import { ScreenGallery } from '@/components/demo/screen-gallery';
import { ButtonLink } from '@/components/ui/button-link';
import { Container, Eyebrow } from '@/components/ui/layout-primitives';
import { contactHref } from '@/config/site';
import { tourSteps } from '@/content/tour';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Demonstração',
  description: 'Conheça por dentro as telas do L.U.M.E. — início, pacientes, perfil, registro de atendimento, agenda e relatórios — com dados fictícios.',
  path: '/demonstracao',
});

export default function DemoPage() {
  return (
    <>
      <section aria-labelledby="page-title" className="pb-16 pt-12 sm:pb-24 sm:pt-16">
        <Container>
          <div className="grid gap-6 border-b border-border pb-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <Eyebrow className="motion-safe:animate-rise">Demonstração</Eyebrow>
              <h1
                id="page-title"
                className="mt-5 text-balance font-serif type-title font-normal text-foreground motion-safe:animate-rise"
              >
                Conheça as telas <em className="italic">por dentro.</em>
              </h1>
            </div>
            <p className="text-pretty leading-relaxed text-muted [animation-delay:120ms] motion-safe:animate-rise lg:col-span-4">
              Seis telas do sistema, reproduzidas com dados fictícios. Passe o mouse ou toque nos números para trocar de tela, e nas letras para ver o que cada parte faz.
            </p>
          </div>

          <div className="mt-10 sm:mt-14">
            <ScreenGallery steps={tourSteps} />
          </div>
        </Container>
      </section>

      <section aria-labelledby="demo-fim" className="border-t border-border bg-surface py-16 sm:py-20">
        <Container className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 id="demo-fim" className="text-balance font-serif text-3xl text-foreground sm:text-4xl">
              Quer ver com a rotina da sua clínica?
            </h2>
            <p className="mt-3 max-w-xl text-muted">A apresentação da plataforma parte de como a sua equipe trabalha hoje. Veja a disponibilidade do canal de contato.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={contactHref} size="lg" arrow>
              Informações de contato
            </ButtonLink>
            <ButtonLink href="/funcionalidades" variant="secondary" size="lg">
              Ver funcionalidades
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
