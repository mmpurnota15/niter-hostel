'use client'

import { useActionState } from 'react'
import { assignStudent, createRoom, removeRoomAssignment, type RoomActionState } from './actions'

const emptyState: RoomActionState = {}

export function CreateRoomForm() {
  const [state, action, pending] = useActionState(createRoom, emptyState)
  return (
    <form action={action} className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div>
        <h2 className="text-lg font-semibold">Add a room</h2>
        <p className="mt-1 text-sm text-muted-foreground">Create a room and set its annual rent and bed capacity.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm font-medium">Room number
          <input name="room_number" required placeholder="e.g. 201" className="h-11 w-full rounded-xl border border-input bg-background px-3 font-normal transition-colors focus-visible:ring-2 focus-visible:ring-ring" />
        </label>
        <label className="space-y-1.5 text-sm font-medium">Room type
          <select name="room_type" required defaultValue="" className="h-10 w-full rounded-lg border border-input bg-background px-3 font-normal">
            <option value="" disabled>Select room type</option>
            <option value="Single">Single</option><option value="Double">Double</option><option value="Triple">Triple</option><option value="Shared">Shared</option>
          </select>
        </label>
        <label className="space-y-1.5 text-sm font-medium">Annual rent (৳)
          <input name="annual_rent" type="number" min="0" step="0.01" required placeholder="e.g. 24000" className="h-10 w-full rounded-lg border border-input bg-background px-3 font-normal" />
        </label>
        <label className="space-y-1.5 text-sm font-medium">Total beds
          <input name="total_beds" type="number" min="1" max="20" step="1" required placeholder="e.g. 4" className="h-10 w-full rounded-lg border border-input bg-background px-3 font-normal" />
        </label>
      </div>
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-green-700">{state.success}</p>}
      <button disabled={pending} className="h-10 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground disabled:opacity-60">{pending ? 'Saving...' : 'Add room'}</button>
    </form>
  )
}

type StudentOption = { student_id: number; university_id: string; full_name: string }
type RoomOption = { room_id: number; room_number: string; total_beds: number; occupied: number }

export function RoomAllocationForm({ students, rooms }: { students: StudentOption[]; rooms: RoomOption[] }) {
  const [state, action, pending] = useActionState(assignStudent, emptyState)
  const availableRooms = rooms.filter((room) => room.occupied < room.total_beds)
  return (
    <form action={action} className="space-y-4 rounded-xl border border-border bg-card p-5">
      <div>
        <h2 className="text-lg font-semibold">Allocate a room</h2>
        <p className="mt-1 text-sm text-muted-foreground">Assign an unallocated student to a room with available beds.</p>
      </div>
      {students.length === 0 || availableRooms.length === 0 ? (
        <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
          {students.length === 0 ? 'No unallocated students are available. Add a student or remove an existing room assignment.' : 'No rooms with available beds. Add a room or increase capacity first.'}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-medium">Student
            <select name="student_id" required defaultValue="" className="h-10 w-full rounded-lg border border-input bg-background px-3 font-normal">
              <option value="" disabled>Select a student</option>
              {students.map((student) => <option key={student.student_id} value={student.student_id}>{student.full_name} ({student.university_id})</option>)}
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-medium">Room
            <select name="room_id" required defaultValue="" className="h-10 w-full rounded-lg border border-input bg-background px-3 font-normal">
              <option value="" disabled>Select a room</option>
              {availableRooms.map((room) => <option key={room.room_id} value={room.room_id}>Room {room.room_number} — {room.total_beds - room.occupied} bed(s) left</option>)}
            </select>
          </label>
        </div>
      )}
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-green-700">{state.success}</p>}
      <button disabled={pending || students.length === 0 || availableRooms.length === 0} className="h-10 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground disabled:opacity-60">{pending ? 'Assigning...' : 'Assign room'}</button>
    </form>
  )
}

export function RemoveRoomAssignmentForm({ studentId }: { studentId: number }) {
  const [state, action, pending] = useActionState(removeRoomAssignment, emptyState)
  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="student_id" value={studentId} />
      <button disabled={pending} className="text-xs font-medium text-destructive underline underline-offset-2 disabled:opacity-50">{pending ? 'Removing...' : 'Remove room'}</button>
      {state.error && <span role="alert" className="text-xs text-destructive">{state.error}</span>}
      {state.success && <span role="status" className="text-xs text-green-700">{state.success}</span>}
    </form>
  )
}
