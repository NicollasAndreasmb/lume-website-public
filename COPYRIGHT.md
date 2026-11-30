# Direitos autorais e uso deste repositório

> **Aviso provisório.** Este arquivo registra uma posição de cautela enquanto a
> titularidade e as permissões de publicação não forem formalmente confirmadas.
> Ele **não** é uma licença, **não** substitui um acordo de titularidade ou de
> cessão de direitos entre os envolvidos e **não** representa uma decisão
> jurídica definitiva.

## Aviso

Copyright e direitos sobre o projeto reservados. A disponibilização pública
deste repositório não concede, por si só, autorização para copiar, modificar,
redistribuir ou explorar comercialmente o código, conteúdo, identidade visual
ou demais materiais. A titularidade e as permissões de publicação devem ser
verificadas com os respectivos responsáveis e colaboradores.

O repositório **não possui arquivo `LICENSE`** de propósito: nenhuma licença de
software (MIT, Apache, GPL ou outra) foi escolhida, porque isso exige a
confirmação de todos os titulares. Na ausência de licença, nenhuma permissão de
reutilização é concedida — o que não equivale a domínio público.

## Abrangência

O aviso cobre o material próprio do projeto: código-fonte, textos institucionais,
identidade visual "caderno clínico", marca L.U.M.E. e arquivos em `public/brand/`,
e as reproduções sintéticas das telas do L.U.M.E. SaaS em `public/demo/`.

O projeto foi desenvolvido no contexto acadêmico do grupo **F.I.R.M.A.** (o
próprio site exibe "Desenvolvido pela equipe F.I.R.M.A."). Isso identifica o
contexto do trabalho; **não** define quem são os titulares nem em que proporção.

## Materiais de terceiros

Materiais de terceiros continuam regidos pelas próprias licenças; este aviso não
as altera.

| Material | Onde | Licença / termos | Situação |
| --- | --- | --- | --- |
| Next.js, React, React DOM, Motion, next-themes, Zod | dependências npm (não versionadas no repositório) | MIT | sem pendência |
| Lucide (`lucide-react`) | dependência npm | ISC | sem pendência |
| Fontes Fraunces, DM Sans e DM Mono | baixadas no build por `next/font/google` (não versionadas) | SIL Open Font License 1.1 | sem pendência |
| Ferramentas de desenvolvimento e teste (ESLint, TypeScript, Vitest, Playwright, axe-core, Tailwind CSS) | dependências de desenvolvimento | licenças próprias de cada pacote | sem pendência |

## Pendências legais

Precisam ser confirmadas formalmente, pelos responsáveis, **antes de tornar o
repositório público**:

1. **Titularidade.** Quem detém os direitos sobre o código, os textos, a
   identidade visual e a marca: integrantes do grupo F.I.R.M.A., a instituição de
   ensino, ou ambos — e em quais condições.
2. **Regras da instituição de ensino.** Se há norma sobre propriedade intelectual
   ou divulgação de projetos acadêmicos que se aplique a este trabalho. Nenhuma
   regra desse tipo foi encontrada no repositório.
3. **Autorização de publicação.** Concordância dos colaboradores com a
   disponibilização pública do repositório e do site. **Site: resolvido** — o
   responsável pelo projeto declarou, em 2026-11-13, ter a autorização dos
   colaboradores e titulares para publicar o site (declaração do responsável;
   nenhum documento está anexado a este repositório). **Repositório:**
   continua privado; a publicação do código-fonte segue pendente.
4. **Marca e ícones.** Origem, autoria e direitos de `public/brand/lume-bulb.png`
   e dos ícones derivados (`src/app/icon.png`, `apple-icon.png`, `favicon.ico`).
   **Ícones da aba: em uso** — em 2026-11-16 o responsável pelo projeto decidiu
   usar a lâmpada como favicon do site e do SaaS (que já exibe a marca); os
   três ícones derivados passaram a ser versionados neste repositório privado.
   **Origem, autoria e direitos da marca seguem não comprovados** e precisam ser
   confirmados antes de tornar o repositório público. A marca no cabeçalho
   continua desativada (`brandMark: null`; `lume-bulb.png` fora do
   repositório): o site usa o nome L.U.M.E. em texto.
5. **Interface do SaaS.** Autorização dos titulares do L.U.M.E. SaaS para exibir
   a interface do sistema nas reproduções de `public/demo/`. **Resolvido** — o
   responsável pelo projeto declarou essa autorização em 2026-11-13 (sem
   documento anexado). As telas seguem com dados inteiramente fictícios.
6. **Licença futura.** Decidir, depois dos itens acima, entre manter direitos
   reservados ou adotar uma licença formal — escolhida e aprovada pelos titulares.

Até essa confirmação, nenhum titular, percentual de participação ou data de
cessão deve ser presumido.

## Decisões já aplicadas

- **Capturas originais do SaaS** (`public/product/`): não foi possível comprovar
  que os dados exibidos eram sintéticos. Foram substituídas por reproduções com
  pessoas e dados inventados (`public/demo/`) e ficam fora do repositório.
- **Componentes da Aceternity UI**: os termos publicados (página "Licence",
  que vale para itens "available for purchase or download", e "Terms and
  Conditions", que concede só uso pessoal e proíbe redistribuir conteúdo do site)
  não confirmam a redistribuição do código-fonte. Os três componentes foram
  substituídos por implementações próprias (`src/components/effects/`) e o código
  adaptado não faz parte do repositório.
