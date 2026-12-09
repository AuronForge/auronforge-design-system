# React e Web Components

## Escolha do pacote

Em projetos React, o ponto de integração planejado é @auronforge/react. O adapter oficial usará @lit/react para conectar o núcleo Lit ao React. Em outros consumidores Web, o ponto de integração será @auronforge/components.

Nenhum wrapper ou componente de interface está disponível nesta etapa. Por isso, este guia ainda não apresenta imports, propriedades ou eventos de componentes como APIs utilizáveis. Eles serão documentados com os exemplos executáveis da versão entregue.

## React

A seleção inicial de peers no workspace é React 19.3.1 e @types/react 19.3.3. Trata-se do recorte inicial de implementação, e não de compatibilidade dos componentes já demonstrada. Outras versões exigem avaliação e testes.

Ao integrar a primeira versão distribuída:

1. Confira a disponibilidade e as instruções em Instalação e acesso.
2. Verifique os peers declarados no pacote dessa versão.
3. Use os exemplos e contratos do adapter publicados no catálogo do componente.
4. Valide propriedades, eventos, refs, foco e comportamento do formulário no seu consumidor.

A presença de um wrapper não substitui a verificação de acessibilidade e integração da aplicação.

## Núcleo Web Components

O núcleo será distribuído em ESM e declarações TypeScript. Os futuros subpaths públicos terão exemplos de importação e registro por componente, com as dependências necessárias.

Não há import público do catálogo inteiro implementado nesta etapa. Não use caminhos internos dos pacotes como contrato de consumo.

Os exemplos de React e Web Components devem evoluir no mesmo PR que implementa ou altera a API correspondente, incluindo as limitações conhecidas.
