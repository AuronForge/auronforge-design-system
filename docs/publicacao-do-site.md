# Publicação do site de uso

O site público reúne os guias de docs/guias e o catálogo Storybook. O repositório de código é público por decisão do mantenedor; a distribuição dos pacotes continua planejada como privada. O app consumidor React não faz parte desta hospedagem.

## Configuração de build

O arquivo vercel.json fica na raiz do monorepo. Configure o projeto Vercel com Root Directory na raiz, framework Other, Node 24.x e os comandos versionados:

- Instalação: npm 11.19.1 e npm ci --ignore-scripts --no-fund.
- Build: npm run build:storybook.
- Saída: apps/storybook/storybook-static.

Nenhuma credencial de GitHub Packages é necessária para gerar estes guias: o build usa os workspaces locais e dependências públicas de desenvolvimento. Não copie a pasta de discovery/gestão, arquivos de ambiente, credenciais ou relatórios internos para a saída estática. Mantenha publicSource desativado no projeto Vercel.

## Previews e endereço oficial

Com a integração Git habilitada na conta compatível, branches de trabalho, develop e release recebem previews. Preview apresenta uma revisão em análise; sua disponibilidade não substitui a CI ou a decisão de merge.

O deploy automático de main está desativado em git.deploymentEnabled.main. A publicação do endereço oficial é uma ação manual após a CI do SHA exato de main e a decisão do responsável. Não promova uma branch de trabalho a produção para contornar o fluxo de PRs.

Antes de publicar, confira projeto/equipe de destino, SHA de main, execução CI concluída com sucesso, saída estática e conteúdo público. Teste o deployment e associe o domínio somente ao resultado conferido. Publicar documentação não publica pacotes npm nem transforma um catálogo de preparação em componentes entregues.

## Disponibilidade da integração

A integração Git utiliza o repositório público escolhido pelo mantenedor. A visibilidade pública do código não altera o destino privado planejado para os pacotes npm. Antes da primeira distribuição, conferir a visibilidade e os acessos do pacote no GitHub Packages.

Ao configurar ou recriar o projeto Vercel, use framework Other, raiz do monorepo, build:storybook e a saída apps/storybook/storybook-static. O preset Vite com npm run build e saída dist na raiz executa o build geral do workspace e não encontra a saída do catálogo.

O estado operacional e a decisão ficam registrados no repositório de gestão. Não trate o merge destes arquivos como prova de deployment realizado.

## Conferência local

```sh
npm run build:storybook
npx --no-install playwright install chromium firefox webkit
npm run test:docs
```

A CI gera o artefato docs-site com o site estático e executa os testes de renderização dos guias em Chromium, Firefox e WebKit. Esses checks não substituem a revisão de conteúdo e de acessibilidade aplicável às páginas.
