import type { NextConfig } from 'next';

const isProduction = process.env.NODE_ENV === 'production';

// next-themes injeta um script inline para aplicar o tema antes da primeira
// pintura; por isso script-src precisa de 'unsafe-inline' (sem nonce).
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  ...(isProduction
    ? [
        { key: 'Content-Security-Policy', value: contentSecurityPolicy },
        // Sem includeSubDomains de propósito: no domínio raiz ele obrigaria HTTPS em
        // todos os subdomínios (app., <clinica>. e quaisquer outros) por 2 anos, sem
        // como desfazer nos navegadores que já o receberam. Pré-requisitos para
        // ativar: docs/DEPLOY.md, seção "HSTS".
        { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
      ]
    : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    // 90 para as capturas do produto (texto pequeno precisa de nitidez); 75 é o padrão.
    qualities: [75, 90],
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }];
  },
};

export default nextConfig;
