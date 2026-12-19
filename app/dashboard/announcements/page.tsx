import type { Metadata } from 'next'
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
  const publishedCount = rows.filter((item) => item.is_published && (!item.expires_at || new Date(item.expires_at).getTime() > Date.now())).length

  return (
    <DashboardShell>
      <div className="mx-auto max-w-5xl space-y-8">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight">Hostel Notice Board</h1>
          <p className="mt-1 text-sm text-muted-foreground">Publish important hostel updates for students. Drafts stay visible only to the warden.</p>
        </header>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border bg-card p-5 shadow-sm"><p className="text-sm text-muted-foreground">Total notices</p><p className="mt-1 text-2xl font-semibold">{rows.length}</p></div>
          <div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Currently published</p><p className="mt-1 text-2xl font-semibold">{publishedCount}</p></div>
          <div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Drafts / expired</p><p className="mt-1 text-2xl font-semibold">{rows.length - publishedCount}</p></div>
        </div>

        <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
          <div className="mb-5"><h2 className="text-lg font-semibold">Create a notice</h2><p className="text-sm text-muted-foreground">Add an announcement, then publish it now or keep it as a draft.</p></div>
          <AnnouncementForm />
        </section>

        <section className="space-y-4">
          <div><h2 className="text-lg font-semibold">All announcements</h2><p className="text-sm text-muted-foreground">Edit, publish, unpublish or remove existing notices.</p></div>
          {rows.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">No notices have been created yet.</div>
          ) : rows.map((item) => {
            const expired = item.expires_at ? new Date(item.expires_at).getTime() <= Date.now() : false
            return (
              <article key={item.announcement_id} className="space-y-4 rounded-2xl border bg-card p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0"><h3 className="font-semibold">{item.title}</h3><p className="mt-1 text-xs text-muted-foreground">Created {new Date(item.created_at).toLocaleString('en-BD', { timeZone: 'Asia/Dhaka' })}{item.expires_at ? ` · Expires ${new Date(item.expires_at).toLocaleDateString('en-BD', { timeZone: 'Asia/Dhaka' })}` : ''}</p></div>
                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">{item.is_published && !expired ? 'Published' : item.is_published && expired ? 'Expired' : 'Draft'}</span>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{item.content}</p>
                <details className="rounded-lg border p-4">
                  <summary className="cursor-pointer text-sm font-medium">Edit notice</summary>
                  <div className="mt-4"><AnnouncementForm announcement={{ announcement_id: item.announcement_id, title: item.title, content: item.content, expiry_date: dateForInput(item.expires_at) }} compact /></div>
                </details>
                <div className="flex flex-wrap items-center gap-2 border-t pt-4">
                  <form action={setAnnouncementPublished}>
                    <input type="hidden" name="announcement_id" value={item.announcement_id} />
                    <input type="hidden" name="is_published" value={item.is_published ? 'false' : 'true'} />
                    <button className="h-9 rounded-lg border px-3 text-sm">{item.is_published ? 'Unpublish' : 'Publish'}</button>
                  </form>
                  <form action={deleteAnnouncement}>
                    <input type="hidden" name="announcement_id" value={item.announcement_id} />
                    <button className="h-9 rounded-lg border border-destructive/40 px-3 text-sm text-destructive">Delete</button>
                  </form>
                </div>
              </article>
            )
          })}
        </section>
      </div>
    </DashboardShell>
  )
}
