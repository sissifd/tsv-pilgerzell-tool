import { SignOutIcon } from '@phosphor-icons/react'
import { Link, NavLink } from 'react-router'
import { SignOutButton } from '@/auth/SignOutButton'
import type { Person } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Brand } from './Brand'
import { sidebarPages } from './navigation'

export function Sidebar({ person }: { person: Person }) {
  const names = person.fullName.split(/\s+/)
  const initials = names.map((name) => name[0]).slice(0, 2).join('')

  return (
    <div className="sticky top-0 hidden h-dvh w-[276px] flex-none py-3 pl-3 lg:block">
      <nav aria-label="Hauptnavigation" className="on-navy flex h-full flex-col gap-1 overflow-y-auto rounded-3xl bg-nav-bg px-3.5 py-5 text-on-navy-muted">
        <Link to="/" className="flex items-center gap-3 px-2 pb-7 pt-1">
          <Brand subtitle="Vereins-Planner" />
        </Link>
        {sidebarPages.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) =>
              cn(
                'flex min-h-11 flex-none items-center gap-3 rounded-full px-3 text-[15px]',
                isActive ? 'bg-accent font-medium text-on-dark hover:bg-accent-hover hover:text-on-dark' : 'text-on-navy-muted hover:bg-navy-2 hover:text-on-dark',
              )
            }
          >
            <Icon weight="light" size={20} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
        <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-navy-line pt-5">
          <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-accent-tint text-[13px] font-semibold text-accent-strong">{initials}</span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium text-on-dark">{names[0]}</span>
            <span className="text-xs">Vorstand</span>
          </span>
          <SignOutButton label="Abmelden" className="size-11 bg-transparent px-0 text-on-navy-muted hover:bg-navy-2 hover:text-on-dark">
            <SignOutIcon weight="light" size={20} aria-hidden="true" />
          </SignOutButton>
        </div>
      </nav>
    </div>
  )
}
