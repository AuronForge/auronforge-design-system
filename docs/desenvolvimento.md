# Desenvolvimento do workspace

## Ambiente e instalação

Node 24.22.3 e npm 11.19.1 estão fixados no projeto. Use o lockfile versionado e npm workspaces:

```sh
npm ci --ignore-scripts
npm run ci:bootstrap
```

Os cinco workspaces são os pacotes tokens/components/react e os apps Storybook/consumidor React. Todos permanecem privados. As versões diretas e peers estão nos manifests e package-lock.json; o inventário histórico da seleção inicial fica no [registro T02](https://github.com/AuronForge/auronforge-design-system-docs/blob/main/04-plataforma/t02/README.md).

## Comandos

| Comando | Resultado / limite atual |
|---|---|
| npm run check:workspace | Confere privacidade, versões, lockfile e guards de bootstrap |
| npm run lint | ESLint, sem avisos aceitos |
| npm run typecheck | TypeScript strict nos pacotes, apps e ferramentas |
| npm run build | Build de tokens, núcleo, adapter e consumidor React |
| npm run test:unit | Testes dos helpers de plataforma; não certifica componentes vazios |
| npm run build:storybook | Catálogo estático de preparação |
| npm run check:pack | Confere três tarballs, instalação/imports limpos e gera bundle de ensaio |
| npm run quality:status | Lista o estado dos gates, sem autorizar publicação |
| npm run release:check | Exige prontidão de entrega; deve falhar com os gates pendentes atuais |
| npm run release:propose | Gera proposta de versão/changelog por SHA, com acesso de leitura ao GitHub |
| npm run release:confirm | Prévia de confirmação; --apply é uma ação local explícita, não executada pela CI |
| npm run release:prepare | Alias de preparação do bundle de ensaio |
| npm run release:verify | Relê os bytes e digests do bundle gerado |

## Execução local dos apps

```sh
npm run dev --workspace @auronforge/storybook
npm run dev --workspace @auronforge/consumer-react
```

O Storybook usa a porta 6006. O consumidor é um app Vite de preparação. Ainda não demonstram os contratos dos futuros componentes.

## Navegadores e acessibilidade

```sh
npx --no-install playwright install chromium firefox webkit
npm run build --workspace @auronforge/consumer-react
npm run test:integration
npm run test:a11y
```

Nesta etapa, integration executa smoke do consumidor de preparação, e a11y executa axe nessa página, em Chromium/Firefox/WebKit. test:browser e test:visual estão preparados para cenários futuros e falham enquanto não houver testes correspondentes. Não tratar ausência de cenários como aprovação.

A CI executa instalação pelo lockfile, inventário/auditoria, lint, tipos, builds, unitários de plataforma, Storybook, empacotamento, smoke e axe. Os relatórios e os bundles de ensaio são artefatos da execução. O sucesso do bootstrap não declara WCAG completa, regressão visual aprovada, contratos React/RHF ou aceite no consumidor.

## Artefatos e preparação de versão

check:pack preserva os três tarballs validados e manifest.json em reports/release-bundle/. release:verify detecta alteração, omissão, nome ou versão divergentes. O bundle identifica os bytes da revisão; não autoriza publicar.

release:propose depende de GH_TOKEN de leitura, GITHUB_REPOSITORY e GITHUB_SHA coerentes com uma revisão disponível no GitHub. A CLI de confirmação exige proposta/digest, SHA exato, checkout limpo, responsável e justificativa. Sua prévia é o padrão; não execute --apply por causa de uma simples aprovação de documentação.

O [guia completo de confirmação](https://github.com/AuronForge/auronforge-design-system-docs/blob/main/04-plataforma/t02/confirmacao-e-artefatos.md) e a [política de versionamento](https://github.com/AuronForge/auronforge-design-system-docs/blob/main/04-plataforma/t02/versionamento.md) conservam os requisitos e registros correspondentes. Nenhuma versão numérica ou licença foi escolhida pela migração dos documentos.

## Contribuição

Mudanças em código devem incluir os exemplos e documentação de uso aplicáveis. Referencie o documento/commit do [repositório de gestão](https://github.com/AuronForge/auronforge-design-system-docs) quando a implementação corresponder a um requisito ou decisão. Planos, refinamentos e aprovações pertencem a esse repositório de gestão, sem serem duplicados aqui.

O fluxo de branches/PRs permanece o [aprovado](https://github.com/AuronForge/auronforge-design-system-docs/blob/main/03-especificacoes/ci-cd/01-fluxo-e-requisitos-v1.0.md), com merges manuais. Esta separação não publica pacotes, altera produção ou implementa novos componentes.
