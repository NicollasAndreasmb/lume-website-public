import Link from 'next/link';
import { mainNav } from '@/config/site';
import { ButtonLink } from '@/components/ui/button-link';
import { Container, Eyebrow } from '@/components/ui/layout-primitives';

export default function NotFound() {
  return (
    <Container className="grid min-h-[65dvh] items-center gap-12 py-20 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <Eyebrow>Erro 404</Eyebrow>
        <h1 className="mt-6 font-serif type-title text-foreground">
          Esta página <em className="italic">não está aqui.</em>
        </h1>
        <p className="mt-5 max-w-md text-lg text-muted">O endereço pode ter mudado ou não existir mais.</p>
        <ButtonLink href="/" size="lg" arrow className="mt-8">
          Voltar para o início
        </ButtonLink>
      </div>
      <nav aria-label="Páginas do site" className="lg:col-span-4 lg:col-start-9">
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted">Talvez você procure</p>
        <ul className="mt-4 divide-y divide-border border-y border-border">
          {mainNav.map(item => (
            <li key={item.href}>
              <Link href={item.href} className="flex items-baseline justify-between gap-4 py-3.5 text-foreground hover:text-foreground/70">
                <span className="font-serif text-xl">{item.label}</span>
                <span className="text-right text-xs text-muted">{item.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </Container>
  );
}
