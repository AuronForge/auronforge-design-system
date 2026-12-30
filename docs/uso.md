# Guia de uso

Após concluir a [instalação](/instalacao), importe `@auronforge/design-system/styles.css` na raiz da aplicação e consuma os componentes tipados via `@auronforge/design-system/react`. Todos os componentes são agrupados por **função de interface** no [catálogo interativo](/componentes).

## Tema e superfícies

Ative `data-af-theme` na raiz (ou utilize `PageShell`). O sistema oferece quatro superfícies semânticas via `data-tone` — `dark` (padrão), `light`, `petrol` e `ice` — que podem ser combinadas na mesma página:

```html
<main data-af-theme>
  <section data-tone="dark">Abertura institucional</section>
  <section data-tone="light">Documentação e conteúdo</section>
  <section data-tone="petrol">Destaques do AI Hub</section>
  <section data-tone="ice">Fluxos e etapas</section>
</main>
```

Cada superfície atualiza automaticamente `--af-bg`, `--af-surface`, `--af-heading`, `--af-text`, `--af-muted`, `--af-border`, `--af-accent`, `--af-focus-ring` e `--af-link-hover`. Consulte todos os valores em [Tema & Tokens](/tema).

## Inputs (Ações)

Controles interativos para disparo de ações primárias, secundárias e barras de comandos. [Ver demos ao vivo →](/componentes#inputs)

```tsx
import { ActionGroup, Button, Icon, IconButton } from '@auronforge/design-system/react'

export function HeaderActions() {
  return (
    <ActionGroup role="group" aria-label="Ações">
      <Button variant="gold">Criar projeto</Button>
      <Button variant="outline" href="/docs">
        Documentação
      </Button>
      <IconButton label="Configurações" variant="outline">
        <Icon>{gearSvg}</Icon>
      </IconButton>
    </ActionGroup>
  )
}
```

| Componente    | Uso recomendado                                                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`      | Variantes `gold`, `action` e `outline`; tamanhos `md` (52 px) e `sm` (44 px); renderiza `<a>` quando recebe `href` e suporta `loading`. |
| `IconButton`  | Ações compactas apenas com ícone (`outline`, `surface`, `ghost`). Exige `label`, `aria-label` ou `aria-labelledby`.                     |
| `ActionGroup` | Alinha múltiplos botões e links com espaçamento fluido e quebra de linha responsiva.                                                    |

## Data Display (Exibição de Dados)

Elementos tipográficos, marcas, selos, listas, canais de contato e divisores visuais. [Ver demos ao vivo →](/componentes#data-display)

```tsx
import { Badge, BulletList, Eyebrow, Typography } from '@auronforge/design-system/react'

export function ReleaseSummary() {
  return (
    <section data-af-theme data-tone="petrol">
      <Eyebrow font="mono">Plataforma</Eyebrow>
      <Badge tone="ice" font="mono">
        v0.5.0
      </Badge>
      <Typography as="h2" variant="h2">
        Recursos principais
      </Typography>
      <BulletList
        marker="check"
        items={['Tokens W3C DTCG', 'Contraste WCAG AA', 'React 19 + TypeScript']}
      />
    </section>
  )
}
```

- **Tipografia e metadados**: `Typography` (`display`, `h2`, `h3`, `h4`, `lead`, `body`, `caption`), `Eyebrow` (`hero` ou `mono`), `Badge` e `DotSeparator`.
- **Identidade e mídia**: `BrandLogo` (slots `footer`, `header`, `hero`), `BrandLockup` (logo + selo + link opcional) e `Icon` (16, 20 ou 32 px).
- **Listas e destaques**: `BulletList` (`square` ou `check`), `PrincipleMark`, `ContactItem` (`card` ou `inline`) e `Divider`.

## Surfaces (Superfícies e Seções)

Cartões e seções pré-compostas para estruturar páginas institucionais e produtos. [Ver demos ao vivo →](/componentes#surfaces)

```tsx
import { HeroSection, PillarGrid, TimelineSection } from '@auronforge/design-system/react'

export function ProductOverview() {
  return (
    <>
      <HeroSection
        eyebrow="AuronForge"
        title="Engenharia e IA"
        description="Arquitetura modular ponta a ponta."
      />
      <PillarGrid
        title="Capacidades"
        columns={3}
        items={[
          { title: 'Produto', description: 'Descoberta e design centrado no usuário.' },
          { title: 'Engenharia', description: 'Sistemas distribuídos de alta confiabilidade.' },
          { title: 'AI Hub', description: 'Automação e agentes integrados ao fluxo.' },
        ]}
      />
      <TimelineSection
        title="Processo"
        steps={[
          { stepNumber: 1, title: 'Planejar', description: 'Mapeamento do escopo.' },
          { stepNumber: 2, title: 'Construir', description: 'Entregas incrementais.' },
        ]}
      />
    </>
  )
}
```

- **Blocos granulares**: `PillarCard`, `SectionHeader` (`layout="stack"` ou `"split"`) e `TimelineStep`.
- **Seções completas**: `HeroSection`, `PillarGrid` (2, 3 ou 4 colunas), `TimelineSection` e `ContactSection`.

## Navigation (Navegação)

Componentes para cabeçalhos, rodapés, links e acessibilidade por teclado. [Ver demos ao vivo →](/componentes#navigation)

- **`SiteHeader`** e **`SiteFooter`**: estruturam as regiões globais com landmarks `<nav>` nomeados distintos e suporte a `sticky` no cabeçalho.
- **`Link`**: variante `text` para links editoriais e `nav` para menus, adicionando `rel="noopener"` e aviso acessível em `target="_blank"`.
- **`SkipLink`**: permite pular diretamente para `#main` ao navegar com `Tab`.

## Layout e Utilitários

Estruturas de página completa, faixas de seção e suporte a leitores de tela. [Ver demos ao vivo →](/componentes#layout)

```tsx
import {
  HeroSection,
  PageShell,
  Section,
  SectionHeader,
  SiteFooter,
  SiteHeader,
} from '@auronforge/design-system/react'

export function LandingPage() {
  return (
    <PageShell
      tone="dark"
      header={<SiteHeader logo={{ src: 'auronforge-symbol-color.svg', alt: 'AuronForge' }} />}
      footer={<SiteFooter copyright="© 2026 AuronForge" />}
    >
      <HeroSection title="AuronForge" description="Uma base visual para todos os produtos." />
      <Section tone="light" aria-labelledby="servicos">
        <SectionHeader headingId="servicos" title="Serviços" />
      </Section>
    </PageShell>
  )
}
```

- **`PageShell`**: ativa `data-af-theme`, posiciona `SkipLink` antes do `header` e envolve o conteúdo em `<main tabIndex={-1}>`.
- **`Section`**: aplica largura máxima (`1240 px`), margens responsivas e troca opcional de `tone`.
- **`StepTrack`** e **`VisuallyHidden`**: conector visual de etapas e utilitário de texto exclusivo para leitores de tela.
