// Configuração oficial do Next.js 16 (a mesma gerada pelo create-next-app):
// regras do Next, React, React Hooks, acessibilidade (jsx-a11y), Core Web Vitals
// e TypeScript (typescript-eslint, conjunto "recommended").
import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Substitui os ignores padrão do eslint-config-next; o ESLint não lê o .gitignore.
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Artefatos de teste gerados localmente (também no .gitignore).
    'coverage/**',
    'playwright-report/**',
    'test-results/**',
  ]),
]);

export default eslintConfig;
