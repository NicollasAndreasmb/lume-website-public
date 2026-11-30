import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';

// Ao definir openGraph na página, a imagem de app/opengraph-image.tsx deixa de
// ser herdada — por isso é referenciada explicitamente.
const OG_IMAGE = { url: '/opengraph-image', width: 1200, height: 630, alt: 'L.U.M.E. — Gestão psicopedagógica para clínicas ABA' };

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
};

// Metadata completa por página: canonical, Open Graph e Twitter próprios.
// (O openGraph de uma página substitui o do layout por inteiro, por isso é
// montado aqui em vez de herdado.) A imagem vem de app/opengraph-image.tsx.
export function pageMetadata({ title, description, path }: PageMetadataInput): Metadata {
  const fullTitle = path === '/' ? siteConfig.title : `${title} · ${siteConfig.name}`;
  return {
    title: path === '/' ? { absolute: siteConfig.title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      images: [OG_IMAGE],
      type: 'website',
      locale: 'pt_BR',
      siteName: siteConfig.name,
      title: fullTitle,
      description,
      url: path,
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [OG_IMAGE.url] },
  };
}
