import { type ReactElement, useState } from 'react'
import {
  ActionGroup,
  Badge,
  BrandLockup,
  BrandLogo,
  BulletList,
  Button,
  ContactItem,
  ContactSection,
  Divider,
  DotSeparator,
  Eyebrow,
  HeroSection,
  Icon,
  IconButton,
  Link,
  PageShell,
  PillarCard,
  PillarGrid,
  PrincipleMark,
  Section,
  SectionHeader,
  SiteFooter,
  SiteHeader,
  SkipLink,
  StepTrack,
  type SurfaceTone,
  TimelineSection,
  TimelineStep,
  Typography,
  VisuallyHidden,
} from '../../src/react.js'
import { DocsShell } from './DocsShell.js'
import { navigate } from './router.js'

type CategoryId = 'inputs' | 'data-display' | 'surfaces' | 'navigation' | 'layout' | 'utils'

type ComponentEntry = {
  name: string
  category: CategoryId
  storyId: string
  description: string
  code: string
  render: () => ReactElement
}

const CATEGORIES: Array<{ id: CategoryId; title: string; subtitle: string }> = [
  {
    id: 'inputs',
    title: 'Inputs (Ações)',
    subtitle:
      'Botões de ação primária, secundária, ícones interativos e barras de ações agrupadas.',
  },
  {
    id: 'data-display',
    title: 'Data Display (Exibição de Dados)',
    subtitle: 'Tipografia, selos, logotipos, listas, ícones, divisores e metadados visuais.',
  },
  {
    id: 'surfaces',
    title: 'Surfaces (Superfícies e Seções)',
    subtitle:
      'Cartões, cabeçalhos de seção, heróis, grades de pilares, cronogramas e blocos de contato.',
  },
  {
    id: 'navigation',
    title: 'Navigation (Navegação)',
    subtitle:
      'Cabeçalhos de página, rodapés, links contextuais e atalhos de acessibilidade por teclado.',
  },
  {
    id: 'layout',
    title: 'Layout',
    subtitle:
      'Estruturas de página completa, contêineres de seção responsivos e trilhas de progresso.',
  },
  {
    id: 'utils',
    title: 'Utils (Utilitários)',
    subtitle: 'Primitivos auxiliares de acessibilidade e suporte a leitores de tela.',
  },
]

const svgSymbol = (d: string): ReactElement => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
    <path d={d} />
  </svg>
)

const iconLayers = svgSymbol('m12 3 9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5')
const iconMail = svgSymbol('M3 5h18v14H3zM3 6l9 7 9-7')
const iconMenu = svgSymbol('M3 6h18M3 12h18M3 18h18')

const wordmarkSvg = (
  <svg viewBox="0 0 154 36" role="img" aria-label="AuronForge">
    <text x={0} y={25} fill="currentColor" fontSize={24} fontWeight={700}>
      AuronForge
    </text>
  </svg>
)

