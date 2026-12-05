import { isAuthApiError, type AuthError } from '@supabase/supabase-js'
import { useRef, useState, type FormEvent } from 'react'
import { Navigate } from 'react-router'
import { SkipLink } from '@/layout/SkipLink'
import { supabase } from '@/lib/supabase'
import { Cta } from '@/ui/Cta'
import { Input } from '@/ui/input'
import { Label } from '@/ui/label'
import { useAuth } from './useAuth'

// these answers only differ between known and unknown addresses, so showing them would reveal who has access
const silentCodes = new Set(['otp_disabled', 'signup_disabled', 'over_email_send_rate_limit'])

function isFailure(error: AuthError | null) {
  return error !== null && !(isAuthApiError(error) && silentCodes.has(error.code ?? ''))
}

const messages = {
  sent: 'Wenn diese Adresse freigeschaltet ist, kommt gleich eine Mail mit deinem Anmeldelink.',
  failed: 'Das hat nicht geklappt. Prüfe deine Verbindung und versuch es noch einmal.',
  invalid: 'Bitte gib eine gültige E-Mail-Adresse ein.',
}

export function LoginPage() {
  const { status } = useAuth()
  const field = useRef<HTMLInputElement>(null)
  const [state, setState] = useState<'idle' | 'invalid' | 'sending' | 'sent' | 'failed'>('idle')

  if (status === 'signed-in') return <Navigate to="/" replace />

  async function send(event: FormEvent) {
    event.preventDefault()
    const email = field.current?.value.trim() ?? ''
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState('invalid')
      field.current?.focus()
      return
    }
    setState('sending')
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/auth/callback` },
    })
    setState(isFailure(error) ? 'failed' : 'sent')
  }

  return (
    <div className="flex min-h-dvh flex-wrap">
      <SkipLink />
      <section className="box-border flex flex-[1_1_420px] flex-col justify-between gap-12 bg-navy p-[clamp(32px,6vw,80px)] text-on-dark">
        <div className="flex items-center gap-3.5">
          <span aria-hidden="true" className="flex size-12 items-center justify-center rounded-inner bg-accent font-display text-[22px] font-semibold">P</span>
          <span translate="no" className="text-[17px] font-semibold">TSV Pilgerzell</span>
        </div>
        <div className="flex max-w-[30rem] flex-col gap-4">
          <h1 className="font-display text-[clamp(36px,4vw,52px)] font-semibold leading-tight">Vereins-Planner für den Vorstand</h1>
          <p className="text-[17px] leading-relaxed text-on-navy-muted">Sitzungen, Aufgaben, Events, Spieltage und Einkäufe an einem Ort.</p>
        </div>
        <p className="text-[13px] text-on-navy-muted">Seit 1912 gemeinsam in Bewegung</p>
      </section>

      <main id="inhalt" tabIndex={-1} className="flex flex-[1_1_420px] items-center justify-center px-6 py-10">
        <form noValidate onSubmit={(event) => void send(event)} className="flex w-full max-w-[400px] flex-col items-start gap-5">
          <div className="flex flex-col gap-2">
            <h2 className="font-display text-[28px] font-semibold text-heading">Anmelden</h2>
            <p className="text-[15px] leading-relaxed text-muted">Gib deine E-Mail-Adresse ein. Wir schicken dir einen Link, mit dem du dich ohne Passwort anmeldest.</p>
          </div>
          <div className="flex w-full flex-col gap-1.5">
            <Label htmlFor="email">E-Mail-Adresse</Label>
            <Input
              ref={field}
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              spellCheck={false}
              placeholder="z. B. name@beispiel.de…"
              aria-invalid={state === 'invalid'}
              aria-describedby={state === 'invalid' ? 'email-error' : undefined}
              className="min-h-12"
            />
            {state === 'invalid' && <p id="email-error" className="text-sm text-accent-text">{messages.invalid}</p>}
          </div>
          <Cta icon="arrow" type="submit" disabled={state === 'sending'}>
            {state === 'sending' ? 'Wird gesendet…' : 'Anmeldelink senden'}
          </Cta>
          <div role="status" className="w-full rounded-inner text-sm leading-normal text-ink-2 not-empty:bg-surface not-empty:p-3.5 not-empty:shadow-bezel-sm">
            {state === 'sent' && messages.sent}
          </div>
          {state === 'failed' && <p role="alert" className="text-sm text-accent-text">{messages.failed}</p>}
          <p className="text-[13px] text-muted">Noch keinen Zugang? Ein Vorstandsmitglied kann dich einladen.</p>
        </form>
      </main>
    </div>
  )
}
