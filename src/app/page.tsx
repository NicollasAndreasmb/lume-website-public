import { HomeHero } from '@/components/home/home-hero';
import { DomainIndex, NextSteps, PrincipleSection, ProductShowcase, RoutineBand } from '@/components/home/home-sections';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({ title: siteConfig.title, description: siteConfig.description, path: '/' });

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <ProductShowcase />
      <DomainIndex />
      <RoutineBand />
      <PrincipleSection />
      <NextSteps />
    </>
  );
}