const COMPONENTS: ComponentEntry[] = [
  // INPUTS
  {
    name: 'Button',
    category: 'inputs',
    storyId: 'inputs-button--docs',
    description:
      'Botão ou link de chamada para ação com variantes gold, action e outline, dois tamanhos e estado loading.',
    code: `import { Button } from '@auronforge/design-system/react'\n\n<Button variant="gold">Iniciar projeto</Button>\n<Button variant="action" size="sm">Publicar</Button>\n<Button variant="outline">Documentação</Button>`,
    render: () => (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <Button variant="gold">Gold (Padrão)</Button>
        <Button variant="action" size="sm">
          Action (sm)
        </Button>
        <Button variant="outline">Outline</Button>
        <Button variant="outline" loading>
          Carregando
        </Button>
      </div>
    ),
  },
  {
    name: 'IconButton',
    category: 'inputs',
    storyId: 'inputs-iconbutton--docs',
    description:
      'Controle compacto apenas com ícone e rótulo acessível obrigatório (outline, surface ou ghost).',
    code: `import { Icon, IconButton } from '@auronforge/design-system/react'\n\n<IconButton label="Abrir menu" variant="outline">\n  <Icon>{menuSvg}</Icon>\n</IconButton>`,
    render: () => (
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <IconButton label="Abrir menu (outline)" variant="outline">
          <Icon>{iconMenu}</Icon>
        </IconButton>
        <IconButton label="Abrir menu (surface)" variant="surface" size="sm">
          <Icon size="sm">{iconMenu}</Icon>
        </IconButton>
        <IconButton label="Abrir menu (ghost)" variant="ghost" size="sm">
          <Icon size="sm">{iconMenu}</Icon>
        </IconButton>
      </div>
    ),
  },
  {
    name: 'ActionGroup',
    category: 'inputs',
    storyId: 'inputs-actiongroup--docs',
    description:
      'Agrupa botões e links mantendo espaçamento fluido, quebra de linha responsiva e ordem de tabulação.',
    code: `import { ActionGroup, Button } from '@auronforge/design-system/react'\n\n<ActionGroup role="group" aria-label="Ações principais">\n  <Button>Começar agora</Button>\n  <Button variant="outline">Ver guia</Button>\n</ActionGroup>`,
    render: () => (
      <ActionGroup role="group" aria-label="Ações principais">
        <Button>Começar agora</Button>
        <Button variant="outline">Ver guia</Button>
      </ActionGroup>
    ),
  },

  // DATA DISPLAY
  {
    name: 'Typography',
    category: 'data-display',
    storyId: 'data-display-typography--docs',
    description:
      'Escala tipográfica fluida e responsiva com controle semântico de tag (as) e variante visual.',
    code: `import { Typography } from '@auronforge/design-system/react'\n\n<Typography as="h2" variant="h2">Título de seção</Typography>\n<Typography variant="lead">Subtítulo com leitura confortável.</Typography>`,
    render: () => (
      <div style={{ display: 'grid', gap: '0.5rem' }}>
        <Typography as="p" variant="h3">
          Escala Tipográfica AuronForge
        </Typography>
        <Typography variant="lead">
          Texto de abertura (lead) compartilhado entre Institucional e AI Hub.
        </Typography>
        <Typography variant="caption">
          Legenda técnica e observações auxiliares (caption).
        </Typography>
      </div>
    ),
  },
  {
    name: 'Eyebrow',
    category: 'data-display',
    storyId: 'data-display-eyebrow--docs',
    description:
      'Sobretítulo em caixa-alta para categorizar seções, com suporte a faixa dourada (hero) e fonte monoespaçada.',
    code: `import { Eyebrow } from '@auronforge/design-system/react'\n\n<Eyebrow variant="hero">AuronForge</Eyebrow>\n<Eyebrow font="mono">Plataforma · v0.5</Eyebrow>`,
    render: () => (
      <div style={{ display: 'grid', gap: '0.6rem' }}>
        <Eyebrow variant="hero">Destaque Hero</Eyebrow>
        <Eyebrow font="mono">Metadado técnico · mono</Eyebrow>
      </div>
    ),
  },
  {
    name: 'Badge',
    category: 'data-display',
    storyId: 'data-display-badge--docs',
    description:
      'Selo compacto para versões, categorias e status, com herança de superfície ou tom explícito.',
    code: `import { Badge } from '@auronforge/design-system/react'\n\n<Badge>Neutro</Badge>\n<Badge tone="petrol">AI Hub</Badge>\n<Badge tone="ice" font="mono">v0.5.0</Badge>`,
    render: () => (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        <Badge>Neutro</Badge>
        <Badge tone="dark">Dark</Badge>
        <Badge tone="light">Light</Badge>
        <Badge tone="petrol">Petrol</Badge>
        <Badge tone="ice" font="mono">
          v0.5.0
        </Badge>
      </div>
    ),
  },
  {
    name: 'Icon',
    category: 'data-display',
    storyId: 'data-display-icon--docs',
    description:
      'Contêiner padronizado (16, 20 ou 32 px) para ícones SVG decorativos ou informativos (via prop label).',
    code: `import { Icon } from '@auronforge/design-system/react'\n\n<Icon size="sm">{svg}</Icon>\n<Icon size="md">{svg}</Icon>\n<Icon size="lg" label="Arquitetura">{svg}</Icon>`,
    render: () => (
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <Icon size="sm">{iconLayers}</Icon>
        <Icon size="md">{iconLayers}</Icon>
        <Icon size="lg" label="Camadas">
          {iconLayers}
        </Icon>
      </div>
    ),
  },
  {
    name: 'BrandLogo',
    category: 'data-display',
    storyId: 'data-display-brandlogo--docs',
    description:
      'Dimensiona o símbolo ou logotipo da marca para os slots footer (31px), header (36px) e hero (118px).',
    code: `import { BrandLogo } from '@auronforge/design-system/react'\n\n<BrandLogo src="auronforge-symbol-color.svg" slot="header" alt="AuronForge" />`,
    render: () => (
      <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
        <BrandLogo src="auronforge-symbol-color.svg" slot="footer" alt="AuronForge (footer)" />
        <BrandLogo src="auronforge-symbol-color.svg" slot="header" alt="AuronForge (header)" />
      </div>
    ),
  },
  {
    name: 'BrandLockup',
    category: 'data-display',
    storyId: 'data-display-brandlockup--docs',
    description:
      'Combina BrandLogo com selo de produto opcional (ex.: AI Hub) e link opcional para a página inicial.',
    code: `import { BrandLockup } from '@auronforge/design-system/react'\n\n<BrandLockup logo={{ src: 'auronforge-symbol-color.svg' }} href="/" badge="AI Hub" />`,
    render: () => (
      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <BrandLockup logo={{ children: wordmarkSvg, slot: 'footer' }} />
        <BrandLockup logo={{ children: wordmarkSvg }} href="#brand-lockup" badge="AI Hub" />
      </div>
    ),
  },
  {
    name: 'BulletList',
    category: 'data-display',
    storyId: 'data-display-bulletlist--docs',
    description:
      'Lista com marcadores geométricos (square) ou de verificação (check) alinhados ao destaque da superfície.',
    code: `import { BulletList } from '@auronforge/design-system/react'\n\n<BulletList marker="check" items={['Contraste WCAG AA', 'Foco visível']} />`,
    render: () => (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1rem',
        }}
      >
        <BulletList items={['Tokens unificados', 'Tipografia fluida']} />
        <BulletList marker="check" items={['Contraste validado', 'Movimento reduzido']} />
      </div>
    ),
  },
  {
    name: 'PrincipleMark',
    category: 'data-display',
    storyId: 'data-display-principlemark--docs',
    description:
      'Destaque editorial com barra lateral para valores, princípios de engenharia ou métricas curtas.',
    code: `import { PrincipleMark } from '@auronforge/design-system/react'\n\n<PrincipleMark title="01. Clareza" description="Cada controle possui semântica nativa." />`,
    render: () => (
      <PrincipleMark
        title="01. Clareza arquitetural"
        description="Contratos explícitos e zero ambiguidade visual."
      />
    ),
  },
  {
    name: 'ContactItem',
    category: 'data-display',
    storyId: 'data-display-contactitem--docs',
    description:
      'Canal de contato clicável em formato de cartão (card) ou linha compacta (inline), com aviso automático de nova aba.',
    code: `import { ContactItem } from '@auronforge/design-system/react'\n\n<ContactItem href="mailto:auron.forge@gmail.com" label="E-mail" detail="auron.forge@gmail.com" icon={mailSvg} />`,
    render: () => (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '0.75rem',
        }}
      >
        <ContactItem
          href="mailto:auron.forge@gmail.com"
          label="E-mail direto"
          detail="auron.forge@gmail.com"
          icon={iconMail}
        />
        <ContactItem href="#contact-item" label="Canal inline" variant="inline" icon={iconMail} />
      </div>
    ),
  },
  {
    name: 'Divider',
    category: 'data-display',
    storyId: 'data-display-divider--docs',
    description:
      'Separador horizontal semântico (<hr>) calibrado com a cor de borda da superfície ativa.',
    code: `import { Divider } from '@auronforge/design-system/react'\n\n<Divider />`,
    render: () => (
      <div style={{ display: 'grid', gap: '0.6rem' }}>
        <Typography variant="caption">Bloco superior</Typography>
        <Divider />
        <Typography variant="caption">Bloco inferior</Typography>
      </div>
    ),
  },
  {
    name: 'DotSeparator',
    category: 'data-display',
    storyId: 'data-display-dotseparator--docs',
    description: 'Ponto separador decorativo (aria-hidden) para metadados na mesma linha.',
    code: `import { DotSeparator } from '@auronforge/design-system/react'\n\n<span>React 19 <DotSeparator /> TypeScript <DotSeparator /> CSS</span>`,
    render: () => (
      <Typography variant="caption">
        React 19 <DotSeparator /> TypeScript 5.9 <DotSeparator /> Tokens DTCG
      </Typography>
    ),
  },

  // SURFACES
  {
    name: 'PillarCard',
    category: 'surfaces',
    storyId: 'surfaces-pillarcard--docs',
    description:
      'Cartão de superfície para apresentar pilares de produto, capacidades técnicas e listas de entregáveis.',
    code: `import { PillarCard } from '@auronforge/design-system/react'\n\n<PillarCard title="Engenharia" icon={icon} iconBox description="Sistemas resilientes." items={['APIs', 'Observabilidade']} />`,
    render: () => (
      <PillarCard
        title="Engenharia de Plataforma"
        icon={iconLayers}
        iconBox
        description="Arquitetura modular para aplicações críticas."
        items={['Design Tokens', 'Componentes React 19']}
      />
    ),
  },
  {
    name: 'SectionHeader',
    category: 'surfaces',
    storyId: 'surfaces-sectionheader--docs',
    description:
      'Cabeçalho padronizado para seções de conteúdo com eyebrow, título, descrição e layout stack ou split.',
    code: `import { SectionHeader } from '@auronforge/design-system/react'\n\n<SectionHeader eyebrow="Arquitetura" title="Componentes" description="Blocos prontos para uso." layout="split" aside="Suporte completo a SSR." />`,
    render: () => (
      <SectionHeader
        eyebrow="Arquitetura"
        title="Cabeçalho de Seção"
        headingAs="h4"
        description="Combina sobretítulo, título principal e coluna auxiliar responsiva."
        layout="split"
        aside={
          <Typography variant="caption">
            Em telas menores, o apoio flui automaticamente abaixo do título.
          </Typography>
        }
      />
    ),
  },
  {
    name: 'HeroSection',
    category: 'surfaces',
    storyId: 'surfaces-herosection--docs',
    description:
      'Bloco de abertura de página com título principal, proposta de valor, grupo de ações e área de mídia.',
    code: `import { Button, HeroSection } from '@auronforge/design-system/react'\n\n<HeroSection eyebrow="AuronForge" title="Sistemas inteligentes" description="Do conceito à operação." actions={<Button>Começar</Button>} />`,
    render: () => (
      <HeroSection
        eyebrow="AuronForge"
        headingAs="h4"
        title="Experiências consistentes"
        description="Hero pronto para páginas institucionais e produtos do AI Hub."
        actions={
          <>
            <Button size="sm">Explorar</Button>
            <Button size="sm" variant="outline">
              Saiba mais
            </Button>
          </>
        }
      />
    ),
  },
  {
    name: 'PillarGrid',
    category: 'surfaces',
    storyId: 'surfaces-pillargrid--docs',
    description:
      'Seção completa com SectionHeader e grade responsiva de PillarCards em 2, 3 ou 4 colunas.',
    code: `import { PillarGrid } from '@auronforge/design-system/react'\n\n<PillarGrid title="Pilares" columns={2} items={[{ title: 'Produto' }, { title: 'Engenharia' }]} />`,
    render: () => (
      <PillarGrid
        title="Capacidades"
        eyebrow="Ecossistema"
        columns={2}
        items={[
          {
            title: 'Tokens CSS',
            description: 'Variáveis semânticas para quatro superfícies.',
            icon: iconLayers,
          },
          {
            title: 'React 19',
            description: 'Componentes tipados sem dependências pesadas.',
            icon: iconLayers,
            iconBox: true,
          },
        ]}
      />
    ),
  },
  {
    name: 'TimelineStep',
    category: 'surfaces',
    storyId: 'surfaces-timelinestep--docs',
    description:
      'Item individual de etapa numerada com trilha visual (StepTrack), subtítulo e descrição.',
    code: `import { TimelineStep } from '@auronforge/design-system/react'\n\n<ol>\n  <TimelineStep stepNumber={1} title="Descoberta" description="Mapeamento do domínio." last />\n</ol>`,
    render: () => (
      <ol style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        <TimelineStep
          stepNumber={1}
          title="Planejamento"
          subtitle="Fase inicial"
          description="Alinhamento técnico e definição de metas."
          last
        />
      </ol>
    ),
  },
  {
    name: 'TimelineSection',
    category: 'surfaces',
    storyId: 'surfaces-timelinesection--docs',
    description:
      'Seção ordenada de etapas que numera e marca automaticamente o encerramento da trilha.',
    code: `import { TimelineSection } from '@auronforge/design-system/react'\n\n<TimelineSection title="Processo" steps={[{ stepNumber: 1, title: 'Planejar' }, { stepNumber: 2, title: 'Entregar' }]} />`,
    render: () => (
      <TimelineSection
        title="Fluxo de entrega"
        steps={[
          { stepNumber: 1, title: 'Descobrir', description: 'Entendimento do problema.' },
          { stepNumber: 2, title: 'Construir', description: 'Implementação iterativa.' },
        ]}
      />
    ),
  },
  {
    name: 'ContactSection',
    category: 'surfaces',
    storyId: 'surfaces-contactsection--docs',
    description:
      'Seção estruturada de canais de atendimento e contato com lista semântica de ContactItems.',
    code: `import { ContactSection } from '@auronforge/design-system/react'\n\n<ContactSection title="Contato" items={[{ href: 'mailto:auron.forge@gmail.com', label: 'E-mail' }]} />`,
    render: () => (
      <ContactSection
        title="Canais diretos"
        items={[
          {
            href: 'mailto:auron.forge@gmail.com',
            label: 'E-mail',
            detail: 'auron.forge@gmail.com',
            icon: iconMail,
          },
        ]}
      />
    ),
  },

  // NAVIGATION
  {
    name: 'Link',
    category: 'navigation',
    storyId: 'navigation-link--docs',
    description:
      'Link de texto ou de barra de navegação (variant="nav") com proteção automática em links externos.',
    code: `import { Link } from '@auronforge/design-system/react'\n\n<Link href="/docs">Documentação</Link>\n<Link href="/guia" variant="nav" aria-current="page">Guia ativo</Link>`,
    render: () => (
      <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <Link href="#link-demo">Link editorial padrão</Link>
        <Link href="#link-demo" variant="nav" aria-current="page">
          Item de navegação ativo
        </Link>
      </div>
    ),
  },
  {
    name: 'SkipLink',
    category: 'navigation',
    storyId: 'navigation-skiplink--docs',
    description:
      'Atalho visível ao foco do teclado (Tab) para saltar diretamente ao conteúdo principal da página.',
    code: `import { SkipLink } from '@auronforge/design-system/react'\n\n<SkipLink href="#main">Pular para o conteúdo principal</SkipLink>`,
    render: () => (
      <div>
        <SkipLink href="#main" />
        <Typography variant="caption">
          O componente fica oculto até receber foco via tecla Tab (experimente navegar com Tab no
          topo da página).
        </Typography>
      </div>
    ),
  },
  {
    name: 'SiteHeader',
    category: 'navigation',
    storyId: 'navigation-siteheader--docs',
    description:
      'Barra superior responsiva com marca, landmark de navegação principal, ações e modo sticky opcional.',
    code: `import { Button, Link, SiteHeader } from '@auronforge/design-system/react'\n\n<SiteHeader logo={{ src: 'auronforge-symbol-color.svg' }} nav={<Link href="#recursos" variant="nav">Recursos</Link>} actions={<Button size="sm">Entrar</Button>} />`,
    render: () => (
      <SiteHeader
        logo={{ children: wordmarkSvg }}
        nav={
          <>
            <Link href="#navigation" variant="nav">
              Produtos
            </Link>
            <Link href="#navigation" variant="nav">
              Documentação
            </Link>
          </>
        }
        actions={<Button size="sm">Contato</Button>}
      />
    ),
  },
  {
    name: 'SiteFooter',
    category: 'navigation',
    storyId: 'navigation-sitefooter--docs',
    description:
      'Rodapé institucional com marca, landmark de navegação secundária, conteúdo livre e direitos autorais.',
    code: `import { Link, SiteFooter } from '@auronforge/design-system/react'\n\n<SiteFooter logo={{ src: 'auronforge-symbol-color.svg' }} copyright="© 2026 AuronForge" nav={<Link href="/privacidade">Privacidade</Link>} />`,
    render: () => (
      <SiteFooter
        logo={{ children: wordmarkSvg }}
        copyright="© 2026 AuronForge"
        nav={
          <>
            <Link href="tema.html">Tema</Link>
            <Link href="instalacao.html">Instalação</Link>
          </>
        }
      />
    ),
  },

  // LAYOUT
  {
    name: 'PageShell',
    category: 'layout',
    storyId: 'layout-pageshell--docs',
    description:
      ' Casca completa de aplicação que ativa data-af-theme, injeta SkipLink, header, main focável e footer.',
    code: `import { PageShell, Section } from '@auronforge/design-system/react'\n\n<PageShell tone="dark" header={header} footer={footer}>\n  <Section tone="light">Conteúdo</Section>\n</PageShell>`,
    render: () => (
      <div
        style={{ border: '1px dashed var(--af-border)', borderRadius: '8px', overflow: 'hidden' }}
      >
        <PageShell
          mainId="demo-shell-main"
          tone="petrol"
          header={
            <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--af-border)' }}>
              Header slot
            </div>
          }
          footer={
            <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid var(--af-border)' }}>
              Footer slot
            </div>
          }
        >
          <div style={{ padding: '1rem' }}>
            Área principal (&lt;main&gt;) com SkipLink integrado.
          </div>
        </PageShell>
      </div>
    ),
  },
  {
    name: 'Section',
    category: 'layout',
    storyId: 'layout-section--docs',
    description:
      'Contêiner de faixa horizontal com largura máxima (1240px), margens responsivas e troca opcional de superfície (tone).',
    code: `import { Section, Typography } from '@auronforge/design-system/react'\n\n<Section tone="ice">\n  <Typography variant="h3">Faixa com superfície Ice</Typography>\n</Section>`,
    render: () => (
      <Section tone="ice" style={{ borderRadius: '8px' }}>
        <Typography as="p" variant="h4">
          Faixa Section (tone=&quot;ice&quot;)
        </Typography>
        <Typography variant="body">
          Gerencia padding vertical e largura máxima automaticamente.
        </Typography>
      </Section>
    ),
  },
  {
    name: 'StepTrack',
    category: 'layout',
    storyId: 'layout-steptrack--docs',
    description:
      'Conector visual de linha e marcador para trilhas de etapas sequenciais (use last na etapa final).',
    code: `import { StepTrack } from '@auronforge/design-system/react'\n\n<StepTrack />\n<StepTrack last />`,
    render: () => (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div>
          <StepTrack />
          <Typography variant="caption">Etapa contínua</Typography>
        </div>
        <div>
          <StepTrack last />
          <Typography variant="caption">Etapa final (last)</Typography>
        </div>
      </div>
    ),
  },

  // UTILS
  {
    name: 'VisuallyHidden',
    category: 'utils',
    storyId: 'utils-visuallyhidden--docs',
    description:
      'Oculta visualmente textos auxiliares mantendo-os anunciáveis por leitores de tela.',
    code: `import { VisuallyHidden } from '@auronforge/design-system/react'\n\n<button type="button">\n  ✕ <VisuallyHidden>Fechar janela</VisuallyHidden>\n</button>`,
    render: () => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Badge>
          Notificações: 3 <VisuallyHidden>mensagens não lidas</VisuallyHidden>
        </Badge>
        <Typography variant="caption">
          Inclui texto oculto &quot;mensagens não lidas&quot; para tecnologias assistivas.
        </Typography>
      </div>
    ),
  },
]

