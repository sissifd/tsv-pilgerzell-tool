import { render, screen } from '@testing-library/react'
import type { AccessLevel } from '@/lib/types'
import { DashboardPage } from './DashboardPage'

const auth = vi.hoisted(() => ({ access: 'vorstand' }))
vi.mock('@/auth/useAuth', () => ({
  useAuth: () => ({
    status: 'signed-in',
    person: { id: 'person-1', fullName: 'Christian Beispiel', email: null, access: auth.access },
  }),
}))

afterEach(() => vi.useRealTimers())

function open(access: AccessLevel, now = '2026-12-02T19:00:00+01:00') {
  auth.access = access
  vi.setSystemTime(new Date(now))
  render(<DashboardPage />)
}

const tiles = () => screen.queryAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)

it('begrüßt mit Datum und Vornamen', () => {
  open('vorstand')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Guten Abend, Christian')
  expect(screen.getByText('Mittwoch, 2. Dezember')).toBeInTheDocument()
})

it('zeigt dem Vorstand sechs Kacheln, jede mit Erklärung', () => {
  open('vorstand')
  expect(tiles()).toEqual(['Nächste Spiele', 'Anstehende Events', 'Meine Aufgaben', 'Einkaufslisten', 'Letzte Sitzung', 'Offene Punkte'])
  expect(screen.getAllByText(/^Hier (erscheint|erscheinen) /)).toHaveLength(6)
})

it.each<AccessLevel>(['mitwirkende', 'aufgaben'])('zeigt dem Zugang %s nur die eigenen Aufgaben', (access) => {
  open(access)
  expect(tiles()).toEqual(['Meine Aufgaben'])
})
