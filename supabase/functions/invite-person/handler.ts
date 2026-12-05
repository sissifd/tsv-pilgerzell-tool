const invitableAccess = ['vorstand', 'mitwirkende', 'aufgaben'] as const

type InvitableAccess = (typeof invitableAccess)[number]

export interface NewPerson {
  fullName: string
  email: string
  access: InvitableAccess
}

export interface Dependencies {
  isVorstand(jwt: string): Promise<boolean>
  insertPerson(person: NewPerson): Promise<{ id: string } | 'email_taken'>
  sendInvite(email: string, redirectTo: string): Promise<void>
  deletePerson(id: string): Promise<void>
  redirectTo: string
}

// the app calls from another origin; access is decided by the bearer token alone, never by cookies
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function reply(status: number, body: object): Response {
  return Response.json(body, { status, headers: corsHeaders })
}

function isInvitableAccess(value: unknown): value is InvitableAccess {
  return invitableAccess.some((access) => access === value)
}

function parsePerson(body: unknown): NewPerson | { fields: string[] } {
  const input: Partial<Record<keyof NewPerson, unknown>> = typeof body === 'object' && body !== null ? body : {}
  const fullName = typeof input.fullName === 'string' ? input.fullName.trim() : ''
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  const { access } = input

  const fields: string[] = []
  if (fullName.length < 1 || fullName.length > 120) fields.push('fullName')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fields.push('email')
  if (!isInvitableAccess(access)) {
    return { fields: [...fields, 'access'] }
  }
  return fields.length > 0 ? { fields } : { fullName, email, access }
}

export function createHandler(deps: Dependencies): (req: Request) => Promise<Response> {
  async function invite(req: Request): Promise<Response> {
    const jwt = req.headers.get('Authorization')?.match(/^Bearer (.+)$/)?.[1]
    if (!jwt || !(await deps.isVorstand(jwt))) return reply(403, { error: 'forbidden' })

    const person = parsePerson(await req.json().catch(() => null))
    if ('fields' in person) return reply(400, { error: 'invalid_input', fields: person.fields })

    const created = await deps.insertPerson(person)
    if (created === 'email_taken') return reply(409, { error: 'email_taken' })

    try {
      await deps.sendInvite(person.email, deps.redirectTo)
    } catch {
      console.error(`invite-person: 502, Mail für Person ${created.id} nicht verschickt`)
      await deps.deletePerson(created.id).catch(() => {
        console.error(`invite-person: Person ${created.id} nicht zurückgenommen`)
      })
      return reply(502, { error: 'mail_failed' })
    }
    return reply(201, { personId: created.id })
  }

  return async (req) => {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders })
    if (req.method !== 'POST') return reply(405, { error: 'method_not_allowed' })
    try {
      return await invite(req)
    } catch {
      // the cause is left out because database and auth messages can quote the address
      console.error('invite-person: 500')
      return reply(500, { error: 'internal' })
    }
  }
}
