'use client'

import { useState, useActionState } from 'react'
import { assignStudent, type RoomActionState } from '@/app/dashboard/rooms/actions'

type RoomOption = { room_id: number; room_number: string; available_beds: number }

const emptyState: RoomActionState = {}

export function StudentRoomAssignment({
  studentId,
  rooms,
}: {
  studentId: number
  rooms: RoomOption[]
}) {
  const [open, setOpen] = useState(false)
  const [state, action, pending] = useActionState(assignStudent, emptyState)
  const availableRooms = rooms.filter((room) => room.available_beds > 0)

  return (
    <div className="min-w-40 space-y-2 rounded-xl">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          disabled={availableRooms.length === 0}
          className="inline-flex min-h-9 items-center rounded-lg border border-primary/20 bg-primary/5 px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground"
        >
          {availableRooms.length ? 'Assign room' : 'No beds available'}
        </button>
      ) : (
        <form action={action} className="flex flex-wrap items-center gap-2 rounded-xl border border-border/70 bg-muted/20 p-2">
          <input type="hidden" name="student_id" value={studentId} />
          <select
            name="room_id"
            required
            defaultValue=""
            aria-label="Choose room"
            className="h-10 max-w-44 rounded-lg border border-input bg-background px-3 text-sm shadow-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="" disabled>Choose room</option>
            {availableRooms.map((room) => (
              <option key={room.room_id} value={room.room_id}>
                Room {room.room_number} ({room.available_beds} free)
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={pending || availableRooms.length === 0}
            className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
          >
            {pending ? 'Saving…' : 'Save'}
          </button>
          <button type="button" onClick={() => setOpen(false)} className="rounded-md px-2 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            Cancel
          </button>
        </form>
      )}
      {state.error && <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive">{state.error}</p>}
      {state.success && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{state.success}</p>}
    </div>
  )
}
