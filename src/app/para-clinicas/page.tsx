import { ProgressSteps } from '@/components/effects/progress-steps';
import { ButtonLink } from '@/components/ui/button-link';
import { Container, Eyebrow, PageIntro } from '@/components/ui/layout-primitives';
import { Reveal } from '@/components/ui/reveal';
import { contactHref } from '@/config/site';
import { onboardingSteps } from '@/content/onboarding';
import { roles } from '@/content/platform';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Para clínicas',
  description:
    'Como uma clínica começa a usar o L.U.M.E.: conversa inicial, apresentação, cadastro da clínica, acesso do administrador e convite da equipe.',
  path: '/para-clinicas',
});

const STEP_NOTES = ['Canal informado na página de contato', 'Com base na rotina da sua equipe', 'Feito pela equipe L.U.M.E.', 'Convite por e‑mail', 'Cada pessoa com o próprio perfil'];

export default function ForClinicsPage() {
  return (
    <>
      <PageIntro
        eyebrow="Para clínicas"
        title={
          <>
            Como a sua clínica <em className="italic">começa.</em>
          </>
        }
        lead="A entrada é acompanhada pela equipe, do primeiro contato até o convite de cada profissional. Não existe cadastro aberto ao público, e as condições comerciais são apresentadas diretamente na conversa."
        aside={
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-7">
            <dl className="divide-y divide-border">
              {[
                ['Etapas', `${onboardingSteps.length}, da conversa ao convite da equipe`],
                ['Cadastro da clínica', 'Feito pela equipe L.U.M.E.'],
                ['Condições comerciais', 'Apresentadas na conversa'],
              ].map(([term, detail]) => (
                <div key={term} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 first:pt-0">
                  <dt className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">{term}</dt>
                  <dd className="text-sm text-foreground">{detail}</dd>
                </div>
              ))}
            </dl>
            <ButtonLink href={contactHref} size="lg" arrow className="mt-5 w-full">
              Informações de contato
            </ButtonLink>
          </div>
        }
      />

      <section aria-labelledby="etapas-title" className="py-16 sm:py-24">
        <Container>
          <Eyebrow>Etapas</Eyebrow>
          <h2 id="etapas-title" className="mb-14 mt-5 max-w-2xl text-balance font-serif text-[2rem] leading-[1.08] sm:text-[2.6rem]">
            Cinco passos, do primeiro contato à equipe trabalhando.
          </h2>
          <ProgressSteps
            steps={onboardingSteps.map((step, index) => ({
              title: step.title,
              content: (
                <div className="max-w-xl">
                  <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">{STEP_NOTES[index]}</p>
                  <p className="mt-2 text-lg leading-relaxed text-foreground/90">{step.description}</p>
                </div>
              ),
            }))}
          />
        </Container>
      </section>

      <section aria-labelledby="perfis-title" className="border-t border-border bg-surface py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Quem participa</Eyebrow>
            <h2 id="perfis-title" className="mt-5 text-balance font-serif text-[2rem] leading-[1.08] sm:text-[2.4rem]">
              Três perfis, cada um com o que precisa ver.
            </h2>
            <p className="mt-4 leading-relaxed text-muted">O administrador define o perfil de cada pessoa ao convidá-la.</p>
          </div>
          <ol className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3 lg:col-span-8">
            {roles.map((role, index) => (
              <li key={role.name} className="bg-background p-6 sm:p-7">
                <Reveal delay={index * 0.08} y={10}>
                  <span className="font-mono text-xs text-muted">{String(index + 1).padStart(2, '0')}</span>
                  <h3 className="mt-6 font-serif text-2xl text-foreground">{role.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{role.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </Container>
      </section>
    </>
  );
}
