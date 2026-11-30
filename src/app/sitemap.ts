import type { MetadataRoute } from 'next';
import { siteConfig, sitemapRoutes } from '@/config/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapRoutes.map(path => ({
    url: new URL(path, siteConfig.url).toString(),
    changeFrequency: 'monthly',
    priority: path === '/' ? 1 : path === '/entrar' ? 0.4 : 0.7,
  }));
}
