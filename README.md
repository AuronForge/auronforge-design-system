# AuronForge Design System

![React](https://img.shields.io/badge/React-19.x-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.x-646cff?logo=vite&logoColor=white)
[![Quality Gate](https://github.com/AuronForge/auronforge-design-system/actions/workflows/quality-gate.yml/badge.svg)](https://github.com/AuronForge/auronforge-design-system/actions/workflows/quality-gate.yml)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)

[![Documentação em preview](https://img.shields.io/badge/Portal%20SPA-preview-6d28d9)](https://auronforge-design-system-mapq184d0-eduk29s-projects.vercel.app/)
[![Storybook em preview](https://img.shields.io/badge/Storybook-preview-ff4785?logo=storybook&logoColor=white)](https://auronforge-design-system-mapq184d0-eduk29s-projects.vercel.app/storybook/)
[![API TypeDoc em preview](https://img.shields.io/badge/API%20TypeDoc-preview-3178c6)](https://auronforge-design-system-mapq184d0-eduk29s-projects.vercel.app/api/)

Design system oficial da **AuronForge** para o site **Institucional** e o **AI Hub**, com **design tokens W3C DTCG**, estilos CSS modulares para HTML semântico e **29 componentes React 19** tipados com **TypeScript**. Documentação unificada com Portal SPA, **Storybook** e **TypeDoc**.

[Instalação](docs/instalacao.md) · [Guia de Uso](docs/uso.md) · [Tokens W3C DTCG](src/tokens.json) · [Changelog](CHANGELOG.md) · [Guia de Contribuição](CONTRIBUTING.md) · [Licença](LICENSE)

---

## 🎯 Sobre o Projeto

O **AuronForge Design System** (`@auronforge/design-system`) estabelece a fundação visual, acessível e modular de todos os produtos web da AuronForge, oferecendo:

- 🎨 **Design Tokens W3C DTCG** — fonte única de verdade (`src/tokens.json`) compilada em CSS custom properties (`--af-*`) com **4 superfícies semânticas** combináveis (`dark`, `light`, `petrol` e `ice`)
- 🧩 **29 Componentes Prontos para Produção** — utilizáveis tanto com **HTML + CSS puro** quanto como componentes **React 19 + TypeScript**
- 📚 **Portal Unificado de Documentação** — SPA interativa estilo MUI com busca rápida global (`Ctrl+K` / `Cmd+K`), integrada ao **Storybook** (`/storybook/`) e à referência **TypeDoc** (`/api/`)
- ♿ **Acessibilidade WCAG AA** — contraste auditado nas quatro superfícies, navegação completa por teclado, `SkipLink`, landmarks semânticos e análise estática com `jsx-a11y`
- 🛡️ **Governança & Qualidade Estrita** — cobertura unitária mínima de **90%**, validação automatizada dos contratos públicos de exportação e esteira **GitFlow + Vercel**

### Organização por Função (estilo MUI)

Os **29 componentes** são organizados por função de interface no Portal SPA e no Storybook:

| Categoria                   | Qtd. | Componentes                                                                                                                                   |
| --------------------------- | :--: | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **Inputs (Ações)**          |  3   | `Button`, `IconButton`, `ActionGroup`                                                                                                         |
| **Data Display (Exibição)** |  11  | `Typography`, `Eyebrow`, `Badge`, `Icon`, `BrandLogo`, `BrandLockup`, `BulletList`, `PrincipleMark`, `ContactItem`, `Divider`, `DotSeparator` |
| **Surfaces (Superfícies)**  |  7   | `PillarCard`, `SectionHeader`, `HeroSection`, `PillarGrid`, `TimelineStep`, `TimelineSection`, `ContactSection`                               |
| **Navigation (Navegação)**  |  4   | `Link`, `SkipLink`, `SiteHeader`, `SiteFooter`                                                                                                |
| **Layout**                  |  3   | `PageShell`, `Section`, `StepTrack`                                                                                                           |
| **Utils (Utilitários)**     |  1   | `VisuallyHidden`                                                                                                                              |

---

## 🚀 Tecnologias

- **React**: v19.x _(peer dependency opcional para projetos que consomem apenas CSS)_
- **TypeScript**: v5.9.x _(tipagem estática estrita e declarações `.d.ts`)_
- **CSS Custom Properties & W3C DTCG**: tokens semânticos e arquitetura em camadas (`theme`, `atoms`, `molecules`, `organisms`, `templates`)
- **Vite**: v8.x _(empacotamento da biblioteca em `dist/` e do portal em `site/`)_
- **Storybook**: v11.x _(catálogo interativo de componentes com seletor de superfície `data-tone`)_
- **TypeDoc**: v0.28.x _(referência automatizada de tipos e propriedades TypeScript)_
- **Vitest**: v5.x _(testes unitários e cobertura V8 `>= 90%`)_

---

## ⚙️ Instalação e Execução

### Pré-requisitos

- **Node.js**: `22.x` (definido em `.nvmrc`)
- **npm**: `10+`
- **Git**

### Executando o Portal de Documentação

1. Clone o repositório:

   ```bash
   git clone https://github.com/AuronForge/auronforge-design-system.git
   cd auronforge-design-system
   ```

2. Instale as dependências:

   ```bash
   npm install
   ```

3. Inicie o ambiente desejado:

   ```bash
   # Portal SPA de documentação em modo desenvolvimento (Vite)
   npm run dev

   # Catálogo interativo no Storybook (http://localhost:6006)
   npm run storybook

   # Portal completo compilado (SPA + /storybook/ + /api/) em preview local
   npm run portal
   ```

### Integrando em uma Aplicação Consumidora

1. Instale o pacote a partir do diretório local (ou artefato gerado via `npm pack`):

   ```bash
   npm install --install-links "../auronforge-design-system"
   ```

2. Importe a folha de estilos unificada e consuma os componentes React 19 dentro de um contêiner com `data-af-theme` (ou `PageShell`):

   ```tsx
   import '@auronforge/design-system/styles.css'
   import { Button } from '@auronforge/design-system/react'

   export function Voltar() {
     return (
       <div data-af-theme data-tone="dark">
         <Button variant="gold" href="/">
           Voltar ao início
         </Button>
       </div>
     )
   }
   ```

3. **Entrypoints públicos disponíveis**:
   - `@auronforge/design-system/styles.css` — bundle CSS completo (tokens + todas as camadas)
   - `@auronforge/design-system/theme.css` — apenas variáveis CSS (`--af-*`) e superfícies `data-tone`
   - `@auronforge/design-system/atoms.css` | `molecules.css` | `organisms.css` | `templates.css` — camadas CSS granulares
   - `@auronforge/design-system/tokens.json` — tokens brutos no padrão W3C DTCG
   - `@auronforge/design-system/react` — os 29 componentes React 19 com tipos TypeScript

---

## 📦 Dependências de Qualidade de Código

### 🔍 Linters

- **ESLint 9** → Linting para TypeScript, React Hooks (`eslint-plugin-react-hooks`) e acessibilidade JSX (`eslint-plugin-jsx-a11y`) com tolerância zero a avisos (`--max-warnings 0`).
- **Stylelint 17** → Padronização e validação estática das folhas CSS (`stylelint-config-standard`).

### 🎨 Formatador

- **Prettier 3** → Formatação automática para `.ts`, `.tsx`, `.js`, `.mjs`, `.css`, `.json`, `.md`, `.yml` e `.html`.

### 🧪 Testes & Contratos Públicos

- **Vitest + Coverage V8** → Suíte unitária com gate mínimo obrigatório de **90%** em `lines`, `statements`, `functions` e `branches`.
- **Verificador de Exports** → Script dedicado (`scripts/verify-package-exports.mjs`) que valida todos os entrypoints e componentes compilados em `dist/`.

### 📝 Geração de Changelog & Releases

- **Automação SemVer** → Scripts nativos (`scripts/plan-release.mjs` e `scripts/generate-changelog.mjs`) que calculam a próxima versão e atualizam o `CHANGELOG.md` a partir de Conventional Commits.

### 🪝 Git Hooks

- **Husky** → Execução automática de hooks locais (`pre-commit` e `commit-msg`).
- **Lint-Staged** → Aplica ESLint, Stylelint e Prettier apenas nos arquivos alterados antes do commit.

---

## 📖 Scripts Úteis

- `npm run dev` → inicia o servidor Vite de desenvolvimento do Portal SPA.
- `npm run storybook` → inicia o Storybook interativo na porta `6006`.
- `npm run build` → compila a biblioteca (`dist/`) e a aplicação do portal (`site/`).
- `npm run build:lib` → compila apenas o pacote distribuível em `dist/`.
- `npm run build:portal` → compila Portal SPA (`site/`), Storybook (`site/storybook`) e TypeDoc (`site/api`).
- `npm run portal` → compila todo o portal unificado e abre o `vite preview`.
- `npm run preview:portal` → serve localmente o portal já compilado.

### 🔍 Lint & Contratos

- `npm run lint` → executa ESLint e Stylelint em todo o projeto.
- `npm run lint:js` → verifica TypeScript/JavaScript/JSX sem tolerância a warnings.
- `npm run lint:css` → verifica arquivos CSS do design system e da documentação.
- `npm run typecheck` → compila a lib e valida contratos estritos de tipos TypeScript.
- `npm run verify:exports` → valida os 9 subpaths públicos e os 29 componentes em `dist/`.

### 🎨 Prettier

- `npm run format` → formata todos os arquivos do repositório.
- `npm run format:check` → verifica a formatação (bloqueante no CI).

### 🧪 Testes & Quality Gate

- `npm test` → executa testes com cobertura `>= 90%` + `typecheck` estrito.
- `npm run test:unit` → executa a suíte unitária rápida no Vitest.
- `npm run test:coverage` → gera relatório de cobertura V8 e valida os limiares de 90%.
- `npm run ci` → reproduz localmente todas as etapas do Quality Gate da esteira.

### 📝 Releases & Governança

- `npm run changelog` → gera/atualiza o `CHANGELOG.md` com base nos commits recentes.
- `npm run changelog:dry-run` → pré-visualiza o changelog no terminal sem gravar em disco.
- `npm run rulesets:dry-run` → exibe o JSON dos Branch Rulesets GitFlow para o GitHub.
- `npm run rulesets:apply` → aplica os Branch Rulesets no GitHub via GitHub CLI (`gh`).
- `npm run prepare` → inicializa os hooks do Husky.

---

## 📄 Convenção de Commits

Este projeto segue estritamente o padrão **[Conventional Commits](https://www.conventionalcommits.org/)** (validado em `commit-msg` e nos títulos de Pull Request). Exemplos:

- `feat(atoms): adicionar estado de carregamento ao Button`
- `fix(theme): ajustar token de contraste na superfície petrol`
- `docs(portal): documentar exemplos de composição do PageShell`
- `ci(gitflow): automatizar promoção de develop para release SemVer`

---

## 🛠 Estrutura do Projeto

```text
auronforge-design-system/
 ├── .github/
 │   ├── workflows/
 │   │   ├── quality-gate.yml          # Gate bloqueante (política GitFlow, lint, tipos, testes >= 90%, build)
 │   │   ├── gitflow-automation.yml    # Auto-PRs, corte de releases SemVer, tags e Dual-PR de hotfix
 │   │   └── cd-vercel.yml             # Deploy contínuo Vercel Preview e Production
 │   └── pull_request_template.md      # Template padronizado de Pull Request
 ├── .husky/                           # Hooks Git (lint-staged e validação Conventional Commits)
 ├── .storybook/                       # Configuração do Storybook 11 e decorator de superfícies
 ├── docs/                             # Código-fonte do Portal SPA (estilo MUI) e guias Markdown
 │   ├── galleries/                    # Rotas, busca rápida (Ctrl+K) e galerias interativas
 │   ├── instalacao.md                 # Guia de instalação e integração
 │   └── uso.md                        # Guia de uso por categoria funcional
 ├── scripts/                          # Motor de tokens CSS, validadores de governança e automação SemVer
 ├── src/
 │   ├── components/                   # Componentes React 19 (atoms, molecules, organisms, templates) + Stories
 │   ├── styles/                       # Folhas CSS modulares por camada + bundle unificado (styles.css)
 │   ├── react.ts                      # Entrypoint público tipado (@auronforge/design-system/react)
 │   └── tokens.json                   # Especificação de design tokens no formato W3C DTCG
 ├── tests/                            # Testes unitários (Vitest) e testes estritos de tipos (.types.ts)
 ├── CHANGELOG.md                      # Histórico automatizado de versões
 ├── CONTRIBUTING.md                   # Guia completo de contribuição e padrões de engenharia
 ├── LICENSE                           # Licença Apache 2.0
 ├── package.json                      # Manifesto, scripts e mapa de exports públicos
 ├── typedoc.json                      # Configuração da referência de API TypeScript
 ├── vercel.json                       # Roteamento SPA + /storybook/ + /api/ na Vercel
 ├── vite.config.ts                    # Build dual (biblioteca distribuível e portal web)
 └── vitest.config.ts                  # Configuração de testes e thresholds V8 >= 90%
```

---

## 🔄 Integração Contínua, GitFlow & CD (Vercel)

A governança do repositório é dividida em **3 workflows modulares** em [`.github/workflows/`](.github/workflows/):

1. **[`quality-gate.yml`](.github/workflows/quality-gate.yml)** — Gate obrigatório e bloqueante em todos os pushes e Pull Requests:
   - **Branch & PR Title Policy** ([`scripts/check-branch-policy.mjs`](scripts/check-branch-policy.mjs)): garante transições estritas do GitFlow e títulos de PR em **Conventional Commits**.
   - **Formatters & Linters**: `Prettier`, `ESLint 9` (`--max-warnings 0`) e `Stylelint`.
   - **Typecheck & Contrato Público**: `tsc --noEmit`, validação de `dist/` ([`scripts/verify-package-exports.mjs`](scripts/verify-package-exports.mjs)), consistência SemVer (`package.json` vs `package-lock.json`) e `npm pack --dry-run`.
   - **Cobertura Unitária `>= 90%`**: `Vitest` + `@vitest/coverage-v8` com resumo publicado diretamente no PR.
   - **Build Integral & Segurança**: compilação de `site/` + `Storybook` + `TypeDoc` e auditoria de dependências (`dependency-review` / `npm audit`).
   - **Quality Gate Verdict**: check agregador único exigido pelos Branch Rulesets antes de qualquer merge.

2. **[`gitflow-automation.yml`](.github/workflows/gitflow-automation.yml)** — Automação de PRs e Releases SemVer:
   - **Push em `feature/*`**: executa o Quality Gate e abre automaticamente o PR **`feature/*` → `develop`** (novos commits empilham no PR existente preservando histórico e revisões).
   - **Promoção em `develop`**: após merge aprovado em `develop`, calcula automaticamente a próxima versão SemVer (`major`, `minor` ou `patch`), cria ou atualiza **`release/vX.Y.Z`** com `CHANGELOG.md` e abre o PR para **`main`**.
   - **Dual-PR de `hotfix/*`**: ao abrir PR `hotfix/*` → `main`, abre automaticamente o PR gêmeo `hotfix/*` → `develop`.
   - **Pós-merge em `main`**: publica automaticamente a **Git Tag + GitHub Release** (`vX.Y.Z`) e sincroniza `main` → `develop` quando necessário.

3. **[`cd-vercel.yml`](.github/workflows/cd-vercel.yml)** — Deploy Contínuo na Vercel via [`vercel.json`](vercel.json):
   - Push em **`develop`** ou **`release/*`** → Quality Gate → **Vercel Preview** (comentando a URL de homologação no PR de release).
   - Push em **`main`** → Quality Gate → **Vercel Production**.

### Matriz de Transições GitFlow

| Origem (`head`)          | Destino (`base`) | Permitido? | Automação & Ambiente                                                    |
| ------------------------ | ---------------- | :--------: | ----------------------------------------------------------------------- |
| `feature/*`              | `develop`        |    Sim     | Auto-PR após gate verde + Aprovação humana → **Vercel Preview**         |
| `feature/*` ou `develop` | `main`           | Bloqueado  | Rejeitado pelo `Branch & PR Title Policy`                               |
| `develop` / `fix/*`      | `release/*`      |    Sim     | Estabilização de Release Candidate + **Vercel Preview**                 |
| `release/*`              | `main`           |    Sim     | Auto-PR SemVer + Aprovação humana → **Vercel Production** + Tag/Release |
| `hotfix/*`               | `main`           |    Sim     | Abre automaticamente PR gêmeo `hotfix/*` → `develop`                    |
| `hotfix/*` / `main`      | `develop`        |    Sim     | Backport / sincronização pós-release com gate + aprovação               |

### Configuração de Secrets e Rulesets (GitHub + Vercel)

1. **Vincule o projeto localmente à Vercel** _(opcional para CLI)_:
   ```bash
   npx vercel link
   ```
2. **Configure os Repository Secrets em _GitHub → Settings → Secrets and variables → Actions_**:
   - `VERCEL_TOKEN`, `VERCEL_ORG_ID` e `VERCEL_PROJECT_ID` — credenciais para deploy nos ambientes `preview` e `production`.
   - `GITFLOW_PAT` _(recomendado)_ — Fine-grained Personal Access Token (`Contents: Read & write` e `Pull requests: Read & write`) para que PRs criados automaticamente disparem workflows nativos.
3. **Aplique os Branch Rulesets (`main`, `develop` e `release/*`)**:
   ```bash
   npm run rulesets:apply -- --repo AuronForge/auronforge-design-system
   ```

---

## 📜 Licença

Este projeto está licenciado sob a [Licença Apache 2.0](LICENSE).

---

## 🤝 Contribuições

Para contribuir com o **AuronForge Design System**:

1. Sincronize a branch `develop` (`git checkout develop && git pull origin develop`)
2. Crie uma branch para sua entrega (`git checkout -b feature/nova-funcionalidade`)
3. Realize seus commits seguindo **Conventional Commits**
4. Valide localmente todo o gate de qualidade (`npm run ci`)
5. Envie a branch (`git push -u origin feature/nova-funcionalidade`) — a automação validará o gate e abrirá o Pull Request para `develop`

### 📋 Diretrizes Detalhadas

Para informações completas sobre arquitetura e padrões de engenharia, consulte nosso **[Guia de Contribuição](CONTRIBUTING.md)**, que inclui:

- 🚀 **Configuração de ambiente** com Node.js 22 e extensões recomendadas
- 🔄 **Fluxo de trabalho GitFlow** e política automatizada de branches
- 📝 **Padrões de código** React 19, TypeScript estrito, Atomic Design e tokens W3C DTCG
- 🧪 **Estratégias de teste** unitário e de tipos com cobertura mínima de 90%
- 📄 **Convenções de commit e PR** com Conventional Commits
- 🎨 **Guidelines de UI/UX e Acessibilidade** (4 superfícies `data-tone` e WCAG AA)
- 🔍 **Processo de code review** e checklist de governança
- 📚 **Padrões de documentação** para Portal SPA, Storybook e TypeDoc

### Resumo dos Padrões

- ✅ Seguir arquitetura de tokens W3C DTCG (`--af-*`) sem valores mágicos hardcoded
- ✅ Testes unitários e de tipos obrigatórios (cobertura mínima **90%** em todas as métricas)
- ✅ Acessibilidade validada (`jsx-a11y`, navegação por teclado e contraste nas 4 superfícies)
- ✅ Code review humano obrigatório com `Quality Gate Verdict` verde antes do merge
- ✅ Conventional Commits, ESLint (`--max-warnings 0`), Stylelint e Prettier obrigatórios

---

## 👨‍💻 Equipe de Desenvolvimento

**José Eduardo Trindade E Marques**  
_Arquiteto de Software & Tech Lead_  
Empresa: **AuronForge** 🚀  
Email: <edu.temarques@gmail.com>  
LinkedIn: [linkedin.com/in/edu-marques29](https://www.linkedin.com/in/edu-marques29/)

---
