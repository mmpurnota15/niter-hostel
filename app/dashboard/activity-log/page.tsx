import type { Metadata } from 'next'
import { Activity, Clock3, Database, ShieldCheck, Users } from 'lucide-react'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Activity Log | NITER Girls Hostel' }

function formatLabel(value: string) {
  return value.replaceAll('_', ' ').replace(/\\b\\w/g, (letter) => letter.toUpperCase())
}

function dateTime(value: string) {
  return new Date(value).toLocaleString('en-BD', {
    timeZone: 'Asia/Dhaka',
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function actionStyle(action: string) {
  const value = action.toLowerCase()
  if (value.includes('delete') || value.includes('remove')) return 'bg-rose-50 text-rose-700 ring-rose-200'
  if (value.includes('create') || value.includes('insert') || value.includes('add')) return 'bg-emerald-50 text-emerald-700 ring-emerald-200'
  if (value.includes('update') || value.includes('edit')) return 'bg-blue-50 text-blue-700 ring-blue-200'
  return 'bg-slate-100 text-slate-700 ring-slate-200'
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

  const entries = logs ?? []
  const uniqueActors = new Set(entries.map((log) => log.actor_identifier).filter(Boolean)).size
  const latestActivity = entries[0]?.created_at

  return (
    <DashboardShell>
      <div className="mx-auto max-w-7xl space-y-7">
        <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#173B5E] via-[#245B86] to-[#367BA8] px-6 py-7 text-white shadow-lg shadow-blue-950/10 sm:px-8 sm:py-9">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[32px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-28 right-36 h-64 w-64 rounded-full bg-white/5 blur-2xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-blue-50">
                <ShieldCheck className="h-3.5 w-3.5" /> Warden workspace
              </div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Activity Log</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
                A clear, read-only trail of important changes across the hostel portal.
              </p>
            </div>
            <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-blue-50 backdrop-blur">
              <Database className="h-4 w-4" />
              Latest 300 events
            </div>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-3">
          <a href="#recent-activity" className="block rounded-2xl border border-blue-100 bg-white p-5 shadow-sm shadow-blue-950/[0.03] transition-all hover:-translate-y-1 hover:border-blue-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397EAA]">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Activities recorded</p>
              <span className="rounded-xl bg-blue-50 p-2.5 text-[#245B86]"><Activity className="h-5 w-5" /></span>
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{entries.length}</p>
            <p className="mt-1 text-xs text-slate-500">Events in the latest 300 records</p>
            <p className="mt-2 text-xs font-medium text-[#245B86]">View activity ↗</p>
          </a>
          <a href="#recent-activity" className="block rounded-2xl border border-blue-100 bg-white p-5 shadow-sm shadow-blue-950/[0.03] transition-all hover:-translate-y-1 hover:border-blue-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397EAA]">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">People represented</p>
              <span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-700"><Users className="h-5 w-5" /></span>
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{uniqueActors}</p>
            <p className="mt-1 text-xs text-slate-500">Distinct recorded actors</p>
            <p className="mt-2 text-xs font-medium text-[#245B86]">View activity ↗</p>
          </a>
          <a href="#recent-activity" className="block rounded-2xl border border-blue-100 bg-white p-5 shadow-sm shadow-blue-950/[0.03] transition-all hover:-translate-y-1 hover:border-blue-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397EAA]">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Most recent event</p>
              <span className="rounded-xl bg-sky-50 p-2.5 text-sky-700"><Clock3 className="h-5 w-5" /></span>
            </div>
            <p className="mt-3 text-lg font-semibold tracking-tight text-slate-900">{latestActivity ? dateTime(latestActivity) : 'No activity yet'}</p>
            <p className="mt-1 text-xs text-slate-500">Bangladesh Standard Time</p>
            <p className="mt-2 text-xs font-medium text-[#245B86]">View activity ↗</p>
          </a>
        </section>

        <section id="recent-activity" className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm shadow-blue-950/[0.04]">
          <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Recent activity</h2>
              <p className="mt-1 text-sm text-slate-500">Review who made a change, what area it affected, and when it happened.</p>
            </div>
            <span className="inline-flex w-fit items-center rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-[#245B86]">
              Read only · Admin access
            </span>
          </div>

          {!entries.length ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#245B86]">
                <Activity className="h-7 w-7" />
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">No activity recorded yet</h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">New changes made across the portal will appear here automatically.</p>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-3.5">When</th>
                      <th className="px-4 py-3.5">Who</th>
                      <th className="px-4 py-3.5">Action</th>
                      <th className="px-4 py-3.5">Section</th>
                      <th className="px-4 py-3.5">Record</th>
                      <th className="px-6 py-3.5">Fields changed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {entries.map((log) => (
                      <tr key={log.activity_id} className="transition-colors hover:bg-blue-50/40">
                        <td className="whitespace-nowrap px-6 py-4 text-slate-600">{dateTime(log.created_at)}</td>
                        <td className="px-4 py-4">
                          <p className="font-medium text-slate-800">{log.actor_identifier || 'System / unavailable'}</p>
                          <p className="mt-0.5 text-xs text-slate-500">{formatLabel(log.actor_role || 'unknown role')}</p>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${actionStyle(log.action)}`}>{formatLabel(log.action)}</span>
                        </td>
                        <td className="px-4 py-4 font-medium text-slate-700">{formatLabel(log.entity)}</td>
                        <td className="px-4 py-4 font-mono text-xs text-slate-500">#{log.record_id ?? '—'}</td>
                        <td className="px-6 py-4">
                          {log.changed_fields?.length ? (
                            <div className="flex max-w-sm flex-wrap gap-1.5">
                              {log.changed_fields.map((field: string) => <span key={field} className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">{formatLabel(field)}</span>)}
                            </div>
                          ) : <span className="text-slate-400">Record event</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-slate-100 md:hidden">
                {entries.map((log) => (
                  <article key={log.activity_id} className="space-y-3 px-5 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900">{formatLabel(log.action)}</p>
                        <p className="mt-1 text-xs text-slate-500">{dateTime(log.created_at)}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${actionStyle(log.action)}`}>{formatLabel(log.entity)}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div><p className="text-xs text-slate-400">Who</p><p className="mt-1 break-words font-medium text-slate-700">{log.actor_identifier || 'System / unavailable'}</p><p className="text-xs text-slate-500">{formatLabel(log.actor_role || 'unknown role')}</p></div>
                      <div><p className="text-xs text-slate-400">Record</p><p className="mt-1 break-all font-mono text-xs text-slate-600">#{log.record_id ?? '—'}</p></div>
                    </div>
                    {log.changed_fields?.length ? <div className="flex flex-wrap gap-1.5">{log.changed_fields.map((field: string) => <span key={field} className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">{formatLabel(field)}</span>)}</div> : null}
                  </article>
                ))}
              </div>
            </>
          )}
          <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 text-xs leading-5 text-slate-500 sm:px-6">
            Showing the latest 300 events. Sensitive field values are deliberately not stored in this log.
          </div>
        </section>
      </div>
    </DashboardShell>
  )
}
