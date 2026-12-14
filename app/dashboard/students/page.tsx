import type { Metadata } from 'next'

import { StudentForm } from './student-form'
import { StudentsTable } from '@/components/dashboard/students-table'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Student Management | NITER Girls Hostel',
}

export default async function StudentsPage() {
  await requireRole('admin')
  const supabase = await createClient()

  const [{ data: students, error }, { data: rooms, error: roomsError }] = await Promise.all([
    supabase
      .from('students')
      .select('student_id, university_id, full_name, email, department, batch, room_id')
      .order('student_id', { ascending: false }),
    supabase
      .from('rooms')
      .select('room_id, room_number, total_beds')
      .order('room_number'),
  ])

  if (error || roomsError) {
    console.error('Student list query failed:', error?.message, roomsError?.message)
    throw new Error('Could not load student records.')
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
  const roomNumbers = new Map(roomRows.map((room) => [room.room_id, room.room_number]))

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Student Management</h1>
          <p className="text-sm text-muted-foreground">
            Register hostel residents, manage their room assignments and view their saved records.
          </p>
        </div>
        <StudentForm />
        <StudentsTable students={studentRows} roomNumbers={Object.fromEntries(roomNumbers)} roomOptions={roomOptions} />
      </div>
    </DashboardShell>
  )
}
