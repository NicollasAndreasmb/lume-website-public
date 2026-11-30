import type { Metadata, Viewport } from 'next';
import { DM_Mono, DM_Sans, Fraunces } from 'next/font/google';
import type { ReactNode } from 'react';
import { siteConfig } from '@/config/site';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { AppProviders } from '@/components/providers/app-providers';
import './globals.css';

// Fraunces (variável) para títulos; DM Sans para texto;
// DM Mono para rótulos e índices. Todas servidas pelo próprio site (next/font).
// Sem o eixo óptico (opsz): ele quase dobrava o peso dos arquivos e atrasava o LCP.
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', style: ['normal', 'italic'] });
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans' });
const dmMono = DM_Mono({ subsets: ['latin'], variable: '--font-dm-mono', weight: ['400', '500'], preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.title, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  // Ícones: src/app/favicon.ico, icon.png e apple-icon.png (convenção de
  // arquivos do Next). Não declare `icons` aqui — isso faria o Next ignorá-los.
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
  },
  twitter: { card: 'summary_large_image', title: siteConfig.title, description: siteConfig.description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f2ec' },
    { media: '(prefers-color-scheme: dark)', color: '#0a1220' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={`${fraunces.variable} ${dmSans.variable} ${dmMono.variable}`}>
      <body className="flex min-h-dvh flex-col bg-background text-foreground">
        <noscript>
          <style>{'[style*="opacity:0"]{opacity:1!important;transform:none!important}'}</style>
        </noscript>
        <AppProviders>
          <a
            href="#conteudo"
            className="fixed left-4 top-3 z-[60] -translate-y-20 rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-transform focus:translate-y-0"
          >
            Pular para o conteúdo
          </a>
          <SiteHeader />
          <main id="conteudo" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <SiteFooter />
        </AppProviders>
      </body>
    </html>
  );
}
