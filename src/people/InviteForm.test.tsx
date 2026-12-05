import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { InviteForm } from './InviteForm'

const api = vi.hoisted(() => ({ invitePerson: vi.fn(), addPersonWithoutAccess: vi.fn() }))
vi.mock('./peopleApi', () => api)

const added = vi.fn()

beforeEach(() => {
  vi.resetAllMocks()
  api.invitePerson.mockResolvedValue({ ok: true })
  api.addPersonWithoutAccess.mockResolvedValue({})
})

async function fill({ name = 'Max Muster', email = 'max@verein.de', access = 'Aufgaben-Zugang' } = {}) {
  const user = userEvent.setup()
  render(<InviteForm onAdded={added} />)
  await user.click(screen.getByRole('radio', { name: new RegExp(`^${access}`) }))
  if (name) await user.type(screen.getByLabelText('Name'), name)
  if (email) await user.type(screen.getByLabelText('E-Mail-Adresse'), email)
  return user
}

const send = (user: ReturnType<typeof userEvent.setup>, label = 'Einladung senden') => user.click(screen.getByRole('button', { name: label }))

it('beschreibt die Felder für den Browser', () => {
  render(<InviteForm onAdded={added} />)
  expect(screen.getByLabelText('Name')).toHaveAttribute('autocomplete', 'off')
  const email = screen.getByLabelText('E-Mail-Adresse')
  expect(email).toHaveAttribute('type', 'email')
  expect(email).toHaveAttribute('name', 'email')
  expect(email).toHaveAttribute('spellcheck', 'false')
})

it('lädt mit der gewählten Zugangsart ein, meldet den Erfolg und leert das Formular', async () => {
  const user = await fill({ name: '  Max Muster ', email: ' max@verein.de ' })
  await send(user)
  expect(api.invitePerson).toHaveBeenCalledWith({ fullName: 'Max Muster', email: 'max@verein.de', access: 'aufgaben' })
  expect(await screen.findByText('Einladung an Max Muster ist unterwegs.')).toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('Einladung an Max Muster ist unterwegs.')
  expect(screen.getByLabelText('Name')).toHaveValue('')
  expect(screen.getByLabelText('E-Mail-Adresse')).toHaveValue('')
  expect(added).toHaveBeenCalled()
})

it('legt Personen ohne Zugang ohne E-Mail an', async () => {
  const user = await fill({ access: 'Ohne Zugang', email: '' })
  expect(screen.queryByLabelText('E-Mail-Adresse')).not.toBeInTheDocument()
  await send(user, 'Person anlegen')
  expect(api.addPersonWithoutAccess).toHaveBeenCalledWith('Max Muster')
  expect(api.invitePerson).not.toHaveBeenCalled()
  expect(await screen.findByText('Max Muster ist angelegt.')).toBeInTheDocument()
})

it('zeigt eine vergebene Adresse am Feld und behält die Eingaben', async () => {
  api.invitePerson.mockResolvedValue({ ok: false, reason: 'email_taken' })
  const user = await fill()
  await send(user)
  const email = screen.getByLabelText('E-Mail-Adresse')
  expect(email).toHaveAccessibleDescription('Diese E-Mail-Adresse ist schon vergeben.')
  expect(email).toHaveFocus()
  expect(email).toHaveValue('max@verein.de')
  expect(added).not.toHaveBeenCalled()
})

it.each([
  ['mail_failed', 'Die Einladung konnte nicht verschickt werden. Versuch es später noch einmal.'],
  ['forbidden', 'Dafür fehlt dir die Berechtigung.'],
  ['invalid_input', 'Bitte prüfe deine Eingaben.'],
  ['network', 'Das hat nicht geklappt. Prüfe deine Verbindung und versuch es noch einmal.'],
])('erklärt eine gescheiterte Einladung: %s', async (reason, message) => {
  api.invitePerson.mockResolvedValue({ ok: false, reason })
  const user = await fill()
  await send(user)
  expect(await screen.findByRole('alert')).toHaveTextContent(message)
})

it('meldet, wenn das Anlegen ohne Zugang scheitert', async () => {
  api.addPersonWithoutAccess.mockRejectedValue(new Error('offline'))
  const user = await fill({ access: 'Ohne Zugang', email: '' })
  await send(user, 'Person anlegen')
  expect(await screen.findByRole('alert')).toHaveTextContent('Das hat nicht geklappt.')
})

it.each([
  [{ name: '' }, 'Name', 'Bitte gib einen Namen ein.'],
  [{ email: 'kein-at' }, 'E-Mail-Adresse', 'Bitte gib eine gültige E-Mail-Adresse ein.'],
])('weist ungültige Eingaben ab: %o', async (values, label, message) => {
  const user = await fill(values)
  await send(user)
  expect(screen.getByLabelText(label)).toHaveAccessibleDescription(message)
  expect(screen.getByLabelText(label)).toHaveFocus()
  expect(api.invitePerson).not.toHaveBeenCalled()
})
