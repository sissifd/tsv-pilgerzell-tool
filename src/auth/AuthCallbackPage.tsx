import { Navigate, useLocation } from 'react-router'
import { Cta } from '@/ui/Cta'
import { StatusPage } from './StatusPage'
import { useAuth } from './useAuth'

export function AuthCallbackPage() {
  const { search, hash } = useLocation()
  const { status } = useAuth()
  const linkFailed = [search, hash].some((part) => new URLSearchParams(part.slice(1)).has('error_code'))

  if (!linkFailed && status === 'loading') return <StatusPage title="Du wirst angemeldet…" />
  if (!linkFailed && status === 'signed-in') return <Navigate to="/" replace />

  return (
    <StatusPage title="Anmeldung nicht möglich" text="Dieser Anmeldelink ist abgelaufen oder wurde schon benutzt.">
      <Cta icon="arrow" href="/anmelden">Neuen Link anfordern</Cta>
    </StatusPage>
  )
}
