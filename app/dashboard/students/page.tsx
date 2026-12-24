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
  const assignedCount = studentRows.filter((student) => student.room_id !== null).length
  const unassignedCount = studentRows.length - assignedCount
  const roomOptions = roomRows.map((room) => {
    const occupied = studentRows.filter((student) => student.room_id === room.room_id).length
    return {
      room_id: room.room_id,
      room_number: room.room_number,
      available_beds: Math.max(0, room.total_beds - occupied),
    }
  })
  const roomNumbers = new Map(roomRows.map((room) => [room.room_id, room.room_number]))

  const stats = [
    {
      label: 'Registered students',
      value: studentRows.length,
      detail: 'Student records in the portal',
      icon: '👩‍🎓',
      tone: 'bg-[#e8f0f7] text-[#245b86]',
    },
    {
      label: 'Room assigned',
      value: assignedCount,
      detail: 'Students with a room',
      icon: '🛏️',
      tone: 'bg-[#e8f4ef] text-[#24704f]',
    },
    {
      label: 'Not assigned',
      value: unassignedCount,
      detail: 'Awaiting room allocation',
      icon: '📋',
      tone: 'bg-[#fff4e5] text-[#a45b16]',
    },
  ]

  return (
    <DashboardShell>
      <div className="space-y-6">
        <header className="relative overflow-hidden rounded-2xl border border-[#dce6ef] bg-gradient-to-br from-white via-[#f7faff] to-[#e8f0f7] p-5 shadow-sm sm:p-7">
          <div className="absolute -right-10 -top-14 size-44 rounded-full bg-[#dceaf6]/70 blur-2xl" />
          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#52718e]">Resident records · Warden workspace</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#173b5e] sm:text-3xl">Student Management</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Register hostel residents, keep their records up to date and manage room assignments from one place.</p>
          </div>
        </header>

        <section aria-label="Student summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat) => (
            <a key={stat.label} href={stat.label === "Not assigned" ? "/dashboard/rooms#room-allocation" : stat.label === "Room assigned" ? "/dashboard/rooms" : "#student-directory"} className="group block rounded-2xl border border-[#dce6ef] bg-white p-4 shadow-[0_6px_22px_rgba(23,59,94,.045)] transition-all hover:-translate-y-1 hover:border-[#9bbbd5] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397EAA] focus-visible:ring-offset-2 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-600">{stat.label}</p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-[#173b5e]">{stat.value}</p>
                  <p className="mt-1 text-xs text-slate-500">{stat.detail}</p>
                </div>
                <span className={`flex size-11 items-center justify-center rounded-xl text-xl ${stat.tone}`} aria-hidden="true">{stat.icon}</span>
              </div>
            </div>
          </a>
          ))}
        </section>

        <StudentForm />
        <div id="student-directory"><StudentsTable students={studentRows} roomNumbers={Object.fromEntries(roomNumbers)} roomOptions={roomOptions} /></div>
      </div>
    </DashboardShell>
  )
}
