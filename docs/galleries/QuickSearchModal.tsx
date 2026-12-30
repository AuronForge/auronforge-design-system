import {
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { isInternalSpaHref, navigate } from './router.js'
import { filterSearchItems, type SearchGroup, type SearchItem } from './searchIndex.js'

const GROUP_ORDER: SearchGroup[] = ['Guias & Portal', 'Componentes', 'Design Tokens']

export type QuickSearchModalProps = {
  open: boolean
  onClose: () => void
}

export function QuickSearchModal({ open, onClose }: QuickSearchModalProps): ReactElement | null {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)

  const results = useMemo(() => filterSearchItems(query), [query])

  const groupedResults = useMemo(() => {
    let flatCursor = 0
    return GROUP_ORDER.map(group => {
      const items = results
        .filter(item => item.group === group)
        .map(item => ({ item, index: flatCursor++ }))
      return { group, items }
    }).filter(section => section.items.length > 0)
  }, [results])

  const flatOrdered = useMemo(
    () => groupedResults.flatMap(section => section.items.map(entry => entry.item)),
    [groupedResults],
  )

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActiveIndex(0)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusFrame = requestAnimationFrame(() => {
      inputRef.current?.focus()
    })

    function onEscapeKey(e: globalThis.KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onEscapeKey)

    return () => {
      window.removeEventListener('keydown', onEscapeKey)
      cancelAnimationFrame(focusFrame)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose, open])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  useEffect(() => {
    if (!open) return
    const activeItem = flatOrdered[activeIndex]
    if (!activeItem || !listRef.current) return
    const el = listRef.current.querySelector<HTMLElement>(
      `[data-search-item-id="${activeItem.id}"]`,
    )
    el?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, flatOrdered, open])

  if (!open) return null

  function selectItem(item: SearchItem) {
    onClose()
    if (isInternalSpaHref(item.href)) {
      navigate(item.href)
    } else {
      window.location.assign(item.href)
    }
  }

  function handleInputKeyDown(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (flatOrdered.length === 0) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex(prev => (prev + 1) % flatOrdered.length)
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex(prev => (prev - 1 + flatOrdered.length) % flatOrdered.length)
      return
    }
    if (e.key === 'Enter') {
      const current = flatOrdered[activeIndex]
      if (current) {
        e.preventDefault()
        selectItem(current)
      }
    }
  }

  const activeItem = flatOrdered[activeIndex]

  return (
    <div className="docs-search-layer" data-tone="dark">
      <button
        type="button"
        className="docs-search-backdrop"
        aria-label="Fechar busca rápida"
        tabIndex={-1}
        onClick={onClose}
      />

      <div
        className="docs-search-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Busca rápida de componentes, tokens e páginas"
      >
        <div className="docs-search-header">
          <svg
            className="docs-search-icon"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            className="docs-search-input"
            role="combobox"
            aria-expanded="true"
            aria-controls="docs-search-results"
            aria-activedescendant={activeItem ? `search-opt-${activeItem.id}` : undefined}
            aria-label="Buscar componentes, tokens CSS ou páginas"
            placeholder="Buscar componentes, tokens (--af-*) ou guias..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
          />
          <button type="button" className="docs-search-esc" onClick={onClose}>
            ESC
          </button>
        </div>

        <div id="docs-search-results" ref={listRef} className="docs-search-body" role="listbox">
          {groupedResults.length === 0 ? (
            <div className="docs-search-empty">
              <p>
                Nenhum resultado encontrado para <strong>&ldquo;{query}&rdquo;</strong>.
              </p>
              <span>
                Tente buscar por Button, PageShell, --af-color-gold, data-tone ou changelog.
              </span>
            </div>
          ) : (
            groupedResults.map(section => (
              <div className="docs-search-group" key={section.group}>
                <div className="docs-search-group-title">
                  <span>{section.group}</span>
                  <span>{section.items.length}</span>
                </div>
                <div className="docs-search-items">
                  {section.items.map(({ item, index }) => {
                    const isSelected = index === activeIndex
                    return (
                      <button
                        key={item.id}
                        id={`search-opt-${item.id}`}
                        data-search-item-id={item.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className="docs-search-item"
                        data-active={isSelected ? 'true' : undefined}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => selectItem(item)}
                      >
                        <div className="docs-search-item-main">
                          <div className="docs-search-item-title-row">
                            {item.swatchHex ? (
                              <span
                                className="docs-search-swatch"
                                style={{ background: item.swatchHex }}
                                aria-hidden="true"
                              />
                            ) : null}
                            <strong className="docs-search-item-title">{item.title}</strong>
                          </div>
                          <span className="docs-search-item-sub">{item.subtitle}</span>
                        </div>
                        {item.tag ? <span className="docs-search-item-tag">{item.tag}</span> : null}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="docs-search-footer">
          <div className="docs-search-hints">
            <span>
              <kbd>↑</kbd> <kbd>↓</kbd> navegar
            </span>
            <span>
              <kbd>↵</kbd> abrir
            </span>
            <span>
              <kbd>ESC</kbd> fechar
            </span>
          </div>
          <span className="docs-search-count">
            {query.trim() ? `${flatOrdered.length} resultado(s)` : 'Acesso rápido'}
          </span>
        </div>
      </div>
    </div>
  )
}
