# Integração com o L.U.M.E. SaaS

Como o website se relaciona com a autenticação do SaaS, por que foi feito
assim e o que precisaria mudar — **no SaaS** — para uma integração mais
profunda.

> O website **não autentica ninguém**, não recebe senha, não guarda token e
> não decide a qual clínica uma pessoa pertence. Isso é responsabilidade
> exclusiva do SaaS.

## 1. Arquitetura real do SaaS (verificada no código)

| Aspecto | Como funciona hoje |
| --- | --- |
| Aplicação | SPA React + Vite, hospedada à parte (URL provisória `https://lumeclinicas.vercel.app`) |
| Autenticação | Supabase Auth, e-mail e senha, chamado direto do navegador pelo `supabase-js` |
| Sessão | Guardada pelo `supabase-js` no `localStorage` **do domínio do SaaS** |
| Proteções de login | Bloqueio por tentativas, verificação por código (OTP) por e-mail, rate limit do Auth, encerramento por inatividade (20 min) e auditoria de login (`logEvent`) |
| Cadastro | Desligado. Contas só por convite (`invite-user`) ou pela ferramenta interna de setup (`create-clinic`) |
| Vínculo usuário → clínica | `profiles.clinic_id`, definido a partir de `app_metadata` (só a `service_role` escreve) e aplicado por RLS no banco |
| Várias clínicas por usuário | **Não existe.** Cada usuário tem exatamente um `clinic_id` |
| Link da clínica | `/c/<slug>` mostra o nome da clínica na tela de login. É só visual — nunca concede acesso |
| Usuário autenticado sem vínculo | Não há tela específica: o app abre com perfil vazio e a RLS devolve listas vazias |

## 2. O que o website faz

- **Entrar** leva ao login do próprio SaaS (`NEXT_PUBLIC_SAAS_URL`).
- Opcionalmente, a pessoa informa o link ou o nome da clínica (`/c/<slug>`). O
  website valida o formato, aproveita **só o slug** e monta a URL sempre a
  partir da origem configurada — nunca de um host digitado pelo usuário (sem
  redirecionamento aberto). O slug não autoriza nada no SaaS.
- Tudo o mais — login, OTP, bloqueio, vínculo com a clínica, troca de senha —
  acontece no SaaS.

Comportamentos pedidos e como ficam:

| Situação | Comportamento |
| --- | --- |
| Usuário sem autenticação | Faz login na tela do SaaS |
| Autenticado e vinculado a uma clínica | O SaaS já abre o painel da clínica correta (resolvida por `app_metadata` + RLS) |
| Vinculado a mais de uma clínica | Não suportado pelo backend do SaaS — **não implementado** (não foi criado fluxo nem endpoint) |
| Autenticado sem vínculo | Depende do SaaS (ver dependência D2) |

## 3. Por que o login não acontece no website

1. **Seria autenticação paralela.** O SaaS aplica bloqueio por tentativas,
   OTP e auditoria de login na própria tela. Um formulário no website teria
   de duplicar tudo isso ou contornar essas proteções.
2. **A sessão não atravessa domínios.** O SaaS guarda a sessão no
   `localStorage` do próprio domínio. O website, em outro domínio, não tem
   como entregá-la ao SaaS sem passar tokens pela URL — o SaaS não oferece um
   fluxo seguro de troca (como PKCE com código de uso único) para isso.
3. **O website não pode decidir a clínica.** Qualquer resolução de tenant no
   website seria uma informação vinda do frontend; a única fonte confiável é o
   backend do SaaS (RLS + `app_metadata`).

## 4. Dependências do SaaS para uma integração mais profunda

Nenhuma delas foi implementada — o SaaS não foi modificado.

| # | Dependência | Para quê |
| --- | --- | --- |
| D1 | SaaS e website sob o mesmo domínio raiz (ex.: `www.` e `app.`) e sessão do SaaS migrada de `localStorage` para cookies `HttpOnly` com `@supabase/ssr`, escopo no domínio raiz | Permitir que o website saiba, no servidor, se há sessão ativa e mostre "Ir para o sistema" em vez de "Entrar" |
| D2 | Tela no SaaS para usuário autenticado sem `profile`/`clinic_id` | Mensagem clara em vez de painel vazio |
| D3 | Modelo de vínculo usuário ↔ várias clínicas no banco e um endpoint/RPC que liste as clínicas do próprio usuário (com RLS) | Seleção de clínica no login |
| D4 | Fluxo de troca de sessão entre domínios (PKCE / código de uso único) | Só se o login no website for realmente desejado |

