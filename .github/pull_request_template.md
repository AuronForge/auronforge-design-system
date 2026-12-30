## Resumo

Descreva de forma objetiva o propósito deste Pull Request.

## Fluxo GitFlow

- [ ] `feature/*` -> `develop`
- [ ] `develop` / `fix/*` -> `release/*`
- [ ] `release/*` -> `main`
- [ ] `hotfix/*` -> `main` (o PR gêmeo `hotfix/*` -> `develop` é aberto automaticamente)

## Checklist de Governança (Obrigatório antes da Aprovação)

- [ ] Título do PR segue **Conventional Commits** (`feat:`, `fix:`, `hotfix:`, `release:`, `docs:`, `chore:`...)
- [ ] Formatters (`npm run format:check`) e Linters (`npm run lint`) sem erros ou warnings
- [ ] Cobertura de testes unitários **>= 90%** em `lines`, `statements`, `functions` e `branches`
- [ ] Check **`Quality Gate Verdict`** está **verde** na esteira antes da aprovação humana
