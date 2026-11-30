'use client';

import { LogIn, Menu, X } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { contactHref, mainNav, signInHref } from '@/config/site';
import { ButtonLink } from '@/components/ui/button-link';
import { Container } from '@/components/ui/layout-primitives';
import { Logo } from '@/components/ui/logo';
import { ThemeSwitcher } from './theme-switcher';

// Entrada escalonada dos itens do menu em CSS (keyframe fade-up): com 9
// componentes animados por JS, abrir o menu custava ~200 ms com CPU 4x.
const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  // Fecha o menu quando a rota muda (inclusive por voltar/avançar do navegador).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    panelRef.current?.querySelector<HTMLElement>('a, button')?.focus();

    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    const desktop = window.matchMedia('(min-width: 1280px)');
    const onDesktop = () => desktop.matches && close(false);

    document.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onDesktop);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onDesktop);
    };
  }, [open, close]);

  // Mantém o Tab dentro do menu aberto + botão de fechar (a página atrás está bloqueada).
  const trapFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab' || !panelRef.current || !toggleRef.current) return;
    const focusables = [toggleRef.current, ...panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')];
    const index = focusables.indexOf(document.activeElement as HTMLElement);
    const next = event.shiftKey ? (index <= 0 ? focusables.length - 1 : index - 1) : index === focusables.length - 1 ? 0 : index + 1;
    event.preventDefault();
    focusables[next]?.focus();
  };

  const solid = scrolled || open;

  return (
    <header
      onKeyDown={open ? trapFocus : undefined}
      className={`sticky top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300 ${
        solid ? 'border-border/80 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70' : 'border-transparent bg-transparent'
      }`}
    >
      <Container className="flex h-16 items-center justify-between gap-4 sm:h-[4.5rem]">
        <Logo />

        <nav aria-label="Principal" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {mainNav.map(item => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`group relative block whitespace-nowrap rounded-full px-3.5 py-2 text-sm transition-colors ${
                      active ? 'text-foreground' : 'text-muted hover:text-foreground'
                    }`}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-3.5 bottom-1 h-px origin-left bg-current transition-transform duration-300 ease-[var(--ease-out-soft)] ${
                        active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 xl:flex">
          <ThemeSwitcher />
          <ButtonLink href={signInHref} variant="ghost" aria-current={isActive(pathname, signInHref) ? 'page' : undefined}>
            <LogIn aria-hidden="true" className="size-4" />
            Entrar
          </ButtonLink>
          <ButtonLink href={contactHref} arrow aria-current={isActive(pathname, contactHref) ? 'page' : undefined}>
            Contato
          </ButtonLink>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="relative grid size-11 place-items-center rounded-full border border-border bg-surface text-foreground transition-colors hover:border-border-strong xl:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          onClick={() => (open ? close() : setOpen(true))}
        >
          <Menu aria-hidden="true" className={`absolute size-5 transition-[opacity,transform] duration-200 ${open ? 'rotate-90 opacity-0' : 'opacity-100'}`} />
          <X aria-hidden="true" className={`absolute size-5 transition-[opacity,transform] duration-200 ${open ? 'opacity-100' : '-rotate-90 opacity-0'}`} />
        </button>
      </Container>

      <AnimatePresence>
        {open && (
          <m.div
            ref={panelRef}
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-background sm:h-[calc(100dvh-4.5rem)] xl:hidden"
          >
            <Container className="flex min-h-full flex-col gap-8 py-6">
              <nav aria-label="Principal (menu)">
                <ul className="flex flex-col">
                  {[{ label: 'Início', href: '/', description: 'Página inicial' }, ...mainNav].map((item, index) => {
                    const active = item.href === '/' ? pathname === '/' : isActive(pathname, item.href);
                    return (
                      <li key={item.href} className="motion-safe:animate-fade-up" style={{ animationDelay: `${40 + index * 40}ms` }}>
                        <Link
                          href={item.href}
                          aria-current={active ? 'page' : undefined}
                          onClick={() => close(false)}
                          className="group flex items-baseline justify-between gap-4 border-b border-border py-4"
                        >
                          <span className="flex items-baseline gap-4">
                            <span aria-hidden="true" className="w-6 font-mono text-xs text-muted">
                              {String(index).padStart(2, '0')}
                            </span>
                            <span className={`font-serif text-2xl ${active ? 'italic text-foreground' : 'text-foreground/90'}`}>{item.label}</span>
                          </span>
                          <span className="hidden text-right text-xs text-muted min-[400px]:block">{item.description}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
              <div className="flex flex-col gap-3 [animation-delay:300ms] motion-safe:animate-fade-up">
                <ButtonLink href={contactHref} size="lg" arrow onClick={() => close(false)}>
                  Contato
                </ButtonLink>
                <ButtonLink href={signInHref} variant="secondary" size="lg" onClick={() => close(false)}>
                  <LogIn aria-hidden="true" className="size-4" />
                  Entrar no sistema
                </ButtonLink>
              </div>
              <div className="mt-auto flex items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3">
                <span className="text-sm text-muted">Tema</span>
                <ThemeSwitcher size="lg" />
              </div>
            </Container>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
