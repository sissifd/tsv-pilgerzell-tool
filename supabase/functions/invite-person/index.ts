import { createClient } from 'npm:@supabase/supabase-js@2.119.0'
import { createHandler } from './handler.ts'

function env(name: string): string {
  const value = Deno.env.get(name)
  if (!value) throw new Error(`Umgebungsvariable ${name} fehlt`)
  return value
}

const url = env('SUPABASE_URL')
const anonKey = env('SUPABASE_ANON_KEY')
const serverOnly = { persistSession: false, autoRefreshToken: false }
const admin = createClient(url, env('SUPABASE_SERVICE_ROLE_KEY'), { auth: serverOnly })

Deno.serve(
  createHandler({
    redirectTo: new URL('/auth/callback', env('APP_URL')).href,

    async isVorstand(jwt) {
      const caller = createClient(url, anonKey, {
        auth: serverOnly,
        global: { headers: { Authorization: `Bearer ${jwt}` } },
      })
      const { data, error, status } = await caller.rpc('is_vorstand')
      if (status === 401 || status === 403) return false
      if (error) throw error
      return data === true
    },

    async insertPerson({ fullName, email, access }) {
      const { data, error } = await admin
        .from('people')
        .insert({ full_name: fullName, email, access })
        .select('id')
        .single<{ id: string }>()
      if (error?.code === '23505') return 'email_taken'
      if (error) throw error
      return data
    },

    // not inviteUserByEmail: its accounts stay unconfirmed, and with signup disabled such a person
    // gets no new link once the first one has expired
    async sendInvite(email, redirectTo) {
      const { error } = await admin.auth.admin.createUser({ email, email_confirm: true })
      if (error && error.code !== 'email_exists') throw error

      const visitor = createClient(url, anonKey, { auth: serverOnly })
      const { error: mailError } = await visitor.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false, emailRedirectTo: redirectTo },
      })
      if (mailError) throw mailError
    },

    async deletePerson(id) {
      const { error } = await admin.from('people').delete().eq('id', id)
      if (error) throw error
    },
  }),
)
