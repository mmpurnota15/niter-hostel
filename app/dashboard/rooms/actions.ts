'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export type RoomActionState = { error?: string; success?: string }

export async function createRoom(_state: RoomActionState, formData: FormData): Promise<RoomActionState> {
  await requireRole('admin')
  const room_number = String(formData.get('room_number') ?? '').trim()
  const room_type = String(formData.get('room_type') ?? '').trim()
  const allowedRoomTypes = ['Single', 'Double', 'Triple', 'Shared']
  const annual_rent = Number(formData.get('annual_rent'))
  const total_beds = Number(formData.get('total_beds'))

  if (!room_number || !allowedRoomTypes.includes(room_type)) return { error: 'Enter a room number and choose a valid room type.' }
  if (room_number.length > 30) return { error: 'Room number must be 30 characters or fewer.' }
  if (!Number.isFinite(annual_rent) || annual_rent < 0) return { error: 'Annual rent must be zero or more.' }
  if (!Number.isInteger(total_beds) || total_beds < 1 || total_beds > 20) return { error: 'Bed capacity must be between 1 and 20.' }

  const supabase = await createClient()
  const { error } = await supabase.from('rooms').insert({ room_number, room_type, annual_rent, total_beds })
  if (error?.code === '23505') return { error: 'That room number already exists.' }
  if (error) {
    console.error('Room creation failed:', error.message)
    return { error: 'Could not save this room. Please check the details.' }
  }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/rooms')
  return { success: 'Room added successfully.' }
}

export async function assignStudent(_state: RoomActionState, formData: FormData): Promise<RoomActionState> {
  await requireRole('admin')
  const studentId = Number(formData.get('student_id'))
  const roomId = Number(formData.get('room_id'))
  if (!Number.isInteger(studentId) || studentId < 1 || !Number.isInteger(roomId) || roomId < 1) {
    return { error: 'Choose a student and a room.' }
  }

  const supabase = await createClient()
  const { data: student, error: studentError } = await supabase
    .from('students').select('student_id, room_id').eq('student_id', studentId).maybeSingle()
  if (studentError || !student) return { error: 'Student record not found.' }
  if (student.room_id !== null) return { error: 'This student already has a room. Remove the current assignment before moving them.' }

  const { data: assignedStudent, error } = await supabase
    .from('students')
    .update({ room_id: roomId })
    .eq('student_id', studentId)
    .is('room_id', null)
    .select('student_id')
    .maybeSingle()
  if (error?.message.includes('ROOM_CAPACITY_REACHED')) return { error: 'That room is full. Choose another room.' }
  if (error?.message.includes('ROOM_NOT_FOUND')) return { error: 'That room no longer exists. Refresh and try again.' }
  if (error) {
    console.error('Room assignment failed:', error.message)
    return { error: 'Could not assign the student. Please try again.' }
  }
  if (!assignedStudent) return { error: 'This student has already been assigned a room. Refresh the page to see the latest allocation.' }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/rooms')
  revalidatePath('/dashboard/students')
  return { success: 'Student assigned to the room.' }
}

export async function removeRoomAssignment(_state: RoomActionState, formData: FormData): Promise<RoomActionState> {
  await requireRole('admin')
  const studentId = Number(formData.get('student_id'))
  if (!Number.isInteger(studentId) || studentId < 1) return { error: 'Invalid student.' }

  const supabase = await createClient()
  const { error } = await supabase.from('students').update({ room_id: null }).eq('student_id', studentId)
  if (error) {
    console.error('Room unassignment failed:', error.message)
    return { error: 'Could not remove the room assignment.' }
  }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/rooms')
  revalidatePath('/dashboard/students')
  return { success: 'Room assignment removed.' }
}
