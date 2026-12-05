import { ArrowRightIcon, PlusIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

const icons = { plus: PlusIcon, arrow: ArrowRightIcon }

type CtaProps = { icon: keyof typeof icons; children: ReactNode } & (
  | { href: string; onClick?: never; type?: never; disabled?: never }
  | { href?: never; onClick: () => void; type?: never; disabled?: boolean }
  | { href?: never; onClick?: never; type: 'submit'; disabled?: boolean }
)

export function Cta({ icon, children, href, onClick, type, disabled }: CtaProps) {
  const Icon = icons[icon]
  const content = (
    <>
      {children}
      <span className="cta-i" data-cta-icon aria-hidden="true">
        <Icon weight="light" size={18} />
      </span>
    </>
  )
  if (href !== undefined) {
    return <Link className="cta" to={href}>{content}</Link>
  }
  return <button type={type ?? 'button'} className="cta" onClick={onClick} disabled={disabled}>{content}</button>
}
