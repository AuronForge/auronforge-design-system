import type { ComponentPropsWithRef, ReactElement, ReactNode } from 'react'
import { SkipLink } from './atoms.js'

export type SurfaceTone = 'dark' | 'light' | 'petrol' | 'ice'

export type SectionProps = ComponentPropsWithRef<'section'> & {
  tone?: SurfaceTone
}

export function Section({ tone, className = '', children, ...props }: SectionProps): ReactElement {
  const dataTone = tone ?? (props as Record<string, unknown>)['data-tone']
  return (
    <section
      {...props}
      data-tone={dataTone as SurfaceTone | undefined}
      className={('af-section ' + className).trimEnd()}
    >
      <div className="af-section-inner">{children}</div>
    </section>
  )
}

export type PageShellProps = ComponentPropsWithRef<'div'> & {
  tone?: SurfaceTone
  header?: ReactNode
  footer?: ReactNode
  mainId?: string
  skipLinkLabel?: string
}

export function PageShell({
  tone,
  header,
  footer,
  mainId = 'main',
  skipLinkLabel,
  className = '',
  children,
  ...props
}: PageShellProps): ReactElement {
  const dataTone = tone ?? (props as Record<string, unknown>)['data-tone']
  return (
    <div
      {...props}
      data-af-theme=""
      data-tone={dataTone as SurfaceTone | undefined}
      className={('af-page-shell ' + className).trimEnd()}
    >
      <SkipLink href={'#' + encodeURIComponent(mainId)}>{skipLinkLabel}</SkipLink>
      {header}
      <main id={mainId} tabIndex={-1} className="af-page-main">
        {children}
      </main>
      {footer}
    </div>
  )
}
