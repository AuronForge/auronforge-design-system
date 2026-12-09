# Desenvolvimento local

Este guia orienta a execução local dos guias e do catálogo a partir do repositório público. Não é necessário obter o código para consultar a documentação de uso no site. A instalação dos pacotes distribuídos continua sujeita às permissões do registry privado.

## Preparação

O workspace usa Node 24.22.3 e npm 11.19.1, npm workspaces e um lockfile único. Use as versões fixadas nos arquivos do projeto.

```sh
git clone https://github.com/AuronForge/auronforge-design-system.git
cd auronforge-design-system
npm ci --ignore-scripts
```

## Abrir os guias e o catálogo

```sh
npm run dev --workspace @auronforge/storybook
```

O Storybook abre na porta 6006. A área Guias usa os textos de docs/guias; as páginas MDX do Storybook organizam a navegação e importam esses mesmos textos, sem manter uma segunda cópia.

Para gerar o site estático:

```sh
npm run build:storybook
```

A saída fica em apps/storybook/storybook-static. Esse é o site que será hospedado na Vercel.

## Conferência da mudança

```sh
npm run lint
npm run typecheck
npm run build:storybook
```

Confira no navegador a navegação, títulos, links e blocos de código. A CI também executa os checks de bootstrap do workspace. Guias não devem declarar como entregue uma API ainda não implementada ou uma versão ainda não distribuída.

Mudanças de API devem incluir a documentação de uso no mesmo PR. A documentação de discovery, refinamento e gestão é mantida separadamente do código e não faz parte do site público.
