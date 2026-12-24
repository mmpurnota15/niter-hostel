import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, BedDouble, Building2, DoorOpen, History, Users } from 'lucide-react'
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
  const availableBeds = Math.max(0, totalBeds - occupiedBeds)
  const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0

  const stats = [
    { label: 'Total rooms', value: roomRows.length, detail: 'Registered rooms', icon: Building2, tone: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300' },
    { label: 'Occupied beds', value: occupiedBeds, detail: `${occupancyRate}% overall occupancy`, icon: Users, tone: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300' },
    { label: 'Available beds', value: availableBeds, detail: `${unassignedStudents.length} students awaiting allocation`, icon: BedDouble, tone: 'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300' },
  ]

  return (
    <DashboardShell>
      <div className="space-y-7">
        <header className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-gradient-to-br from-blue-50 via-white to-sky-50 p-5 shadow-sm dark:border-blue-900/60 dark:from-slate-900 dark:via-card dark:to-blue-950/40 sm:p-7">
          <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Accommodation · Warden workspace</p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Room Management</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Manage hostel rooms, keep track of bed availability and assign students from one place.</p>
            </div>
            <Link href="/dashboard/rooms/history" className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white/80 px-4 text-sm font-semibold text-blue-800 shadow-sm transition-colors hover:bg-white dark:border-blue-800 dark:bg-slate-900/70 dark:text-blue-200 dark:hover:bg-slate-900">
              <History className="size-4" /> Allocation history <ArrowUpRight className="size-4" />
            </Link>
          </div>
          <div className="pointer-events-none absolute -right-8 -top-12 size-48 rounded-full border-[28px] border-blue-100/60 dark:border-blue-900/20" />
          <div className="pointer-events-none absolute -bottom-24 right-28 size-48 rounded-full bg-sky-100/50 blur-2xl dark:bg-blue-900/20" />
        </header>

        <section aria-label="Room overview" className="grid gap-4 sm:grid-cols-3">
          {stats.map(({ label, value, detail, icon: Icon, tone }) => (
            <a key={label} href={label === "Available beds" ? "#room-allocation" : "#room-directory"} className="group block rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{label}</p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
                </div>
                <div className={`flex size-11 items-center justify-center rounded-xl ${tone}`}><Icon className="size-5" /></div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">{detail}</p>
            </a>
          ))}
        </section>

        <section id="room-allocation" className="grid gap-4 xl:grid-cols-2">
          <CreateRoomForm />
          <RoomAllocationForm students={unassignedStudents} rooms={roomOptions} />
        </section>

        <section id="room-directory" className="space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Hostel overview</p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight">Room directory</h2>
              <p className="mt-1 text-sm text-muted-foreground">View each room's capacity and current occupants.</p>
            </div>
            <p className="text-sm font-medium text-muted-foreground">{roomRows.length} {roomRows.length === 1 ? 'room' : 'rooms'} · {totalBeds} total beds</p>
          </div>

          {roomRows.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><DoorOpen className="size-6" /></div>
              <h3 className="mt-4 font-semibold">No rooms added yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">Create your first room using the form above. It will appear here.</p>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {roomRows.map((room) => {
                const occupants = studentRows.filter((student) => student.room_id === room.room_id)
                const available = Math.max(0, room.total_beds - occupants.length)
                const percent = room.total_beds > 0 ? Math.min(100, Math.round((occupants.length / room.total_beds) * 100)) : 0
                const isFull = available === 0
                return (
                  <article key={room.room_id} className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                    <div className="border-b border-border/70 bg-muted/20 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><DoorOpen className="size-5" /></div>
                          <div>
                            <h3 className="text-lg font-semibold tracking-tight">Room {room.room_number}</h3>
                            <p className="mt-0.5 text-sm text-muted-foreground">{room.room_type} room <span className="px-1">·</span> ৳{Number(room.annual_rent).toLocaleString('en-BD')} / year</p>
                          </div>
                        </div>
                        <span className={isFull ? 'rounded-full bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive' : 'rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300'}>{isFull ? 'Full' : `${available} ${available === 1 ? 'bed' : 'beds'} free`}</span>
                      </div>
                      <div className="mt-5">
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span className="font-medium text-muted-foreground">Bed occupancy</span>
                          <span className="font-semibold tabular-nums">{occupants.length} / {room.total_beds}</span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                          <div className={`h-full rounded-full transition-all ${isFull ? 'bg-blue-800 dark:bg-blue-400' : 'bg-primary'}`} style={{ width: `${percent}%` }} />
                        </div>
                        <p className="mt-1.5 text-right text-xs text-muted-foreground">{percent}% occupied</p>
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="mb-3 flex items-center justify-between">
                        <h4 className="text-sm font-semibold">Assigned students</h4>
                        <span className="text-xs text-muted-foreground">{occupants.length} {occupants.length === 1 ? 'student' : 'students'}</span>
                      </div>
                      {occupants.length ? (
                        <ul className="divide-y divide-border">
                          {occupants.map((student) => (
                            <li key={student.student_id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                              <div className="flex min-w-0 items-center gap-3">
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">{student.full_name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</div>
                                <div className="min-w-0"><p className="truncate text-sm font-medium">{student.full_name}</p><p className="text-xs text-muted-foreground">{student.university_id}</p></div>
                              </div>
                              <RemoveRoomAssignmentForm studentId={student.student_id} />
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="rounded-xl border border-dashed border-border px-3 py-4 text-center text-sm text-muted-foreground">No students assigned to this room.</p>
                      )}
                    </div>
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
