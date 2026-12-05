import { Navigate, Route, Routes } from 'react-router'
import { AuthCallbackPage } from '@/auth/AuthCallbackPage'
import { LoginPage } from '@/auth/LoginPage'
import { RequireAccess } from '@/auth/RequireAccess'
import { EmptyState } from '@/ui/EmptyState'
import { Panel } from '@/ui/Panel'

function Placeholder({ heading, text }: { heading: string; text: string }) {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-6">
      <h1 className="font-display text-3xl font-semibold text-heading">{heading}</h1>
      <Panel>
        <EmptyState title="Noch im Aufbau" text={text} />
      </Panel>
    </main>
  )
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/anmelden" element={<LoginPage />} />
      <Route path="/auth/callback" element={<AuthCallbackPage />} />
      <Route
        path="/"
        element={
          <RequireAccess allow={['vorstand', 'mitwirkende', 'aufgaben']}>
            <Placeholder heading="Vereins-Planner" text="Die Übersicht folgt als Nächstes." />
          </RequireAccess>
        }
      />
      <Route
        path="/personen"
        element={
          <RequireAccess allow={['vorstand']}>
            <Placeholder heading="Personen" text="Personen und Einladungen folgen als Nächstes." />
          </RequireAccess>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
