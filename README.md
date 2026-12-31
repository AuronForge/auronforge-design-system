# AuronForge Design System

[![Documentação em preview | v0.5.0](https://img.shields.io/badge/Documenta%C3%A7%C3%A3o%20preview-v0.5.0-6d28d9)](https://auronforge-design-system-mapq184d0-eduk29s-projects.vercel.app/)
[![Storybook em preview](https://img.shields.io/badge/Storybook-preview-ff4785?logo=storybook&logoColor=white)](https://auronforge-design-system-mapq184d0-eduk29s-projects.vercel.app/storybook/)
[![API TypeDoc em preview](https://img.shields.io/badge/API%20TypeDoc-preview-3178c6)](https://auronforge-design-system-mapq184d0-eduk29s-projects.vercel.app/api/)

Biblioteca privada de estilos e **29 componentes** para o Institucional e o AI Hub. Use CSS com HTML ou os componentes React 19 com tipos TypeScript.

[Portal](site/index.html) · [Instalação](docs/instalacao.md) · [Guia de uso](docs/uso.md) · [Changelog](CHANGELOG.md) · [Tokens](src/tokens.json)

## Início rápido

Execute `npm run portal` para compilar e abrir o portal completo localmente (documentação SPA estilo MUI + Storybook em `/storybook/` + API TypeDoc em `/api/`).

Para integrar o pacote `0.5.0` em uma aplicação vizinha com React 19:

```sh
npm install --install-links "../auronforge-design-system"
```

```tsx
import '@auronforge/design-system/styles.css'
import { Button } from '@auronforge/design-system/react'

export function Voltar() {
  return (
    <div data-af-theme>
      <Button href="/">Voltar ao início</Button>
    </div>
  )
}
```

## Organização por função (estilo MUI)

Os 29 componentes são organizados por função de interface no portal e no Storybook:

| Categoria                   | Qtd. | Componentes                                                                                                                                   |
| --------------------------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **Inputs (Ações)**          | 3    | `Button`, `IconButton`, `ActionGroup`                                                                                                         |
| **Data Display (Exibição)** | 11   | `Typography`, `Eyebrow`, `Badge`, `Icon`, `BrandLogo`, `BrandLockup`, `BulletList`, `PrincipleMark`, `ContactItem`, `Divider`, `DotSeparator` |
| **Surfaces (Superfícies)**  | 7    | `PillarCard`, `SectionHeader`, `HeroSection`, `PillarGrid`, `TimelineStep`, `TimelineSection`, `ContactSection`                               |
| **Navigation (Navegação)**  | 4    | `Link`, `SkipLink`, `SiteHeader`, `SiteFooter`                                                                                                |
| **Layout**                  | 3    | `PageShell`, `Section`, `StepTrack`                                                                                                           |
| **Utils (Utilitários)**     | 1    | `VisuallyHidden`                                                                                                                              |

## Scripts principais

```sh
npm run dev              # Servidor Vite de desenvolvimento da documentação (SPA)
npm run storybook        # Storybook em modo dev (porta 6006)
npm run build            # Gera pacote em dist/ e site em site/
npm run build:portal     # Gera site/, site/storybook e site/api
npm run portal           # Compila todo o portal e inicia vite preview local
npm run preview:portal   # Inicia vite preview do portal já compilado
npm run format           # Formata todos os arquivos com Prettier
npm run format:check     # Verifica formatação (bloqueante no CI)
npm run lint             # Executa ESLint (TS + Hooks + JSX A11y) e Stylelint (CSS)
npm run typecheck        # Valida contratos estritos de TypeScript
npm run verify:exports   # Valida entrypoints públicos e exports em dist/
npm run test:coverage    # Executa Vitest com gate de cobertura V8 >= 90%
npm test                 # Cobertura >= 90% + Typecheck estrito
npm run ci               # Reproduz localmente todo o Quality Gate da esteira
npm run rulesets:dry-run # Exibe JSON dos Rulesets GitFlow para o GitHub
npm run rulesets:apply   # Aplica Branch Rulesets no GitHub via GitHub CLI (gh)
```

## GitFlow, Quality Gates & CI/CD (Vercel)

A governança do repositório é dividida em 3 workflows modulares em `.github/workflows/`:

1. **[quality-gate.yml](.github/workflows/quality-gate.yml)** — Gate obrigatório bloqueante em todos os PRs e pushes:
   - **Branch & PR Title Policy** ([scripts/check-branch-policy.mjs](scripts/check-branch-policy.mjs)): valida origem/destino estritos do GitFlow e título no padrão **Conventional Commits**.
   - **Formatters & Linters**: `Prettier`, `ESLint 9` (`typescript-eslint` + `react-hooks` + `jsx-a11y`) com `--max-warnings 0` e `Stylelint`.
   - **Typecheck & Contrato Público**: `tsc --noEmit` + validação dos 8 entrypoints em `dist/` ([scripts/verify-package-exports.mjs](scripts/verify-package-exports.mjs)) + `npm pack --dry-run`.
   - **Cobertura de Testes Unitários `>= 90%`**: `Vitest` + `@vitest/coverage-v8` exigindo mínimo de **90%** em `lines`, `statements`, `functions` e `branches`, com relatório publicado no resumo do PR.
   - **Build Integral & Auditoria de Segurança**: compilação de `site/` + `Storybook` + `TypeDoc` e `npm audit` / `dependency-review`.
   - **Quality Gate Verdict**: check agregador único exigido pelos Rulesets antes de qualquer aprovação/merge.
2. **[gitflow-automation.yml](.github/workflows/gitflow-automation.yml)** — Automação de PRs e Releases:
   - Cada push em **`feature/*`** executa o Quality Gate, incluindo a validação SemVer e a consistência entre `package.json` e `package-lock.json`. Se o último commit passar e houver mudanças, o GitFlow abre um PR para **`develop`**. Novos pushes entram no mesmo PR automaticamente, preservando título, descrição e comentários. O merge exige as verificações do PR e aprovação humana.
   - O corte de uma nova release falha se a tag `vX.Y.Z` já existir. A publicação da tag ocorre em `main`.
   - Após o merge de `feature/*` em `develop`, o Quality Gate valida o resultado. Se houver uma release ativa com mudanças pendentes, o GitFlow abre ou reutiliza o PR **`develop` → `release/*`**. Com várias releases ativas, a promoção para até que haja um único destino.
   - Sem release ativa, o GitFlow calcula a próxima versão a partir de `main`, dos commits pendentes e do título do PR. Mudanças incompatíveis têm prioridade e incrementam a versão maior, `feat` incrementa a menor e os demais casos incrementam a correção. A automação cria **`release/vX.Y.Z`** com versão e changelog, valida o pacote e abre o PR para **`main`**. O corte manual continua disponível pelo parâmetro `release_version`.
   - Pushes em `release/*` também executam o Quality Gate e garantem um único PR aberto para `main`. Os merges continuam sujeitos à revisão humana.
   - **`hotfix/*` → `main` + `develop` (Dual-PR)**: ao abrir um PR `hotfix/* → main`, o workflow **abre automaticamente o PR gêmeo `hotfix/* → develop`** (ambos exigem Quality Gate verde + aprovação humana).
   - **Pós-merge em `main`**: cria automaticamente a **Git Tag + GitHub Release** (`vX.Y.Z`) e, caso `main` tenha commits além de `develop`, abre PR automático de sincronização `main → develop`.
3. **[cd-vercel.yml](.github/workflows/cd-vercel.yml)** — Deploy automatizado na Vercel via [vercel.json](vercel.json):
   - Push em **`develop`** ou **`release/*`** → Quality Gate → **Vercel Preview** (comentando a URL de homologação no PR de release).
   - Push em **`main`** → Quality Gate → **Vercel Production**.

### Matriz de Transições GitFlow

| Origem (`head`)          | Destino (`base`) | Permitido? | Automação & Ambiente                                                     |
| ------------------------ | ---------------- | :--------: | ------------------------------------------------------------------------ |
| `feature/*`              | `develop`        |    Sim     | Quality Gate + Aprovação humana → Deploy **Vercel Preview**              |
| `feature/*` ou `develop` | `main`           | Bloqueado  | Rejeitado pelo `Branch & PR Title Policy`                                |
| `develop` / `fix/*`      | `release/*`      |    Sim     | Estabilização de Release Candidate + **Vercel Preview**                  |
| `release/*`              | `main`           |    Sim     | Auto-PR após gate verde + Aprovação humana → **Vercel Production** + Tag |
| `hotfix/*`               | `main`           |    Sim     | Abre automaticamente PR gêmeo `hotfix/* → develop`                       |
| `hotfix/*` / `main`      | `develop`        |    Sim     | Backport / sincronização pós-release com gate + aprovação                |

### Configuração no GitHub + Vercel

1. **Vincule o projeto na Vercel**:
   ```sh
   npx vercel link
   ```
2. **Cadastre os Secrets em _GitHub → Settings → Secrets and variables → Actions_**:
   - `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (obrigatórios para deploy na Vercel).
   - `GITFLOW_PAT` _(recomendado)_: Fine-grained Personal Access Token com permissões `Contents: Read and write` e `Pull requests: Read and write` para que PRs abertos automaticamente disparem eventos `pull_request` nativamente no GitHub.
3. **Ative os Branch Rulesets (`main`, `develop` e `release/*`) com 1 comando**:
   ```sh
   npm run rulesets:apply -- --repo <owner>/<repo>
   ```
   Isso exige **1+ aprovação humana**, invalida aprovações anteriores a cada novo push (`dismiss_stale_reviews_on_push`), bloqueia `force-push`/deleção e exige o status check **`Quality Gate Verdict`** verde antes do merge.
