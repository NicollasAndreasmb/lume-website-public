# Implantação (Vercel) — preparação

> **Status (2026-11-14):** publicado em produção na Vercel em
> <https://lume-website-three.vercel.app>, a partir do repositório GitHub
> privado (branch `main`, deploy automático a cada push), no plano Hobby —
> mantido enquanto o projeto permanecer dentro das condições de uso não
> comercial da Vercel. **Domínio próprio dispensado** por decisão de escopo
> (Missão 8): o site permanece no domínio `.vercel.app`, sem compra de domínio
> nem alteração de DNS. **Envio de e-mail (Missão 9): opção A**, sem serviço
> de e-mail — sem domínio verificado, o Resend só entregaria ao e-mail do dono
> da conta. `/contato` mostra um painel de indisponibilidade no lugar do
> formulário e a API responde `503 not_configured`.

O website é um projeto Vercel **separado** do L.U.M.E. SaaS e da
implantação dedicada da clínica parceira. Não precisa de `vercel.json`: a detecção automática do Next.js cobre
build, rotas e cabeçalhos (definidos em `next.config.ts`). Não há redirects
nem rewrites.

## Projeto

| Item | Valor |
| --- | --- |
| Framework preset | Next.js (detectado automaticamente) |
| Diretório raiz | raiz do repositório |
| Node.js | **24.x**. `engines.node` é `24.x` e a Vercel o respeita (ele tem precedência sobre a configuração do painel). Selecione também **24.x** em *Settings → Build and Deployment → Node.js Version*, para o painel não divergir do repositório. `.nvmrc` (`24`) mantém desenvolvimento e CI na mesma versão |
| Gerenciador | pnpm 10.34.3, fixado em `packageManager`; a Vercel detecta pelo `pnpm-lock.yaml` |
| Instalação | `pnpm install --frozen-lockfile` (definido no projeto da Vercel) |
| Build | `pnpm build` (padrão) |
| Verificações antes do deploy (local ou CI) | `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e`, `pnpm audit` — a Vercel não executa lint nem testes no build |
| Saída | padrão do Next.js (`.next`) — não configurar *Output Directory* |
| Scripts de instalação | `pnpm-workspace.yaml` permite só o do `sharp` (otimização de imagens) |

### O que é estático e o que roda no servidor

| Rota | Tipo |
| --- | --- |
| `/`, `/funcionalidades`, `/demonstracao`, `/para-clinicas`, `/sobre`, `/duvidas`, `/contato`, `/entrar` | estáticas (pré-renderizadas no build) |
| `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, ícones | estáticas |
| `POST /api/contact` | função Node.js (`runtime = 'nodejs'`, `force-dynamic`) |
| imagens via `next/image` | otimização de imagens da Vercel (AVIF/WebP, qualidades 75 e 90) |

As fontes (Fraunces, DM Sans, DM Mono) vêm de `next/font/google`: são baixadas
**durante o build** e servidas pelo próprio site. O build precisa de acesso à
internet; em produção não há requisição ao Google.

## Variáveis de ambiente

| Variável | Obrigatória | Exposição | Finalidade | Production | Preview | Development | Sem configuração |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Não (recomendada em produção) | Pública (build) | canonical, Open Graph, sitemap, robots | URL do domínio definitivo | vazia | vazia | Na Vercel: `https://` + `VERCEL_PROJECT_PRODUCTION_URL`; fora dela: `http://localhost:3000` |
| `NEXT_PUBLIC_SAAS_URL` | Não (sem ela não há acesso ao sistema pelo site) | Pública (build) | Destino do link de login do SaaS em `/entrar` | URL do SaaS de produção | URL do SaaS de produção ou homologação | opcional | `/entrar` informa que o acesso ainda não foi configurado; não há link para o SaaS |
| `RESEND_API_KEY` | Sim, para enviar o formulário | **Somente servidor — segredo** | Autenticação na API do Resend | segredo | **não definir** (salvo se o preview deva enviar e-mail real) | não definir | `/api/contact` → `503 not_configured`; a tela diz que o envio está indisponível |
| `CONTACT_FROM_EMAIL` | Sim, para enviar o formulário | Somente servidor | Remetente (`endereço` ou `Nome <endereço>`), de domínio verificado no Resend | remetente verificado | idem, se houver envio | — | idem acima (formato inválido também conta como ausente) |
| `CONTACT_TO_EMAIL` | Sim, para enviar o formulário | Somente servidor | Destinatário(s), separados por vírgula — **a definir pela equipe** | e-mail comercial | idem, se houver envio | — | idem acima |
| `VERCEL_PROJECT_PRODUCTION_URL` | — | Definida pela própria Vercel | Fallback da URL do site | automática | automática | — | não se aplica: não cadastrar manualmente |

- `NEXT_PUBLIC_*` entram no bundle **no build**: alterar exige novo deploy.
  Nunca dê prefixo `NEXT_PUBLIC_` a `RESEND_API_KEY` ou a qualquer segredo.
- Na Vercel, marque `RESEND_API_KEY` como *Sensitive*.
- Variáveis só de teste local (`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`,
  `E2E_PORT`, `E2E_FIREFOX`) não são cadastradas na Vercel.

## Previews

- Cada branch/PR gera um preview. Sem `RESEND_API_KEY` no ambiente Preview, o
  formulário não envia e-mails (comportamento desejado).
- Recomenda-se proteger previews (Vercel Authentication). Com
  `NEXT_PUBLIC_SITE_URL` vazia, o canonical dos previews aponta para o domínio
  de produção, evitando indexação duplicada.

## Roteiro para a primeira publicação

Cada passo depende de autorização explícita. Feitos em 2026-11-13: 1, 2,
3 (só `NEXT_PUBLIC_SAAS_URL`) e 8 (exceto o envio real pelo formulário).
Pendentes: 4, 5, 6 e o envio real.

