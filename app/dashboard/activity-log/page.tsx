import type { Metadata } from 'next'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Activity Log | NITER Girls Hostel' }

function formatLabel(value: string) {
  return value.replaceAll('_', ' ').replace(/\\b\\w/g, (letter) => letter.toUpperCase())
}

function dateTime(value: string) {
  return new Date(value).toLocaleString('en-BD', { timeZone: 'Asia/Dhaka' })
}

export default async function ActivityLogPage() {
  await requireRole('admin')
  const supabase = await createClient()
  const { data: logs, error } = await supabase
    .from('activity_logs')
    .select('activity_id, actor_identifier, actor_role, action, entity, record_id, changed_fields, created_at')
    .order('created_at', { ascending: false })
    .limit(300)

  if (error) throw new Error('Could not load the activity log.')

  return (
    <DashboardShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight">Activity Log</h1>
          <p className="mt-1 text-sm text-muted-foreground">A read-only history of important changes made across the hostel portal.</p>
        </header>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border bg-card p-5 shadow-sm"><p className="text-sm text-muted-foreground">Activities recorded</p><p className="mt-1 text-2xl font-semibold">{logs?.length ?? 0}</p></div>
          <div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Coverage</p><p className="mt-1 text-sm font-medium">Students · Staff · Rooms · Complaints</p></div>
          <div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Additional coverage</p><p className="mt-1 text-sm font-medium">Meals · Payments · Notices · Security</p></div>
        </div>
        <section className="space-y-3">
          <div><h2 className="text-lg font-semibold">Recent activity</h2><p className="text-sm text-muted-foreground">Showing the latest 300 events. Sensitive field values are deliberately not stored.</p></div>
          {!logs?.length ? <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">No activity has been recorded yet. New changes will appear here automatically.</div> : <div className="overflow-x-auto rounded-2xl border bg-card shadow-sm"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-muted/60 text-xs uppercase text-muted-foreground"><tr><th className="p-3">When</th><th className="p-3">Who</th><th className="p-3">Action</th><th className="p-3">Section</th><th className="p-3">Record</th><th className="p-3">Fields changed</th></tr></thead><tbody className="divide-y">{logs.map((log) => <tr key={log.activity_id}><td className="whitespace-nowrap p-3">{dateTime(log.created_at)}</td><td className="p-3">{log.actor_identifier || 'System / unavailable'}<p className="text-xs capitalize text-muted-foreground">{log.actor_role || 'unknown role'}</p></td><td className="p-3"><span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">{log.action}</span></td><td className="p-3">{formatLabel(log.entity)}</td><td className="p-3">#{log.record_id}</td><td className="max-w-sm p-3 text-muted-foreground">{log.changed_fields?.length ? log.changed_fields.map(formatLabel).join(', ') : 'Record event'}</td></tr>)}</tbody></table></div>}
        </section>
      </div>
    </DashboardShell>
  )
}
