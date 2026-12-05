import { AuthApiError, AuthRetryableFetchError } from '@supabase/supabase-js'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { LoginPage } from './LoginPage'

const signInWithOtp = vi.hoisted(() => vi.fn())
vi.mock('@/lib/supabase', () => ({ supabase: { auth: { signInWithOtp } } }))
vi.mock('./useAuth', () => ({ useAuth: () => ({ status: 'signed-out', person: null }) }))

const neutral = 'Wenn diese Adresse freigeschaltet ist, kommt gleich eine Mail mit deinem Anmeldelink.'
const failed = 'Das hat nicht geklappt. Prüfe deine Verbindung und versuch es noch einmal.'
const invalid = 'Bitte gib eine gültige E-Mail-Adresse ein.'

beforeEach(() => {
  signInWithOtp.mockReset().mockResolvedValue({ error: null })
})

async function submit(value: string) {
  const user = userEvent.setup()
  render(<MemoryRouter><LoginPage /></MemoryRouter>)
  const field = screen.getByLabelText('E-Mail-Adresse')
  if (value) await user.type(field, value)
  await user.click(screen.getByRole('button', { name: 'Anmeldelink senden' }))
  return field
}

it('beschreibt das E-Mail-Feld für Browser und Tastatur', () => {
  render(<MemoryRouter><LoginPage /></MemoryRouter>)
  const field = screen.getByLabelText('E-Mail-Adresse')
  expect(field).toHaveAttribute('type', 'email')
  expect(field).toHaveAttribute('name', 'email')
  expect(field).toHaveAttribute('autocomplete', 'email')
  expect(field).toHaveAttribute('inputmode', 'email')
  expect(field).toHaveAttribute('spellcheck', 'false')
  expect(field).toHaveAttribute('placeholder', 'z. B. name@beispiel.de…')
})

it('fordert den Link ohne Kontoanlage für die getrimmte Adresse an', async () => {
  await submit('  max@verein.de ')
  expect(signInWithOtp).toHaveBeenCalledWith({
    email: 'max@verein.de',
    options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/auth/callback` },
  })
})

it('sperrt den Knopf während des Sendens', async () => {
  signInWithOtp.mockReturnValue(new Promise(() => {}))
  await submit('max@verein.de')
  expect(screen.getByRole('button', { name: 'Wird gesendet…' })).toBeDisabled()
})

it.each([
  ['Erfolg', null],
  ['unbekannte Adresse', new AuthApiError('Signups not allowed for otp', 422, 'otp_disabled')],
  ['abgeschaltete Registrierung', new AuthApiError('Signups not allowed for this instance', 422, 'signup_disabled')],
  ['Mail-Limit eines Kontos', new AuthApiError('rate limit', 429, 'over_email_send_rate_limit')],
])('zeigt dieselbe Meldung bei: %s', async (_label, error) => {
  signInWithOtp.mockResolvedValue({ error })
  await submit('max@verein.de')
  expect(await screen.findByText(neutral)).toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent(neutral)
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it.each([
  ['Netzwerkfehler', new AuthRetryableFetchError('Failed to fetch', 0)],
  ['Serverfehler', new AuthApiError('Error sending magic link email', 500, 'unexpected_failure')],
])('meldet einen Fehlschlag bei: %s', async (_label, error) => {
  signInWithOtp.mockResolvedValue({ error })
  await submit('max@verein.de')
  expect(await screen.findByRole('alert')).toHaveTextContent(failed)
  expect(screen.getByRole('status')).toBeEmptyDOMElement()
  expect(screen.getByRole('button', { name: 'Anmeldelink senden' })).toBeEnabled()
})

it.each(['', 'kein-at', 'max@verein'])('weist die Eingabe "%s" ab, ohne etwas zu senden', async (value) => {
  const field = await submit(value)
  expect(field).toHaveAccessibleDescription(invalid)
  expect(field).toHaveAttribute('aria-invalid', 'true')
  expect(field).toHaveFocus()
  expect(signInWithOtp).not.toHaveBeenCalled()
})
