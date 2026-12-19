'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export type AnnouncementFormState = { error?: string; success?: string }

function readAnnouncement(formData: FormData) {
  const title = String(formData.get('title') ?? '').trim()
  const content = String(formData.get('content') ?? '').trim()
  const expiryDate = String(formData.get('expiry_date') ?? '').trim()

  if (title.length < 3 || title.length > 150) return { error: 'Title must be between 3 and 150 characters.' } as const
  if (content.length < 5 || content.length > 5000) return { error: 'Announcement must be between 5 and 5,000 characters.' } as const

  let expires_at: string | null = null
  if (expiryDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(expiryDate)) return { error: 'Choose a valid expiry date.' } as const
    const [year, month, day] = expiryDate.split('-').map(Number)
    const calendarDate = new Date(Date.UTC(year, month - 1, day))
    if (calendarDate.toISOString().slice(0, 10) !== expiryDate) return { error: 'Choose a valid expiry date.' } as const
    const parsed = new Date(`${expiryDate}T23:59:59+06:00`)
    expires_at = parsed.toISOString()
  }

  return { value: { title, content, expires_at } } as const
}

export async function createAnnouncement(_state: AnnouncementFormState, formData: FormData): Promise<AnnouncementFormState> {
  await requireRole('admin')
  const parsed = readAnnouncement(formData)
  if ('error' in parsed) return parsed

  const is_published = formData.get('is_published') === 'on'
  const supabase = await createClient()
  const { error } = await supabase.from('announcements').insert({
    ...parsed.value,
    is_published,
  })

  if (error) {
    console.error('Announcement creation failed:', error.message)
    return { error: 'Could not save the announcement. Please try again.' }
  }

  revalidatePath('/dashboard/announcements')
  revalidatePath('/student-portal')
  return { success: 'Announcement created successfully.' }
}

export async function updateAnnouncement(announcementId: number, _state: AnnouncementFormState, formData: FormData): Promise<AnnouncementFormState> {
  await requireRole('admin')
  if (!Number.isSafeInteger(announcementId) || announcementId <= 0) return { error: 'Invalid announcement.' }

  const parsed = readAnnouncement(formData)
  if ('error' in parsed) return parsed

  const supabase = await createClient()
  const { error } = await supabase.from('announcements').update(parsed.value).eq('announcement_id', announcementId)

  if (error) {
    console.error('Announcement update failed:', error.message)
    return { error: 'Could not update this announcement. Please try again.' }
  }

  revalidatePath('/dashboard/announcements')
  revalidatePath('/student-portal')
  return { success: 'Announcement updated successfully.' }
}

export async function setAnnouncementPublished(formData: FormData) {
  await requireRole('admin')
  const announcementId = Number(formData.get('announcement_id'))
  const isPublished = formData.get('is_published') === 'true'
  if (!Number.isSafeInteger(announcementId) || announcementId <= 0) throw new Error('Invalid announcement.')

  const supabase = await createClient()
  const { error } = await supabase.from('announcements').update({ is_published: isPublished }).eq('announcement_id', announcementId)
  if (error) {
    console.error('Announcement publish update failed:', error.message)
    throw new Error('Could not update announcement visibility.')
  }

  revalidatePath('/dashboard/announcements')
  revalidatePath('/student-portal')
}

export async function deleteAnnouncement(formData: FormData) {
  await requireRole('admin')
  const announcementId = Number(formData.get('announcement_id'))
  if (!Number.isSafeInteger(announcementId) || announcementId <= 0) throw new Error('Invalid announcement.')

  const supabase = await createClient()
  const { error } = await supabase.from('announcements').delete().eq('announcement_id', announcementId)
  if (error) {
    console.error('Announcement deletion failed:', error.message)
    throw new Error('Could not delete this announcement.')
  }

  revalidatePath('/dashboard/announcements')
  revalidatePath('/student-portal')
}
