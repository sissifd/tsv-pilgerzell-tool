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

it('begrüßt Angemeldete mit dem Namen des Planners in einer Hauptregion', async () => {
  mock.signedIn({ id: 'person-1', full_name: 'Max Muster', email: 'max@verein.de', access: 'aufgaben' })
  open('/anmelden')
  const heading = await screen.findByRole('heading', { level: 1, name: 'Vereins-Planner' })
  expect(screen.getByRole('main')).toContainElement(heading)
})
