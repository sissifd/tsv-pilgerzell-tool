import { deepStrictEqual as equal, ok } from 'node:assert/strict'
import { createHandler, type Dependencies, type NewPerson } from './handler.ts'

const redirectTo = 'https://planner.example.test/auth/callback'
const valid = { fullName: 'Max Muster', email: 'max@verein.de', access: 'mitwirkende' }

function setup(overrides: Partial<Dependencies> = {}) {
  const calls = {
    inserted: [] as NewPerson[],
    invited: [] as [string, string][],
    deleted: [] as string[],
  }
  const handler = createHandler({
    isVorstand: () => Promise.resolve(true),
    insertPerson: (person) => {
      calls.inserted.push(person)
      return Promise.resolve({ id: 'person-1' })
    },
    sendInvite: (email, target) => {
      calls.invited.push([email, target])
      return Promise.resolve()
    },
    deletePerson: (id) => {
      calls.deleted.push(id)
      return Promise.resolve()
    },
    redirectTo,
    ...overrides,
  })
  return { handler, calls }
}

function post(body: unknown, headers: Record<string, string> = { Authorization: 'Bearer jwt' }) {
  return new Request('https://api.example.test/invite-person', {
    method: 'POST',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

async function logged(run: () => Promise<void>) {
  const lines: string[] = []
  const original = console.error
  console.error = (...args: unknown[]) => void lines.push(args.map(String).join(' '))
  try {
    await run()
  } finally {
    console.error = original
  }
  return lines.join('\n')
}

Deno.test('Wer nicht im Vorstand ist, bekommt 403 und legt niemanden an', async () => {
  const { handler, calls } = setup({ isVorstand: () => Promise.resolve(false) })
  const response = await handler(post(valid))
  equal(response.status, 403)
  equal(await response.json(), { error: 'forbidden' })
  equal(calls.inserted, [])
})

Deno.test('Ohne Bearer-Token gibt es 403, ohne die Rechte zu prüfen', async () => {
  let asked = false
  const { handler } = setup({
    isVorstand: () => {
      asked = true
      return Promise.resolve(true)
    },
  })
  equal((await handler(post(valid, {}))).status, 403)
  equal(asked, false)
})

Deno.test('Das Token wird ohne das Wort Bearer geprüft', async () => {
  const seen: string[] = []
  const { handler } = setup({
    isVorstand: (jwt) => {
      seen.push(jwt)
      return Promise.resolve(true)
    },
  })
  await handler(post(valid))
  equal(seen, ['jwt'])
})

Deno.test('Einladung normalisiert Name und E-Mail und antwortet mit 201', async () => {
  const { handler, calls } = setup()
  const response = await handler(post({ ...valid, fullName: '  Max Muster ', email: '  Max@Verein.DE ' }))
  equal(response.status, 201)
  equal(await response.json(), { personId: 'person-1' })
  equal(calls.inserted, [{ fullName: 'Max Muster', email: 'max@verein.de', access: 'mitwirkende' }])
  equal(calls.invited, [['max@verein.de', redirectTo]])
})

for (const [label, body, fields] of [
  ['Zugang ohne_zugang', { ...valid, access: 'ohne_zugang' }, ['access']],
  ['leerer Name', { ...valid, fullName: '   ' }, ['fullName']],
  ['Name über 120 Zeichen', { ...valid, fullName: 'a'.repeat(121) }, ['fullName']],
  ['E-Mail ohne @', { ...valid, email: 'kein-at' }, ['email']],
  ['leeres Objekt', {}, ['fullName', 'email', 'access']],
  ['JSON null', 'null', ['fullName', 'email', 'access']],
  ['kaputtes JSON', '{', ['fullName', 'email', 'access']],
] as const) {
  Deno.test(`Ungültige Eingabe (${label}) gibt 400`, async () => {
    const { handler, calls } = setup()
    const response = await handler(post(body))
    equal(response.status, 400)
    equal(await response.json(), { error: 'invalid_input', fields })
    equal(calls.inserted, [])
  })
}

Deno.test('Vergebene E-Mail gibt 409 und verschickt nichts', async () => {
  const { handler, calls } = setup({ insertPerson: () => Promise.resolve('email_taken') })
  const response = await handler(post(valid))
  equal(response.status, 409)
  equal(await response.json(), { error: 'email_taken' })
  equal(calls.invited, [])
})

Deno.test('Scheitert die Mail, wird die Person zurückgenommen und nichts Persönliches geloggt', async () => {
  const { handler, calls } = setup({
    sendInvite: () => Promise.reject(new Error('SMTP rejected max@verein.de')),
  })
  const log = await logged(async () => {
    const response = await handler(post(valid))
    equal(response.status, 502)
    equal(await response.json(), { error: 'mail_failed' })
  })
  equal(calls.deleted, ['person-1'])
  ok(log.includes('person-1'))
  ok(!log.includes('max@verein.de'))
})

Deno.test('Scheitert auch das Zurücknehmen, bleibt es bei 502 und die Person-ID steht im Log', async () => {
  const { handler } = setup({
    sendInvite: () => Promise.reject(new Error('SMTP down')),
    deletePerson: () => Promise.reject(new Error('database down')),
  })
  const log = await logged(async () => {
    equal((await handler(post(valid))).status, 502)
  })
  ok(log.includes('person-1 nicht zurückgenommen'))
})

Deno.test('Datenbankfehler gibt 500, ohne die Meldung zu loggen', async () => {
  const { handler } = setup({
    insertPerson: () => Promise.reject(new Error('Key (email)=(max@verein.de)')),
  })
  const log = await logged(async () => {
    const response = await handler(post(valid))
    equal(response.status, 500)
    equal(await response.json(), { error: 'internal' })
  })
  ok(!log.includes('max@verein.de'))
})

Deno.test('Der Browser darf vorab anfragen (CORS)', async () => {
  const { handler } = setup()
  const preflight = await handler(new Request('https://api.example.test/invite-person', { method: 'OPTIONS' }))
  equal(preflight.status, 204)
  equal(preflight.headers.get('Access-Control-Allow-Origin'), '*')
  equal(preflight.headers.get('Access-Control-Allow-Headers'), 'authorization, apikey, content-type, x-client-info')
  equal((await handler(post(valid))).headers.get('Access-Control-Allow-Origin'), '*')
})

Deno.test('Andere Methoden als POST gibt 405', async () => {
  const { handler, calls } = setup()
  const response = await handler(new Request('https://api.example.test/invite-person'))
  equal(response.status, 405)
  equal(calls.inserted, [])
})
