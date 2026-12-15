'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

function readDate(value: FormDataEntryValue | null) {
  const raw = String(value ?? '')
  const date = new Date(`${raw}+06:00`)
  return Number.isNaN(date.getTime()) ? null : date
}

async function getStudent(userId: string) {
  const supabase = await createClient()
  const { data: role } = await supabase.from('user_roles').select('university_id').eq('user_id', userId).maybeSingle()
  if (!role?.university_id) throw new Error('Student account is not linked.')
  const { data: student } = await supabase.from('students').select('student_id').eq('university_id', role.university_id).maybeSingle()
  if (!student) throw new Error('Student record not found.')
  return { supabase, student }
}

export async function submitLeaveRequest(formData: FormData) {
  const user = await requireRole('student')
  const destination = String(formData.get('destination') ?? '').trim()
  const reason = String(formData.get('reason') ?? '').trim()
  const departure = readDate(formData.get('departure_at'))
  const expectedReturn = readDate(formData.get('expected_return_at'))
  if (destination.length < 2 || destination.length > 200 || reason.length < 5 || reason.length > 1000) throw new Error('Please enter a valid destination and reason.')
  if (!departure || !expectedReturn || expectedReturn <= departure || departure.getTime() < Date.now() - 60000) throw new Error('Choose a future departure and a later return time.')
  const { supabase, student } = await getStudent(user.id)
  const { error } = await supabase.from('leave_requests').insert({
    student_id: student.student_id, destination, reason,
    departure_at: departure.toISOString(), expected_return_at: expectedReturn.toISOString(), status: 'Pending',
  })
  if (error) {
    console.error('Leave request submission failed:', error.message)
    throw new Error('Could not submit your leave request. Please try again.')
  }
  revalidatePath('/student-portal/leave')
  revalidatePath('/dashboard/leaves')
  redirect('/student-portal/leave?submitted=1')
}

export async function resubmitLeaveRequest(formData: FormData) {
  const user = await requireRole('student')
  const id = Number(formData.get('leave_request_id'))
  const destination = String(formData.get('destination') ?? '').trim()
  const reason = String(formData.get('reason') ?? '').trim()
  const departure = readDate(formData.get('departure_at'))
  const expectedReturn = readDate(formData.get('expected_return_at'))
  if (!Number.isInteger(id) || id < 1 || destination.length < 2 || destination.length > 200 || reason.length < 5 || reason.length > 1000) throw new Error('Please check the request details.')
  if (!departure || !expectedReturn || expectedReturn <= departure) throw new Error('Return time must be after departure time.')
  const { supabase, student } = await getStudent(user.id)
  const { data, error } = await supabase.from('leave_requests').update({
    destination, reason, departure_at: departure.toISOString(), expected_return_at: expectedReturn.toISOString(),
    status: 'Resubmitted', updated_at: new Date().toISOString(),
  }).eq('leave_request_id', id).eq('student_id', student.student_id).eq('status', 'Needs Correction').select('leave_request_id').maybeSingle()
  if (error || !data) throw new Error('This request is not waiting for correction, or could not be updated.')
  const { error: feedbackError } = await supabase.from('leave_request_feedback').insert({
    leave_request_id: id, event_type: 'resubmitted', message: 'Student updated the request and resubmitted it.',
    actor_user_id: user.id, actor_role: 'student',
  })
  if (feedbackError) throw new Error('The request was updated, but its history could not be recorded. Contact the warden.')
  revalidatePath('/student-portal/leave')
  revalidatePath('/dashboard/leaves')
  redirect('/student-portal/leave?resubmitted=1')
}