## 5. Análise objetiva (revisão de novembro de 2026)

Reverificado no repositório do SaaS (somente leitura, sem alterações):
`/c/:slug` continua apenas cosmético (`src/App.tsx`, `src/views/Login.tsx`);
o cliente é `createClient(url, anonKey)` sem opções, logo a sessão fica no
`localStorage` do domínio do SaaS; não existe parâmetro de retorno pós-login
(`redirect`/`next`) — o único `redirectTo` é o da redefinição de senha.

1. **Como o website encaminha.** "Entrar" (cabeçalho, menu, home e rodapé) leva
   a `/entrar`, que oferece um link direto para `NEXT_PUBLIC_SAAS_URL` e,
   opcionalmente, para `NEXT_PUBLIC_SAAS_URL/c/<slug>`. Navegação comum (GET),
   sem nenhum dado de sessão.
2. **Domínio do SaaS.** Lido de `NEXT_PUBLIC_SAAS_URL` no build e reduzido à
   origem (`src/config/site.ts`); hoje `https://lumeclinicas.vercel.app`, no
   futuro `https://app.lumeclinicas.com.br`. Trocar o domínio exige novo build.
3. **Variáveis necessárias.** Só `NEXT_PUBLIC_SAAS_URL` (pública, não é
   segredo). Nenhuma chave do Supabase é usada pelo website hoje.
4. **Redirecionamento seguro.** O destino é sempre `origem configurada + /` ou
   `+ /c/<slug>`; o slug é validado por regex (`^[a-z0-9]+(-[a-z0-9]+)*$`, até 60
   caracteres) e de um link colado só o slug é aproveitado. O website não tem
   nenhuma rota que redirecione para URL recebida por parâmetro — não há
   redirecionamento aberto a explorar. Se no futuro o SaaS aceitar um retorno
   pós-login, ele deve validar o destino contra uma lista fixa de caminhos
   internos do próprio SaaS, nunca contra uma URL completa.
5. **Mudanças futuras no SaaS** (nenhuma feita): D1–D4 acima; e, se desejado,
   suporte a um caminho de retorno interno validado após o login.
6. **Tokens.** Nunca em query string, fragmento, `postMessage` ou cookie do
   domínio do website. Uma troca entre domínios, se um dia existir, deve usar
   código de uso único de curta duração trocado no servidor (PKCE) — D4.
7. **Sessão e isolamento.** O website não lê nem escreve sessão e não sabe a
   qual clínica alguém pertence. O isolamento continua exclusivamente no SaaS
   (RLS + `app_metadata`). Com D1, a checagem de sessão no website deve ser
   apenas "há sessão?", nunca uma decisão de acesso a dados de clínica.

## 6. Domínios previstos

| Projeto | Domínio previsto | Observação |
| --- | --- | --- |
| Website | `lumeclinicas.com.br` (+ `www.` redirecionando) | projeto Vercel próprio |
| SaaS | `app.lumeclinicas.com.br` | atualizar `NEXT_PUBLIC_SAAS_URL` e rebuild do website |
| Implantação dedicada | `<clinica>.lumeclinicas.com.br` | implantação dedicada; o website não aponta para ela |

São objetivos, não configurações existentes. **Dispensado para o website
(2026-11-14):** por decisão de escopo, o website permanece em
`lume-website-three.vercel.app`, sem domínio próprio. O website envia
`Strict-Transport-Security` **sem** `includeSubDomains`, de propósito:
servido no domínio raiz, ele obrigaria HTTPS em `app.`, `<clinica>.` e qualquer
outro subdomínio por 2 anos. Riscos e pré-requisitos em `docs/DEPLOY.md`
(seção "HSTS").

---

Com D1 implementada, o website receberia: as mesmas variáveis
`NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_ANON_KEY` do SaaS, o pacote
`@supabase/ssr` e uma checagem de sessão em Server Component — sem nunca usar
a `service_role` e sem ler `clinic_id` de qualquer valor enviado pelo
navegador.
