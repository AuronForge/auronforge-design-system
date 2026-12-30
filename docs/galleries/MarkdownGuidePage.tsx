import { marked } from 'marked'
import { type ReactElement, type ReactNode, useEffect, useMemo, useRef } from 'react'
import { DocsShell, type DocsPageId, type DocsPagerLink, type DocsTocItem } from './DocsShell.js'
import { isInternalSpaHref, navigate } from './router.js'

function slugifyHeading(title: string): string {
  return title
    .replace(/<[^>]+>/g, '')
    .normalize('NFD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export type MarkdownGuidePageProps = {
  activePage: Extract<DocsPageId, 'instalacao' | 'uso' | 'changelog'>
  breadcrumbCurrent: string
  markdown: string
  version: string
  headerExtra?: ReactNode
  prev?: DocsPagerLink
  next?: DocsPagerLink
}

export function MarkdownGuidePage({
  activePage,
  breadcrumbCurrent,
  markdown,
  version,
  headerExtra,
  prev,
  next,
}: MarkdownGuidePageProps): ReactElement {
  const articleRef = useRef<HTMLElement | null>(null)

  const { html, toc } = useMemo(() => {
    const tocItems: DocsTocItem[] = []
    const parsed = marked.parse(markdown, { async: false })
    const withIds = parsed.replace(/<h2>(.*?)<\/h2>/g, (_match, rawTitle: string) => {
      const cleanTitle = rawTitle.replace(/<[^>]+>/g, '')
      const id = slugifyHeading(cleanTitle)
      tocItems.push({ id, title: cleanTitle })
      return `<h2 id="${id}">${rawTitle}</h2>`
    })
    return { html: withIds, toc: tocItems }
  }, [markdown])

  useEffect(() => {
    const container = articleRef.current
    if (!container) return

    function handleClick(event: globalThis.MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }
      const target = event.target
      if (!(target instanceof Element)) return
      const anchor = target.closest('a')
      if (!anchor) return
      const href = anchor.getAttribute('href')
      if (!href || !isInternalSpaHref(href)) return

      event.preventDefault()
      navigate(href)
    }

    container.addEventListener('click', handleClick)
    return () => container.removeEventListener('click', handleClick)
  }, [html])

  return (
    <DocsShell
      activePage={activePage}
      breadcrumbCurrent={breadcrumbCurrent}
      version={version}
      toc={toc}
      prev={prev}
      next={next}
    >
      {headerExtra}
      <article
        ref={articleRef}
        className="docs-article"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </DocsShell>
  )
}
