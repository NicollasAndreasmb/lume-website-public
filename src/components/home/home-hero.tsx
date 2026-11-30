import { LogIn } from 'lucide-react';
import { HeroGlow } from '@/components/effects/hero-glow';
import { ButtonLink } from '@/components/ui/button-link';
import { Container, Eyebrow } from '@/components/ui/layout-primitives';
import { contactHref, signInHref } from '@/config/site';
import { scatteredSources } from '@/content/platform';

/** Ficha "antes/depois": as fontes espalhadas são riscadas uma a uma (CSS puro). */
function ScatteredCard() {
  return (
    <figure className="relative rounded-2xl border border-border bg-surface p-6 shadow-float sm:p-7">
      <figcaption className="flex items-center justify-between font-mono text-[0.68rem] uppercase tracking-[0.16em] text-muted">
        <span>Onde está o histórico?</span>
        <span aria-hidden="true">ficha 01</span>
      </figcaption>
      <ul className="ruled mt-5 text-[1.05rem] leading-9 text-foreground">
        {scatteredSources.map((source, index) => (
          <li
            key={source}
            className="relative w-fit motion-safe:animate-[fade-dim_0.6s_ease_forwards] motion-reduce:opacity-70"
            style={{ animationDelay: `${900 + index * 220}ms` }}
          >
            {source}
            <span
              aria-hidden="true"
              className="absolute inset-x-[-0.2em] top-1/2 h-[1.5px] origin-left scale-x-0 bg-danger/80 motion-safe:animate-[strike_0.5s_cubic-bezier(0.22,1,0.36,1)_forwards] motion-reduce:scale-x-100"
              style={{ animationDelay: `${900 + index * 220}ms` }}
            />
          </li>
        ))}
      </ul>
      <p className="mt-5 flex items-center gap-3 border-t border-border pt-5 font-serif text-xl italic text-foreground">
        <span aria-hidden="true" className="grid size-7 place-items-center rounded-full bg-primary font-sans text-sm not-italic text-primary-foreground">
          →
        </span>
        Um perfil por paciente.
      </p>
      <p className="sr-only">Papel, planilhas, pastas na nuvem, documentos avulsos e PEI/PII dão lugar a um único perfil por paciente.</p>
    </figure>
  );
}

export function HomeHero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-x-clip">
      <HeroGlow className="-left-[34rem] -top-16 text-brand-amber/45 md:-left-[15rem] md:top-[7rem] dark:text-brand-amber" />
      <Container className="relative pb-16 pt-12 sm:pb-24 sm:pt-20">
        <Eyebrow className="motion-safe:animate-rise">Gestão psicopedagógica para clínicas ABA</Eyebrow>
        <h1
          id="hero-title"
          className="mt-7 max-w-[15ch] text-balance font-serif type-display font-normal text-foreground motion-safe:animate-rise"
        >
          O acompanhamento de cada paciente, <em className="italic text-foreground/80">em um só lugar.</em>
        </h1>

        <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="[animation-delay:120ms] motion-safe:animate-rise lg:col-span-6">
            <p className="max-w-xl text-pretty text-lg leading-relaxed text-muted sm:text-xl">
              O L.U.M.E. reúne atendimentos, objetivos, atividades, avaliações, relatórios e documentos a partir do paciente — para a equipe
              registrar rápido, encontrar o que precisa e acompanhar a evolução sem reconstruir o contexto a cada consulta.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={contactHref} size="lg" arrow>
                Informações de contato
              </ButtonLink>
              <ButtonLink href={signInHref} variant="secondary" size="lg">
                <LogIn aria-hidden="true" className="size-4" />
                Entrar no sistema
              </ButtonLink>
            </div>
            <p className="mt-6 text-sm text-muted">As decisões clínicas e pedagógicas continuam com o profissional.</p>
          </div>
          <div className="[animation-delay:240ms] motion-safe:animate-rise lg:col-span-5 lg:col-start-8">
            <ScatteredCard />
          </div>
        </div>
      </Container>
    </section>
  );
}
