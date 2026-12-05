import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/auth/useAuth'
import { messages } from '@/lib/messages'
import type { AccessLevel, Person } from '@/lib/types'
import { Avatar } from '@/ui/Avatar'
import { Button } from '@/ui/button'
import { Panel } from '@/ui/Panel'
import { accessLevels } from './accessLevels'
import { InviteForm } from './InviteForm'
import { changeAccess, listPeople, removePerson, type ChangeResult } from './peopleApi'
import { RemoveButton } from './RemoveButton'

const failures: Record<Extract<ChangeResult, { ok: false }>['reason'], string> = {
  last_vorstand: 'Mindestens eine Person muss im Vorstand bleiben.',
  email_required: 'Für diesen Zugang braucht die Person eine E-Mail-Adresse. Entferne sie und lade sie neu ein.',
  network: messages.network,
}

export function PeoplePage() {
  const { person: self } = useAuth()
  const [people, setPeople] = useState<Person[]>()
  const [loadFailed, setLoadFailed] = useState(false)
  const [changeError, setChangeError] = useState('')

  const load = useCallback(
    () =>
      listPeople().then(
        (list) => {
          setPeople(list)
          setLoadFailed(false)
        },
        () => setLoadFailed(true),
      ),
    [],
  )

  useEffect(() => {
    void load()
  }, [load])

  async function apply(id: string, change: Promise<ChangeResult>) {
    setChangeError('')
    const result = await change
    if (!result.ok) return setChangeError(failures[result.reason])
    // a change to oneself changes what this session may see, so the person is loaded afresh
    if (id === self?.id) return window.location.reload()
    await load()
  }

  return (
    <>
      <h1 className="font-display text-[32px] font-semibold text-heading">Personen</h1>
      <div className="flex flex-wrap items-start gap-5">
        <div className="flex min-w-0 flex-[3_1_min(420px,100%)] flex-col gap-5">
          {changeError && <p role="alert" className="rounded-inner bg-accent-tint p-3.5 text-sm text-accent-text">{changeError}</p>}
          {loadFailed && (
            <Panel className="flex flex-col items-start gap-3">
              <p role="alert">Die Personen konnten nicht geladen werden.</p>
              <Button onClick={() => void load()}>Erneut versuchen</Button>
            </Panel>
          )}
          {!people && !loadFailed && <p className="text-muted">Wird geladen…</p>}
          {accessLevels.map((level) => {
            const members = people?.filter((person) => person.access === level.value) ?? []
            if (members.length === 0) return null
            const headingId = `access-${level.value}`
            return (
              <section key={level.value} aria-labelledby={headingId}>
                <Panel className="flex flex-col">
                  <h2 id={headingId} className="mb-2 font-display text-xl font-semibold text-heading">{level.label}</h2>
                  <ul>
                    {members.map((person) => (
                      <li key={person.id} className="flex flex-wrap items-center gap-3 border-t border-line-soft py-2.5">
                        <Avatar name={person.fullName} />
                        <span className="flex min-w-0 flex-[1_1_140px] flex-col">
                          <span className="break-words font-medium">{person.fullName}</span>
                          <span className="break-all text-[13px] text-muted">{person.email ?? 'Keine E-Mail-Adresse'}</span>
                        </span>
                        <select
                          aria-label={`Zugang von ${person.fullName}`}
                          value={person.access}
                          onChange={(event) => void apply(person.id, changeAccess(person.id, event.target.value as AccessLevel))}
                          className="min-h-11 rounded-field border border-line-strong px-3 text-sm"
                        >
                          {accessLevels.map((option) => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </select>
                        <RemoveButton name={person.fullName} onConfirm={() => void apply(person.id, removePerson(person.id))} />
                      </li>
                    ))}
                  </ul>
                </Panel>
              </section>
            )
          })}
        </div>
        <div className="flex-[2_1_min(300px,100%)]">
          <InviteForm onAdded={() => void load()} />
        </div>
      </div>
    </>
  )
}
