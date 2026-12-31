# 🤝 Guia de Contribuição - AuronForge Design System

Bem-vindo ao **AuronForge Design System** (`@auronforge/design-system`)! Este documento estabelece os padrões de arquitetura, qualidade, acessibilidade e governança GitFlow para contribuições na biblioteca oficial de estilos, tokens e componentes React 19 da **AuronForge**.

---

## 📋 Índice

- [🚀 Configuração do Ambiente](#-configuração-do-ambiente)
- [🔄 Fluxo de Trabalho (GitFlow)](#-fluxo-de-trabalho-gitflow)
- [📝 Padrões de Código e Arquitetura](#-padrões-de-código-e-arquitetura)
- [🧪 Testes e Cobertura](#-testes-e-cobertura)
- [📄 Commits e Pull Requests](#-commits-e-pull-requests)
- [🎨 Padrões de UI/UX e Acessibilidade](#-padrões-de-uiux-e-acessibilidade)
- [🔍 Code Review e Governança](#-code-review-e-governança)
- [📚 Documentação (Portal, Storybook e TypeDoc)](#-documentação-portal-storybook-e-typedoc)

---

## 🚀 Configuração do Ambiente

### Pré-requisitos

- **Node.js**: versão `22.x` (especificada em `.nvmrc` e `package.json`)
- **npm**: versão `10` ou superior
- **Git**: configurado com suas credenciais
- **VS Code**: recomendado com extensões para TypeScript, ESLint, Stylelint e Prettier

### Extensões VS Code Recomendadas

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "stylelint.vscode-stylelint",
    "ms-vscode.vscode-typescript-next",
    "EditorConfig.EditorConfig",
    "vitest.explorer"
  ]
}
```

### Configuração Inicial

```bash
# 1. Clone o repositório
git clone https://github.com/AuronForge/auronforge-design-system.git
cd auronforge-design-system

# 2. Utilize a versão correta do Node.js (caso use nvm)
nvm use

# 3. Instale as dependências (inicializa automaticamente o Husky via "prepare")
npm install

# 4. Execute a suíte de testes e checagem de tipos para validar o ambiente
npm test

# 5. Inicie o Portal SPA ou o Storybook em modo desenvolvimento
npm run dev
# ou
npm run storybook
```

---

## 🔄 Fluxo de Trabalho (GitFlow)

O repositório adota **GitFlow automatizado** com validação bloqueante de origem/destino em [`scripts/check-branch-policy.mjs`](scripts/check-branch-policy.mjs).

### 1. Criando uma Nova Entrega

Toda nova funcionalidade, melhoria de documentação ou refatoração deve partir de `develop` em uma branch `feature/*`:

```bash
# 1. Atualize a branch develop local
git checkout develop
git pull origin develop

# 2. Crie sua branch de feature
git checkout -b feature/nome-da-entrega
```

### 2. Nomenclatura e Destinos de Branches

| Prefixo / Branch | Origem Recomendada | Destino (`base`)     | Uso                                                                 |
| ---------------- | ------------------ | -------------------- | ------------------------------------------------------------------- |
| `feature/*`      | `develop`          | `develop`            | Novas funcionalidades, componentes, tokens, melhorias de docs e CI  |
| `fix/*`          | `release/*`        | `release/*`          | Correções pontuais durante a estabilização de uma Release Candidate |
| `bugfix/*`       | `release/*`        | `release/*`          | Sinônimo aceito para correções em branches `release/*`              |
| `release/vX.Y.Z` | `develop`          | `main`               | Gerada automaticamente pela esteira com bump SemVer e `CHANGELOG`   |
| `hotfix/*`       | `main`             | `main` (+ `develop`) | Correções críticas em produção (abre Dual-PR automático)            |

**Exemplos válidos:**

```text
feature/tabs-component
feature/docs-contributing-guide
fix/button-focus-ring-safari
hotfix/header-mobile-overflow
```

### 3. Ciclo de Desenvolvimento e Envio

```bash
# Formate e valide linters continuamente
npm run format
npm run lint

# Valide cobertura (>= 90%), contratos públicos e build completo do portal
npm run ci

# Envie a branch para o repositório remoto
git push -u origin feature/nome-da-entrega
```

Ao fazer push em `feature/*`, o workflow **`gitflow-automation.yml`** executa o Quality Gate e **abre automaticamente o Pull Request para `develop`** (ou empilha novos commits caso o PR já exista).

---

## 📝 Padrões de Código e Arquitetura

### Arquitetura Dual: Atomic Design + Categorias Funcionais

1. **No código-fonte (`src/`)**: os componentes e estilos são estruturados em camadas de complexidade crescente (**Atomic Design**):
   - `atoms` (`src/components/atoms.tsx`, `src/styles/atoms.css`)
   - `molecules` (`src/components/molecules.tsx`, `src/styles/molecules.css`)
   - `organisms` (`src/components/organisms.tsx`, `src/styles/organisms.css`)
   - `templates` (`src/components/templates.tsx`, `src/styles/templates.css`)
2. **Na documentação (Portal SPA & Storybook)**: os componentes são apresentados por **função de interface** (estilo MUI): _Inputs_, _Data Display_, _Surfaces_, _Navigation_, _Layout_ e _Utils_.

### Design Tokens (W3C DTCG)

- Todos os valores primitivos e semânticos residem em [`src/tokens.json`](src/tokens.json) seguindo o formato **W3C Design Tokens Community Group**.
- O motor [`scripts/theme.ts`](scripts/theme.ts) compila os tokens em CSS custom properties com prefixo `--af-*`.
- **Nunca utilize cores hexadecimais ou medidas mágicas hardcoded** nas folhas de componentes quando houver token correspondente (`var(--af-*)`).

### Componentes React 19 & TypeScript

```tsx
import type { ComponentPropsWithoutRef, ReactNode } from 'react'

export interface ExampleBadgeProps extends ComponentPropsWithoutRef<'span'> {
  /** Tom semântico alinhado às superfícies do design system. */
  tone?: 'gold' | 'ice' | 'neutral'
  /** Conteúdo exibido dentro do selo. */
  children: ReactNode
}

export function ExampleBadge({
  tone = 'neutral',
  className,
  children,
  ...rest
}: ExampleBadgeProps) {
  const classes = ['af-badge', `af-badge--${tone}`, className].filter(Boolean).join(' ')
  return (
    <span className={classes} {...rest}>
      {children}
    </span>
  )
}
```

### Convenções de Nomenclatura

- **Componentes e Tipos TypeScript**: `PascalCase` — `PillarCard`, `PillarCardProps`, `SurfaceTone`
- **Funções, Hooks e Props**: `camelCase` — `headingId`, `filterSearchItems()`
- **Classes CSS**: `kebab-case` com namespace `.af-*` e modificadores BEM — `.af-button`, `.af-button--gold`, `.af-button--sm`
- **Custom Properties (Tokens)**: `--af-*` em `kebab-case` — `--af-bg`, `--af-accent`, `--af-focus-ring`
- **Exports Públicos**: todo novo componente público deve ser reexportado em [`src/react.ts`](src/react.ts) e registrado na verificação de contrato [`scripts/verify-package-exports.mjs`](scripts/verify-package-exports.mjs).

---

## 🧪 Testes e Cobertura

### Requisitos de Cobertura (Bloqueantes no CI)

O Vitest (`vitest.config.ts`) exige cobertura V8 mínima de **90%** em **todas** as dimensões:

- **Lines**: `>= 90%`
- **Statements**: `>= 90%`
- **Functions**: `>= 90%`
- **Branches**: `>= 90%`

### Camadas de Verificação

1. **Testes Unitários (`tests/*.test.mjs`)**: validam renderização SSR/DOM, atributos ARIA, variantes CSS, motor de tokens, roteamento da SPA e scripts de governança GitFlow.
2. **Testes Estritos de Tipos (`tests/*.types.ts`)**: validados via `tsc --noEmit --strict` para garantir ergonomia de props, polimorfismo e inferência em projetos consumidores (`moduleResolution: nodenext` e `bundler`).
3. **Verificação de Contrato Público (`npm run verify:exports`)**: garante que todos os entrypoints declarados em `package.json#exports` existem em `dist/` com tamanho válido e exportam todas as funções públicas.

### Comandos de Teste

```bash
# Executa testes unitários rapidamente
npm run test:unit

# Executa testes com relatório de cobertura V8 (>= 90%)
npm run test:coverage

# Executa cobertura >= 90% + checagem estrita de tipos TypeScript
npm test
```

---

## 📄 Commits e Pull Requests

### Conventional Commits

Tanto os commits locais (hook `.husky/commit-msg`) quanto os títulos de Pull Request no GitHub (`check-branch-policy.mjs`) devem seguir **[Conventional Commits](https://www.conventionalcommits.org/)**:

```text
<tipo>(<escopo opcional>): <descrição objetiva no imperativo ou infinitivo>
```

### Tipos Permitidos

- **`feat`**: novo componente, token, variante ou funcionalidade _(incrementa versão `minor` no corte de release)_
- **`fix`** / **`hotfix`**: correção de bug visual, comportamental ou de tipagem _(incrementa `patch`)_
- **`docs`**: evolução do Portal SPA, Storybook, TypeDoc, `README` ou guias Markdown
- **`style`**: ajustes de formatação sem alteração semântica
- **`refactor`**: refatoração interna mantendo a API pública
- **`perf`**: melhorias de performance ou redução de bundle
- **`test`**: adição ou fortalecimento de testes unitários e de tipos
- **`build`** / **`ci`** / **`chore`**: scripts de build, workflows GitHub Actions e manutenção
- **`!`** _(Breaking Change, ex.: `feat(react)!: ...`)_: mudança incompatível na API pública _(incrementa versão `major`)_

### Escopos Recomendados

- `tokens` · `theme` · `atoms` · `molecules` · `organisms` · `templates` · `react` · `portal` · `storybook` · `ci` · `deps`

### Exemplos

```bash
feat(molecules): adicionar suporte a ícone lateral no ContactItem
fix(atoms): preservar aria-disabled em Button renderizado como link
docs(storybook): incluir controles interativos de superfície em HeroSection
test(theme): cobrir fallback de tokens para superfície ice
```

---

## 🎨 Padrões de UI/UX e Acessibilidade

### Compatibilidade Multi-Superfície (`data-tone`)

Todo componente deve funcionar perfeitamente nas **4 superfícies semânticas** do sistema quando inserido dentro de `[data-af-theme]`:

- `data-tone="dark"` _(padrão institucional)_
- `data-tone="light"` _(conteúdo editorial e documentação)_
- `data-tone="petrol"` _(destaques técnicos e AI Hub)_
- `data-tone="ice"` _(fluxos, etapas e seções claras secundárias)_

### Requisitos de Acessibilidade (WCAG AA)

- **Contraste**: mantenha relação mínima de `4.5:1` para texto corrido e `3:1` para elementos gráficos/controles interativos nas 4 superfícies.
- **Teclado e Foco**: todo elemento interativo deve exibir anel de foco claro usando `--af-focus-ring` em `:focus-visible`.
- **Semântica e ARIA**:
  - Controles somente com ícone (`IconButton`) exigem nome acessível (`label`, `aria-label` ou `aria-labelledby`).
  - Links externos com `target="_blank"` devem incluir `rel="noopener noreferrer"` e indicação acessível para leitores de tela (`VisuallyHidden`).
  - Nenhuma violação de `eslint-plugin-jsx-a11y` é permitida (`--max-warnings 0`).

---

## 🔍 Code Review e Governança

### Checklist do Revisor

#### ✅ API Pública & Arquitetura

- [ ] A API de props segue os padrões dos demais componentes e estende os atributos HTML nativos?
- [ ] O suporte a consumo puramente CSS (`.af-*`) foi mantido junto ao componente React?
- [ ] Novos exports foram registrados em `src/react.ts` e validados por `npm run verify:exports`?

#### ✅ Qualidade de Código

- [ ] `npm run format:check`, `npm run lint` e `npm run typecheck` passam sem erros ou avisos?
- [ ] Todos os estilos consomem tokens `--af-*` sem valores hardcoded indevidos?

#### ✅ Testes & Documentação

- [ ] Os limiares de cobertura (`>= 90%` em lines, statements, functions e branches) foram mantidos?
- [ ] Há story correspondente (`.stories.tsx`) e comentários TSDoc para geração no TypeDoc?

#### ✅ UI/UX & Acessibilidade

- [ ] O componente foi inspecionado nas superfícies `dark`, `light`, `petrol` e `ice`?
- [ ] Navegação por teclado (`Tab`, `Enter`, `Space`) e atributos ARIA estão corretos?

### Regras de Merge (Branch Rulesets)

1. Check agregador **`Quality Gate Verdict`** obrigatoriamente **verde**.
2. Pelo menos **1 aprovação humana** no Pull Request (novos commits invalidam aprovações anteriores automaticamente via `dismiss_stale_reviews_on_push`).
3. Proibido `force-push` ou merge direto sem Pull Request em `develop`, `release/*` e `main`.

---

## 📚 Documentação (Portal, Storybook e TypeDoc)

1. **TSDoc nas Interfaces Públicas**: documente props e componentes exportados com comentários `/** ... */` para enriquecer automaticamente a referência gerada em `/api/` pelo TypeDoc.
2. **Stories no Storybook (`src/components/*.stories.tsx`)**: todo componente público deve possuir story demonstrando suas variantes principais e respeitando o seletor global de superfície.
3. **Guias Markdown (`docs/instalacao.md` e `docs/uso.md`)**: utilize sempre **rotas limpas absolutas da SPA** (ex.: `/componentes`, `/tema`, `/uso`), sem extensões `.html` legadas (verificado automaticamente em `tests/portal-spa.test.mjs`).

---

**Dúvidas?** Entre em contato com a equipe de desenvolvimento! 🚀

**José Eduardo Trindade E Marques**  
_Arquiteto de Software & Tech Lead_  
Empresa: **AuronForge** 🚀  
Email: <edu.temarques@gmail.com>  
LinkedIn: [linkedin.com/in/edu-marques29](https://www.linkedin.com/in/edu-marques29/)
