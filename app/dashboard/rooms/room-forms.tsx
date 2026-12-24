'use client'

import { useActionState } from 'react'
import { BedDouble, DoorOpen, UserRoundPlus } from 'lucide-react'
import { assignStudent, createRoom, removeRoomAssignment, type RoomActionState } from './actions'

const emptyState: RoomActionState = {}

const fieldClass = 'h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring'

export function CreateRoomForm() {
  const [state, action, pending] = useActionState(createRoom, emptyState)
  return (
    <form action={action} className="flex h-full flex-col gap-4 rounded-2xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><DoorOpen className="size-5" /></div>
        <div><h2 className="font-semibold">Add a room</h2><p className="mt-1 text-sm leading-5 text-muted-foreground">Set up a new room with its rent and bed capacity.</p></div>
      </div>
      <div className="grid flex-1 gap-3 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm font-medium">Room number
          <input name="room_number" required placeholder="e.g. 201" className={fieldClass} />
        </label>
        <label className="space-y-1.5 text-sm font-medium">Room type
          <select name="room_type" required defaultValue="" className={fieldClass}>
            <option value="" disabled>Select room type</option>
            <option value="Single">Single</option><option value="Double">Double</option><option value="Triple">Triple</option><option value="Shared">Shared</option>
          </select>
        </label>
        <label className="space-y-1.5 text-sm font-medium">Annual rent (৳)
          <input name="annual_rent" type="number" min="0" step="0.01" required placeholder="e.g. 24000" className={fieldClass} />
        </label>
        <label className="space-y-1.5 text-sm font-medium">Total beds
          <input name="total_beds" type="number" min="1" max="20" step="1" required placeholder="e.g. 4" className={fieldClass} />
        </label>
      </div>
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-green-700">{state.success}</p>}
      <button disabled={pending} className="inline-flex h-10 w-fit items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity disabled:opacity-60">{pending ? 'Saving...' : 'Add room'}</button>
    </form>
  )
}

type StudentOption = { student_id: number; university_id: string; full_name: string }
type RoomOption = { room_id: number; room_number: string; total_beds: number; occupied: number }

export function RoomAllocationForm({ students, rooms }: { students: StudentOption[]; rooms: RoomOption[] }) {
  const [state, action, pending] = useActionState(assignStudent, emptyState)
  const availableRooms = rooms.filter((room) => room.occupied < room.total_beds)
  return (
    <form action={action} className="flex h-full flex-col gap-4 rounded-2xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"><UserRoundPlus className="size-5" /></div>
        <div><h2 className="font-semibold">Allocate a room</h2><p className="mt-1 text-sm leading-5 text-muted-foreground">Assign an unallocated student to a room with free beds.</p></div>
      </div>
      {students.length === 0 || availableRooms.length === 0 ? (
        <p className="flex-1 rounded-xl border border-dashed border-border bg-muted/30 p-4 text-sm leading-6 text-muted-foreground">
          {students.length === 0 ? 'All registered students already have a room assignment.' : 'There are no available beds right now. Add a room or increase capacity first.'}
        </p>
      ) : (
        <div className="grid flex-1 content-start gap-3 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-medium">Student
            <select name="student_id" required defaultValue="" className={fieldClass}>
              <option value="" disabled>Select a student</option>
              {students.map((student) => <option key={student.student_id} value={student.student_id}>{student.full_name} ({student.university_id})</option>)}
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-medium">Room
            <select name="room_id" required defaultValue="" className={fieldClass}>
              <option value="" disabled>Select a room</option>
              {availableRooms.map((room) => <option key={room.room_id} value={room.room_id}>Room {room.room_number} — {room.total_beds - room.occupied} bed(s) left</option>)}
            </select>
          </label>
        </div>
      )}
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-green-700">{state.success}</p>}
      <button disabled={pending || students.length === 0 || availableRooms.length === 0} className="inline-flex h-10 w-fit items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity disabled:opacity-50">{pending ? 'Assigning...' : 'Assign room'}</button>
    </form>
  )
}

export function RemoveRoomAssignmentForm({ studentId }: { studentId: number }) {
  const [state, action, pending] = useActionState(removeRoomAssignment, emptyState)
  return (
    <form action={action} className="flex shrink-0 items-center gap-2">
      <input type="hidden" name="student_id" value={studentId} />
      <button disabled={pending} className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50">{pending ? 'Removing...' : 'Remove'}</button>
      {state.error && <span role="alert" className="max-w-32 text-xs text-destructive">{state.error}</span>}
      {state.success && <span role="status" className="max-w-32 text-xs text-green-700">{state.success}</span>}
    </form>
  )
}
