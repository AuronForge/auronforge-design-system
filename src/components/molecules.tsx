import type { ComponentPropsWithRef, ComponentType, ReactElement, ReactNode } from 'react'
import {
  Badge,
  BrandLogo,
  type BrandLogoProps,
  BulletList,
  Eyebrow,
  Icon,
  Link,
  type LinkProps,
  StepTrack,
  Typography,
} from './atoms.js'

export type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

export type LockupLogo = Omit<BrandLogoProps, 'src' | 'alt' | 'children'> &
  ({ src: string; alt?: string; children?: never } | { src?: never; children: ReactElement })

export type BrandLockupProps = { logo: LockupLogo; badge?: string } & (
  | (Omit<ComponentPropsWithRef<'span'>, 'children'> & { href?: never })
  | (Omit<LinkProps, 'children' | 'variant'> & { href: string })
)

export function BrandLockup(props: BrandLockupProps): ReactElement {
  const { logo, badge, className = '' } = props
  const resolvedClassName = ('af-brand-lockup ' + className).trimEnd()
  const content = (
    <>
      <BrandLogo {...logo} />
      {badge != null && <Badge font="mono">{badge}</Badge>}
    </>
  )

  if (props.href === undefined) {
    const { logo: _logo, badge: _badge, className: _className, href: _href, ...spanProps } = props
    return (
      <span {...spanProps} className={resolvedClassName}>
        {content}
      </span>
    )
  }

  const { href, logo: _logo, badge: _badge, className: _className, ...linkProps } = props
  return (
    <Link {...linkProps} className={resolvedClassName} href={href} variant="nav">
      {content}
    </Link>
  )
}

export type ActionGroupProps = ComponentPropsWithRef<'div'>

export function ActionGroup({ className = '', ...props }: ActionGroupProps): ReactElement {
  return <div {...props} className={('af-action-group ' + className).trimEnd()} />
}

export type SectionHeaderProps = Omit<ComponentPropsWithRef<'header'>, 'title' | 'children'> & {
  title: ReactNode
  eyebrow?: ReactNode
  description?: ReactNode
  aside?: ReactNode
  layout?: 'stack' | 'split'
  headingAs?: HeadingTag
  headingId?: string
}

export function SectionHeader({
  title,
  eyebrow,
  description,
  aside,
  layout = 'stack',
  headingAs = 'h2',
  headingId,
  className = '',
  ...props
}: SectionHeaderProps): ReactElement {
  return (
    <header
      {...props}
      className={('af-section-header ' + className).trimEnd()}
      data-layout={layout}
    >
      <div className="af-section-header-copy">
        {eyebrow != null && <Eyebrow>{eyebrow}</Eyebrow>}
        <Typography as={headingAs} variant="h2" id={headingId}>
          {title}
        </Typography>
        {description != null && <Typography variant="lead">{description}</Typography>}
      </div>
      {aside != null && <div className="af-section-header-aside">{aside}</div>}
    </header>
  )
}

export type ContactItemProps = Omit<LinkProps, 'variant' | 'children'> & {
  label: string
  detail?: string
  icon?: ReactElement
  variant?: 'card' | 'inline'
}

export function ContactItem({
  icon,
  label,
  detail,
  variant = 'card',
  className = '',
  ...props
}: ContactItemProps): ReactElement {
  return (
    <Link
      {...props}
      className={('af-contact-item ' + className).trimEnd()}
      data-contact-variant={variant}
    >
      {icon != null && <Icon>{icon}</Icon>}
      <span className="af-contact-copy">
        <span className="af-contact-label">{label}</span>
        {detail != null && (
          <Typography as="span" variant="caption">
            {detail}
          </Typography>
        )}
      </span>
      {variant === 'card' && (
        <Icon size="sm" className="af-contact-arrow">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M7 17 17 7M7 7h10v10" />
          </svg>
        </Icon>
      )}
    </Link>
  )
}

export type TimelineStepProps = Omit<ComponentPropsWithRef<'li'>, 'title' | 'children'> & {
  title: ReactNode
  description?: ReactNode
  subtitle?: ReactNode
  stepNumber?: number
  last?: boolean
  headingAs?: HeadingTag
}

export function TimelineStep({
  title,
  description,
  subtitle,
  stepNumber,
  last,
  headingAs = 'h3',
  className = '',
  ...props
}: TimelineStepProps): ReactElement {
  return (
    <li {...props} className={('af-timeline-step ' + className).trimEnd()}>
      <StepTrack last={last} />
      {stepNumber != null && (
        <Eyebrow font="mono">{'Etapa ' + String(stepNumber).padStart(2, '0')}</Eyebrow>
      )}
      <Typography as={headingAs} variant="h3">
        {title}
      </Typography>
      {subtitle != null && (
        <Typography as="p" variant="caption">
          {subtitle}
        </Typography>
      )}
      {description != null && <Typography>{description}</Typography>}
    </li>
  )
}

export type PillarTag = 'article' | 'li' | 'div'

export type PillarCardProps<Tag extends PillarTag = 'article'> = {
  as?: Tag
  title: ReactNode
  description?: ReactNode
  icon?: ReactElement
  iconBox?: boolean
  items?: ReactNode[]
  headingAs?: HeadingTag
} & Omit<ComponentPropsWithRef<Tag>, 'title' | 'children'>

export function PillarCard<Tag extends PillarTag = 'article'>({
  as,
  title,
  description,
  icon,
  iconBox = false,
  items,
  headingAs = 'h3',
  className = '',
  ...props
}: PillarCardProps<Tag>): ReactElement {
  const Component = (as ?? 'article') as unknown as ComponentType<Record<string, unknown>>
  return (
    <Component {...props} className={('af-pillar-card ' + className).trimEnd()}>
      {icon != null && (
        <Icon className={iconBox ? 'af-pillar-icon-box' : 'af-pillar-icon'} size="lg">
          {icon}
        </Icon>
      )}
      <Typography as={headingAs} variant="h3">
        {title}
      </Typography>
      {description != null && <Typography>{description}</Typography>}
      {items && items.length > 0 && <BulletList items={items} />}
    </Component>
  )
}
