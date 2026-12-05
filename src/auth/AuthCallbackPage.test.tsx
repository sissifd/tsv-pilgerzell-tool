import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { AuthCallbackPage } from './AuthCallbackPage'
import { AuthProvider } from './AuthProvider'

const mock = await vi.hoisted(async () => (await import('@/test/supabaseMock')).createSupabaseMock())
vi.mock('@/lib/supabase', () => ({ supabase: mock.client }))

const expired = 'Dieser Anmeldelink ist abgelaufen oder wurde schon benutzt.'

beforeEach(() => mock.reset())

function open(url: string) {
  render(
    <MemoryRouter initialEntries={[url]}>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<p>Übersicht</p>} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

it.each([
  '/auth/callback#error=access_denied&error_code=otp_expired',
  '/auth/callback?error=access_denied&error_code=otp_expired',
  '/auth/callback',
])('erklärt den toten Link und bietet einen neuen an: %s', async (url) => {
  open(url)
  expect(await screen.findByText(expired)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Neuen Link anfordern' })).toHaveAttribute('href', '/anmelden')
})

it('erklärt den toten Link auch, wenn noch eine Sitzung besteht', async () => {
  mock.signedIn(null)
  open('/auth/callback#error_code=otp_expired')
  expect(await screen.findByText(expired)).toBeInTheDocument()
})

it('führt nach gelungener Anmeldung zur Übersicht', async () => {
  mock.signedIn({ id: 'person-1', full_name: 'Max Muster', email: 'max@verein.de', access: 'vorstand' })
  open('/auth/callback')
  expect(await screen.findByText('Übersicht')).toBeInTheDocument()
})
