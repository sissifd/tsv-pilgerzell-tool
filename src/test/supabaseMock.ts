import type { AuthChangeEvent, Session } from '@supabase/supabase-js'

type Listener = (event: AuthChangeEvent, session: Session | null) => void

export interface PersonRow {
  id: string
  full_name: string
  email: string | null
  access: string
}

export function createSupabaseMock() {
  let session: { user: { id: string } } | null = null
  let result: { data: PersonRow | null; error: Error | null } = { data: null, error: null }
  const maybeSingle = vi.fn(() => Promise.resolve(result))
  const eq = vi.fn(() => ({ maybeSingle }))

  return {
    eq,
    signedIn(row: PersonRow | null, error: Error | null = null) {
      session = { user: { id: 'user-1' } }
      result = { data: row, error }
    },
    reset() {
      session = null
      result = { data: null, error: null }
      vi.clearAllMocks()
    },
    client: {
      auth: {
        onAuthStateChange: (listener: Listener) => {
          queueMicrotask(() => listener('INITIAL_SESSION', session as Session | null))
          return { data: { subscription: { unsubscribe: () => {} } } }
        },
        signInWithOtp: vi.fn(),
        signOut: vi.fn(),
      },
      from: () => ({ select: () => ({ eq }) }),
    },
  }
}
