import { useRef, useState, type FormEvent } from 'react'
import { isEmail } from '@/lib/email'
import { messages } from '@/lib/messages'
import type { AccessLevel } from '@/lib/types'
import { Cta } from '@/ui/Cta'
import { Input } from '@/ui/input'
import { Label } from '@/ui/label'
import { Panel } from '@/ui/Panel'
import { accessLevels } from './accessLevels'
import { addPersonWithoutAccess, invitePerson, type InviteResult } from './peopleApi'

const failures: Record<Extract<InviteResult, { ok: false }>['reason'], string> = {
  email_taken: 'Diese E-Mail-Adresse ist schon vergeben.',
  invalid_input: 'Bitte prüfe deine Eingaben.',
  forbidden: 'Dafür fehlt dir die Berechtigung.',
  mail_failed: 'Die Einladung konnte nicht verschickt werden. Versuch es später noch einmal.',
  network: messages.network,
}

type Errors = { name?: string; email?: string; form?: string }

export function InviteForm({ onAdded }: { onAdded: () => void }) {
  const nameField = useRef<HTMLInputElement>(null)
  const emailField = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [access, setAccess] = useState<AccessLevel>('mitwirkende')
  const [errors, setErrors] = useState<Errors>({})
  const [success, setSuccess] = useState('')
  const [sending, setSending] = useState(false)
  const invited = access !== 'ohne_zugang'

  function reject(next: Errors) {
    setErrors(next)
    if (next.name) nameField.current?.focus()
    else if (next.email) emailField.current?.focus()
  }

  async function save(fullName: string, address: string): Promise<Errors | null> {
    if (access === 'ohne_zugang') {
      try {
        await addPersonWithoutAccess(fullName)
        return null
      } catch {
        return { form: messages.network }
      }
    }
    const result = await invitePerson({ fullName, email: address, access })
    if (result.ok) return null
    return result.reason === 'email_taken' ? { email: failures.email_taken } : { form: failures[result.reason] }
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const fullName = name.trim()
    const address = email.trim()
    setSuccess('')
    const invalid: Errors = {
      name: fullName ? undefined : 'Bitte gib einen Namen ein.',
      email: invited && !isEmail(address) ? messages.invalidEmail : undefined,
    }
    if (invalid.name || invalid.email) return reject(invalid)

    setErrors({})
    setSending(true)
    const failed = await save(fullName, address)
    setSending(false)
    if (failed) return reject(failed)

    setName('')
    setEmail('')
    setSuccess(invited ? `Einladung an ${fullName} ist unterwegs.` : `${fullName} ist angelegt.`)
    onAdded()
  }

  return (
    <Panel className="p-5">
      <form noValidate aria-labelledby="invite-heading" onSubmit={(event) => void submit(event)} className="flex flex-col items-start gap-4">
        <h2 id="invite-heading" className="font-display text-xl font-semibold text-heading">Person einladen</h2>
        <div className="flex w-full flex-col gap-1.5">
          <Label htmlFor="person-name">Name</Label>
          <Input
            ref={nameField}
            id="person-name"
            name="name"
            autoComplete="off"
            placeholder="Vor- und Nachname…"
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'person-name-error' : undefined}
          />
          {errors.name && <p id="person-name-error" className="text-sm text-accent-text">{errors.name}</p>}
        </div>
        {invited && (
          <div className="flex w-full flex-col gap-1.5">
            <Label htmlFor="person-email">E-Mail-Adresse</Label>
            <Input
              ref={emailField}
              id="person-email"
              name="email"
              type="email"
              autoComplete="off"
              inputMode="email"
              spellCheck={false}
              placeholder="z. B. name@beispiel.de…"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'person-email-error' : undefined}
            />
            {errors.email && <p id="person-email-error" className="text-sm text-accent-text">{errors.email}</p>}
          </div>
        )}
        <fieldset className="flex w-full flex-col gap-2">
          <legend className="mb-2 text-sm font-medium text-heading">Zugangsart</legend>
          {accessLevels.map((level) => (
            <label key={level.value} className="flex cursor-pointer items-start gap-2.5 rounded-field border border-line-strong p-3 has-checked:border-accent has-checked:bg-accent-wash">
              <input type="radio" name="access" value={level.value} checked={access === level.value} onChange={() => setAccess(level.value)} className="m-0 size-5 flex-none accent-accent" />
              <span className="flex flex-col">
                <span className="font-medium">{level.label}</span>
                <span className="text-[13px] text-muted">{level.hint}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <Cta icon="arrow" type="submit" disabled={sending}>
          {sending ? 'Wird gespeichert…' : invited ? 'Einladung senden' : 'Person anlegen'}
        </Cta>
        <div role="status" className="w-full rounded-inner text-sm text-ok-deep not-empty:bg-ok-tint not-empty:p-3.5">{success}</div>
        {errors.form && <p role="alert" className="text-sm text-accent-text">{errors.form}</p>}
      </form>
    </Panel>
  )
}
