import type { Metadata } from 'next'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { AccountSetup } from './account-setup'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Account Setup | NITER Girls Hostel' }

export default async function AccountsPage() {
  await requireRole('admin')
  const supabase = await createClient()
  const [{ data: students, error: studentError }, { data: staff, error: staffError }, { data: roles, error: roleError }] = await Promise.all([
    supabase.from('students').select('university_id, full_name, email').order('full_name'),
    supabase.from('staff').select('staff_code, staff_name, email').order('staff_name'),
    supabase.from('user_roles').select('role, university_id'),
  ])

  if (studentError || staffError || roleError) {
    console.error('Account setup query failed:', studentError?.message ?? staffError?.message ?? roleError?.message)
    throw new Error('Could not load account setup records.')
  }

  const roleByIdentifier = new Map((roles ?? []).filter((item) => item.university_id).map((item) => [item.university_id, item.role]))
  const studentRows = (students ?? []).map((student) => {
    const linkedRole = roleByIdentifier.get(student.university_id)
    return { identifier: student.university_id, name: student.full_name, email: student.email, role: 'student' as const, linked: linkedRole === 'student', conflict: !!linkedRole && linkedRole !== 'student' }
  })
  const staffRows = (staff ?? []).map((member) => {
    const linkedRole = roleByIdentifier.get(member.staff_code)
    return { identifier: member.staff_code, name: member.staff_name, email: member.email, role: 'staff' as const, linked: linkedRole === 'staff', conflict: !!linkedRole && linkedRole !== 'staff' }
  })

  const allAccounts = [...studentRows, ...staffRows]
  const linkedCount = allAccounts.filter((account) => account.linked).length
  const pendingCount = allAccounts.filter((account) => !account.linked && !account.conflict).length
  const conflictCount = allAccounts.filter((account) => account.conflict).length
  const stats = [
    { label: 'Total accounts', value: allAccounts.length, detail: 'Registered students and staff', icon: '👥', tone: 'bg-[#e8f0f7] text-[#245b86]' },
    { label: 'Login ready', value: linkedCount, detail: 'Accounts linked to a role', icon: '✓', tone: 'bg-[#e8f4ef] text-[#24704f]' },
    { label: 'Needs setup', value: pendingCount, detail: 'Waiting for login creation', icon: '🔑', tone: 'bg-[#fff4e5] text-[#a45b16]' },
  ]

  return (
    <DashboardShell>
      <div className="space-y-6">
        <header className="relative overflow-hidden rounded-2xl border border-[#dce6ef] bg-gradient-to-br from-white via-[#f7faff] to-[#e8f0f7] p-5 shadow-sm sm:p-7">
          <div className="absolute -right-10 -top-14 size-44 rounded-full bg-[#dceaf6]/70 blur-2xl" />
          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#52718e]">Access control · Warden workspace</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#173b5e] sm:text-3xl">Login Account Setup</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Create and manage portal login access for registered students and staff. Each account is connected to its existing hostel record and assigned the correct application role.</p>
          </div>
        </header>

        <section aria-label="Account summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat) => (
            <a key={stat.label} href="#account-setup" className="group block rounded-2xl border border-[#dce6ef] bg-white p-4 shadow-[0_6px_22px_rgba(23,59,94,.045)] transition-all hover:-translate-y-1 hover:border-[#9bbbd5] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397EAA] sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-600">{stat.label}</p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-[#173b5e]">{stat.value}</p>
                  <p className="mt-1 text-xs text-slate-500">{stat.detail}</p>
                </div>
                <span className={`flex size-11 items-center justify-center rounded-xl text-xl ${stat.tone}`} aria-hidden="true">{stat.icon}</span>
              </div>
              <p className="mt-2 text-xs font-medium text-[#245b86]">Manage accounts ↗</p>
            </a>
          ))}
        </section>

        {conflictCount > 0 && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <strong>{conflictCount} role conflict{conflictCount === 1 ? '' : 's'} need review.</strong> These IDs are already linked under a different role. Review the user_roles table before changing them.
          </div>
        )}

        <div className="rounded-2xl border border-[#dce6ef] bg-[#f7faff] p-4 text-sm leading-6 text-slate-600">
          <strong className="text-[#173b5e]">Password safety:</strong> Set a temporary password and share it privately with the account holder. Do not reuse your own admin password. Account creation confirms the email automatically, so no email invitation is sent.
        </div>

        <div id="account-setup"><AccountSetup students={studentRows} staff={staffRows} /></div>
      </div>
    </DashboardShell>
  )
}
