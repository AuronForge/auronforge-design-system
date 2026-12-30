import type { ComponentPropsWithRef, ComponentType, ReactElement, ReactNode } from 'react'

type ButtonStyle = {
  variant?: 'gold' | 'action' | 'outline'
  size?: 'sm' | 'md'
}

export type ButtonProps = ButtonStyle &
  (
    | (ComponentPropsWithRef<'button'> & { href?: never; loading?: boolean })
    | (Omit<ComponentPropsWithRef<'a'>, 'type'> & {
        href: string
        type?: never
        disabled?: never
        loading?: never
        target?: '_self'
      })
  )

export function Button(props: ButtonProps): ReactElement {
  const { variant = 'gold', size = 'md', className = '', children } = props
  const styles = {
    className: ('af-button ' + className).trimEnd(),
    'data-variant': variant,
    'data-size': size,
  }

  if (props.href !== undefined) {
    const {
      href,
      variant: _variant,
      size: _size,
      className: _className,
      children: _children,
      ...anchorProps
    } = props
    return (
      <a {...anchorProps} {...styles} href={href}>
        {children}
      </a>
    )
  }

  const {
    loading = false,
    disabled = false,
    type = 'button',
    href: _href,
    variant: _variant,
    size: _size,
    className: _className,
    children: _children,
    ...buttonProps
  } = props

  return (
    <button
      {...buttonProps}
      {...styles}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || buttonProps['aria-busy']}
    >
      {children}
    </button>
  )
}

export type BadgeProps = ComponentPropsWithRef<'span'> & {
  tone?: 'dark' | 'light' | 'petrol' | 'ice' | 'neutral'
  font?: 'sans' | 'mono'
}

export function Badge({
  tone = 'neutral',
  font = 'sans',
  className = '',
  ...props
}: BadgeProps): ReactElement {
  return (
    <span
      {...props}
      className={('af-badge ' + className).trimEnd()}
      data-badge-tone={tone}
      data-font={font}
    />
  )
}

export type TypographyVariant = 'display' | 'h2' | 'h3' | 'h4' | 'lead' | 'body' | 'caption'

export type TypographyTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'small' | 'span' | 'div'

export type TypographyProps<Tag extends TypographyTag = TypographyTag> = {
  as?: Tag
  variant?: TypographyVariant
} & ComponentPropsWithRef<Tag>

const typographyTags: Record<TypographyVariant, TypographyTag> = {
  display: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  lead: 'p',
  body: 'p',
  caption: 'small',
}

export function Typography<Tag extends TypographyTag = TypographyTag>({
  as,
  variant = 'body',
  className = '',
  ...props
}: TypographyProps<Tag>): ReactElement {
  const Component = (as ?? typographyTags[variant]) as unknown as ComponentType<
    Record<string, unknown>
  >
  return (
    <Component {...props} className={('af-type ' + className).trimEnd()} data-variant={variant} />
  )
}

export type IconProps = Omit<
  ComponentPropsWithRef<'span'>,
  'role' | 'aria-label' | 'aria-hidden' | 'children'
> & {
  size?: 'sm' | 'md' | 'lg'
  label?: string
  children: ReactNode
}

export function Icon({ size = 'md', label, className = '', ...props }: IconProps): ReactElement {
  return (
    <span
      {...props}
      className={('af-icon ' + className).trimEnd()}
      data-size={size}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  )
}

export type LinkProps = ComponentPropsWithRef<'a'> & {
  href: string
  variant?: 'text' | 'nav'
  newTabLabel?: string
}

export function Link({
  variant = 'text',
  target,
  rel,
  'aria-label': label,
  newTabLabel = '(abre em nova aba)',
  className = '',
  children,
  ...props
}: LinkProps): ReactElement {
  const opensNewTab = target?.toLowerCase() === '_blank'
  const safeRel = opensNewTab
    ? [...new Set(['noopener', ...((rel ?? '').toLowerCase().match(/\S+/g) ?? [])])]
        .filter(token => token !== 'opener')
        .join(' ')
    : rel

  return (
    <a
      {...props}
      className={('af-link ' + className).trimEnd()}
      data-variant={variant}
      target={target}
      rel={safeRel}
      aria-label={label && opensNewTab ? label + ' ' + newTabLabel : label}
    >
      {children}
      {opensNewTab && !label && <span className="af-visually-hidden">{' ' + newTabLabel}</span>}
    </a>
  )
}

export type EyebrowTag = 'p' | 'span' | 'div' | 'h2' | 'h3' | 'h4'

export type EyebrowProps<Tag extends EyebrowTag = 'p'> = {
  as?: Tag
  variant?: 'default' | 'hero'
  font?: 'sans' | 'mono'
} & ComponentPropsWithRef<Tag>

export function Eyebrow<Tag extends EyebrowTag = 'p'>({
  as,
  variant = 'default',
  font = 'sans',
  className = '',
  ...props
}: EyebrowProps<Tag>): ReactElement {
  const Component = (as ?? 'p') as unknown as ComponentType<Record<string, unknown>>
  return (
    <Component
      {...props}
      className={('af-eyebrow ' + className).trimEnd()}
      data-variant={variant}
      data-font={font}
    />
  )
}

