import type { Metadata } from 'next'
import Link from 'next/link'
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
  const sectors = ['Kitchen', 'Security', 'Maintenance'] as const
  const counts = sectors.map((sector) => ({
    name: sector,
    count: rows.filter((member) => member.sector === sector).length,
  }))

  return (
    <DashboardShell>
      <div className="space-y-6">
        <header className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Team directory · Warden workspace</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Staff Management</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Register hostel staff and organize them by sector.</p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm"><p className="text-sm text-muted-foreground">Total staff</p><p className="mt-1 text-2xl font-semibold">{rows.length}</p></div>
          {counts.map((item) => <div key={item.name} className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm"><p className="text-sm text-muted-foreground">{item.name}</p><p className="mt-2 text-2xl font-semibold tabular-nums">{item.count}</p></div>)}
        </div>

        <StaffForm />

        <section className="space-y-3">
          <div><h2 className="text-lg font-semibold">Staff directory</h2><p className="text-sm text-muted-foreground">All staff records currently stored in the database.</p></div>
          {rows.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">No staff members registered yet. Use the form above to add the first staff record.</div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr><th className="px-4 py-3 font-medium">Staff member</th><th className="px-4 py-3 font-medium">Staff code</th><th className="px-4 py-3 font-medium">Job title</th><th className="px-4 py-3 font-medium">Sector</th><th className="px-4 py-3 font-medium">Phone</th><th className="px-4 py-3 font-medium">Monthly salary</th></tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((member) => (
                    <tr key={member.staff_id}>
                      <td className="px-4 py-3"><Link href={`/dashboard/staff/${member.staff_id}`} className="font-medium hover:text-primary hover:underline">{member.staff_name}</Link><p className="text-xs text-muted-foreground">{member.email}</p></td>
                      <td className="px-4 py-3 font-mono text-xs">{member.staff_code}</td>
                      <td className="px-4 py-3">{member.role}</td>
                      <td className="px-4 py-3">{member.sector ?? '—'}</td>
                      <td className="px-4 py-3">{member.phone ?? '—'}</td>
                      <td className="px-4 py-3">{member.salary == null ? '—' : `৳${Number(member.salary).toLocaleString('en-BD')}`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  )
}
