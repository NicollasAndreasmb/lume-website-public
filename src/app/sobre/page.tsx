import { Ban, Check } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button-link';
import { BrandDots, Container, Eyebrow } from '@/components/ui/layout-primitives';
import { Reveal } from '@/components/ui/reveal';
import { contactHref, siteConfig } from '@/config/site';
import { notDoing, pillars, scatteredSources } from '@/content/platform';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Sobre',
  description:
    'Por que o L.U.M.E. existe, os princípios que orientam a plataforma e como ela trata acesso e separação de dados entre clínicas.',
  path: '/sobre',
});

const CARE = [
  { title: 'Separação entre clínicas', text: 'Cada usuário pertence a uma clínica. As regras de acesso são aplicadas no próprio banco de dados — uma clínica não consulta nem altera dados de outra.' },
  { title: 'Acesso por perfil', text: 'Administração e supervisão acompanham a clínica toda; cada aplicador(a) vê os pacientes sob sua responsabilidade.' },
  { title: 'Entrada por convite', text: 'Não há cadastro aberto. O administrador convida cada pessoa por e‑mail e define o perfil dela.' },
  { title: 'Registro de alterações', text: 'Ações relevantes ficam registradas — quem fez o quê e quando — para consulta da administração.' },
];

export default function AboutPage() {
  return (
    <>
      {/* Abertura em formato de manifesto: frase longa, sem imagem. */}
      <section aria-labelledby="page-title" className="border-b border-border">
        <Container className="pb-16 pt-14 sm:pb-24 sm:pt-20">
          <Eyebrow className="motion-safe:animate-rise">Sobre o L.U.M.E.</Eyebrow>
          <h1
            id="page-title"
            className="mt-7 max-w-5xl text-balance font-serif type-manifesto font-normal text-foreground motion-safe:animate-rise"
          >
            Em muitas clínicas, o histórico de um paciente fica espalhado entre{' '}
            {scatteredSources.slice(0, 4).map((source, index, list) => (
              <span key={source}>
                <span className="italic text-muted">{source.toLowerCase()}</span>
                {index < list.length - 2 ? ', ' : index === list.length - 2 ? ' e ' : ''}
              </span>
            ))}
            . O L.U.M.E. existe para <em className="italic underline decoration-brand-amber decoration-[0.08em] underline-offset-[0.12em]">reunir</em>{' '}
            esse acompanhamento em um fluxo único.
          </h1>
          <p className="mt-8 max-w-2xl text-pretty text-lg leading-relaxed text-muted [animation-delay:120ms] motion-safe:animate-rise">
            Consultar a evolução, preparar uma supervisão ou montar um relatório não deveria virar uma busca. A plataforma organiza o que a equipe já
            faz — para sobrar mais tempo com o paciente.
          </p>
        </Container>
      </section>

      <section aria-labelledby="principios-title" className="py-16 sm:py-24">
        <Container>
          <Eyebrow>Princípios</Eyebrow>
          <h2 id="principios-title" className="sr-only">
            Princípios
          </h2>
          <ol className="mt-10 grid gap-12 md:grid-cols-3 md:gap-8">
            {pillars.map((pillar, index) => (
              <li key={pillar.title}>
                <Reveal delay={index * 0.08}>
                  <span aria-hidden="true" className="block font-serif text-[5rem] leading-none tracking-[-0.04em] text-muted/70">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-4 border-t border-foreground/70 pt-5 font-serif text-2xl text-foreground">{pillar.title}</h3>
                  <p className="mt-3 leading-relaxed text-muted">{pillar.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section aria-labelledby="limites-title" className="bg-ink-band py-16 text-ink-band-foreground sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 id="limites-title" className="text-balance font-serif text-[2.2rem] leading-[1.05] sm:text-[3rem]">
              Uma ferramenta de organização — <em className="italic text-brand-amber">não de decisão.</em>
            </h2>
            <p className="mt-6 max-w-xl leading-relaxed text-ink-band-muted">
              Os indicadores exibidos são calculados a partir de dados visíveis na própria tela, com regras simples que qualquer profissional consegue
              explicar. As sugestões — por exemplo, um objetivo que atingiu a meta — podem ser dispensadas.
            </p>
          </div>
          <ul className="divide-y divide-white/10 border-y border-white/10 lg:col-span-5 lg:col-start-8 lg:self-center">
            {notDoing.map(item => (
              <li key={item} className="flex items-center gap-4 py-4">
                <Ban aria-hidden="true" className="size-5 shrink-0 text-[#ff9b9b]" />
                {item}
              </li>
            ))}
            <li className="flex items-center gap-4 py-4 font-medium">
              <Check aria-hidden="true" className="size-5 shrink-0 text-brand-green" />A decisão é sempre do profissional.
            </li>
          </ul>
        </Container>
      </section>

      <section aria-labelledby="cuidados-title" className="py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Acesso e dados</Eyebrow>
            <h2 id="cuidados-title" className="mt-5 text-balance font-serif text-[2rem] leading-[1.08] sm:text-[2.4rem]">
              Cuidados que fazem parte da base.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              A adequação à LGPD depende também dos processos de cada clínica e de avaliação jurídica — por isso não fazemos essa declaração de forma
              genérica.
            </p>
          </div>
          <dl className="grid gap-x-10 sm:grid-cols-2 lg:col-span-8">
            {CARE.map(item => (
              <div key={item.title} className="border-t border-border py-6">
                <dt className="font-medium text-foreground">{item.title}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted">{item.text}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section aria-labelledby="quem-title" className="border-t border-border bg-surface py-16 sm:py-20">
        <Container className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <BrandDots />
            <h2 id="quem-title" className="mt-4 font-serif text-3xl text-foreground">
              Quem desenvolve
            </h2>
            <p className="mt-3 leading-relaxed text-muted">
              O L.U.M.E. é desenvolvido pela {siteConfig.team} Algumas estruturas — como o formato de coleta das sessões e os critérios de
              objetivos — seguem em validação com profissionais da área e podem evoluir.
            </p>
          </div>
          <ButtonLink href={contactHref} size="lg" arrow>
            Informações de contato
          </ButtonLink>
        </Container>
      </section>
    </>
  );
}
