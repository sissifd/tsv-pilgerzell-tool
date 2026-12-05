import { createClient } from '@supabase/supabase-js'

function required(name: 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_ANON_KEY'): string {
  const value: unknown = import.meta.env[name]
  if (typeof value !== 'string' || !value) {
    throw new Error(`Umgebungsvariable ${name} fehlt. Lege sie in .env.local an, Vorlage ist .env.example.`)
  }
  return value
}

export const supabase = createClient(required('VITE_SUPABASE_URL'), required('VITE_SUPABASE_ANON_KEY'))
