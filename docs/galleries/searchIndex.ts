import tokens from '../../src/tokens.json'

export type SearchGroup = 'Guias & Portal' | 'Componentes' | 'Design Tokens'

export type SearchItem = {
  id: string
  group: SearchGroup
  title: string
  subtitle: string
  href: string
  tag?: string
  swatchHex?: string
  featured?: boolean
  keywords: string
}

const GUIDE_ITEMS: SearchItem[] = [
  {
    id: 'page-home',
    group: 'Guias & Portal',
    title: 'Visão geral',
    subtitle: 'Propósito, laboratório de superfícies ao vivo e arquitetura do Design System',
    href: '/',
    tag: 'Início',
    featured: true,
    keywords: 'home inicio visao geral overview institucional ai hub',
  },
  {
    id: 'page-instalacao',
    group: 'Guias & Portal',
    title: 'Instalação',
    subtitle: 'Como instalar o pacote, importar styles.css e configurar React 19 + TypeScript',
    href: '/instalacao',
    tag: 'Guia',
    featured: true,
    keywords: 'instalacao setup npm install styles.css theme.css react 19',
  },
  {
    id: 'page-uso',
    group: 'Guias & Portal',
    title: 'Guia de uso',
    subtitle: 'Exemplos práticos por categoria funcional e combinação de superfícies data-tone',
    href: '/uso',
    tag: 'Guia',
    featured: true,
    keywords: 'guia uso exemplos composicao inputs surfaces navigation layout',
  },
  {
    id: 'page-tema',
    group: 'Guias & Portal',
    title: 'Tema & Tokens',
    subtitle: 'Especificação W3C DTCG, 4 superfícies semânticas, paleta, tipografia e escala',
    href: '/tema',
    tag: 'Tokens',
    featured: true,
    keywords: 'tema tokens customizacao w3c dtcg css variables variaveis',
  },
  {
    id: 'page-tema-superficies',
    group: 'Guias & Portal',
    title: 'Superfícies (data-tone)',
    subtitle: 'Tons semânticos combináveis na mesma página: dark, light, petrol e ice',
    href: '/tema#superficies',
    tag: 'Tema',
    keywords: 'superficies tones data-tone dark light petrol ice contraste wcag',
  },
  {
    id: 'page-tema-paleta',
    group: 'Guias & Portal',
    title: 'Paleta de cores',
    subtitle: 'Cores primitivas --af-color-* compiladas a partir de src/tokens.json',
    href: '/tema#paleta',
    tag: 'Tema',
    keywords: 'paleta cores hex srgb ink gold petrol sky action slate',
  },
  {
    id: 'page-tema-tipografia',
    group: 'Guias & Portal',
    title: 'Tipografia & Escala',
    subtitle: 'Famílias Inter e JetBrains Mono com escala fluida responsiva',
    href: '/tema#tipografia',
    tag: 'Tema',
    keywords: 'tipografia fontes inter jetbrains mono display h2 h3 lead body caption',
  },
  {
    id: 'page-tema-layout',
    group: 'Guias & Portal',
    title: 'Espaçamento & Layout',
    subtitle: 'Escala de múltiplos de 4px, container 1240px e margens responsivas',
    href: '/tema#layout',
    tag: 'Tema',
    keywords: 'espacamento layout grid max 1240px gutter space radius breakpoints',
  },
  {
    id: 'page-componentes',
    group: 'Guias & Portal',
    title: 'Todos os componentes (29)',
    subtitle: 'Catálogo interativo com filtro por função e preview nas 4 superfícies',
    href: '/componentes',
    tag: 'Catálogo',
    featured: true,
    keywords: 'catalogo todos componentes react preview filtro',
  },
  {
    id: 'page-changelog',
    group: 'Guias & Portal',
    title: 'Changelog & Releases',
    subtitle: 'Histórico de versões, novidades e notas de release do @auronforge/design-system',
    href: '/changelog',
    tag: 'Releases',
    featured: true,
    keywords: 'changelog releases versoes historico novidades conventional commits gitflow',
  },
  {
    id: 'ext-storybook',
    group: 'Guias & Portal',
    title: 'Storybook Interativo',
    subtitle: 'Playground de props, estados e autodocs dos 29 componentes em tempo real',
    href: '/storybook/index.html',
    tag: 'Externo ↗',
    keywords: 'storybook playground stories props autodocs sandbox',
  },
  {
    id: 'ext-typedoc',
    group: 'Guias & Portal',
    title: 'API TypeScript (TypeDoc)',
    subtitle: 'Referência completa de interfaces, tipos e assinaturas exportadas em /react',
    href: '/api/index.html',
    tag: 'Externo ↗',
    keywords: 'api typescript typedoc tipos interfaces props contratos',
  },
]

