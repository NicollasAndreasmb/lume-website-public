# L.U.M.E. Website

> **Cópia pública.** Este repositório é a versão pública e organizada do projeto, com histórico consolidado em um único commit. O desenvolvimento acontece no repositório privado `lume-website`. Todos os dados de exemplo (clínicas, pessoas, CNPJs, e-mails) são fictícios.

Site institucional e comercial do **L.U.M.E.**, plataforma de gestão
psicopedagógica para clínicas que trabalham com Análise do Comportamento
Aplicada (ABA).

> **Status:** publicado em <https://lume-website-three.vercel.app>; domínio
> próprio ainda não configurado.

## Objetivo

Apresentar a plataforma a clínicas: o que ela faz, como é a interface real
(com dados fictícios), como uma clínica começa a usá-la e como falar com a
equipe. O site também leva quem já é cliente à tela de login do sistema.

Este repositório é **independente** do L.U.M.E. SaaS (o sistema em si) e da
implantação dedicada da clínica parceira: não compartilha código, banco, migrations, configurações nem
variáveis de ambiente com eles. O único vínculo é um link para a tela de login
do SaaS (ver [Integração com o L.U.M.E. SaaS](#integração-com-o-lume-saas)).

## Tecnologias

| | |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Components por padrão) |
| UI | React 19, Tailwind CSS 4, Lucide, Motion (LazyMotion) |
| Tema | `next-themes` (claro, escuro e automático, sem flash) |
| Validação | Zod (mesmo schema no navegador e no servidor) |
| E-mail | API REST do Resend, chamada só no servidor |
| Testes | Vitest (unitários) e Playwright + axe-core (end-to-end) |
| Linguagem | TypeScript 5.9 `strict` |
| Qualidade | ESLint 9 com a configuração oficial do Next.js (`eslint-config-next`) |
| Runtime | Node.js 24.x (`engines.node` e `.nvmrc`) |
| Gerenciador | pnpm 10.34.3 (fixado em `packageManager`) |

### Páginas

| Rota | Conteúdo |
| --- | --- |
| `/` | Apresentação: abertura, perfil do paciente (tela real), as quatro frentes, fluxo da rotina, princípio, próximos passos |
| `/funcionalidades` | Os 11 recursos em quatro frentes (Paciente, Rotina, Evolução, Clínica), com tela fixa por frente |
| `/demonstracao` | Galeria das 6 telas reais com indicadores numerados (hover, toque, teclado) e destaques A/B/C |
| `/para-clinicas` | Etapas de implantação (linha do tempo) e perfis de acesso |
| `/sobre` | Por que existe, princípios, limites ("não decide"), acesso e dados, quem desenvolve |
| `/duvidas` | Perguntas frequentes (com dados estruturados FAQPage) |
| `/contato` | Formulário comercial |
| `/entrar` | Acesso ao sistema (leva ao login do SaaS) |

Também: `/sitemap.xml`, `/robots.txt`, imagem Open Graph, ícones, página 404 e
`POST /api/contact`.

## Estrutura de diretórios

```
src/
├── app/                    rotas (App Router), template.tsx (transição entre páginas), error.tsx, not-found.tsx
│   ├── api/contact/        envio do formulário (servidor)
│   ├── sitemap.ts, robots.ts, opengraph-image.tsx, ícones
│   └── globals.css         tokens de tema (claro/escuro), escala tipográfica, animações CSS
├── components/
│   ├── effects/            efeitos de movimento próprios (ver abaixo)
│   ├── home/               seções da página inicial
│   ├── demo/               galeria da demonstração
│   ├── features/           navegação por frente
│   ├── layout/             cabeçalho, rodapé, seletor de tema
│   ├── forms/, auth/       formulário de contato, acesso ao SaaS
│   ├── providers/          tema e Motion (LazyMotion)
│   └── ui/                 primitivos: contêiner, rótulos, botões, Reveal, moldura de tela
├── config/site.ts          nome, URLs, navegação e rotas do sitemap
├── content/                textos: funcionalidades, demonstração, FAQ, implantação, institucional
└── lib/                    contact/ (schema, sanitização, rate limit, e-mail, handler), saas/, metadata.ts
public/brand/               marca gráfica (pendente de autorização; fora do repositório, ver COPYRIGHT.md)
public/demo/                reproduções sintéticas das telas do SaaS, com dados fictícios
tests/e2e/                  testes Playwright
docs/                       DEPLOY.md (Vercel), INTEGRACAO-SAAS.md
```

### Identidade visual

"Caderno clínico": papel quente, tinta azul-marinho, Fraunces (títulos), DM
Sans (texto) e DM Mono (rótulos e índices), servidas pelo próprio site via
`next/font`. As quatro cores dos pontos da marca formam um sistema — cada uma
identifica uma frente do produto (azul: paciente; verde: rotina; roxo:
evolução; âmbar: clínica), com um tom de preenchimento e um tom de texto com
contraste AA (`--brand-*-ink`).

Títulos usam uma escala única em `globals.css` (`type-display`, `type-title`,
`type-title-sm`, `type-manifesto`), limitada pela largura **e** pela altura da
tela (`min(vw, svh)`), para que em celulares em paisagem o título não ocupe a
tela inteira.

### Animações

Motion via `LazyMotion` + `m` em modo `strict`: as features de animação são
carregadas sob demanda e não entram no JavaScript inicial. A entrada do topo
das páginas, a transição entre páginas, a galeria da demonstração e o menu
móvel usam keyframes CSS (não atrasam o LCP e respondem mais rápido ao toque).
Tudo respeita `prefers-reduced-motion`; animações ligadas à rolagem são
desligadas por completo nesse modo. A tela do produto só gira com tela larga e
ponteiro com hover (mouse/trackpad).

Keyframes que trabalham com classes de escala do Tailwind 4 animam a
propriedade `scale`, não `transform` (as duas se compõem).

### Efeitos de movimento

Implementações próprias em `src/components/effects/`, sem dependência nova
(usam só `motion` e CSS):

| Componente | Uso | Comportamento |
| --- | --- | --- |
| `ScrollTilt` | perfil do paciente na home | a moldura chega inclinada (até 12°) e assenta plana ao chegar ao meio da tela; só com tela larga e mouse/trackpad; nada com reduced motion |
| `ProgressSteps` | etapas em `/para-clinicas` | `<ol>` semântico; trilho preenchido por `scaleY` conforme a rolagem; marcadores acendem ao serem alcançados |
| `HeroGlow` | luz difusa no topo da home | Server Component, gradiente radial desfocado, keyframe CSS `glow-in` |

Versões anteriores desses efeitos eram adaptações da Aceternity UI. Foram
substituídas porque os termos publicados por ela não confirmam a redistribuição
do código-fonte em um repositório.

## Requisitos

- **Node.js 24.x** — fixado em `engines.node` (`24.x`) e em `.nvmrc` (`24`).
  Com nvm/fnm: `nvm use` ou `fnm use` na raiz do projeto. Outras versões
  (inclusive 26) não são suportadas: o pnpm avisa e a Vercel usa 24.x.
- **pnpm 10.34.3** — fixado em `packageManager`. Use `corepack enable` (ativa
  exatamente essa versão) ou `npx pnpm@10.34.3 <comando>`.
- Acesso à internet no build (as fontes de `next/font/google` são baixadas
  nesse momento).

```bash
node -v      # v24.x
pnpm -v      # 10.34.3
```

## Instalação local

```bash
pnpm install --frozen-lockfile
cp .env.example .env.local   # opcional: preencha só o que for usar
```

Sem nenhuma variável o site funciona: `/entrar` avisa que o acesso ao sistema
não foi configurado e o formulário avisa que o envio está indisponível.

## Desenvolvimento

```bash
pnpm dev                     # http://localhost:3000
```

## Build de produção

```bash
pnpm build
```

Variáveis `NEXT_PUBLIC_*` são lidas **neste momento** e embutidas no
JavaScript; mudá-las exige novo build.

## Execução local de produção

```bash
pnpm build
pnpm start                   # http://localhost:3000  (--port 3100 para outra porta)
```

## Variáveis de ambiente

Todas são opcionais localmente. Modelo comentado em [`.env.example`](.env.example);
tabela completa por ambiente (Production/Preview/Development) em
[`docs/DEPLOY.md`](docs/DEPLOY.md#variáveis-de-ambiente).

| Variável | Exposição | Para quê | Sem configuração |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | pública (build) | URL canônica, Open Graph, sitemap, robots | Na Vercel, domínio de produção do projeto; fora dela, `http://localhost:3000` |
| `NEXT_PUBLIC_SAAS_URL` | pública (build) | Destino do login do SaaS em `/entrar` | `/entrar` informa que o acesso não foi configurado |
| `RESEND_API_KEY` | servidor (**segredo**) | Envio do formulário | Formulário indisponível (`503`) |
| `CONTACT_FROM_EMAIL` | servidor | Remetente, de domínio verificado no Resend | Formulário indisponível (`503`) |
| `CONTACT_TO_EMAIL` | servidor | Destinatário(s), separados por vírgula — **a definir pela equipe** | Formulário indisponível (`503`) |

Variáveis usadas só pelos testes: `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`,
`E2E_PORT` (padrão 3100) e `E2E_FIREFOX`.

## Formulário de contato

`/contato` envia para `POST /api/contact`, que encaminha a mensagem por e-mail
pela API do Resend.

- Validação no navegador e no servidor com o mesmo schema (Zod). No
  navegador, o schema é carregado sob demanda (fora do carregamento inicial).
- Sanitização: normalização Unicode, remoção de caracteres de controle, de
  largura zero e bidirecionais; campos de uma linha sem quebras (evita
  injeção de cabeçalho no assunto); HTML do e-mail sempre escapado.
- Antispam: campo honeypot invisível e tempo mínimo de preenchimento (3 s).
- Rate limit em duas camadas, ambas com 5 envios por IP a cada 10 minutos:
  regra no Firewall da Vercel (bloqueia na borda com `429`, antes da função)
  e limitador em memória na própria função (por instância).
- Recusa outra origem, outro `Content-Type`, JSON inválido e corpo acima de
  10 KB. Os dados enviados nunca são registrados em log.
- Sem as três variáveis do formulário, a API responde `503 not_configured`.
  Nesse caso, `/contato` não exibe campos: um painel explica que o envio está
  indisponível e indica páginas do site (demonstração, funcionalidades,
  dúvidas); o texto da página deixa de prometer resposta. O estado vem do
  build (a página é estática) e é conferido ao carregar em `GET /api/contact`,
  que devolve só `{ "configured": true | false }`; com o envio configurado, o
  formulário volta a aparecer. Depois
  de definir ou mudar as variáveis na Vercel, faça um novo deploy. **O site
  nunca simula um envio bem-sucedido**: o sucesso só aparece depois que o
  Resend aceita a mensagem.

## Integração com o L.U.M.E. SaaS

O website **não autentica ninguém**: não recebe senha, não guarda token e não
decide a qual clínica uma pessoa pertence. `/entrar` oferece um link para o
login do próprio SaaS (`NEXT_PUBLIC_SAAS_URL`) e, opcionalmente, para
`/c/<slug>` da clínica — só visual, não concede acesso. O destino é sempre
montado a partir da origem configurada (sem redirecionamento aberto).

Limitações conhecidas, como a ausência de retorno pós-login e de sessão entre
domínios, e o que precisaria mudar **no SaaS** para uma integração mais
profunda estão em [`docs/INTEGRACAO-SAAS.md`](docs/INTEGRACAO-SAAS.md).

## Vercel

Publicado em produção (2026-11-13) em <https://lume-website-three.vercel.app>,
pelo projeto Vercel próprio `lume-website` (preset Next.js, Node.js 24.x, sem
`vercel.json`), ligado ao repositório privado: cada push na `main` gera um deploy
de produção. Versão do Node.js, variáveis por ambiente, previews, firewall e o
roteiro estão em [`docs/DEPLOY.md`](docs/DEPLOY.md).

**Endereço definitivo:** por decisão de escopo (2026-11-14), o site permanece
no domínio `lume-website-three.vercel.app`; a Missão 8 (domínio próprio) foi
dispensada. Nenhum domínio foi comprado nem DNS alterado. O código não precisa
de mudança: canonical, Open Graph, sitemap e robots já usam esse endereço
(`VERCEL_PROJECT_PRODUCTION_URL`), e `NEXT_PUBLIC_SITE_URL` fica sem valor.
**Plano:** Vercel Hobby, mantido enquanto o projeto permanecer dentro das
condições de uso não comercial da Vercel; uso comercial exigiria outro plano.

## Domínios planejados (dispensados)

Registro histórico do planejamento. **Não** serão configurados enquanto valer
a decisão acima; ficam como referência caso o escopo mude:

| Projeto | Domínio previsto |
| --- | --- |
| Website | `lumeclinicas.com.br` (+ `www.` redirecionando) |
| SaaS | `app.lumeclinicas.com.br` (hoje em URL provisória da Vercel) |
| Implantação dedicada | `<clinica>.lumeclinicas.com.br` (o website não aponta para ela) |

## Segurança e proteção de credenciais

- Nenhum segredo é versionado: `.gitignore` exclui todo `.env*` (exceto
  `.env.example`), chaves `*.pem`/`*.key` e `.vercel/`.
- Segredos (`RESEND_API_KEY`) ficam só no servidor — nas variáveis de ambiente
  da Vercel, nunca com prefixo `NEXT_PUBLIC_`.
- Cabeçalhos: CSP e HSTS (produção), `X-Frame-Options: DENY`,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`,
  `Cross-Origin-Opener-Policy`; `X-Powered-By` desligado. Ver `next.config.ts`.
- HSTS **sem** `includeSubDomains`, de propósito — riscos e pré-requisitos em
  [`docs/DEPLOY.md`](docs/DEPLOY.md#hsts).
- O site não usa cookies, analytics nem scripts de terceiros; a CSP só permite
  conexões com a própria origem.
- As imagens em `public/demo/` são reproduções **sintéticas** das telas do SaaS,
  com pessoas e dados inventados. Novas imagens
  nunca devem conter dados reais de pacientes ou clínicas.

Para relatar uma vulnerabilidade, fale diretamente com a equipe responsável
pelos canais que você já usa com ela, sem incluir segredos ou dados pessoais
na mensagem e sem divulgar o problema antes da correção. O repositório é
privado, então o relato privado de vulnerabilidades do GitHub não se aplica.

### Repositório no GitHub

Repositório **privado** em conta pessoal no plano gratuito. Estado das
proteções (verificado pela API do GitHub em 2026-11-12):

| Recurso | Estado |
| --- | --- |
| Dependabot alerts | Ativado (inclui o grafo de dependências) |
| Dependabot security updates | Ativado: abre PRs de correção para alertas, que passam por revisão antes do merge |
| Dependabot version updates | `.github/dependabot.yml`: npm/pnpm, semanal (segunda, 09:00, horário de Brasília), só dependências diretas, menores e correções agrupadas, até 5 PRs abertos |
| Proteção da `main` (Rulesets ou Branch protection) | **Indisponível**: em repositório privado de conta pessoal exige GitHub Pro (pago) |
| Secret scanning e Push protection | **Indisponíveis** para este repositório privado no plano atual |
| GitHub Actions | Nenhum workflow (sem CI nem deploy pelo GitHub) |

Sem proteção de branch, as regras valem por disciplina:

- **Nunca** use `git push --force` nem apague a `main`; não reescreva o histórico publicado.
- Antes de cada commit, verifique o que está sendo incluído (`git status`,
  `git diff --cached`) e procure segredos no conteúdo; `.env.example` só com
  campos vazios. Segredos ficam na Vercel, nunca no repositório nem em workflows.
- Revise e teste cada PR do Dependabot localmente antes do merge. O Dependabot
  só propõe versões com pelo menos 3 dias de publicação (padrão dele para o
  pnpm, que vale também para dependências indiretas); uma execução que falhe
  por `ERR_PNPM_NO_MATURE_MATCHING_VERSION` é normal e se resolve na semana
  seguinte. Não acrescente `cooldown` ao `dependabot.yml`: um prazo maior
  bloqueia quase todas as atualizações.

Se o repositório passar para o GitHub Pro ou para uma organização com os
recursos de segurança, ative a proteção da `main` (bloquear exclusão e force
push, exigir PR) e o Secret scanning com Push protection.

## Testes

```bash
pnpm lint                       # ESLint (pnpm lint:fix aplica só as correções automáticas seguras)
pnpm typecheck                  # TypeScript
pnpm test                       # Vitest: formulário (schema, sanitização, handler) e URL do SaaS
pnpm build && pnpm test:e2e     # Playwright contra o build de produção (porta 3100)
pnpm audit                      # vulnerabilidades conhecidas nas dependências
```

Para os testes de `/entrar`, gere o build com `NEXT_PUBLIC_SAAS_URL` definida.
Se o Chromium do Playwright não estiver instalado (ou for de outra versão),
aponte um executável com `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. Firefox:
`pnpm exec playwright install firefox` e rode com `E2E_FIREFOX=1`. Os testes
que dependem de `isMobile` (toque, paisagem, densidade de pixels) só rodam no
Chromium; o tema automático no Firefox é testado pela preferência nativa
`ui.systemUsesDarkTheme` (lá, `emulateMedia` não altera `prefers-color-scheme`).

Cobertura E2E:

- 8 rotas × 12 larguras (320–2560 px): sem rolagem horizontal nem texto cortado;
- paisagem (844×390, 932×430), tablets (820×1180, 1180×820) e tela 3× com toque:
  sem rolagem lateral, título ≤ 75% da altura da tela, imagens sem distorção;
- áreas de toque ≥ 44 px nas 8 páginas e no menu móvel;
- foco visível em todo elemento alcançado por Tab;
- axe (WCAG 2.1 AA + boas práticas) em todas as rotas, temas claro e escuro;
- metadata própria por página, sitemap, dados estruturados, 404, cabeçalhos
  de segurança (incluindo HSTS sem `includeSubDomains`);
- navegação multipáginas, menu móvel com foco preso, galeria por mouse, teclado
  e toque, formulário, tema, reduced motion e ausência de violação de CSP.

Os testes automatizados verificam critérios técnicos de acessibilidade; não
substituem uma auditoria formal nem constituem certificação.

### Linter

`eslint.config.mjs` (flat config) usa a configuração oficial do Next.js 16 —
`eslint-config-next/core-web-vitals` e `eslint-config-next/typescript` —, a
mesma gerada pelo `create-next-app`: regras do Next.js, React, React Hooks
(incluindo as do React Compiler), acessibilidade (`jsx-a11y`) e
`typescript-eslint` recomendado. Nenhuma regra foi desligada.

O projeto usa **ESLint 9**, como o template oficial do Next.js 16. O npm marca
o ESLint 9 como fora de suporte, mas os plugins de que o `eslint-config-next`
depende (`eslint-plugin-react`, `-import`, `-jsx-a11y`) ainda não declaram
compatibilidade com o ESLint 10. Migrar quando o `eslint-config-next` passar a
suportá-lo.

`pnpm audit` aponta 1 alerta **moderado** só em desenvolvimento:
`minimatch` 10.x ([GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249),
negação de serviço por padrões glob), trazido por
`eslint-config-next → … → @typescript-eslint/typescript-estree`. A versão mais
recente do `typescript-estree` ainda exige `minimatch ^10`, e a correção só
existe no 11, por isso não há atualização compatível. O pacote roda apenas no
linter, sobre padrões do próprio projeto, e não entra no build. `pnpm audit
--prod` não aponta nada. Reavaliar quando o `typescript-eslint` adotar o
`minimatch` 11.

## Como contribuir

1. Instale as dependências com `pnpm install --frozen-lockfile` (não troque de
   gerenciador nem regenere o lockfile sem motivo).
2. Crie um branch a partir do principal e mantenha a mudança focada; integre
   por PR, sem force push (ver "Repositório no GitHub").
3. Antes de abrir o PR: `pnpm lint`, `pnpm typecheck`, `pnpm test`,
   `pnpm build` e `pnpm test:e2e`.
4. Textos ficam em `src/content/`; rotas e navegação em `src/config/site.ts`.
   Novas páginas entram em `mainNav` (cabeçalho, rodapé e sitemap) e nos testes
   de `tests/e2e/layout.spec.ts`.
5. Nunca inclua `.env.local`, chaves, e-mails reais de destino ou capturas com
   dados reais.
6. Mudanças que dependam do SaaS (sessão, retorno pós-login, várias clínicas)
   precisam ser feitas **no SaaS** — ver `docs/INTEGRACAO-SAAS.md`.

## Limitações conhecidas

- **Rate limit:** o limitador em memória vale por instância. Desde 2026-11-14
  há também uma regra no Firewall da Vercel (projeto `lume-website`, plano
  Hobby): `POST /api/contact`, 5 requisições por IP em 600 s, janela fixa,
  `429` no excedente. A Vercel conta por região, então o limite não é global
  em sentido estrito: tráfego da mesma origem em regiões diferentes soma
  contadores separados. O Hobby permite 1 regra de rate limit por projeto,
  com 1.000.000 de requisições permitidas incluídas.
- **CSP com `'unsafe-inline'`** em scripts, por causa do script de tema e dos
  scripts inline do Next.js. Nonce exigiria renderização dinâmica de todas as
  páginas (perderiam o HTML estático). O Zod roda em modo `jitless` para não
  precisar de `'unsafe-eval'`.
- As telas de `public/demo/` (1600 px de largura) reproduzem a interface do SaaS
  e precisam ser refeitas quando ela mudar.
- **Ícones da aba** (`src/app/favicon.ico`, `icon.png`, `apple-icon.png`, a
  lâmpada da L.U.M.E.) são versionados desde 2026-11-16 por decisão do
  responsável; origem e direitos da marca seguem pendentes (COPYRIGHT.md,
  pendência 4). O Next.js os declara pela convenção de arquivos — não declare
  `icons` no `metadata` do layout, ou ele passa a ignorá-los.
- **Marca no cabeçalho** (`public/brand/lume-bulb.png`) continua no
  `.gitignore`: o logo mostra só o nome L.U.M.E. (`brandMark: null` em
  `src/config/site.ts`). Para reativá-la, recoloque o arquivo, remova-o do
  `.gitignore` e defina `brandMark` como indicado no comentário em
  `src/config/site.ts`.

## Licença e direitos reservados

**Este repositório não concede licença de reutilização.** Não há arquivo
`LICENSE`, e o `package.json` declara `"license": "UNLICENSED"`. Copiar,
modificar, redistribuir ou explorar comercialmente o código, o conteúdo, a
identidade visual ou os demais materiais depende de autorização dos titulares.
Materiais de terceiros (bibliotecas, fontes) seguem as próprias licenças.

O aviso completo, a lista de materiais de terceiros e as pendências estão em
[`COPYRIGHT.md`](COPYRIGHT.md). É um aviso provisório, não um acordo de
titularidade.

### Pendências legais

O projeto nasceu no contexto acadêmico do grupo F.I.R.M.A. Antes de tornar o
repositório público, os responsáveis precisam confirmar formalmente:

- a titularidade dos direitos (integrantes, instituição de ensino ou ambos);
- eventuais regras da instituição sobre projetos acadêmicos;
- a autorização de todos os colaboradores para a publicação do **código-fonte**
  (a do **site** foi declarada pelo responsável em 2026-11-13);
- a origem e os direitos da marca (lâmpada) e dos ícones derivados;
- se haverá uma licença formal, escolhida pelos titulares.

A exibição da interface do SaaS nas reproduções de `public/demo/` foi
autorizada (declaração do responsável, 2026-11-13). Detalhes em `COPYRIGHT.md`.