0. **Pendências legais:** resolver as de [`COPYRIGHT.md`](../COPYRIGHT.md)
   antes de tornar o repositório **público**. Um repositório privado não
   depende delas.
1. **Repositório:** revisar `git status` antes do primeiro commit e confirmar
   que nenhum `.env*` (exceto `.env.example`), `.next/`, `node_modules/` ou
   `test-results/` aparece.
2. **Projeto Vercel** do website (separado), importado do repositório.
   Conferir preset Next.js, Node.js (ver acima) e pnpm.
3. **Variáveis** da tabela acima nos ambientes certos.
4. **Resend:** verificar o domínio do remetente (SPF/DKIM) e criar uma chave
   com permissão só de envio.
5. **Domínio:** ~~`lumeclinicas.com.br` + `www` redirecionando para o raiz (ou
   o inverso — escolher um e usar o mesmo em `NEXT_PUBLIC_SITE_URL`), depois
   novo deploy.~~ **Dispensado (2026-11-14):** o site permanece em
   `lume-website-three.vercel.app`; `NEXT_PUBLIC_SITE_URL` fica sem valor e a
   URL vem de `VERCEL_PROJECT_PRODUCTION_URL`.
6. **Firewall da Vercel:** regra de rate limit para `POST /api/contact` (o
   limitador em memória vale por instância). **Feito em 2026-11-14:** regra
   "Contato: 5 POST por IP a cada 10 min" — método `POST` e caminho igual a
   `/api/contact`, chave IP, 5 requisições em 600 s (janela fixa), ação `429`.
   Contadores por região (limite não estritamente global). Conferir com
   `vercel firewall status`.
7. **HSTS:** publicar **sem** `includeSubDomains` (estado atual). Ativar só
   depois de cumprir os pré-requisitos da seção "HSTS" abaixo.
8. **Verificação pós-deploy:** abrir as 8 páginas, `/sitemap.xml`,
   `/robots.txt`; enviar uma mensagem real pelo formulário; conferir os
   cabeçalhos (`curl -I`); Lighthouse na URL pública.

### Registros DNS para o domínio próprio (não aplicados)

> **Dispensado (2026-11-14).** Mantido só como referência, caso o escopo mude.
> Se um dia for retomado, usar os valores que o painel da Vercel indicar (o
> `A` abaixo pode estar desatualizado) e apontar com registros no provedor
> atual, sem trocar os nameservers.

Adicionar primeiro o domínio ao projeto `lume-website` na Vercel (*Settings →
Domains*) e usar **os valores que o painel mostrar** — a Vercel pode indicar
registros específicos do projeto. Os valores abaixo são os padrões dela:

| Nome | Tipo | Valor | Para quê |
| --- | --- | --- | --- |
| `@` (`lumeclinicas.com.br`) | `A` | `76.76.21.21` | website no domínio raiz |
| `www` | `CNAME` | `cname.vercel-dns.com` | `www` → redirecionar ao raiz no painel |

Não alterar `MX`, `SPF`, `DKIM`, `DMARC` nem os registros de `app.` (SaaS) e
`<clinica>.` (implantação dedicada). Depois do domínio: definir `NEXT_PUBLIC_SITE_URL` com a
URL definitiva e fazer novo deploy (canonical, Open Graph, sitemap e robots).
O Resend pede registros próprios (SPF/DKIM) no domínio remetente — copiá-los do
painel do Resend, sem remover os existentes.

## HSTS

Estado atual: `Strict-Transport-Security: max-age=63072000` (2 anos), **sem**
`includeSubDomains` e **sem** `preload`. Só é enviado em produção.

### Riscos de `includeSubDomains`

Se o website for servido no domínio raiz (`lumeclinicas.com.br`), o cabeçalho
passa a valer para **todos** os subdomínios — `app.`, `<clinica>.` e qualquer
outro que exista ou venha a existir (e-mail, painéis, ambientes de teste,
validações de terceiros). Depois que um navegador o recebe:

- qualquer subdomínio sem HTTPS válido fica **inacessível** naquele navegador,
  sem opção de "continuar mesmo assim";
- isso dura o `max-age` inteiro (hoje, 2 anos) e não há como revogar
  remotamente — reduzir o `max-age` só tem efeito quando o navegador volta a
  visitar o domínio raiz;
- um certificado expirado ou mal configurado em um subdomínio vira indisponibilidade
  total, não um aviso.

Com `preload` (lista embutida nos navegadores), a remoção leva meses e depende
de terceiros. Não usar sem uma decisão explícita.

### Pré-requisitos para ativar

1. Inventário completo dos subdomínios de `lumeclinicas.com.br` (DNS),
   incluindo registros de e-mail e de serviços de terceiros.
2. Todos servindo HTTPS válido, com renovação automática de certificado
   verificada — incluindo `app.` e `<clinica>.`, que hoje **não existem**.
3. Nenhum subdomínio que precise de HTTP puro (ex.: validações antigas).
4. Ativação gradual: `max-age=300; includeSubDomains` por alguns dias,
   depois `86400`, `604800`, e só então `63072000`, monitorando erros.
5. Decisão registrada de quem é responsável pelos certificados de cada
   subdomínio, já que a implantação dedicada tem infraestrutura independente.

A alteração é uma linha em `next.config.ts` e deve vir com um teste ajustado
em `tests/e2e/layout.spec.ts` ("cabeçalhos de segurança").

## Cabeçalhos enviados

CSP (produção), HSTS (produção), `X-Frame-Options: DENY`,
`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`,
`Cross-Origin-Opener-Policy: same-origin`. Ver `next.config.ts`.
