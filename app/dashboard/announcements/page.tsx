import type { Metadata } from 'next'
import { BellRing, CheckCircle2, Clock3, FileText, Megaphone, Plus, Send } from 'lucide-react'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { AnnouncementForm } from './announcement-form'
import { deleteAnnouncement, setAnnouncementPublished } from './actions'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Notice Board | NITER Girls Hostel' }

function dateForInput(value: string | null) {
  if (!value) return ''
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value))
}

export default async function AnnouncementsPage() {
  await requireRole('admin')
  const supabase = await createClient()
  const { data: announcements, error } = await supabase
    .from('announcements')
    .select('announcement_id, title, content, created_at, expires_at, is_published')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Announcement query failed:', error.message)
    throw new Error('Could not load hostel announcements.')
  }

  const rows = announcements ?? []
  const now = Date.now()
  const publishedCount = rows.filter((item) => item.is_published && (!item.expires_at || new Date(item.expires_at).getTime() > now)).length
  const draftCount = rows.filter((item) => !item.is_published).length
  const expiredCount = rows.filter((item) => item.is_published && item.expires_at && new Date(item.expires_at).getTime() <= now).length

  return (
    <DashboardShell>
      <div className="mx-auto max-w-6xl space-y-7">
        <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#173B5E] via-[#245B86] to-[#397EAA] px-6 py-7 text-white shadow-sm sm:px-8 sm:py-8">
          <div className="absolute -right-10 -top-16 size-64 rounded-full border-[32px] border-white/5" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-blue-50"><Megaphone className="size-3.5" /> Warden workspace</div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Notice Board</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-blue-50/90">Share important hostel updates, deadlines and announcements with residents. Keep drafts private until they are ready to publish.</p>
            </div>
            <a href="#create-notice" className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-[#173B5E] shadow-sm transition hover:bg-blue-50"><Plus className="size-4" /> Create notice</a>
          </div>
        </header>

        <section aria-label="Notice summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Total notices', value: rows.length, note: 'All saved announcements', icon: FileText, tone: 'bg-slate-100 text-slate-700' },
            { label: 'Live notices', value: publishedCount, note: 'Visible to residents', icon: Send, tone: 'bg-blue-50 text-blue-700' },
            { label: 'Drafts', value: draftCount, note: 'Not published yet', icon: Clock3, tone: 'bg-amber-50 text-amber-700' },
            { label: 'Expired', value: expiredCount, note: 'Past their expiry date', icon: CheckCircle2, tone: 'bg-slate-100 text-slate-600' },
          ].map(({ label, value, note, icon: Icon, tone }) => (
            <a key={label} href="#all-announcements" className="group block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-blue-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397EAA]">
              <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p></div><span className={`flex size-11 items-center justify-center rounded-xl ${tone}`}><Icon className="size-5" /></span></div>
              <p className="mt-3 text-xs text-slate-500">{note}</p>
              <p className="mt-2 text-xs font-medium text-[#245B86]">View notices ↗</p>
            </a>
          ))}
        </section>

        <section id="create-notice" className="scroll-mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <span className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-[#245B86]"><BellRing className="size-5" /></span>
            <div><h2 className="font-semibold text-slate-900">Create a notice</h2><p className="mt-0.5 text-xs text-slate-500">Write an update and choose whether to publish it now.</p></div>
          </div>
          <div className="p-5 sm:p-6"><AnnouncementForm /></div>
        </section>

        <section id="all-announcements" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div><h2 className="text-xl font-bold tracking-tight text-slate-900">All announcements</h2><p className="mt-1 text-sm text-slate-500">Manage published notices, drafts and expiry dates.</p></div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#245B86]">{rows.length} {rows.length === 1 ? 'notice' : 'notices'}</span>
          </div>
          {rows.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-blue-50 text-[#245B86]"><Megaphone className="size-6" /></span>
              <h3 className="mt-4 font-semibold text-slate-900">No notices yet</h3>
              <p className="mt-1 text-sm text-slate-500">Create your first announcement to share an update with hostel residents.</p>
              <a href="#create-notice" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#245B86] hover:underline"><Plus className="size-4" /> Create a notice</a>
            </div>
          ) : (
            <div className="space-y-3">
              {rows.map((item) => {
                const expired = item.expires_at ? new Date(item.expires_at).getTime() <= now : false
                const status = item.is_published && !expired ? 'Published' : item.is_published && expired ? 'Expired' : 'Draft'
                return (
                  <article key={item.announcement_id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="p-5 sm:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2"><h3 className="text-base font-semibold text-slate-900">{item.title}</h3><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${status === 'Published' ? 'bg-emerald-50 text-emerald-700' : status === 'Expired' ? 'bg-slate-100 text-slate-600' : 'bg-amber-50 text-amber-700'}`}>{status}</span></div>
                          <p className="mt-2 text-xs text-slate-500">Created {new Date(item.created_at).toLocaleString('en-BD', { timeZone: 'Asia/Dhaka' })}{item.expires_at ? ` · Expires ${new Date(item.expires_at).toLocaleDateString('en-BD', { timeZone: 'Asia/Dhaka' })}` : ' · No expiry date'}</p>
                        </div>
                      </div>
                      <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-600">{item.content}</p>
                      <details className="group mt-5 border-t border-slate-100 pt-4">
                        <summary className="cursor-pointer list-none text-sm font-semibold text-[#245B86] marker:hidden hover:text-[#173B5E]">Edit notice <span className="ml-1 inline-block transition group-open:rotate-180">⌄</span></summary>
                        <div className="mt-4 rounded-xl bg-slate-50 p-4 sm:p-5"><AnnouncementForm announcement={{ announcement_id: item.announcement_id, title: item.title, content: item.content, expiry_date: dateForInput(item.expires_at) }} compact /></div>
                      </details>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3 sm:px-6">
                      <form action={setAnnouncementPublished}>
                        <input type="hidden" name="announcement_id" value={item.announcement_id} />
                        <input type="hidden" name="is_published" value={item.is_published ? 'false' : 'true'} />
                        <button className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50">{item.is_published ? 'Unpublish' : 'Publish'}</button>
                      </form>
                      <form action={deleteAnnouncement}>
                        <input type="hidden" name="announcement_id" value={item.announcement_id} />
                        <button className="inline-flex h-9 items-center rounded-lg border border-red-200 bg-white px-3 text-sm font-medium text-red-600 transition hover:bg-red-50">Delete notice</button>
                      </form>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  )
}
