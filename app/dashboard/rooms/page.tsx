import type { Metadata } from 'next'
import Link from 'next/link'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { CreateRoomForm, RemoveRoomAssignmentForm, RoomAllocationForm } from './room-forms'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Room Management | NITER Girls Hostel' }

export default async function RoomsPage() {
  await requireRole('admin')
  const supabase = await createClient()
  const [{ data: rooms, error: roomsError }, { data: students, error: studentsError }] = await Promise.all([
    supabase.from('rooms').select('room_id, room_number, room_type, annual_rent, total_beds, is_full').order('room_number'),
    supabase.from('students').select('student_id, university_id, full_name, room_id').order('full_name'),
  ])

  if (roomsError || studentsError) {
    console.error('Room management query failed:', roomsError?.message, studentsError?.message)
    throw new Error('Could not load room management data.')
  }

  const roomRows = rooms ?? []
  const studentRows = students ?? []
  const roomOptions = roomRows.map((room) => ({
    room_id: room.room_id,
    room_number: room.room_number,
    total_beds: room.total_beds,
    occupied: studentRows.filter((student) => student.room_id === room.room_id).length,
  }))
  const assignedStudents = studentRows.filter((student) => student.room_id !== null)
  const unassignedStudents = studentRows.filter((student) => student.room_id === null)
  const totalBeds = roomRows.reduce((sum, room) => sum + room.total_beds, 0)
  const occupiedBeds = assignedStudents.length

  return (
    <DashboardShell>
      <div className="space-y-6">
        <header className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Accommodation · Warden workspace</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Room Management</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Create rooms, monitor occupancy and allocate students.</p>
          </div>
          <Link href="/dashboard/rooms/history" className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted">View allocation history</Link>
        </header>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm"><p className="text-sm text-muted-foreground">Total rooms</p><p className="mt-1 text-2xl font-semibold">{roomRows.length}</p></div>
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm"><p className="text-sm text-muted-foreground">Occupied beds</p><p className="mt-2 text-2xl font-semibold tabular-nums">{occupiedBeds}</p></div>
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm"><p className="text-sm text-muted-foreground">Available beds</p><p className="mt-2 text-2xl font-semibold tabular-nums">{Math.max(0, totalBeds - occupiedBeds)}</p></div>
        </div>

        <CreateRoomForm />
        <RoomAllocationForm students={unassignedStudents} rooms={roomOptions} />

        <section className="space-y-3">
          <div><h2 className="text-lg font-semibold">Room directory</h2><p className="text-sm text-muted-foreground">Occupancy is calculated from student room assignments.</p></div>
          {roomRows.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">No rooms added yet. Use the form above to create the first room.</div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {roomRows.map((room) => {
                const occupants = studentRows.filter((student) => student.room_id === room.room_id)
                const available = room.total_beds - occupants.length
                return (
                  <article key={room.room_id} className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div><h3 className="text-lg font-semibold">Room {room.room_number}</h3><p className="text-sm text-muted-foreground">{room.room_type} · ৳{Number(room.annual_rent).toLocaleString('en-BD')} / year</p></div>
                      <span className={available <= 0 ? 'rounded-full bg-destructive/10 px-3 py-1 text-xs font-medium text-destructive' : 'rounded-full bg-green-600/10 px-3 py-1 text-xs font-medium text-green-700'}>{available <= 0 ? 'Full' : 'Available'}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">Occupancy</span><strong>{occupants.length} / {room.total_beds} beds</strong></div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${room.total_beds > 0 ? Math.min(100, (occupants.length / room.total_beds) * 100) : 0}%` }} /></div>
                    {occupants.length ? (
                      <ul className="divide-y divide-border">
                        {occupants.map((student) => <li key={student.student_id} className="flex items-center justify-between gap-3 py-2 text-sm"><span className="min-w-0"><span className="block font-medium">{student.full_name}</span><span className="text-xs text-muted-foreground">{student.university_id}</span></span><RemoveRoomAssignmentForm studentId={student.student_id} /></li>)}
                      </ul>
                    ) : <p className="text-sm text-muted-foreground">No students assigned.</p>}
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  )
}
