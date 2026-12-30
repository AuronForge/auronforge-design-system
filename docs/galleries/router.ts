import { useCallback, useEffect, useState } from 'react'

export function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/'
  const clean = pathname.replace(/\/+$/, '')
  return clean || '/'
}

export function isInternalSpaHref(href: string): boolean {
  if (
    !href ||
    href.startsWith('#') ||
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:')
  ) {
    return false
  }
  if (href.startsWith('/storybook') || href.startsWith('/api')) {
    return false
  }
  return href.startsWith('/')
}

function scrollToHashElement(hashId: string): void {
  const cleanId = decodeURIComponent(hashId.replace(/^#/, ''))
  if (!cleanId) return

  let attempts = 0
  const tryScroll = () => {
    const el = document.getElementById(cleanId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
      return
    }
    if (attempts < 4) {
      attempts += 1
      requestAnimationFrame(tryScroll)
    }
  }
  requestAnimationFrame(tryScroll)
}

export function navigate(to: string): void {
  const [pathnamePart, hashPart] = to.split('#')
  const targetPath = normalizePath(pathnamePart || '/')
  const currentPath = normalizePath(window.location.pathname)

  if (targetPath !== currentPath || hashPart) {
    const fullTarget = hashPart ? `${targetPath}#${hashPart}` : targetPath
    window.history.pushState({}, '', fullTarget)
    window.dispatchEvent(new Event('af:navigate'))
  }

  if (hashPart) {
    scrollToHashElement(hashPart)
  } else {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
}

export function useRoute(): { path: string; navigate: (to: string) => void } {
  const [path, setPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/',
  )

  useEffect(() => {
    const sync = () => {
      setPath(normalizePath(window.location.pathname))
      if (window.location.hash) {
        scrollToHashElement(window.location.hash)
      }
    }
    if (window.location.hash) {
      scrollToHashElement(window.location.hash)
    }
    window.addEventListener('popstate', sync)
    window.addEventListener('af:navigate', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('af:navigate', sync)
    }
  }, [])

  const go = useCallback((to: string) => navigate(to), [])
  return { path, navigate: go }
}
