import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { SignOutButton } from '@/auth/SignOutButton'
import { useAuth } from '@/auth/useAuth'
import type { AccessLevel } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Brand } from './Brand'
import { Dock } from './Dock'
import { pages } from './navigation'
import { Sidebar } from './Sidebar'
import { SkipLink } from './SkipLink'

const accessNames: Record<AccessLevel, string> = {
  vorstand: 'Vorstand',
  mitwirkende: 'Mitwirkend',
  aufgaben: 'Aufgaben-Zugang',
  ohne_zugang: 'ohne Zugang',
}

const onNavy = 'bg-navy-2 text-on-dark hover:bg-navy-2'

export function AppShell({ children }: { children: ReactNode }) {
  const { person } = useAuth()
  if (!person) return null
  const board = person.access === 'vorstand'

  return (
    <>
      <SkipLink />
      <div className="flex min-h-dvh">
        {board && <Sidebar person={person} />}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className={cn('on-navy flex flex-wrap items-center justify-between gap-3 bg-navy px-[clamp(16px,3vw,40px)] py-3 text-on-dark', board && 'lg:hidden')}>
            <div className="flex items-center gap-3">
              <Brand />
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              {board ? (
                <Link to={pages.people.path} className={cn('inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold hover:text-on-dark', onNavy)}>
                  {pages.people.label}
                </Link>
              ) : (
                <span className="text-sm text-on-navy-muted">Angemeldet als {person.fullName}, {accessNames[person.access]}</span>
              )}
              <SignOutButton className={onNavy} />
            </div>
          </header>
          <main
            id="inhalt"
            tabIndex={-1}
            className={cn('mx-auto flex w-full flex-col gap-6 px-[clamp(16px,3vw,40px)] py-8', board ? 'max-w-[1200px] pb-28 lg:pb-8' : 'max-w-[960px]')}
          >
            {children}
          </main>
        </div>
      </div>
      {board && <Dock />}
    </>
  )
}
