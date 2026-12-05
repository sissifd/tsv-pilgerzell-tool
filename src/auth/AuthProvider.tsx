import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { supabase } from '@/lib/supabase'
import type { AccessLevel, Person } from '@/lib/types'
import { Button } from '@/ui/button'
import { StatusPage } from './StatusPage'
import { AuthContext, type Auth } from './useAuth'

type PersonRow = { id: string; full_name: string; email: string | null; access: AccessLevel }

type Loaded = { userId: string; person: Person | null; failed: boolean }

async function loadPerson(userId: string): Promise<Loaded> {
  // the filter matters: row level security lets the Vorstand read every row
  const { data, error } = await supabase
    .from('people')
    .select('id, full_name, email, access')
    .eq('user_id', userId)
    .maybeSingle<PersonRow>()
  const person = data && { id: data.id, fullName: data.full_name, email: data.email, access: data.access }
  return { userId, person, failed: error !== null }
}

async function signOut() {
  const { error } = await supabase.auth.signOut({ scope: 'local' })
  if (error) throw error
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>()
  const [loaded, setLoaded] = useState<Loaded>()

  useEffect(() => {
    // no Supabase calls in here, the client holds a lock while it notifies
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUserId(session?.user.id ?? null))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!userId) return
    let current = true
    void loadPerson(userId).then((result) => {
      if (current) setLoaded(result)
    })
    return () => {
      current = false
    }
  }, [userId])

  const own = userId && loaded?.userId === userId ? loaded : undefined

  const auth = useMemo<Auth>(() => {
    const status = userId === null ? 'signed-out' : own ? 'signed-in' : 'loading'
    return { status, person: own?.person ?? null, signOut }
  }, [userId, own])

  if (own?.failed) {
    return (
      <StatusPage title="Deine Daten konnten nicht geladen werden" text="Prüfe deine Verbindung und versuch es noch einmal.">
        <Button onClick={() => window.location.reload()}>Erneut versuchen</Button>
      </StatusPage>
    )
  }

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>
}
