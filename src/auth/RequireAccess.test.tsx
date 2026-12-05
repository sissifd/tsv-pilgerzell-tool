import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { AuthProvider } from './AuthProvider'
import { RequireAccess } from './RequireAccess'

const mock = await vi.hoisted(async () => (await import('@/test/supabaseMock')).createSupabaseMock())
vi.mock('@/lib/supabase', () => ({ supabase: mock.client }))

const row = (access: string) => ({ id: 'person-1', full_name: 'Max Muster', email: 'max@verein.de', access })

beforeEach(() => mock.reset())

function renderGuarded() {
  render(
    <MemoryRouter initialEntries={['/personen']}>
      <AuthProvider>
        <Routes>
          <Route path="/anmelden" element={<p>Anmeldeseite</p>} />
          <Route path="/personen" element={<RequireAccess allow={['vorstand']}><p>Geheimer Inhalt</p></RequireAccess>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

it('schickt Abgemeldete zur Anmeldung', async () => {
  renderGuarded()
  expect(await screen.findByText('Anmeldeseite')).toBeInTheDocument()
  expect(screen.queryByText('Geheimer Inhalt')).not.toBeInTheDocument()
})

it('verwehrt dem Aufgaben-Zugang den Vorstandsbereich', async () => {
  mock.signedIn(row('aufgaben'))
  renderGuarded()
  expect(await screen.findByRole('heading', { name: 'Kein Zugriff auf diesen Bereich.' })).toBeInTheDocument()
  expect(screen.queryByText('Geheimer Inhalt')).not.toBeInTheDocument()
})

it('zeigt dem Vorstand den Inhalt und lädt nur die eigene Zeile', async () => {
  mock.signedIn(row('vorstand'))
  renderGuarded()
  expect(await screen.findByText('Geheimer Inhalt')).toBeInTheDocument()
  expect(mock.eq).toHaveBeenCalledWith('user_id', 'user-1')
})

it.each([
  ['ohne passende Person', null],
  ['mit entzogenem Zugang', row('ohne_zugang')],
])('zeigt "Kein Zugang" %s und meldet auf Wunsch ab', async (_label, person) => {
  mock.signedIn(person)
  mock.client.auth.signOut.mockResolvedValue({ error: null })
  renderGuarded()
  await userEvent.click(await screen.findByRole('button', { name: 'Abmelden' }))
  expect(screen.getByRole('heading', { name: 'Kein Zugang' })).toBeInTheDocument()
  expect(mock.client.auth.signOut).toHaveBeenCalled()
})

it('sagt es, wenn das Abmelden scheitert', async () => {
  mock.signedIn(null)
  mock.client.auth.signOut.mockResolvedValue({ error: new Error('offline') })
  renderGuarded()
  await userEvent.click(await screen.findByRole('button', { name: 'Abmelden' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Das Abmelden hat nicht geklappt.')
})

it('bietet einen neuen Versuch an, wenn die eigene Person nicht geladen werden kann', async () => {
  mock.signedIn(null, new Error('offline'))
  renderGuarded()
  expect(await screen.findByRole('button', { name: 'Erneut versuchen' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Kein Zugang' })).not.toBeInTheDocument()
})
