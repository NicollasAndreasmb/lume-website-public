import Image from 'next/image';
import { DomainNav } from '@/components/features/domain-nav';
import { BrowserFrame } from '@/components/ui/browser-frame';
import { ButtonLink } from '@/components/ui/button-link';
import { Container, PageIntro } from '@/components/ui/layout-primitives';
import { Reveal } from '@/components/ui/reveal';
import { contactHref } from '@/config/site';
import { domains, features, featuresByDomain, type Domain } from '@/content/features';
import { roles } from '@/content/platform';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Funcionalidades',
  description:
    'Pacientes e admissão, registro de atendimentos, agenda, planos e objetivos, relatórios de evolução, documentos, equipe e histórico de alterações — os recursos disponíveis hoje no L.U.M.E.',
  path: '/funcionalidades',
});

/** Visual fixo de cada frente: tela do sistema quando existe; painel tipográfico quando não. */
function DomainVisual({ domain }: { domain: Domain }) {
  if (domain.screen) {
    return (
      <BrowserFrame label={`L.U.M.E. · ${domain.screen.label}`}>
        <Image src={domain.screen.src} alt={domain.screen.alt} width={1600} height={1000} quality={90} sizes="(min-width: 1024px) 40vw, 92vw" className="h-auto w-full" />
      </BrowserFrame>
    );
  }
  return (
    <div className="rounded-[14px] border border-border bg-surface p-6 shadow-deep sm:p-8">
      <p className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted">Perfis de acesso</p>
      <ul className="mt-5 divide-y divide-border">
        {roles.map(role => (
          <li key={role.name} className="py-4">
            <p className="font-serif text-xl text-foreground">{role.name}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{role.text}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 border-t border-border pt-4 text-sm text-muted">As regras de acesso são aplicadas no banco de dados, não apenas na tela.</p>
    </div>
  );
}

export default function FeaturesPage() {
  return (
    <>
      <PageIntro
        eyebrow="Funcionalidades"
        title={
          <>
            O que a equipe encontra <em className="italic">no L.U.M.E.</em>
          </>
        }
        lead="Recursos disponíveis hoje na plataforma, pensados a partir da rotina de clínicas de intervenção ABA — organizados em quatro frentes."
        aside={
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border">
            {[
              [String(features.length), 'recursos'],
              [String(domains.length), 'frentes'],
              ['3', 'perfis de acesso'],
              ['Web', 'sem instalar nada'],
            ].map(([value, label]) => (
              <div key={label} className="bg-surface p-5">
                <dt className="font-mono text-xs text-muted">{label}</dt>
                <dd className="mt-1 font-serif text-4xl text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        }
      />

      <DomainNav domains={domains.map(({ id, number, name, tone }) => ({ id, number, name, tone }))} />

      {domains.map(domain => {
        const items = featuresByDomain(domain.id);
        return (
          <section key={domain.id} id={domain.id} aria-labelledby={`${domain.id}-title`} className="scroll-mt-32 border-b border-border py-16 sm:py-24">
            <Container className="grid gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="min-w-0 lg:col-span-7 lg:row-start-1">
                <p className={`flex items-center gap-3 font-mono text-sm ${domain.tone.text}`}>
                  <span aria-hidden="true" className={`size-2.5 rounded-full ${domain.tone.dot}`} />
                  {domain.number} / {String(domains.length).padStart(2, '0')}
                </p>
                <h2 id={`${domain.id}-title`} className="mt-4 font-serif text-5xl tracking-[-0.012em] text-foreground sm:text-6xl">
                  {domain.name}
                </h2>
                <p className="mt-4 max-w-xl text-balance font-serif text-2xl italic leading-snug text-foreground/85">{domain.headline}</p>
                <p className="mt-4 max-w-xl leading-relaxed text-muted">{domain.summary}</p>

                <ol className="mt-12 border-t border-foreground/70">
                  {items.map((feature, index) => (
                    <li key={feature.title} className="grid gap-3 border-b border-border py-7 sm:grid-cols-[4rem_1fr]">
                      <span className="font-mono text-xs text-muted sm:pt-2">
                        {domain.number}.{index + 1}
                      </span>
                      <div>
                        <h3 className="font-serif text-2xl text-foreground">{feature.title}</h3>
                        <p className="mt-2 max-w-xl leading-relaxed text-muted">{feature.description}</p>
                        <ul className="mt-4 flex flex-wrap gap-2">
                          {feature.details.map(detail => (
                            <li key={detail} className="rounded-full border border-border bg-surface px-3 py-1 text-[0.8rem] text-foreground/85">
                              {detail}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="min-w-0 lg:col-span-5 lg:col-start-8 lg:row-start-1">
                <div className="lg:sticky lg:top-40">
                  <Reveal y={24}>
                    <DomainVisual domain={domain} />
                  </Reveal>
                </div>
              </div>

            </Container>
          </section>
        );
      })}

      <section aria-labelledby="funcionalidades-fim" className="py-16 sm:py-24">
        <Container className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 id="funcionalidades-fim" className="text-balance font-serif text-3xl leading-tight text-foreground sm:text-4xl">
              Prefere ver tudo isso nas telas do sistema?
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
              Algumas estruturas — como o formato de coleta das sessões e os critérios de objetivos — seguem em validação com profissionais da área
              e podem evoluir.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:col-span-5 lg:justify-end">
            <ButtonLink href="/demonstracao" size="lg" arrow>
              Ver a demonstração
            </ButtonLink>
            <ButtonLink href={contactHref} variant="secondary" size="lg">
              Informações de contato
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
