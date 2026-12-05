import { FunctionsFetchError, FunctionsHttpError } from '@supabase/supabase-js'
import { addPersonWithoutAccess, changeAccess, invitePerson, listPeople, removePerson } from './peopleApi'

const db = vi.hoisted(() => ({ result: { data: null as unknown, error: null as { code: string } | null }, calls: [] as unknown[][], invoke: vi.fn() }))

vi.mock('@/lib/supabase', () => {
  const query: Record<string, unknown> = { then: (done: (value: unknown) => unknown) => Promise.resolve(db.result).then(done) }
  for (const method of ['select', 'insert', 'update', 'delete', 'eq', 'single']) {
    query[method] = (...args: unknown[]) => {
      db.calls.push([method, ...args])
      return query
    }
  }
  return { supabase: { from: () => query, functions: { invoke: db.invoke } } }
})

const row = (full_name: string, access: string) => ({ id: full_name, full_name, email: null, access })
const input = { fullName: 'Max Muster', email: 'max@verein.de', access: 'aufgaben' } as const

beforeEach(() => {
  db.result = { data: null, error: null }
  db.calls = []
  db.invoke.mockReset()
})

it('sortiert nach Zugangsart und dann nach deutschem Alphabet', async () => {
  db.result.data = [row('Zoe', 'ohne_zugang'), row('Zora', 'vorstand'), row('Ben', 'aufgaben'), row('Änne', 'vorstand'), row('Mia', 'mitwirkende')]
  expect((await listPeople()).map((person) => person.fullName)).toEqual(['Änne', 'Zora', 'Mia', 'Ben', 'Zoe'])
})

it('reicht einen Ladefehler weiter', async () => {
  db.result.error = { code: 'PGRST000' }
  await expect(listPeople()).rejects.toBeTruthy()
})

it('legt Personen ohne Zugang direkt an', async () => {
  db.result.data = row('Max Muster', 'ohne_zugang')
  expect(await addPersonWithoutAccess('Max Muster')).toEqual({ id: 'Max Muster', fullName: 'Max Muster', email: null, access: 'ohne_zugang' })
  expect(db.calls).toContainEqual(['insert', { full_name: 'Max Muster', access: 'ohne_zugang' }])
})

it('lädt über die Edge Function ein', async () => {
  db.invoke.mockResolvedValue({ data: { personId: 'p1' }, error: null })
  expect(await invitePerson(input)).toEqual({ ok: true })
  expect(db.invoke).toHaveBeenCalledWith('invite-person', { body: input })
})

it.each([
  [400, 'invalid_input'],
  [403, 'forbidden'],
  [409, 'email_taken'],
  [502, 'mail_failed'],
  [500, 'network'],
])('übersetzt HTTP %i der Funktion in %s', async (status, reason) => {
  db.invoke.mockResolvedValue({ data: null, error: new FunctionsHttpError(new Response(null, { status })) })
  expect(await invitePerson(input)).toEqual({ ok: false, reason })
})

it('meldet eine fehlende Verbindung', async () => {
  db.invoke.mockResolvedValue({ data: null, error: new FunctionsFetchError(new Error('offline')) })
  expect(await invitePerson(input)).toEqual({ ok: false, reason: 'network' })
})

describe.each([
  ['changeAccess', () => changeAccess('p1', 'aufgaben')],
  ['removePerson', () => removePerson('p1')],
])('%s', (_name, run) => {
  it('gelingt, wenn eine Zeile betroffen ist', async () => {
    db.result.data = [{ id: 'p1' }]
    expect(await run()).toEqual({ ok: true })
    expect(db.calls).toContainEqual(['eq', 'id', 'p1'])
  })

  it.each([
    ['P0001', 'last_vorstand'],
    ['23514', 'email_required'],
    ['PGRST000', 'network'],
  ])('übersetzt %s in %s', async (code, reason) => {
    db.result.error = { code }
    expect(await run()).toEqual({ ok: false, reason })
  })

  it('meldet einen Fehlschlag, wenn keine Zeile betroffen ist', async () => {
    db.result.data = []
    expect(await run()).toEqual({ ok: false, reason: 'network' })
  })
})