export type IconButtonProps = ComponentPropsWithRef<'button'> & {
  size?: 'sm' | 'md'
  variant?: 'outline' | 'surface' | 'ghost'
  children: ReactNode
} & ({ label: string } | { 'aria-label': string } | { 'aria-labelledby': string })

export function IconButton(props: IconButtonProps): ReactElement {
  const {
    size = 'md',
    variant = 'outline',
    type = 'button',
    'aria-label': ariaLabel,
    className = '',
    children,
    ...rest
  } = props
  const label = 'label' in rest ? (rest as { label?: string }).label : undefined
  const buttonProps = { ...rest } as Record<string, unknown>
  delete buttonProps.label

  return (
    <button
      {...buttonProps}
      type={type}
      className={('af-icon-button ' + className).trimEnd()}
      data-size={size}
      data-variant={variant}
      aria-label={ariaLabel ?? label}
    >
      {children}
    </button>
  )
}

export type BrandLogoProps = ComponentPropsWithRef<'span'> & {
  slot?: 'header' | 'footer' | 'hero'
  elevated?: boolean
  src?: string
  alt?: string
}

export function BrandLogo({
  slot = 'header',
  elevated = false,
  src,
  alt = 'AuronForge',
  className = '',
  children,
  ...props
}: BrandLogoProps): ReactElement {
  return (
    <span
      {...props}
      className={('af-brand-logo ' + className).trimEnd()}
      data-slot={slot}
      data-elevated={elevated ? 'true' : undefined}
    >
      {src ? <img src={src} alt={alt} /> : children}
    </span>
  )
}

export type BulletListProps = ComponentPropsWithRef<'ul'> & {
  marker?: 'square' | 'check'
  tone?: 'accent' | 'action' | 'gold'
  items?: ReactNode[]
}

export function BulletList({
  marker = 'square',
  tone = 'accent',
  items,
  className = '',
  children,
  ...props
}: BulletListProps): ReactElement {
  return (
    <ul
      {...props}
      className={('af-bullet-list ' + className).trimEnd()}
      data-marker={marker}
      data-bullet-tone={tone === 'accent' ? undefined : tone}
    >
      {items ? items.map((item, index) => <li key={index}>{item}</li>) : children}
    </ul>
  )
}

export type PrincipleTag = 'div' | 'article' | 'li'

export type PrincipleMarkProps<Tag extends PrincipleTag = 'div'> = {
  as?: Tag
  title: ReactNode
  description?: ReactNode
} & Omit<ComponentPropsWithRef<Tag>, 'title'>

export function PrincipleMark<Tag extends PrincipleTag = 'div'>({
  as,
  title,
  description,
  className = '',
  ...props
}: PrincipleMarkProps<Tag>): ReactElement {
  const Component = (as ?? 'div') as unknown as ComponentType<Record<string, unknown>>
  return (
    <Component {...props} className={('af-principle-mark ' + className).trimEnd()}>
      <p className="af-principle-mark-title">{title}</p>
      {description != null ? <p className="af-principle-mark-desc">{description}</p> : null}
    </Component>
  )
}

export type StepTrackProps = ComponentPropsWithRef<'div'> & {
  last?: boolean
}

export function StepTrack({
  last = false,
  className = '',
  ...props
}: StepTrackProps): ReactElement {
  return (
    <div
      aria-hidden={true}
      {...props}
      className={('af-step-track ' + className).trimEnd()}
      data-last={last ? 'true' : undefined}
    />
  )
}

export type DotSeparatorProps = ComponentPropsWithRef<'span'>

export function DotSeparator({ className = '', ...props }: DotSeparatorProps): ReactElement {
  return (
    <span aria-hidden={true} {...props} className={('af-dot-separator ' + className).trimEnd()} />
  )
}

export type DividerProps = ComponentPropsWithRef<'hr'>

export function Divider({ className = '', ...props }: DividerProps): ReactElement {
  return <hr {...props} className={('af-divider ' + className).trimEnd()} />
}

export type SkipLinkProps = ComponentPropsWithRef<'a'> & {
  href?: string
}

export function SkipLink({
  href = '#main',
  className = '',
  children = 'Pular para o conteúdo principal',
  ...props
}: SkipLinkProps): ReactElement {
  return (
    <a {...props} href={href} className={('af-skip-link ' + className).trimEnd()}>
      {children}
    </a>
  )
}

export type VisuallyHiddenTag = 'span' | 'div' | 'p'

export type VisuallyHiddenProps<Tag extends VisuallyHiddenTag = 'span'> = {
  as?: Tag
} & ComponentPropsWithRef<Tag>

export function VisuallyHidden<Tag extends VisuallyHiddenTag = 'span'>({
  as,
  className = '',
  ...props
}: VisuallyHiddenProps<Tag>): ReactElement {
  const Component = (as ?? 'span') as unknown as ComponentType<Record<string, unknown>>
  return <Component {...props} className={('af-visually-hidden ' + className).trimEnd()} />
}
