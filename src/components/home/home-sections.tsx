import { ArrowUpRight, Ban, Check } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { ScrollTilt } from '@/components/effects/scroll-tilt';
import { Reveal } from '@/components/ui/reveal';
import { Container, Eyebrow } from '@/components/ui/layout-primitives';
import { domains, featuresByDomain } from '@/content/features';
import { notDoing } from '@/content/platform';
import { RoutineFlow } from './routine-flow';

const PROFILE_TABS = ['Resumo', 'Atendimentos', 'Objetivos', 'Atividades', 'Perfil do aluno', 'Avaliações', 'Relatórios', 'Documentos'];

/** O perfil do paciente, numa moldura que assenta conforme a página rola. */
export function ProductShowcase() {
  return (
    <section aria-labelledby="perfil-title" className="relative overflow-x-clip pb-20 sm:pb-28">
      <Container>
        <div className="grid gap-6 border-t border-border pt-10 lg:grid-cols-12">
          <Eyebrow index="01" className="lg:col-span-3">
            O perfil
          </Eyebrow>
          <div className="lg:col-span-9">
            <h2 id="perfil-title" className="max-w-3xl text-balance font-serif text-[2rem] leading-[1.08] tracking-[-0.015em] sm:text-[2.6rem]">
              Ao abrir um paciente, a equipe encontra o contexto inteiro — não uma pasta por assunto.
            </h2>
            <ul aria-label="Abas do perfil do paciente" className="mt-6 flex flex-wrap gap-2">
              {PROFILE_TABS.map(tab => (
                <li key={tab} className="rounded-full border border-border bg-surface px-3 py-1 font-mono text-[0.7rem] text-muted">
                  {tab}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <ScrollTilt className="mt-12 sm:mt-16">
          <Image
            src="/demo/perfil-hero.webp"
            alt="Perfil de um paciente fictício no L.U.M.E., com abas de atendimentos, objetivos, atividades, avaliações, relatórios e documentos."
            width={1470}
            height={840}
            quality={90}
            sizes="(min-width: 1312px) 1180px, 94vw"
            className="h-auto w-full"
          />
        </ScrollTilt>
        <p className="mt-6 text-center font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">
          Reprodução da tela · paciente e dados fictícios
        </p>
      </Container>
    </section>
  );
}

/** Índice editorial das quatro frentes — linhas, não cartões. */
export function DomainIndex() {
  return (
    <section aria-labelledby="frentes-title" className="pb-20 sm:pb-28">
      <Container>
        <div className="grid gap-6 border-t border-border pt-10 lg:grid-cols-12">
          <Eyebrow index="02" className="lg:col-span-3">
            O que há dentro
          </Eyebrow>
          <div className="lg:col-span-9">
            <h2 id="frentes-title" className="max-w-3xl text-balance font-serif text-[2rem] leading-[1.08] tracking-[-0.015em] sm:text-[2.6rem]">
              Onze recursos, organizados em quatro frentes da rotina clínica.
            </h2>
          </div>
        </div>

        <ul className="mt-12 border-t border-foreground/80">
          {domains.map((domain, index) => {
            const items = featuresByDomain(domain.id);
            return (
              <li key={domain.id}>
                <Reveal delay={index * 0.05} y={12}>
                  <Link
                    href={`/funcionalidades#${domain.id}`}
                    className="group relative grid gap-4 overflow-hidden border-b border-border py-8 sm:grid-cols-[5rem_1fr_auto] sm:items-baseline sm:gap-8 lg:grid-cols-[6rem_minmax(0,20rem)_1fr_auto]"
                  >
                    {/* Preenchimento na cor da frente, que entra no hover/foco. */}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-0 origin-left scale-x-0 ${domain.tone.soft} transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-x-100 group-focus-visible:scale-x-100`}
                    />
                    <span className="relative flex items-center gap-3 font-mono text-sm text-muted">
                      <span aria-hidden="true" className={`size-2.5 rounded-full ${domain.tone.dot}`} />
                      {domain.number}
                    </span>
                    <span className="relative">
                      <span className="block font-serif text-4xl tracking-[-0.012em] text-foreground transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:translate-x-2 sm:text-5xl">
                        {domain.name}
                      </span>
                      <span className="mt-2 block text-sm text-muted">{domain.headline}</span>
                    </span>
                    <span className="relative hidden text-sm leading-relaxed text-foreground/85 lg:block">
                      {items.map(item => item.title).join(' · ')}
                    </span>
                    <span className="relative hidden size-11 place-items-center rounded-full border border-border-strong text-foreground transition-[background-color,color,transform] duration-300 group-hover:rotate-45 group-hover:bg-foreground group-hover:text-background sm:grid">
                      <ArrowUpRight aria-hidden="true" className="size-5" />
                    </span>
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

export function RoutineBand() {
  return (
    <section aria-labelledby="rotina-title" className="relative overflow-hidden bg-ink-band py-20 text-ink-band-foreground sm:py-28">
      <Container>
        <div className="grid gap-6 lg:grid-cols-12">
          <p className="flex items-center gap-3 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-ink-band-muted lg:col-span-3">
            <span className="text-ink-band-foreground">03</span>
            <span aria-hidden="true" className="h-px w-6 bg-white/25" />
            Como a rotina flui
          </p>
          <h2 id="rotina-title" className="max-w-3xl text-balance font-serif text-[2rem] leading-[1.08] tracking-[-0.015em] sm:text-[2.6rem] lg:col-span-9">
            Do acesso ao relatório, <em className="italic text-brand-amber">sem redigitar</em> o que já foi registrado.
          </h2>
        </div>
        <RoutineFlow />
      </Container>
    </section>
  );
}

export function PrincipleSection() {
  return (
    <section aria-labelledby="principio-title" className="py-20 sm:py-28">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <Eyebrow index="04">Um princípio</Eyebrow>
          <h2 id="principio-title" className="mt-6 text-balance font-serif text-[2.3rem] leading-[1.04] tracking-[-0.012em] sm:text-[3.4rem]">
            Uma ferramenta de organização — <em className="italic">não de decisão.</em>
          </h2>
          <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted">
            O L.U.M.E. ajuda a equipe a registrar, encontrar e acompanhar. Os indicadores que exibe são calculados a partir de dados visíveis
            na própria tela, com regras simples que qualquer profissional consegue explicar.
          </p>
          <Link href="/sobre" className="link-underline mt-8 inline-flex items-center gap-2 font-medium text-foreground">
            Conheça os princípios da plataforma
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <Reveal className="lg:col-span-4 lg:col-start-9 lg:self-end">
          <ul className="divide-y divide-border border-y border-border">
            {notDoing.map(item => (
              <li key={item} className="flex items-center gap-4 py-4 text-foreground">
                <Ban aria-hidden="true" className="size-5 shrink-0 text-danger" />
                {item}
              </li>
            ))}
            <li className="flex items-center gap-4 py-4 font-medium text-foreground">
              <Check aria-hidden="true" className="size-5 shrink-0 text-success" />A decisão é sempre do profissional.
            </li>
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}

const NEXT_STEPS = [
  {
    href: '/demonstracao',
    eyebrow: 'Demonstração',
    title: 'Veja as telas por dentro',
    text: 'Seis telas do sistema, com dados fictícios, e o que cada parte faz.',
    image: { src: '/demo/agenda.webp', alt: '' },
  },
  {
    href: '/para-clinicas',
    eyebrow: 'Para clínicas',
    title: 'Como a sua clínica começa',
    text: 'Da primeira conversa ao convite de cada profissional.',
    image: { src: '/demo/inicio.webp', alt: '' },
  },
];

export function NextSteps() {
  return (
    <section aria-labelledby="proximos-title" className="pb-20 sm:pb-28">
      <Container>
        <h2 id="proximos-title" className="sr-only">
          Continue conhecendo
        </h2>
        <ul className="grid gap-5 md:grid-cols-2">
          {NEXT_STEPS.map(step => (
            <li key={step.href}>
              <Link
                href={step.href}
                className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-surface transition-[border-color,box-shadow] duration-300 hover:border-border-strong hover:shadow-float"
              >
                <div className="p-7 sm:p-9">
                  <p className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted">{step.eyebrow}</p>
                  <p className="mt-3 flex items-start justify-between gap-4 font-serif text-3xl leading-tight text-foreground">
                    {step.title}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="mt-1 size-6 shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                    />
                  </p>
                  <p className="mt-2 text-muted">{step.text}</p>
                </div>
                <div className="relative mt-auto h-48 overflow-hidden sm:h-56">
                  <Image
                    src={step.image.src}
                    alt={step.image.alt}
                    width={1600}
                    height={1000}
                    sizes="(min-width: 768px) 46vw, 92vw"
                    className="absolute left-7 top-0 w-[calc(100%-1.75rem)] max-w-none rounded-tl-xl border-l border-t border-border shadow-float transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:-translate-y-2 sm:left-9 sm:w-[calc(100%-2.25rem)]"
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
