function normalizeUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    return url.origin;
  } catch {
    return null;
  }
}

export const siteConfig = {
  name: 'L.U.M.E.',
  title: 'L.U.M.E. — Gestão psicopedagógica para clínicas ABA',
  description:
    'Plataforma que centraliza o acompanhamento de cada paciente — atendimentos, objetivos, atividades, avaliações, relatórios e documentos — para clínicas que trabalham com Análise do Comportamento Aplicada.',
  // Na Vercel, sem NEXT_PUBLIC_SITE_URL, usa o domínio de produção do projeto
  // (previews também apontam o canonical para produção). Só lido no servidor.
  url:
    normalizeUrl(process.env.NEXT_PUBLIC_SITE_URL) ??
    normalizeUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ??
    'http://localhost:3000',
  saasUrl: normalizeUrl(process.env.NEXT_PUBLIC_SAAS_URL),
  team: 'equipe F.I.R.M.A.',
} as const;

// Marca gráfica ao lado do nome, no cabeçalho. Desativada (null) enquanto a
// origem e os direitos da marca não forem comprovados (COPYRIGHT.md, pendência
// 4): o arquivo fica fora do repositório e o logo mostra só o nome L.U.M.E.
// Para reativar, restaure public/brand/lume-bulb.png e use
// { src: '/brand/lume-bulb.png', size: 28 } — o componente não muda. Os
// ícones da aba (src/app/favicon.ico, icon.png, apple-icon.png) já são
// versionados e independem desta opção.
export const brandMark: { src: string; size: number } | null = null;

export type NavItem ={ label: string; href: string; description: string };

// Páginas institucionais. A ordem define o cabeçalho, o rodapé e o sitemap.
export const mainNav: NavItem[] = [
  { label: 'Funcionalidades', href: '/funcionalidades', description: 'O que a equipe encontra no sistema' },
  { label: 'Demonstração', href: '/demonstracao', description: 'As telas do sistema, com dados fictícios' },
  { label: 'Para clínicas', href: '/para-clinicas', description: 'Como a sua clínica começa' },
  { label: 'Sobre', href: '/sobre', description: 'Princípios e cuidados da plataforma' },
  { label: 'Dúvidas', href: '/duvidas', description: 'Perguntas frequentes' },
];

export const contactHref = '/contato';
export const signInHref = '/entrar';

export const sitemapRoutes = ['/', ...mainNav.map(item => item.href), contactHref, signInHref];
