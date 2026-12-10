'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function deleteUpdateOffer(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('latest_updates_offers').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/', 'layout')
  revalidatePath('/admin/updates-offers')
  revalidatePath('/')
  return { success: true }
}

export async function togglePublish(id: string, is_published: boolean) {
  const supabase = await createClient()
  const { error } = await supabase.from('latest_updates_offers').update({ is_published }).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/', 'layout')
  revalidatePath('/admin/updates-offers')
  revalidatePath('/')
  return { success: true }
}

export async function saveUpdateOffer(formData: FormData) {
  const supabase = await createClient()

  const id = formData.get('id') as string

  const data0 = { type: formData.get('type') as string }
  const data = {
    type: data0.type,
    title: formData.get('title') as string,
    description: formData.get('description') as string,
    badge_text: formData.get('badge_text') as string,
    date: formData.get('date') as string,
    image_url: formData.get('image_url') as string,
    link_text: formData.get('link_text') as string,
    href: data0.type === 'Offer' ? '' : ((formData.get('href') as string) || ''),
    is_published: formData.get('is_published') === 'true',
  }
  // news pages: slug, article and SEO text (these columns come from the 20261210 migration)
  const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  const news = data.type === 'News'
    ? {
        slug: slugify(((formData.get('slug') as string) || '').trim() || data.title),
        content: (formData.get('content') as string) || null,
        meta_description: ((formData.get('meta_description') as string) || '').trim() || null,
      }
    : { slug: null, content: null, meta_description: null }

  const write = (row: any) =>
    id === 'new' ? supabase.from('latest_updates_offers').insert([row]) : supabase.from('latest_updates_offers').update(row).eq('id', id)
  let res = await write({ ...data, ...news })
  // columns not created yet: save the basics so nothing is lost
  if (res.error && /slug|content|meta_description|schema cache|column/i.test(res.error.message)) {
    res = await write(data)
    if (!res.error && data.type === 'News') return { error: 'Saved, but the article page needs the 20261210000000_ordering_news.sql update in Supabase.' }
  }
  if (res.error) return { error: res.error.code === '23505' ? 'Another news item already uses this slug.' : res.error.message }

  revalidatePath('/', 'layout')
  revalidatePath('/admin/updates-offers')
  revalidatePath('/')
  return { success: true }
}
