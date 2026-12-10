'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

// only these listings can be reordered this way
const TABLES = new Set(['top_destinations', 'places_to_visit', 'hill_station_escapes', 'travel_guides', 'upcoming_events', 'latest_updates_offers', 'faqs', 'travels'])

export async function reorderRows(table: string, ids: string[]): Promise<{ success: boolean; error?: string }> {
  if (!TABLES.has(table)) return { success: false, error: 'This list cannot be reordered.' }
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) return { success: false, error: 'You are signed out. Please sign in again.' }
  for (let i = 0; i < ids.length; i++) {
    const { error } = await supabase.from(table).update({ display_order: i + 1 }).eq('id', ids[i])
    if (error) {
      return { success: false, error: /display_order|column/i.test(error.message) ? 'Run the 20261210000000_ordering_news.sql update in Supabase first.' : error.message }
    }
  }
  revalidatePath('/', 'layout')
  return { success: true }
}
