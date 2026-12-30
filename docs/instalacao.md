# Instalação

Para explorar os componentes sem instalar dependências, acesse o [catálogo de componentes](/componentes) ou o [Storybook interativo](/storybook/index.html). Para integrar o pacote `@auronforge/design-system` a uma aplicação, utilize uma cópia local ou pacote empacotado.

## 1. Instale na aplicação

Execute o comando na pasta que contém o `package.json` da aplicação consumidora. Ajuste o caminho relativo caso os repositórios não sejam vizinhos.

```sh
npm install --install-links "../auronforge-design-system"
npm ls @auronforge/design-system
```

O segundo comando deve listar `@auronforge/design-system@0.5.0`. Para distribuir em pipelines de CI ou com a equipe, você também pode gerar um tarball com `npm pack`.

## 2. Importe os estilos e o React

**Folha de estilos unificada** — importe `@auronforge/design-system/styles.css` uma única vez na entrada da aplicação para disponibilizar todos os tokens e estilos dos componentes:

```ts
import '@auronforge/design-system/styles.css'
```

Caso utilize apenas os tokens CSS customizados sem os componentes prontos, importe `@auronforge/design-system/theme.css`.

**React 19** — os componentes React requerem `react@^19.0.0`. Em projetos novos, instale:

```sh
npm install react@19 react-dom@19
```

Em TypeScript, adicione `npm install -D @types/react@19 @types/react-dom@19`. O pacote exporta todas as definições de tipos em `@auronforge/design-system/react`.

## 3. Verifique o resultado

Renderize um componente dentro de um contêiner com `data-af-theme` (ou usando `PageShell`, que já ativa o tema automaticamente):

```tsx
import '@auronforge/design-system/styles.css'
import { Button } from '@auronforge/design-system/react'

export function App() {
  return (
    <div data-af-theme data-tone="dark">
      <Button variant="gold">Salvar alterações</Button>
    </div>
  )
}
```

O botão deve aparecer em dourado sobre fundo escuro com anel de foco visível ao pressionar `Tab`. Em seguida, confira o [guia de uso](/uso) ou navegue pelo [catálogo de componentes](/componentes).

## Solução de problemas

- **Pacote ausente** — confirme se o caminho em `--install-links` aponta para o diretório com o `package.json` do design system.
- **Componente sem estilo** — verifique se `@auronforge/design-system/styles.css` foi importado no ponto de entrada e se há `data-af-theme` em `<html>`, `<body>` ou `PageShell`.
- **Atualizações locais não refletidas** — rode `npm run build` no design system antes de reinstalar o pacote na aplicação consumidora.
- **Resolução de `/react`** — importe sempre de `@auronforge/design-system/react` em projetos com suporte a ES Modules (`"moduleResolution": "bundler"` ou `"nodenext"`).
