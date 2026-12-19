'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { BOOKING_FIELDS, BOOKING_STATUSES, type BookingTable } from '@/lib/bookings'

type Result = { success: boolean; error?: string }

const BLOCKED = 'The database did not allow this change. Run the 20261219000000_booking_admin_access.sql update in Supabase.'

async function admin(table: BookingTable) {
  if (!(table in BOOKING_FIELDS)) throw new Error('Unknown booking type.')
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  return data.user ? supabase : null
}

function done(error?: { message: string } | null, rows?: unknown[] | null): Result {
  if (error) return { success: false, error: /row-level|policy|check constraint/i.test(error.message) ? BLOCKED : error.message }
  if (!rows?.length) return { success: false, error: BLOCKED }
  revalidatePath('/admin', 'layout')
  return { success: true }
}

export async function saveBooking(table: BookingTable, id: string | null, values: Record<string, string>): Promise<Result> {
  const supabase = await admin(table)
  if (!supabase) return { success: false, error: 'You are signed out. Please sign in again.' }

  const row: Record<string, unknown> = {}
  for (const f of BOOKING_FIELDS[table]) {
    const raw = (values[f.name] ?? '').trim()
    if (f.required && !raw) return { success: false, error: `${f.label} is required.` }
    if (f.type === 'number') row[f.name] = raw ? Math.max(0, Math.round(Number(raw)) || 0) : 0
    else if (f.type === 'list') row[f.name] = raw ? raw.split(',').map((x) => x.trim()).filter(Boolean) : []
    else row[f.name] = raw || null
  }
  const status = values.status
  row.status = (BOOKING_STATUSES as readonly string[]).includes(status) ? status : 'pending'

  const res = id
    ? await supabase.from(table).update(row).eq('id', id).select('id')
    : await supabase.from(table).insert([row]).select('id')
  return done(res.error, res.data)
}

export async function setBookingStatus(table: BookingTable, id: string, status: string): Promise<Result> {
  const supabase = await admin(table)
  if (!supabase) return { success: false, error: 'You are signed out. Please sign in again.' }
  if (!(BOOKING_STATUSES as readonly string[]).includes(status)) return { success: false, error: 'Unknown status.' }
  const res = await supabase.from(table).update({ status }).eq('id', id).select('id')
  return done(res.error, res.data)
}

export async function deleteBooking(table: BookingTable, id: string): Promise<Result> {
  const supabase = await admin(table)
  if (!supabase) return { success: false, error: 'You are signed out. Please sign in again.' }
  const res = await supabase.from(table).delete().eq('id', id).select('id')
  return done(res.error, res.data)
}
