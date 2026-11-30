import type { ReactNode } from 'react';

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[82rem] px-4 sm:px-6 lg:px-10 ${className}`}>{children}</div>;
}

/** Os quatro pontos da marca — L. U. M. E. */
export function BrandDots({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`inline-flex items-center gap-1 ${className}`}>
      <span className="size-1.5 rounded-full bg-brand-green" />
      <span className="size-1.5 rounded-full bg-brand-purple" />
      <span className="size-1.5 rounded-full bg-brand-amber" />
      <span className="size-1.5 rounded-full bg-brand-blue" />
    </span>
  );
}

export function BrandRule({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`inline-flex items-center gap-1.5 ${className}`}>
      <span className="h-px w-8 bg-current opacity-40" />
      <BrandDots />
    </span>
  );
}

/** Rótulo editorial em monoespaçada: índice opcional + texto. */
export function Eyebrow({ index, children, className = '' }: { index?: string; children: ReactNode; className?: string }) {
  return (
    <p className={`flex items-center gap-3 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-muted ${className}`}>
      {index ? <span className="text-foreground">{index}</span> : <BrandDots />}
      <span aria-hidden="true" className="h-px w-6 bg-border-strong" />
      {children}
    </p>
  );
}

type SectionHeaderProps = {
  eyebrow: string;
  index?: string;
  title: ReactNode;
  description?: ReactNode;
  titleId?: string;
  as?: 'h1' | 'h2';
  className?: string;
};

export function SectionHeader({ eyebrow, index, title, description, titleId, as: Heading = 'h2', className = '' }: SectionHeaderProps) {
  return (
    <div className={`max-w-2xl ${className}`}>
      <Eyebrow index={index}>{eyebrow}</Eyebrow>
      <Heading
        id={titleId}
        className="mt-5 text-balance font-serif text-[2rem] font-normal leading-[1.08] tracking-[-0.015em] text-foreground sm:text-[2.6rem]"
      >
        {title}
      </Heading>
      {description && <p className="mt-5 text-pretty text-base leading-relaxed text-muted sm:text-lg">{description}</p>}
    </div>
  );
}

/** Abertura de página interna: título grande, com espaço para uma composição própria ao lado. */
export function PageIntro({
  eyebrow,
  title,
  lead,
  aside,
  titleId = 'page-title',
}: {
  eyebrow: string;
  title: ReactNode;
  lead: ReactNode;
  aside?: ReactNode;
  titleId?: string;
}) {
  return (
    <header className="relative border-b border-border">
      <Container className="grid gap-10 pb-14 pt-14 sm:pb-20 sm:pt-20 lg:grid-cols-12 lg:gap-12">
        <div className={aside ? 'lg:col-span-7' : 'lg:col-span-9'}>
          <Eyebrow className="motion-safe:animate-rise">{eyebrow}</Eyebrow>
          <h1
            id={titleId}
            className="mt-6 text-balance font-serif type-title font-normal text-foreground motion-safe:animate-rise"
          >
            {title}
          </h1>
          <p className="mt-7 max-w-2xl text-pretty text-lg leading-relaxed text-muted [animation-delay:120ms] motion-safe:animate-rise">
            {lead}
          </p>
        </div>
        {aside && <div className="[animation-delay:200ms] motion-safe:animate-rise lg:col-span-5 lg:self-end">{aside}</div>}
      </Container>
    </header>
  );
}
