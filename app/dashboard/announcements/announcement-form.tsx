'use client'

import { useActionState } from 'react'
import { BellRing, CalendarDays, Send } from 'lucide-react'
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
    <form action={formAction} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor={`announcement-title-${announcement?.announcement_id ?? 'new'}`} className="text-sm font-semibold text-slate-700">Notice title</label>
          <input id={`announcement-title-${announcement?.announcement_id ?? 'new'}`} name="title" required minLength={3} maxLength={150} defaultValue={announcement?.title ?? ''} placeholder="e.g. Monthly meal payment deadline" className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#397EAA] focus:ring-4 focus:ring-blue-100" />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor={`announcement-content-${announcement?.announcement_id ?? 'new'}`} className="text-sm font-semibold text-slate-700">Announcement details</label>
          <textarea id={`announcement-content-${announcement?.announcement_id ?? 'new'}`} name="content" required minLength={5} maxLength={5000} rows={compact ? 4 : 5} defaultValue={announcement?.content ?? ''} placeholder="Write the notice clearly. Students will see this in their portal." className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#397EAA] focus:ring-4 focus:ring-blue-100" />
          <p className="text-xs text-slate-500">Maximum 5,000 characters.</p>
        </div>
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor={`announcement-expiry-${announcement?.announcement_id ?? 'new'}`} className="flex items-center gap-2 text-sm font-semibold text-slate-700"><CalendarDays className="size-4 text-[#397EAA]" /> Expiry date <span className="font-normal text-slate-400">(optional)</span></label>
          <input id={`announcement-expiry-${announcement?.announcement_id ?? 'new'}`} name="expiry_date" type="date" defaultValue={announcement?.expiry_date ?? ''} className="h-10 w-full max-w-xs rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#397EAA] focus:ring-4 focus:ring-blue-100" />
          <p className="text-xs text-slate-500">The notice remains visible through the selected date in Bangladesh time.</p>
        </div>
      </div>
      {!announcement?.announcement_id && (
        <label className="flex w-fit cursor-pointer items-center gap-2.5 rounded-xl border border-blue-100 bg-blue-50/70 px-3.5 py-3 text-sm font-medium text-slate-700">
          <input type="checkbox" name="is_published" className="size-4 rounded border-slate-300 accent-[#245B86]" />
          Publish immediately
        </label>
      )}
      {state.error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      {state.success && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{state.success}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#245B86] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#173B5E] disabled:cursor-not-allowed disabled:opacity-50"><Send className="size-4" />{pending ? 'Saving...' : announcement?.announcement_id ? 'Save changes' : 'Create announcement'}</button>
        {!compact && <span className="text-xs text-slate-500"><BellRing className="mr-1 inline size-3.5" /> Drafts are visible only to the warden.</span>}
      </div>
    </form>
  )
}
