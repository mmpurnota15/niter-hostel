'use client'

import { useActionState } from 'react'
import { createAnnouncement, updateAnnouncement, type AnnouncementFormState } from './actions'

type AnnouncementValues = {
  announcement_id?: number
  title?: string
  content?: string
  expiry_date?: string
  is_published?: boolean
}

export function AnnouncementForm({ announcement, compact = false }: { announcement?: AnnouncementValues; compact?: boolean }) {
  const initialState: AnnouncementFormState = {}
  const action = announcement?.announcement_id
    ? updateAnnouncement.bind(null, announcement.announcement_id)
    : createAnnouncement
  const [state, formAction, pending] = useActionState(action, initialState)

  return (
    <form action={formAction} className="space-y-5 rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
      <div className="space-y-2">
        <label htmlFor={`announcement-title-${announcement?.announcement_id ?? 'new'}`} className="text-sm font-medium">Title</label>
        <input id={`announcement-title-${announcement?.announcement_id ?? 'new'}`} name="title" required minLength={3} maxLength={150} defaultValue={announcement?.title ?? ''} placeholder="e.g. Monthly meal payment deadline" className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring" />
      </div>
      <div className="space-y-2">
        <label htmlFor={`announcement-content-${announcement?.announcement_id ?? 'new'}`} className="text-sm font-medium">Announcement details</label>
        <textarea id={`announcement-content-${announcement?.announcement_id ?? 'new'}`} name="content" required minLength={5} maxLength={5000} rows={compact ? 4 : 5} defaultValue={announcement?.content ?? ''} placeholder="Write the notice clearly. Students will see this in their portal." className="w-full rounded-xl border border-input bg-background px-3 py-3 text-sm leading-6 transition-colors focus-visible:ring-2 focus-visible:ring-ring" />
        <p className="text-xs text-muted-foreground">Maximum 5,000 characters.</p>
      </div>
      <div className="space-y-2">
        <label htmlFor={`announcement-expiry-${announcement?.announcement_id ?? 'new'}`} className="text-sm font-medium">Expiry date <span className="font-normal text-muted-foreground">(optional)</span></label>
        <input id={`announcement-expiry-${announcement?.announcement_id ?? 'new'}`} name="expiry_date" type="date" defaultValue={announcement?.expiry_date ?? ''} className="h-10 rounded-lg border border-input bg-background px-3 text-sm" />
        <p className="text-xs text-muted-foreground">The notice remains visible through the selected date in Bangladesh time.</p>
      </div>
      {!announcement?.announcement_id && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_published" className="size-4 rounded border-input" />
          Publish immediately
        </label>
      )}
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-green-700">{state.success}</p>}
      <button type="submit" disabled={pending} className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50">
        {pending ? 'Saving...' : announcement?.announcement_id ? 'Save changes' : 'Create announcement'}
      </button>
    </form>
  )
}
