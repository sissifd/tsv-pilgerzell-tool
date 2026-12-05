import { createContext, useContext } from 'react'
import type { Person } from '@/lib/types'

export type Auth = {
  status: 'loading' | 'signed-out' | 'signed-in'
  person: Person | null
  signOut(): Promise<void>
}

export const AuthContext = createContext<Auth | null>(null)

export function useAuth(): Auth {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth braucht den AuthProvider')
  return auth
}
