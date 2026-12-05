import { FunctionsHttpError } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import type { AccessLevel, Person } from '@/lib/types'
import { accessLevels } from './accessLevels'

export type InviteResult = { ok: true } | { ok: false; reason: 'email_taken' | 'invalid_input' | 'forbidden' | 'mail_failed' | 'network' }

export type ChangeResult = { ok: true } | { ok: false; reason: 'last_vorstand' | 'email_required' | 'network' }

export type Invitation = { fullName: string; email: string; access: Exclude<AccessLevel, 'ohne_zugang'> }

type PersonRow = { id: string; full_name: string; email: string | null; access: AccessLevel }

const columns = 'id, full_name, email, access'

function toPerson({ id, full_name, email, access }: PersonRow): Person {
  return { id, fullName: full_name, email, access }
}

const rank = (access: AccessLevel) => accessLevels.findIndex((level) => level.value === access)

export async function listPeople(): Promise<Person[]> {
  const { data, error } = await supabase.from('people').select(columns)
  if (error) throw error
  return (data as PersonRow[])
    .map(toPerson)
    .sort((a, b) => rank(a.access) - rank(b.access) || a.fullName.localeCompare(b.fullName, 'de'))
}

export async function addPersonWithoutAccess(fullName: string): Promise<Person> {
  const { data, error } = await supabase.from('people').insert({ full_name: fullName, access: 'ohne_zugang' }).select(columns).single()
  if (error) throw error
  return toPerson(data as PersonRow)
}

const inviteFailures: Partial<Record<number, Extract<InviteResult, { ok: false }>['reason']>> = {
  400: 'invalid_input',
  403: 'forbidden',
  409: 'email_taken',
  502: 'mail_failed',
}

export async function invitePerson(input: Invitation): Promise<InviteResult> {
  const { error } = await supabase.functions.invoke('invite-person', { body: input })
  if (!error) return { ok: true }
  const status = error instanceof FunctionsHttpError ? (error.context as Response).status : 0
  return { ok: false, reason: inviteFailures[status] ?? 'network' }
}

function toChangeResult({ data, error }: { data: unknown[] | null; error: { code: string } | null }): ChangeResult {
  if (error?.code === 'P0001') return { ok: false, reason: 'last_vorstand' }
  if (error?.code === '23514') return { ok: false, reason: 'email_required' }
  // row level security answers a forbidden change with zero rows instead of an error
  return !error && data?.length ? { ok: true } : { ok: false, reason: 'network' }
}

export async function changeAccess(id: string, access: AccessLevel): Promise<ChangeResult> {
  return toChangeResult(await supabase.from('people').update({ access }).eq('id', id).select('id'))
}

export async function removePerson(id: string): Promise<ChangeResult> {
  return toChangeResult(await supabase.from('people').delete().eq('id', id).select('id'))
}
