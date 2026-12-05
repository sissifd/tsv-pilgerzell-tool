import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Person } from '@/lib/types'
import { PeoplePage } from './PeoplePage'

const api = vi.hoisted(() => ({ listPeople: vi.fn(), changeAccess: vi.fn(), removePerson: vi.fn(), invitePerson: vi.fn(), addPersonWithoutAccess: vi.fn() }))
vi.mock('./peopleApi', () => api)
vi.mock('@/auth/useAuth', () => ({ useAuth: () => ({ status: 'signed-in', person: { id: 'p1', fullName: 'Testvorstand', email: 'vorstand@example.test', access: 'vorstand' } }) }))

const people: Person[] = [
  { id: 'p1', fullName: 'Testvorstand', email: 'vorstand@example.test', access: 'vorstand' },
  { id: 'p2', fullName: 'Testzugang Aufgaben', email: 'platzwart@example.test', access: 'aufgaben' },
  { id: 'p3', fullName: '[Platzwart]', email: null, access: 'ohne_zugang' },
]

beforeEach(() => {
  vi.resetAllMocks()
  api.listPeople.mockResolvedValue(people)
  api.changeAccess.mockResolvedValue({ ok: true })
  api.removePerson.mockResolvedValue({ ok: true })
})

const accessOf = (name: string) => screen.findByRole('combobox', { name: `Zugang von ${name}` })

it('listet Personen mit E-Mail unter ihrer deutschen Zugangsart', async () => {
  render(<PeoplePage />)
  const tasks = await screen.findByRole('region', { name: 'Aufgaben-Zugang' })
  expect(within(tasks).getByText('Testzugang Aufgaben')).toBeInTheDocument()
  expect(within(tasks).getByText('platzwart@example.test')).toBeInTheDocument()
  expect(within(tasks).getByText('TA')).toHaveAttribute('aria-hidden', 'true')
  expect(within(screen.getByRole('region', { name: 'Vorstand' })).getByText('Testvorstand')).toBeInTheDocument()
  expect(within(screen.getByRole('region', { name: 'Ohne Zugang' })).getByText('[Platzwart]')).toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Mitwirkende' })).not.toBeInTheDocument()
  expect(within(await accessOf('Testzugang Aufgaben')).getAllByRole('option').map((option) => option.textContent)).toEqual(['Vorstand', 'Mitwirkende', 'Aufgaben-Zugang', 'Ohne Zugang'])
})

it('ändert den Zugang und lädt die Liste neu', async () => {
  render(<PeoplePage />)
  await userEvent.selectOptions(await accessOf('Testzugang Aufgaben'), 'mitwirkende')
  expect(api.changeAccess).toHaveBeenCalledWith('p2', 'mitwirkende')
  await waitFor(() => expect(api.listPeople).toHaveBeenCalledTimes(2))
})

it.each([
  ['last_vorstand', 'Mindestens eine Person muss im Vorstand bleiben.'],
  ['email_required', 'Für diesen Zugang braucht die Person eine E-Mail-Adresse. Entferne sie und lade sie neu ein.'],
  ['network', 'Das hat nicht geklappt. Prüfe deine Verbindung und versuch es noch einmal.'],
])('erklärt eine abgelehnte Änderung: %s', async (reason, message) => {
  api.changeAccess.mockResolvedValue({ ok: false, reason })
  render(<PeoplePage />)
  await userEvent.selectOptions(await accessOf('Testzugang Aufgaben'), 'vorstand')
  expect(await screen.findByRole('alert')).toHaveTextContent(message)
  expect(await accessOf('Testzugang Aufgaben')).toHaveValue('aufgaben')
})

it('entfernt erst nach Bestätigung', async () => {
  render(<PeoplePage />)
  await userEvent.click(await screen.findByRole('button', { name: 'Testzugang Aufgaben entfernen' }))
  const dialog = screen.getByRole('alertdialog')
  expect(dialog).toHaveTextContent('Testzugang Aufgaben entfernen?')
  expect(dialog).toHaveTextContent('Die Person verliert ihren Zugang.')
  await userEvent.click(within(dialog).getByRole('button', { name: 'Abbrechen' }))
  expect(api.removePerson).not.toHaveBeenCalled()

  await userEvent.click(screen.getByRole('button', { name: 'Testzugang Aufgaben entfernen' }))
  await userEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Entfernen' }))
  expect(api.removePerson).toHaveBeenCalledWith('p2')
})

it('bietet bei einem Ladefehler einen neuen Versuch an', async () => {
  api.listPeople.mockRejectedValueOnce(new Error('offline'))
  render(<PeoplePage />)
  await userEvent.click(await screen.findByRole('button', { name: 'Erneut versuchen' }))
  expect(await screen.findByRole('region', { name: 'Vorstand' })).toBeInTheDocument()
})