const COMPONENT_CATALOG: Array<{
  name: string
  slug: string
  category: string
  description: string
  featured?: boolean
  extraKeywords?: string
}> = [
  {
    name: 'Button',
    slug: 'button',
    category: 'Inputs',
    description: 'Botão ou link CTA com variantes gold, action e outline, tamanhos md/sm e loading',
    featured: true,
    extraKeywords: 'botao cta acao link submit loading',
  },
  {
    name: 'IconButton',
    slug: 'iconbutton',
    category: 'Inputs',
    description: 'Controle compacto apenas com ícone e rótulo acessível obrigatório',
    extraKeywords: 'botao icone acao compacta menu fechar',
  },
  {
    name: 'ActionGroup',
    slug: 'actiongroup',
    category: 'Inputs',
    description: 'Agrupa botões e links com espaçamento fluido e ordem de tabulação preservada',
    extraKeywords: 'grupo botoes barra acoes toolbar',
  },
  {
    name: 'Typography',
    slug: 'typography',
    category: 'Data Display',
    description: 'Escala tipográfica fluida com controle semântico de tag (as) e variante visual',
    featured: true,
    extraKeywords: 'texto titulo paragrafo heading display lead caption',
  },
  {
    name: 'Eyebrow',
    slug: 'eyebrow',
    category: 'Data Display',
    description: 'Sobretítulo em caixa-alta com suporte a faixa dourada (hero) e fonte mono',
    extraKeywords: 'sobretitulo chapeu label categoria mono',
  },
  {
    name: 'Badge',
    slug: 'badge',
    category: 'Data Display',
    description: 'Selo compacto para versões, categorias e status com herança de superfície',
    featured: true,
    extraKeywords: 'selo tag chip status versao pill',
  },
  {
    name: 'Icon',
    slug: 'icon',
    category: 'Data Display',
    description: 'Contêiner padronizado (16, 20 ou 32px) para ícones SVG decorativos ou rotulados',
    extraKeywords: 'icone svg simbolo vetor',
  },
  {
    name: 'BrandLogo',
    slug: 'brandlogo',
    category: 'Data Display',
    description: 'Dimensiona o símbolo ou logotipo da marca para os slots footer, header e hero',
    extraKeywords: 'logo marca simbolo imagem',
  },
  {
    name: 'BrandLockup',
    slug: 'brandlockup',
    category: 'Data Display',
    description: 'Combina BrandLogo com selo opcional de produto e link de navegação',
    extraKeywords: 'logo lockup marca cabecalho badge',
  },
  {
    name: 'BulletList',
    slug: 'bulletlist',
    category: 'Data Display',
    description: 'Lista semântica estilizada com marcadores square ou check',
    extraKeywords: 'lista itens bullets check',
  },
  {
    name: 'PrincipleMark',
    slug: 'principlemark',
    category: 'Data Display',
    description: 'Destaque editorial com barra lateral de acento para princípios e métricas',
    extraKeywords: 'principio destaque metrica valor barra',
  },
  {
    name: 'ContactItem',
    slug: 'contactitem',
    category: 'Data Display',
    description: 'Canal de contato clicável nos formatos card ou inline com suporte a nova aba',
    extraKeywords: 'contato email link canal cartao',
  },
  {
    name: 'Divider',
    slug: 'divider',
    category: 'Data Display',
    description: 'Linha divisória horizontal semântica calibrada para a borda da superfície',
    extraKeywords: 'divisor separador linha hr',
  },
  {
    name: 'DotSeparator',
    slug: 'dotseparator',
    category: 'Data Display',
    description: 'Separador pontual decorativo oculto para leitores de tela',
    extraKeywords: 'ponto separador metadados inline',
  },
  {
    name: 'PillarCard',
    slug: 'pillarcard',
    category: 'Surfaces',
    description: 'Cartão de capacidade ou serviço com ícone opcional, descrição e lista de tópicos',
    featured: true,
    extraKeywords: 'card cartao pilar servico feature',
  },
  {
    name: 'SectionHeader',
    slug: 'sectionheader',
    category: 'Surfaces',
    description: 'Cabeçalho de seção com eyebrow, título, descrição e layout stack ou split',
    extraKeywords: 'cabecalho secao titulo introducao',
  },
  {
    name: 'HeroSection',
    slug: 'herosection',
    category: 'Surfaces',
    description: 'Seção principal de abertura com título h1, descrição, CTAs e mídia lateral',
    featured: true,
    extraKeywords: 'hero abertura banner destaque landing',
  },
  {
    name: 'PillarGrid',
    slug: 'pillargrid',
    category: 'Surfaces',
    description: 'Grade responsiva de 2, 3 ou 4 colunas compondo múltiplos PillarCards',
    extraKeywords: 'grid grade cards colunas pilares',
  },
  {
    name: 'TimelineStep',
    slug: 'timelinestep',
    category: 'Surfaces',
    description: 'Item individual de etapa numerada conectado por StepTrack',
    extraKeywords: 'etapa passo cronograma processo',
  },
  {
    name: 'TimelineSection',
    slug: 'timelinesection',
    category: 'Surfaces',
    description: 'Seção completa de processo em etapas sequenciais numeradas',
    extraKeywords: 'timeline cronograma etapas fluxo',
  },
  {
    name: 'ContactSection',
    slug: 'contactsection',
    category: 'Surfaces',
    description: 'Seção composta de canais de contato com cabeçalho e lista semântica',
    extraKeywords: 'secao contato canais fale conosco',
  },
  {
    name: 'Link',
    slug: 'link',
    category: 'Navigation',
    description: 'Link editorial ou de menu com proteção rel="noopener" e aviso de nova aba',
    extraKeywords: 'ancora navegacao url externo menu',
  },
  {
    name: 'SkipLink',
    slug: 'skiplink',
    category: 'Navigation',
    description: 'Atalho visível ao focar com Tab para saltar diretamente ao conteúdo principal',
    extraKeywords: 'acessibilidade teclado pular conteudo main',
  },
  {
    name: 'SiteHeader',
    slug: 'siteheader',
    category: 'Navigation',
    description:
      'Cabeçalho global com BrandLockup, landmark de navegação principal e suporte sticky',
    extraKeywords: 'header cabecalho navbar topo menu',
  },
  {
    name: 'SiteFooter',
    slug: 'sitefooter',
    category: 'Navigation',
    description: 'Rodapé global com marca, navegação nomeada distinta e aviso de copyright',
    extraKeywords: 'footer rodape links copyright',
  },
  {
    name: 'PageShell',
    slug: 'pageshell',
    category: 'Layout',
    description: 'Estrutura completa de página com data-af-theme, SkipLink, header, main e footer',
    featured: true,
    extraKeywords: 'shell layout pagina raiz tema main',
  },
  {
    name: 'Section',
    slug: 'section',
    category: 'Layout',
    description: 'Faixa horizontal com container máximo de 1240px, margens fluidas e troca de tone',
    extraKeywords: 'secao container wrapper faixa tone',
  },
  {
    name: 'StepTrack',
    slug: 'steptrack',
    category: 'Layout',
    description: 'Conector visual de linha e marcador para trilhas de etapas sequenciais',
    extraKeywords: 'trilha linha conector progresso',
  },
  {
    name: 'VisuallyHidden',
    slug: 'visuallyhidden',
    category: 'Utils',
    description: 'Oculta visualmente textos auxiliares mantendo leitura por tecnologias assistivas',
    extraKeywords: 'sr-only screen reader leitor tela acessibilidade oculto',
  },
]

