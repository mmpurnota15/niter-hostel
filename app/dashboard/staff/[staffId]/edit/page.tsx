import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { EditStaffForm } from './edit-staff-form'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Edit Staff | NITER Girls Hostel' }

export default async function EditStaffPage({ params }: { params: Promise<{ staffId: string }> }) {
  await requireRole('admin')
  const { staffId: rawId } = await params
  const staffId = Number(rawId)
  if (!Number.isSafeInteger(staffId) || staffId <= 0) notFound()

  const supabase = await createClient()
  const { data: staff, error } = await supabase.from('staff')
    .select('staff_id, staff_code, staff_name, email, phone, role, sector, salary')
    .eq('staff_id', staffId).maybeSingle()

  if (error) {
    console.error('Staff edit query failed:', error.message)
    throw new Error('Could not load staff details.')
  }
  if (!staff) notFound()

  return <DashboardShell><div className="mx-auto max-w-3xl space-y-5">
    <Link href={`/dashboard/staff/${staffId}`} className="text-sm text-muted-foreground hover:text-foreground">← Back to Staff Profile</Link>
    <EditStaffForm staff={staff} />
  </div></DashboardShell>
}
