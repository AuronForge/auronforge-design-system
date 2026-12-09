# AuronForge Design System

Código do Design System da **AuronForge**: tokens, núcleo Web Components com Lit, adapter React com @lit/react e catálogo Storybook. O primeiro consumidor planejado é o PastorApp, com adoção incremental.

**Estado atual:** workspace e CI de bootstrap preparados; pacotes privados em 0.0.0. Os componentes, tokens de produção e wrappers React ainda não estão implementados. Não há pacote publicado nem garantia de compatibilidade ou maturidade Stable.

Discovery, inventário, baseline, refinamentos, especificações, decisões e gestão ficam em [auronforge-design-system-docs](https://github.com/AuronForge/auronforge-design-system-docs). Este repositório concentra implementação e documentação de uso/desenvolvimento.

## Pacotes e apps

| Caminho | Nome | Responsabilidade |
|---|---|---|
| [packages/tokens](packages/tokens/README.md) | @auronforge/tokens | CSS de tokens e temas, sem dependência de Lit/React |
| [packages/components](packages/components/README.md) | @auronforge/components | Núcleo Lit/Web Components |
| [packages/react](packages/react/README.md) | @auronforge/react | Adapter oficial com @lit/react |
| apps/storybook | @auronforge/storybook | Catálogo Web Components/Vite |
| apps/consumer-react | @auronforge/consumer-react | Consumidor React para provas e testes |

Monorepo com npm workspaces, lockfile único e TypeScript strict. A distribuição planejada é ESM com tipos, pelo GitHub Packages privado. Raiz e apps permanecem não publicáveis.

## Preparação local

Use Node 24.22.3 e npm 11.19.1, fixados nos arquivos do projeto.

```sh
npm ci --ignore-scripts
npm run ci:bootstrap
```

O bootstrap confere workspace, lint, tipos, builds, testes da plataforma, Storybook, tarballs e estado dos gates. Os checks de navegador e acessibilidade da página de preparação são executados separadamente na CI. Esses resultados não certificam componentes ainda não implementados.

```sh
npm run dev --workspace @auronforge/storybook
npm run dev --workspace @auronforge/consumer-react
```

## Documentação de uso e desenvolvimento

- [Guias para usuários](docs/guias/introducao.md): introdução, instalação, acesso, integração, tokens e atualização; publicados junto ao catálogo Storybook em um único site público. O repositório de código é público; a distribuição dos pacotes continua planejada como privada.
- [Publicação do site na Vercel](docs/publicacao-do-site.md): build, previews e publicação manual do endereço oficial.
- [Índice de uso](docs/README.md): pacotes, catálogo e limites atuais.
- [Desenvolvimento e comandos](docs/desenvolvimento.md): instalação, builds, checks e preparação de artefatos.
- READMEs dos pacotes e histórias/exemplos do Storybook permanecem junto ao código.
- [Documentação de projeto](https://github.com/AuronForge/auronforge-design-system-docs): contexto, escopo, contratos aprovados e gestão.
- [Registro da separação](https://github.com/AuronForge/auronforge-design-system-docs/blob/main/MIGRACAO.md): origem e verificação dos arquivos migrados.

A baseline e as especificações aprovadas orientam a implementação; não constituem evidência de componentes entregues. O [registro de aprovação I0/I1](https://github.com/AuronForge/auronforge-design-system-docs/blob/main/03-especificacoes/i0-i1/auronforge-ds-aprovacao-i0-i1-v0.1.md) permanece separado das propostas originais.

## Contribuição e qualidade

As branches de trabalho partem de develop, com PRs para develop, CI desde draft e integração humana. Promoções e sincronizações seguem o [fluxo aprovado](https://github.com/AuronForge/auronforge-design-system-docs/blob/main/03-especificacoes/ci-cd/01-fluxo-e-requisitos-v1.0.md). Código, testes e documentação de uso devem evoluir no mesmo PR quando fizerem parte da mesma mudança.

Descobertas, refinamentos, planos de entrega, decisões e registros de aprovação devem ser atualizados no repositório de documentação, com a referência correspondente no PR de implementação.

Os gates de componentes, contratos React, visual, acessibilidade manual, Figma, aceite do consumidor e licença de distribuição permanecem pendentes. release:check bloqueia a prontidão de publicação nesta etapa. Publicação privada depende de autorização específica e das evidências correspondentes.

**Empresa:** AuronForge. **Responsável:** José Eduardo Trindade E Marques.
