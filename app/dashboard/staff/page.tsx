import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, BriefcaseBusiness, ChefHat, Mail, Phone, ShieldCheck, Users, Wrench } from 'lucide-react'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { StaffForm } from './staff-form'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Staff Management | NITER Girls Hostel' }

export default async function StaffPage() {
  await requireRole('admin')
  const supabase = await createClient()
  const { data: staff, error } = await supabase
    .from('staff')
    .select('staff_id, staff_code, staff_name, email, role, sector, phone, salary')
    .order('staff_name')

  if (error) {
    console.error('Staff management query failed:', error.message)
    throw new Error('Could not load staff records.')
  }

  const rows = staff ?? []
  const sectors = [
    { name: 'Kitchen', icon: ChefHat, description: 'Meal preparation and dining', tone: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300' },
    { name: 'Security', icon: ShieldCheck, description: 'Hostel safety and visitors', tone: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300' },
    { name: 'Maintenance', icon: Wrench, description: 'Repairs and facilities', tone: 'bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300' },
  ] as const
  const counts = sectors.map((sector) => ({
    ...sector,
    count: rows.filter((member) => member.sector === sector.name).length,
  }))
  const stats = [
    { label: 'Total staff', value: rows.length, detail: 'Registered team members', icon: Users, tone: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300', href: '#staff-directory' },
    ...counts.map((sector) => ({ label: sector.name, value: sector.count, detail: sector.description, icon: sector.icon, tone: sector.tone, href: sector.count > 0 ? `#staff-${sector.name.toLowerCase()}` : '#staff-directory' })),
  ]

  return (
    <DashboardShell>
      <div className="space-y-7">
        <header className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-gradient-to-br from-blue-50 via-white to-sky-50 p-5 shadow-sm dark:border-blue-900/60 dark:from-slate-900 dark:via-card dark:to-blue-950/40 sm:p-7">
          <div className="relative z-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Team directory · Warden workspace</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Staff Management</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Manage your hostel team, keep staff records organized and see how each sector is staffed.</p>
          </div>
          <div className="pointer-events-none absolute -right-8 -top-12 size-48 rounded-full border-[28px] border-blue-100/60 dark:border-blue-900/20" />
          <div className="pointer-events-none absolute -bottom-24 right-28 size-48 rounded-full bg-sky-100/50 blur-2xl dark:bg-blue-900/20" />
        </header>

        <section aria-label="Staff overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ label, value, detail, icon: Icon, tone, href }) => (
            <a key={label} href={href} className="group block rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-sm font-medium text-muted-foreground">{label}</p><p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{value}</p></div>
                <div className={`flex size-11 items-center justify-center rounded-xl ${tone}`}><Icon className="size-5" /></div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">{detail}</p>
            </a>
          ))}
        </section>

        <StaffForm />

        <section id="staff-directory" className="space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">People & roles</p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight">Staff directory</h2>
              <p className="mt-1 text-sm text-muted-foreground">Select a staff member's name to view or manage their profile.</p>
            </div>
            <p className="text-sm font-medium text-muted-foreground">{rows.length} {rows.length === 1 ? 'team member' : 'team members'}</p>
          </div>

          {rows.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Users className="size-6" /></div>
              <h3 className="mt-4 font-semibold">No staff members yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">Register your first team member using the form above.</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left text-sm">
                  <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">Staff member</th>
                      <th className="px-5 py-3.5 font-semibold">Staff code</th>
                      <th className="px-5 py-3.5 font-semibold">Role & sector</th>
                      <th className="px-5 py-3.5 font-semibold">Contact</th>
                      <th className="px-5 py-3.5 text-right font-semibold">Monthly salary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {rows.map((member, index) => {
                      const sectorTone = member.sector === 'Kitchen'
                        ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        : member.sector === 'Security'
                          ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
                          : member.sector === 'Maintenance'
                            ? 'bg-violet-500/10 text-violet-700 dark:text-violet-300'
                            : 'bg-muted text-muted-foreground'
                      return (
                        <tr key={member.staff_id} id={member.sector && rows.findIndex((candidate) => candidate.sector === member.sector) === index ? `staff-${member.sector.toLowerCase()}` : undefined} className="transition-colors hover:bg-muted/25">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{member.staff_name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</div>
                              <div className="min-w-0">
                                <Link href={`/dashboard/staff/${member.staff_id}`} className="font-semibold hover:text-primary hover:underline">{member.staff_name}</Link>
                                <p className="mt-0.5 truncate text-xs text-muted-foreground">{member.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4"><span className="rounded-lg bg-muted px-2.5 py-1 font-mono text-xs">{member.staff_code}</span></td>
                          <td className="px-5 py-4">
                            <p className="font-medium">{member.role}</p>
                            <span className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${sectorTone}`}>{member.sector ?? 'Unassigned'}</span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="space-y-1.5 text-xs text-muted-foreground">
                              <p className="flex items-center gap-2"><Mail className="size-3.5" />{member.email}</p>
                              <p className="flex items-center gap-2"><Phone className="size-3.5" />{member.phone ?? 'Not provided'}</p>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-right font-medium tabular-nums">{member.salary == null ? '—' : `৳${Number(member.salary).toLocaleString('en-BD')}`}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center gap-2 border-t border-border bg-muted/20 px-5 py-3 text-xs text-muted-foreground"><BriefcaseBusiness className="size-3.5" /> Staff records are grouped by their assigned hostel sector.</div>
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  )
}