const COMPONENT_ITEMS: SearchItem[] = COMPONENT_CATALOG.map(comp => ({
  id: `comp-${comp.slug}`,
  group: 'Componentes',
  title: comp.name,
  subtitle: comp.description,
  href: `/componentes/${comp.slug}`,
  tag: comp.category,
  featured: comp.featured,
  keywords:
    `${comp.name} ${comp.slug} ${comp.category} ${comp.description} ${comp.extraKeywords ?? ''}`.toLowerCase(),
}))

function buildTokenItems(): SearchItem[] {
  const items: SearchItem[] = [
    {
      id: 'token-semantic-bg',
      group: 'Design Tokens',
      title: '--af-bg / --af-surface',
      subtitle: 'Tokens semânticos de plano de fundo e cartões adaptados por data-tone',
      href: '/tema#superficies',
      tag: 'Semântico',
      featured: true,
      keywords: '--af-bg --af-surface background fundo superficie semantico data-tone',
    },
    {
      id: 'token-semantic-accent',
      group: 'Design Tokens',
      title: '--af-accent / --af-focus-ring',
      subtitle: 'Cor de destaque e anel de foco acessível (≥ 3:1) recalibrados em cada superfície',
      href: '/tema#superficies',
      tag: 'Semântico',
      featured: true,
      keywords: '--af-accent --af-focus-ring --af-link-hover destaque foco anel wcag',
    },
    {
      id: 'token-semantic-text',
      group: 'Design Tokens',
      title: '--af-heading / --af-text / --af-muted / --af-border',
      subtitle: 'Hierarquia tipográfica e bordas semânticas com contraste ≥ 4.5:1',
      href: '/tema#superficies',
      tag: 'Semântico',
      keywords: '--af-heading --af-text --af-muted --af-border texto titulo borda contraste',
    },
  ]

  for (const [name, entry] of Object.entries(tokens.color)) {
    if (
      name.startsWith('$') ||
      typeof entry !== 'object' ||
      entry === null ||
      !('$value' in entry)
    ) {
      continue
    }
    const hex = entry.$value.hex
    const cssVar = `--af-color-${name}`
    items.push({
      id: `token-color-${name}`,
      group: 'Design Tokens',
      title: cssVar,
      subtitle: `Token primitivo de cor (${name}) em src/tokens.json`,
      href: '/tema#paleta',
      tag: hex,
      swatchHex: hex,
      keywords: `${cssVar} ${name} ${hex} cor paleta color`.toLowerCase(),
    })
  }

  for (const [name, entry] of Object.entries(tokens.font)) {
    if (
      name.startsWith('$') ||
      typeof entry !== 'object' ||
      entry === null ||
      !('$value' in entry)
    ) {
      continue
    }
    const stack = entry.$value.join(', ')
    const cssVar = `--af-font-${name}`
    items.push({
      id: `token-font-${name}`,
      group: 'Design Tokens',
      title: cssVar,
      subtitle: `Pilha tipográfica: ${stack}`,
      href: '/tema#tipografia',
      tag: entry.$value[0],
      keywords: `${cssVar} ${name} ${stack} fonte font tipografia`.toLowerCase(),
    })
  }

  for (const [name, entry] of Object.entries(tokens.space)) {
    if (
      name.startsWith('$') ||
      typeof entry !== 'object' ||
      entry === null ||
      !('$value' in entry)
    ) {
      continue
    }
    const dim = `${entry.$value.value}${entry.$value.unit}`
    const cssVar = `--af-space-${name}`
    items.push({
      id: `token-space-${name}`,
      group: 'Design Tokens',
      title: cssVar,
      subtitle: `Escala de espaçamento (${dim})`,
      href: '/tema#layout',
      tag: dim,
      keywords: `${cssVar} space espacamento ${dim}`.toLowerCase(),
    })
  }

  for (const [name, entry] of Object.entries(tokens.radius)) {
    if (
      name.startsWith('$') ||
      typeof entry !== 'object' ||
      entry === null ||
      !('$value' in entry)
    ) {
      continue
    }
    const dim = `${entry.$value.value}${entry.$value.unit}`
    const cssVar = `--af-radius-${name}`
    items.push({
      id: `token-radius-${name}`,
      group: 'Design Tokens',
      title: cssVar,
      subtitle: `Raio de borda (${dim})`,
      href: '/tema#layout',
      tag: dim,
      keywords: `${cssVar} radius borda arredondamento ${dim}`.toLowerCase(),
    })
  }

  return items
}

