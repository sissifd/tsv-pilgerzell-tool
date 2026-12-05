import type { ReactNode } from 'react'
import { Link, Navigate } from 'react-router'
import type { AccessLevel } from '@/lib/types'
import { SignOutButton } from './SignOutButton'
import { StatusPage } from './StatusPage'
import { useAuth } from './useAuth'

function NoAccount() {
  return (
    <StatusPage title="Kein Zugang" text="Für deine Anmeldung ist kein Zugang freigeschaltet. Ein Vorstandsmitglied kann dich einladen.">
      <SignOutButton />
    </StatusPage>
  )
}

export function RequireAccess({ allow, children }: { allow: AccessLevel[]; children: ReactNode }) {
  const { status, person } = useAuth()

  if (status === 'loading') return <StatusPage title="Einen Moment…" />
  if (status === 'signed-out') return <Navigate to="/anmelden" replace />
  if (!person || person.access === 'ohne_zugang') return <NoAccount />
  if (!allow.includes(person.access)) {
    return (
      <StatusPage title="Kein Zugriff auf diesen Bereich.">
        <Link to="/" className="inline-flex min-h-11 items-center font-semibold text-accent-text">Zur Übersicht</Link>
      </StatusPage>
    )
  }
  return children
}
