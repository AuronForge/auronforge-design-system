# Documentação de uso do Design System

Este diretório reúne instruções atuais de uso e desenvolvimento relacionadas ao código. APIs, imports, propriedades, eventos, exemplos e orientações de consumo devem acompanhar a implementação dos respectivos componentes e pacotes.

## Navegação

- [Introdução para usuários](guias/introducao.md)
- [Instalação e acesso aos pacotes](guias/instalacao.md)
- [React e Web Components](guias/integracao.md)
- [Tokens e temas](guias/tokens-e-temas.md)
- [Atualização de versões](guias/atualizacao.md)
- [Desenvolvimento local dos guias](guias/desenvolvimento-local.md)
- [Tokens](../packages/tokens/README.md)
- [Web Components](../packages/components/README.md)
- [Adapter React](../packages/react/README.md)
- [Desenvolvimento e comandos](desenvolvimento.md)
- [Publicação do site na Vercel](publicacao-do-site.md)
- [Storybook](../apps/storybook/): catálogo e histórias junto ao código
- [Consumidor React](../apps/consumer-react/): ambiente de provas e integração

Os guias são publicados junto ao catálogo Storybook em um único site público na Vercel. Seus textos ficam em docs/guias e são importados pelas páginas MDX do Storybook, sem duplicação do conteúdo. O repositório de código é público por decisão do mantenedor; a distribuição dos pacotes continua planejada como privada. A documentação de gestão permanece no repositório separado.

Os pacotes estão em preparação, privados em 0.0.0, sem componentes/wrappers implementados ou distribuição publicada. O guia de instalação explica a preparação de acesso e identifica os comandos que só poderão ser usados após a primeira distribuição confirmada. Nenhuma API pública de componente é apresentada como disponível.

## Onde documentar cada assunto

| Assunto | Local |
|---|---|
| Instalação, APIs, exemplos, variantes e uso dos pacotes | Este diretório, READMEs dos pacotes e Storybook |
| Comandos e manutenção do workspace | [Desenvolvimento](desenvolvimento.md) |
| Discovery, inventário, baseline e refinamento | [Repositório de documentação](https://github.com/AuronForge/auronforge-design-system-docs) |
| Especificações, decisões, planos e aprovações | [Repositório de documentação](https://github.com/AuronForge/auronforge-design-system-docs) |

A separação documental não altera o escopo aprovado ou a maturidade dos componentes.