export const SEARCH_ITEMS: SearchItem[] = [...GUIDE_ITEMS, ...COMPONENT_ITEMS, ...buildTokenItems()]

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

export function filterSearchItems(rawQuery: string, limit = 24): SearchItem[] {
  const query = normalizeSearchText(rawQuery)
  if (!query) {
    return SEARCH_ITEMS.filter(item => item.featured).slice(0, limit)
  }

  const terms = query.split(/\s+/).filter(Boolean)
  const scored: Array<{ item: SearchItem; score: number }> = []

  for (const item of SEARCH_ITEMS) {
    const titleNorm = normalizeSearchText(item.title)
    const tagNorm = normalizeSearchText(item.tag ?? '')
    const subtitleNorm = normalizeSearchText(item.subtitle)
    const keywordsNorm = normalizeSearchText(item.keywords)
    const haystack = `${titleNorm} ${tagNorm} ${subtitleNorm} ${keywordsNorm}`

    if (!terms.every(term => haystack.includes(term))) {
      continue
    }

    let score = 0
    if (titleNorm === query) score += 120
    else if (titleNorm.startsWith(query)) score += 90
    else if (titleNorm.includes(query)) score += 65

    if (tagNorm === query) score += 50
    else if (tagNorm.includes(query)) score += 30

    if (subtitleNorm.includes(query)) score += 20
    if (item.group === 'Componentes') score += 8
    if (item.featured) score += 4

    scored.push({ item, score })
  }

  scored.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
  return scored.slice(0, limit).map(entry => entry.item)
}
