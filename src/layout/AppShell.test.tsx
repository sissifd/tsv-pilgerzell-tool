import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import type { AccessLevel } from '@/lib/types'
import { AppShell } from './AppShell'

const auth = vi.hoisted(() => ({ access: 'vorstand', signOut: vi.fn() }))
vi.mock('@/auth/useAuth', () => ({
  useAuth: () => ({
    status: 'signed-in',
    person: { id: 'person-1', fullName: 'Christian Beispiel', email: null, access: auth.access },
    signOut: auth.signOut,
  }),
}))

beforeEach(() => {
  auth.access = 'vorstand'
  auth.signOut.mockReset().mockResolvedValue(undefined)
})

function open(access: AccessLevel, path = '/') {
  auth.access = access
  render(<MemoryRouter initialEntries={[path]}><AppShell><p>Seiteninhalt</p></AppShell></MemoryRouter>)
}

it('beginnt mit dem Sprunglink zum Inhalt', async () => {
  open('vorstand')
  await userEvent.tab()
  const link = screen.getByRole('link', { name: 'Zum Inhalt springen' })
  expect(link).toHaveFocus()
  expect(link).toHaveAttribute('href', '#inhalt')
  expect(screen.getByRole('main')).toHaveAttribute('id', 'inhalt')
  expect(screen.getByRole('main')).toHaveTextContent('Seiteninhalt')
})

it('zeigt dem Vorstand Seitenleiste und Tab-Leiste mit ihren Einträgen', () => {
  open('vorstand')
  const [sidebar, dock] = screen.getAllByRole('navigation', { name: 'Hauptnavigation' })
  const labels = (nav: HTMLElement) => within(nav).getAllByRole('link').map((link) => link.textContent)
  expect(labels(sidebar)).toEqual(['PTSV PilgerzellVereins-Planner', 'Übersicht', 'Aufgaben', 'Termine', 'Spielplan', 'Einkauf', 'Sitzungen', 'Assistent', 'Personen'])
  expect(labels(dock)).toEqual(['Übersicht', 'Aufgaben', 'Termine', 'Einkauf', 'Assistent'])
})

it('markiert nur den aktiven Eintrag', () => {
  open('vorstand', '/aufgaben')
  const current = screen.getAllByRole('link').filter((link) => link.getAttribute('aria-current') === 'page')
  expect(current.map((link) => link.textContent)).toEqual(['Aufgaben', 'Aufgaben'])
})

it.each<AccessLevel>(['mitwirkende', 'aufgaben'])('zeigt dem Zugang %s weder Navigation noch Personen', (access) => {
  open(access)
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Personen' })).not.toBeInTheDocument()
  expect(screen.getByText(/Angemeldet als Christian Beispiel/)).toBeInTheDocument()
})

it.each<AccessLevel>(['vorstand', 'aufgaben'])('lässt den Zugang %s sich abmelden', async (access) => {
  open(access)
  await userEvent.click(screen.getAllByRole('button', { name: 'Abmelden' })[0])
  expect(auth.signOut).toHaveBeenCalled()
})
