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
    { data: students, error: studentsError },
    { data: rooms, error: roomsError },
    { data: complaints, error: complaintsError },
    { data: staff, error: staffError },
  ] = await Promise.all([
    supabase.from('students').select('*', { count: 'exact', head: true }),
    supabase.from('rooms').select('*', { count: 'exact', head: true }),
    supabase
      .from('students')
      .select('student_id, university_id, full_name, email, department, batch, room_id')
      .order('student_id', { ascending: false }),
    supabase.from('rooms').select('room_id, room_number, total_beds').order('room_number'),
    supabase
      .from('complaints')
      .select('complaint_id, issue_description, status, date_filed, assigned_staff_id, students(full_name)')
      .order('date_filed', { ascending: false }),
    supabase.from('staff').select('staff_id, staff_name, staff_code, sector, role').order('staff_name'),
  ])

  const queryError =
    studentCountError ||
    roomCountError ||
    studentsError ||
    roomsError ||
    complaintsError ||
    staffError

  if (queryError) {
    console.error('Admin dashboard query failed:', queryError.message)
    throw new Error('Could not load dashboard data. Please refresh and try again.')
  }

  const studentRows = students ?? []
  const roomRows = rooms ?? []
  const roomOptions = roomRows.map((room) => {
    const occupied = studentRows.filter((student) => student.room_id === room.room_id).length
    return {
      room_id: room.room_id,
      room_number: room.room_number,
      available_beds: Math.max(0, room.total_beds - occupied),
    }
  })
  const roomNumbers = Object.fromEntries(roomRows.map((room) => [String(room.room_id), room.room_number]))
  const activeComplaintCount = (complaints ?? []).filter(
    (complaint) => complaint.status?.toLowerCase() !== 'resolved',
  ).length

  return (
    <DashboardShell>
      <DashboardOverview
        metrics={{
          totalStudents: studentCount ?? 0,
          totalRooms: roomCount ?? 0,
          totalStaff: staff?.length ?? 0,
          totalComplaints: activeComplaintCount,
        }}
        students={studentRows}
        roomNumbers={roomNumbers}
        roomOptions={roomOptions}
        complaints={complaints ?? []}
        staff={staff ?? []}
      />
    </DashboardShell>
  )
}
