import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { AuthCallbackPage } from '@/auth/AuthCallbackPage'
import { LoginPage } from '@/auth/LoginPage'
import { RequireAccess } from '@/auth/RequireAccess'
import { DashboardPage } from '@/dashboard/DashboardPage'
import { AppShell } from '@/layout/AppShell'
import { pages, upcomingPages } from '@/layout/navigation'
import type { AccessLevel } from '@/lib/types'
import { EmptyState } from '@/ui/EmptyState'
import { Panel } from '@/ui/Panel'

function page(allow: AccessLevel[], content: ReactNode) {
  return (
    <RequireAccess allow={allow}>
      <AppShell>{content}</AppShell>
    </RequireAccess>
  )
}

function Unbuilt({ heading, title, text }: { heading: string; title: string; text: string }) {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold text-heading">{heading}</h1>
      <Panel>
        <EmptyState title={title} text={text} />
      </Panel>
    </>
  )
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/anmelden" element={<LoginPage />} />
      <Route path="/auth/callback" element={<AuthCallbackPage />} />
      <Route path={pages.overview.path} element={page(['vorstand', 'mitwirkende', 'aufgaben'], <DashboardPage />)} />
      {upcomingPages.map(({ path, label }) => (
        <Route key={path} path={path} element={page(['vorstand'], <Unbuilt heading={label} title="Kommt bald" text="An dieser Seite wird noch gebaut." />)} />
      ))}
      <Route
        path={pages.people.path}
        element={page(['vorstand'], <Unbuilt heading={pages.people.label} title="Noch im Aufbau" text="Personen und Einladungen folgen als Nächstes." />)}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