const TONES: Array<{ id: SurfaceTone; label: string }> = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
  { id: 'petrol', label: 'Petrol' },
  { id: 'ice', label: 'Ice' },
]

export function Gallery({
  slug = null,
  version,
}: { slug?: string | null; version?: string } = {}): ReactElement {
  const activeSlug = slug ? slug.trim().toLowerCase() : null
  const [query, setQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all')
  const [previewTone, setPreviewTone] = useState<SurfaceTone>('dark')

  function navigateToComponent(nextSlug: string | null) {
    navigate(nextSlug ? `/componentes/${encodeURIComponent(nextSlug)}` : '/componentes')
  }

  const activeIndex = activeSlug
    ? COMPONENTS.findIndex(c => c.name.toLowerCase() === activeSlug)
    : -1
  const activeComp = activeIndex >= 0 ? COMPONENTS[activeIndex] : null

  if (activeComp) {
    const activeCat = CATEGORIES.find(cat => cat.id === activeComp.category)
    const prevComp = activeIndex > 0 ? COMPONENTS[activeIndex - 1] : null
    const nextComp = activeIndex < COMPONENTS.length - 1 ? COMPONENTS[activeIndex + 1] : null

    return (
      <DocsShell
        activePage="componentes"
        activeComponentSlug={activeComp.name.toLowerCase()}
        onSelectComponent={navigateToComponent}
        breadcrumbParent={{ href: '/componentes', label: 'Componentes' }}
        breadcrumbCurrent={activeComp.name}
        version={version}
        toc={[
          { id: 'preview-interativo', title: 'Preview interativo' },
          { id: 'codigo-de-uso', title: 'Código de uso' },
        ]}
        prev={
          prevComp
            ? { href: `/componentes/${prevComp.name.toLowerCase()}`, label: prevComp.name }
            : { href: '/componentes', label: 'Todos os componentes' }
        }
        next={
          nextComp
            ? { href: `/componentes/${nextComp.name.toLowerCase()}`, label: nextComp.name }
            : { href: '/changelog', label: 'Changelog & Releases' }
        }
      >
        <div className="docs-article">
          <div style={{ marginBottom: '1rem' }}>
            <a
              href="/componentes"
              onClick={e => {
                e.preventDefault()
                navigateToComponent(null)
              }}
              style={{ fontSize: '0.9rem', fontWeight: 600 }}
            >
              ← Voltar para todos os componentes
            </a>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
            <h1 style={{ margin: 0 }}>{activeComp.name}</h1>
            {activeCat ? <Badge font="mono">{activeCat.title.split(' ')[0]}</Badge> : null}
          </div>
          <p className="docs-lead">{activeComp.description}</p>
          <div className="comp-card-links" style={{ marginTop: '0.75rem' }}>
            <a href={`/storybook/index.html?path=/docs/${activeComp.storyId}`}>Storybook ↗</a>
            <a href={`/api/functions/${activeComp.name}.html`}>API TypeDoc ↗</a>
          </div>
        </div>

        <section id="preview-interativo" style={{ marginTop: '2rem' }}>
          <div className="catalog-controls" style={{ marginBottom: '1rem' }}>
            <div className="tone-switcher" role="group" aria-label="Superfície do preview">
              <span>Superfície:</span>
              {TONES.map(t => (
                <button
                  key={t.id}
                  type="button"
                  className="chip-btn"
                  aria-pressed={previewTone === t.id}
                  onClick={() => setPreviewTone(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div className="comp-card">
            <div className="comp-canvas" data-tone={previewTone}>
              {activeComp.render()}
            </div>
          </div>
        </section>

        <section id="codigo-de-uso" style={{ marginTop: '2rem' }}>
          <h2>Código de uso</h2>
          <pre className="comp-code">
            <code>{activeComp.code}</code>
          </pre>
        </section>
      </DocsShell>
    )
  }

  const normalizedQuery = query.trim().toLowerCase()

  const visibleCategories = CATEGORIES.map(cat => {
    const items = COMPONENTS.filter(comp => {
      if (comp.category !== cat.id) return false
      if (selectedCategory !== 'all' && comp.category !== selectedCategory) return false
      if (!normalizedQuery) return true
      return (
        comp.name.toLowerCase().includes(normalizedQuery) ||
        comp.description.toLowerCase().includes(normalizedQuery) ||
        cat.title.toLowerCase().includes(normalizedQuery)
      )
    })
    return { ...cat, items }
  }).filter(cat => cat.items.length > 0)

  const toc = CATEGORIES.map(cat => ({ id: cat.id, title: cat.title }))

  return (
    <DocsShell
      activePage="componentes"
      activeComponentSlug={null}
      onSelectComponent={navigateToComponent}
      breadcrumbCurrent="Componentes"
      version={version}
      toc={toc}
      prev={{ href: '/tema', label: 'Tema & Tokens' }}
      next={{ href: '/changelog', label: 'Changelog & Releases' }}
    >
      <div className="docs-article">
        <h1>Componentes</h1>
        <p className="docs-lead">
          Os 29 componentes do AuronForge Design System organizados por função de interface —
          prontos para React 19 e CSS, com preview ao vivo nas quatro superfícies e links diretos
          para o Storybook e API TypeScript.
        </p>
      </div>

      <section className="catalog-controls" aria-label="Filtros e superfície de preview">
        <div className="catalog-controls-top">
          <input
            type="search"
            className="catalog-search"
            placeholder="Filtrar componentes por nome ou função (ex.: Button, Header, Card)..."
            aria-label="Filtrar componentes"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <div className="tone-switcher" role="group" aria-label="Superfície dos previews">
            <span>Superfície:</span>
            {TONES.map(t => (
              <button
                key={t.id}
                type="button"
                className="chip-btn"
                aria-pressed={previewTone === t.id}
                onClick={() => setPreviewTone(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="category-chips" role="group" aria-label="Filtrar por categoria funcional">
          <button
            type="button"
            className="chip-btn"
            aria-pressed={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
          >
            Todos ({COMPONENTS.length})
          </button>
          {CATEGORIES.map(cat => {
            const count = COMPONENTS.filter(c => c.category === cat.id).length
            return (
              <button
                key={cat.id}
                type="button"
                className="chip-btn"
                aria-pressed={selectedCategory === cat.id}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.title} ({count})
              </button>
            )
          })}
        </div>
      </section>

      {visibleCategories.length === 0 ? (
        <div className="comp-card" style={{ padding: '2rem', textAlign: 'center' }}>
          <Typography as="p" variant="h4">
            Nenhum componente encontrado para &quot;{query}&quot;
          </Typography>
          <div style={{ marginTop: '1rem' }}>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setQuery('')
                setSelectedCategory('all')
              }}
            >
              Limpar filtros
            </Button>
          </div>
        </div>
      ) : (
        visibleCategories.map(cat => (
          <section
            className="category-block"
            id={cat.id}
            key={cat.id}
            aria-labelledby={`heading-${cat.id}`}
          >
            <div className="category-block-header">
              <h2 id={`heading-${cat.id}`}>{cat.title}</h2>
              <p>{cat.subtitle}</p>
            </div>

            <div className="comp-stack">
              {cat.items.map(comp => {
                const slug = comp.name.toLowerCase()
                const compHref = `/componentes/${slug}`
                return (
                  <article className="comp-card" id={`comp-${slug}`} key={comp.name}>
                    <div className="comp-card-head">
                      <div className="comp-card-title">
                        <h3>
                          <a
                            href={compHref}
                            onClick={e => {
                              e.preventDefault()
                              navigateToComponent(slug)
                            }}
                          >
                            {comp.name}
                          </a>
                        </h3>
                        <Badge font="mono">{cat.title.split(' ')[0]}</Badge>
                      </div>
                      <div className="comp-card-links">
                        <a
                          href={compHref}
                          onClick={e => {
                            e.preventDefault()
                            navigateToComponent(slug)
                          }}
                        >
                          Página ↗
                        </a>
                        <a href={`/storybook/index.html?path=/docs/${comp.storyId}`}>Storybook ↗</a>
                        <a href={`/api/functions/${comp.name}.html`}>API TypeDoc ↗</a>
                      </div>
                      <p className="comp-card-desc">{comp.description}</p>
                    </div>

                    <div className="comp-canvas" data-tone={previewTone}>
                      {comp.render()}
                    </div>

                    <pre className="comp-code">
                      <code>{comp.code}</code>
                    </pre>
                  </article>
                )
              })}
            </div>
          </section>
        ))
      )}
    </DocsShell>
  )
}
