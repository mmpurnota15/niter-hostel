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
    <div className="min-w-40 space-y-2">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          disabled={availableRooms.length === 0}
          className="text-sm font-medium text-primary underline underline-offset-4 disabled:cursor-not-allowed disabled:text-muted-foreground"
        >
          {availableRooms.length ? 'Assign room' : 'No beds available'}
        </button>
      ) : (
        <form action={action} className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="student_id" value={studentId} />
          <select
            name="room_id"
            required
            defaultValue=""
            aria-label="Choose room"
            className="h-9 max-w-44 rounded-md border border-input bg-background px-2 text-sm"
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
            className="h-9 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground disabled:opacity-60"
          >
            {pending ? 'Saving…' : 'Save'}
          </button>
          <button type="button" onClick={() => setOpen(false)} className="text-xs text-muted-foreground underline">
            Cancel
          </button>
        </form>
      )}
      {state.error && <p role="alert" className="text-xs text-destructive">{state.error}</p>}
      {state.success && <p role="status" className="text-xs text-green-700">{state.success}</p>}
    </div>
  )
}
