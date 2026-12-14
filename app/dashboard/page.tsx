import type { Metadata } from 'next'

import { DashboardOverview } from '@/components/dashboard/dashboard-overview'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Warden Dashboard | NITER Girls Hostel',
  description: 'Live overview of hostel residents, rooms and complaints.',
}

export default async function DashboardPage() {
  await requireRole('admin')

  const supabase = await createClient()

  const [
    { count: studentCount, error: studentCountError },
    { count: roomCount, error: roomCountError },
    { count: availableRoomCount, error: availableRoomCountError },
    { count: pendingComplaintCount, error: pendingComplaintCountError },
    { data: students, error: studentsError },
    { data: complaints, error: complaintsError },
    { data: staff, error: staffError },
  ] = await Promise.all([
    supabase.from('students').select('*', { count: 'exact', head: true }),
    supabase.from('rooms').select('*', { count: 'exact', head: true }),
    supabase.from('rooms').select('*', { count: 'exact', head: true }).eq('is_full', false),
    supabase.from('complaints').select('*', { count: 'exact', head: true }).ilike('status', 'pending'),
    supabase
      .from('students')
      .select('student_id, university_id, full_name, email, department, batch, room_id')
      .order('student_id', { ascending: false })
      .limit(8),
    supabase
      .from('complaints')
      .select('complaint_id, issue_description, status, date_filed, assigned_staff_id, students(full_name)')
      .order('date_filed', { ascending: false })
      .limit(8),
    supabase.from('staff').select('staff_id, staff_name, staff_code, sector, role').order('staff_name'),
  ])

  const queryError =
    studentCountError ||
    roomCountError ||
    availableRoomCountError ||
    pendingComplaintCountError ||
    studentsError ||
    complaintsError ||
    staffError

  if (queryError) {
    console.error('Admin dashboard query failed:', queryError.message)
    throw new Error('Could not load dashboard data. Please refresh and try again.')
  }

  return (
    <DashboardShell>
      <DashboardOverview
        metrics={{
          totalStudents: studentCount ?? 0,
          totalRooms: roomCount ?? 0,
          availableRooms: availableRoomCount ?? 0,
          pendingComplaints: pendingComplaintCount ?? 0,
        }}
        students={students ?? []}
        complaints={complaints ?? []}
        staff={staff ?? []}
      />
    </DashboardShell>
  )
}
