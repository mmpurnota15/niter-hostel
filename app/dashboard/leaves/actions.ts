'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export async function reviewLeaveRequest(formData: FormData) {
  const user = await requireRole('admin')
  const id = Number(formData.get('leave_request_id'))
  const decision = String(formData.get('decision') ?? '')
  const message = String(formData.get('message') ?? '').trim()
  if (!Number.isInteger(id) || id < 1 || !['Approved', 'Rejected', 'Needs Correction'].includes(decision)) throw new Error('Invalid leave review.')
  if ((decision === 'Rejected' || decision === 'Needs Correction') && message.length < 3) throw new Error('A reason or correction message is required.')
  if (message.length > 1000) throw new Error('Feedback must be 1000 characters or fewer.')
  const supabase = await createClient()
  const { data, error } = await supabase.from('leave_requests').update({
    status: decision, reviewed_by: user.id, reviewed_at: new Date().toISOString(), updated_at: new Date().toISOString(),
  }).eq('leave_request_id', id).in('status', ['Pending', 'Resubmitted']).select('leave_request_id').maybeSingle()
  if (error || !data) throw new Error('This request has already been reviewed or could not be updated.')
  if (message) {
    const event_type = decision === 'Rejected' ? 'rejected' : decision === 'Needs Correction' ? 'correction_requested' : 'approved_note'
    const { error: feedbackError } = await supabase.from('leave_request_feedback').insert({
      leave_request_id: id, event_type, message, actor_user_id: user.id, actor_role: 'admin',
    })
    if (feedbackError) throw new Error('Decision saved, but feedback could not be recorded. Please contact support.')
  }
  revalidatePath('/dashboard/leaves')
  revalidatePath('/student-portal/leave')
  revalidatePath('/staff-portal/outpass')
}
