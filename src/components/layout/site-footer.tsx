import Link from 'next/link';
import { contactHref, mainNav, siteConfig, signInHref } from '@/config/site';
import { FooterCta } from './footer-cta';
import { BrandDots, Container } from '@/components/ui/layout-primitives';
import { Wordmark } from '@/components/ui/logo';

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-transparent bg-ink-band text-ink-band-foreground dark:border-border">
      <Container className="grid gap-12 pb-10 pt-16 sm:pt-20 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <FooterCta />
        </div>

        <nav aria-label="Rodapé" className="lg:col-span-4 lg:col-start-7">
          <h2 className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-band-muted">Site</h2>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <li>
              <Link href="/" className="link-underline text-ink-band-foreground/85 hover:text-ink-band-foreground">
                Início
              </Link>
            </li>
            {mainNav.map(item => (
              <li key={item.href}>
                <Link href={item.href} className="link-underline text-ink-band-foreground/85 hover:text-ink-band-foreground">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-2">
          <h2 className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-band-muted">Acesso</h2>
          <ul className="mt-5 space-y-3 text-sm">
            <li>
              <Link href={signInHref} className="link-underline text-ink-band-foreground/85 hover:text-ink-band-foreground">
                Entrar no sistema
              </Link>
            </li>
            <li>
              <Link href={contactHref} className="link-underline text-ink-band-foreground/85 hover:text-ink-band-foreground">
                Contato
              </Link>
            </li>
          </ul>
        </div>
      </Container>

      {/* Assinatura tipográfica: a marca em escala grande, cortada pela borda. */}
      <Container>
        <div aria-hidden="true" className="select-none border-t border-white/10 pt-6">
          <Wordmark className="!text-[clamp(3.5rem,15vw,13rem)] !tracking-[0.04em] leading-none text-ink-band-foreground/[0.09] [&_span_span]:opacity-60" />
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-6 text-xs text-ink-band-muted sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-3">
            <BrandDots />© {new Date().getFullYear()} {siteConfig.name} · Desenvolvido pela {siteConfig.team}
          </p>
          <p>As telas exibidas neste site usam pessoas e dados fictícios.</p>
        </Container>
      </div>
    </footer>
  );
}
