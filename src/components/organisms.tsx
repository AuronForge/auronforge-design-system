import type { ComponentPropsWithRef, ReactElement, ReactNode } from 'react'
import {
  ActionGroup,
  BrandLockup,
  type BrandLockupProps,
  ContactItem,
  type ContactItemProps,
  type HeadingTag,
  PillarCard,
  type PillarCardProps,
  SectionHeader,
  TimelineStep,
  type TimelineStepProps,
} from './molecules.js'

export type SiteHeaderProps = Omit<ComponentPropsWithRef<'header'>, 'children'> & {
  logo: BrandLockupProps['logo']
  nav?: ReactNode
  actions?: ReactNode
  navLabel?: string
  sticky?: boolean
}

export function SiteHeader({
  logo,
  nav,
  actions,
  navLabel = 'Navegação principal',
  sticky = false,
  className = '',
  ...props
}: SiteHeaderProps): ReactElement {
  return (
    <header
      {...props}
      className={('af-site-header ' + className).trimEnd()}
      data-sticky={sticky ? 'true' : undefined}
    >
      <BrandLockup logo={logo} />
      {nav != null && (
        <nav className="af-site-header-nav" aria-label={navLabel}>
          {nav}
        </nav>
      )}
      {actions != null && <ActionGroup className="af-site-header-actions">{actions}</ActionGroup>}
    </header>
  )
}

export type HeroSectionProps = Omit<ComponentPropsWithRef<'section'>, 'title' | 'children'> & {
  title: ReactNode
  eyebrow?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  media?: ReactNode
  headingAs?: HeadingTag
}

export function HeroSection({
  title,
  eyebrow,
  description,
  actions,
  media,
  headingAs = 'h1',
  className = '',
  ...props
}: HeroSectionProps): ReactElement {
  return (
    <section {...props} className={('af-hero-section ' + className).trimEnd()}>
      <div className="af-hero-copy">
        <SectionHeader
          title={title}
          eyebrow={eyebrow}
          description={description}
          headingAs={headingAs}
          className="af-hero-heading"
        />
        {actions != null && <ActionGroup className="af-hero-actions">{actions}</ActionGroup>}
      </div>
      {media != null && <div className="af-hero-media">{media}</div>}
    </section>
  )
}

export type PillarGridItem = Omit<PillarCardProps<'li'>, 'as'> & { id?: string }

export type PillarGridProps = Omit<ComponentPropsWithRef<'section'>, 'title' | 'children'> & {
  items: PillarGridItem[]
  title?: ReactNode
  eyebrow?: ReactNode
  description?: ReactNode
  columns?: 2 | 3 | 4
  headingAs?: HeadingTag
}

export function PillarGrid({
  items,
  title,
  eyebrow,
  description,
  columns = 3,
  headingAs = 'h2',
  className = '',
  ...props
}: PillarGridProps): ReactElement {
  return (
    <section
      {...props}
      className={('af-pillar-grid ' + className).trimEnd()}
      data-columns={columns}
    >
      {title != null && (
        <SectionHeader
          title={title}
          eyebrow={eyebrow}
          description={description}
          headingAs={headingAs}
        />
      )}
      <ul className="af-pillar-grid-items" role="list">
        {items.map((item, index) => (
          <PillarCard {...item} as="li" key={item.id ?? index} />
        ))}
      </ul>
    </section>
  )
}

export type TimelineSectionStep = Omit<TimelineStepProps, 'last'> & {
  id?: string
  last?: boolean
}

export type TimelineSectionProps = Omit<ComponentPropsWithRef<'section'>, 'title' | 'children'> & {
  steps: TimelineSectionStep[]
  title: ReactNode
  eyebrow?: ReactNode
  description?: ReactNode
  headingAs?: HeadingTag
}

export function TimelineSection({
  steps,
  title,
  eyebrow,
  description,
  headingAs = 'h2',
  className = '',
  ...props
}: TimelineSectionProps): ReactElement {
  return (
    <section {...props} className={('af-timeline-section ' + className).trimEnd()}>
      <SectionHeader
        title={title}
        eyebrow={eyebrow}
        description={description}
        headingAs={headingAs}
      />
      <ol className="af-timeline-list">
        {steps.map((step, index) => (
          <TimelineStep
            {...step}
            last={step.last ?? index === steps.length - 1}
            key={step.id ?? index}
          />
        ))}
      </ol>
    </section>
  )
}

export type ContactSectionItem = ContactItemProps & { id?: string }

export type ContactSectionProps = Omit<ComponentPropsWithRef<'section'>, 'title' | 'children'> & {
  items: ContactSectionItem[]
  title: ReactNode
  eyebrow?: ReactNode
  description?: ReactNode
  headingAs?: HeadingTag
}

export function ContactSection({
  items,
  title,
  eyebrow,
  description,
  headingAs = 'h2',
  className = '',
  ...props
}: ContactSectionProps): ReactElement {
  return (
    <section {...props} className={('af-contact-section ' + className).trimEnd()}>
      <SectionHeader
        title={title}
        eyebrow={eyebrow}
        description={description}
        headingAs={headingAs}
      />
      <ul className="af-contact-section-items" role="list">
        {items.map((item, index) => (
          <li key={item.id ?? index}>
            <ContactItem {...item} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export type SiteFooterProps = Omit<ComponentPropsWithRef<'footer'>, 'children'> & {
  logo?: BrandLockupProps['logo']
  nav?: ReactNode
  copyright?: ReactNode
  navLabel?: string
  children?: ReactNode
}

export function SiteFooter({
  logo,
  nav,
  copyright,
  children,
  navLabel = 'Navegação do rodapé',
  className = '',
  ...props
}: SiteFooterProps): ReactElement {
  return (
    <footer {...props} className={('af-site-footer ' + className).trimEnd()}>
      {logo != null && <BrandLockup logo={logo} />}
      {nav != null && (
        <nav className="af-site-footer-nav" aria-label={navLabel}>
          {nav}
        </nav>
      )}
      {children}
      {copyright != null && <small className="af-site-footer-copyright">{copyright}</small>}
    </footer>
  )
}
