import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { App } from './App'

const mock = await vi.hoisted(async () => (await import('@/test/supabaseMock')).createSupabaseMock())
vi.mock('@/lib/supabase', () => ({ supabase: mock.client }))

beforeEach(() => mock.reset())

function open(path: string) {
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
}

it.each(['/', '/personen', '/gibt-es-nicht'])('führt Abgemeldete von %s zur Anmeldung', async (path) => {
  open(path)
  expect(await screen.findByRole('heading', { name: 'Anmelden' })).toBeInTheDocument()
})

const row = (access: string) => ({ id: 'person-1', full_name: 'Max Muster', email: 'max@verein.de', access })

it('führt Angemeldete von der Anmeldung zur Übersicht', async () => {
  mock.signedIn(row('aufgaben'))
  open('/anmelden')
  const heading = await screen.findByRole('heading', { level: 1, name: /Max$/ })
  expect(screen.getByRole('main')).toContainElement(heading)
})

it.each(['/aufgaben', '/termine', '/spielplan', '/einkauf', '/sitzungen', '/assistent'])('sagt dem Vorstand unter %s, dass die Seite bald kommt', async (path) => {
  mock.signedIn(row('vorstand'))
  open(path)
  expect(await screen.findByRole('heading', { name: 'Kommt bald' })).toBeInTheDocument()
})

it.each(['/personen', '/aufgaben'])('verwehrt Mitwirkenden %s', async (path) => {
  mock.signedIn(row('mitwirkende'))
  open(path)
  expect(await screen.findByRole('heading', { name: 'Kein Zugriff auf diesen Bereich.' })).toBeInTheDocument()
})
