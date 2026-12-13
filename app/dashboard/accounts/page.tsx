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

  return (
    <DashboardShell>
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight">Login Account Setup</h1>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">Create Supabase login accounts for registered students and staff. Each account is linked to its existing hostel record and assigned the correct application role.</p>
        </header>
        <div className="rounded-xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
          <strong className="text-foreground">Important:</strong> Set a temporary password and share it privately with the account holder. Do not reuse your own admin password. Account creation confirms the email automatically, so no email invitation is sent.
        </div>
        <AccountSetup students={studentRows} staff={staffRows} />
      </div>
    </DashboardShell>
  )
}
