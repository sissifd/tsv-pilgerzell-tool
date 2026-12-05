import { ArrowRightIcon, PlusIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

const icons = { plus: PlusIcon, arrow: ArrowRightIcon }

type CtaProps = { icon: keyof typeof icons; children: ReactNode } & (
  | { href: string; onClick?: never }
  | { href?: never; onClick: () => void }
)

export function Cta({ icon, children, href, onClick }: CtaProps) {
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
  return <button type="button" className="cta" onClick={onClick}>{content}</button>
}
