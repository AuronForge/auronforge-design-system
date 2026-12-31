# Changelog

Todas as mudanças notáveis do **AuronForge Design System** são documentadas neste arquivo.
O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e [Conventional Commits](https://www.conventionalcommits.org/).

## [v0.6.1] - 2026-12-31

### 📚 Documentação

- atualizar documentação e licença do repositório (`5c126d9`)

## [v0.6.0] - 2026-12-31

### ✨ Novidades (Features)

- **ci:** promover features integradas na develop para releases SemVer (`bd0fe19`)
- estruturar design system v0.5.0, portal SPA e esteira GitFlow (`95fa5f9`)

### 🐛 Correções (Fixes & Hotfixes)

- **ci:** auditar lockfile quando a API de Dependency Review retornar 403 (`30b6612`)
- gerar a biblioteca antes do build do portal na Vercel (`2522806`)
- gerar a biblioteca antes do typecheck (`6406a74`)

### 📚 Documentação

- adicionar badges da documentação em preview (`ca5937d`)

### 🔧 Manutenção & Qualidade

- abrir PR para develop após validar feature (`37c6bc7`)
- inicializar repositório com README (`9fc999e`)

## [v0.5.0] - 2026-12-30

### ✨ Novidades (Features)

- **portal:** busca rápida global (`Ctrl+K` / `Cmd+K`) para navegação instantânea entre componentes, tokens W3C DTCG e guias
- **portal:** nova rota `/changelog` integrada diretamente ao `CHANGELOG.md` do repositório
- **ci:** workflows modulares de Quality Gate (`quality-gate.yml`), automação GitFlow (`gitflow-automation.yml`) e deploy contínuo na Vercel (`cd-vercel.yml`)
- **governance:** gerador automatizado de changelog via Conventional Commits (`scripts/generate-changelog.mjs`) e provisionamento de Branch Rulesets (`scripts/setup-github-rulesets.mjs`)

### ♻️ Refatorações

- **docs:** remoção definitiva dos arquivos HTML legados da antiga arquitetura MPA e migração integral dos links internos para rotas limpas da SPA

### 🔧 Manutenção & Qualidade

- **quality:** padronização com Prettier, ESLint 9 (`typescript-eslint`, `react-hooks`, `jsx-a11y`), Stylelint, Husky + `lint-staged` e Vitest com cobertura V8 `>= 90%`

## [v0.4.0] - 2026-12-29

### ✨ Novidades (Features)

- **portal:** migração do portal de documentação para SPA em React 19 estilo MUI com rotas dedicadas por componente (`/componentes/:slug`)
- **home:** nova página inicial institucional com laboratório interativo das 4 superfícies (`data-tone`) ao vivo
- **storybook:** integração de 29 stories documentadas com seletor global de superfície e geração da referência TypeScript via TypeDoc (`/api`)

## [v0.3.0] - 2026-12-27

### ✨ Novidades (Features)

- **organisms:** entrega de `SiteHeader`, `SiteFooter`, `HeroSection`, `PillarGrid`, `TimelineSection` e `ContactSection`
- **templates:** entrega de `PageShell` (com `SkipLink` integrado e ativação automática de `data-af-theme`) e `Section` responsiva (`1240px`)

## [v0.2.0] - 2026-12-24

### ✨ Novidades (Features)

- **atoms:** implementação de `Button`, `IconButton`, `Link`, `SkipLink`, `Typography`, `Eyebrow`, `Badge`, `Icon`, `BrandLogo`, `BulletList`, `PrincipleMark`, `Divider`, `DotSeparator`, `StepTrack` e `VisuallyHidden`
- **molecules:** implementação de `ActionGroup`, `BrandLockup`, `ContactItem`, `PillarCard`, `SectionHeader` e `TimelineStep`

## [v0.1.0] - 2026-12-20

### ✨ Novidades (Features)

- **tokens:** especificação inicial W3C DTCG (`src/tokens.json`) com paleta institucional, tipografia `Inter` + `JetBrains Mono` e escala de espaçamento em múltiplos de `4px`
- **theme:** motor de compilação para CSS custom properties (`--af-*`) com 4 superfícies semânticas combináveis (`dark`, `light`, `petrol`, `ice`) auditadas para contraste WCAG AA
