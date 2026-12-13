'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export async function updateAssignedComplaintStatus(formData: FormData) {
  const user = await requireRole('staff')
  const complaintId = Number(formData.get('complaint_id'))
  const status = String(formData.get('status') ?? '')
  if (!Number.isInteger(complaintId) || complaintId < 1 || !['In Progress', 'Resolved'].includes(status)) throw new Error('Invalid complaint update.')
  const supabase = await createClient()
  const { data: roleRecord } = await supabase.from('user_roles').select('university_id').eq('user_id', user.id).maybeSingle()
  if (!roleRecord?.university_id) throw new Error('Staff profile is not linked.')
  const { data: member } = await supabase.from('staff').select('staff_id').eq('staff_code', roleRecord.university_id).maybeSingle()
  if (!member) throw new Error('Staff profile was not found.')
  const { error } = await supabase.from('complaints').update({ status }).eq('complaint_id', complaintId).eq('assigned_staff_id', member.staff_id)
  if (error) {
    console.error('Complaint status update failed:', error.message)
    throw new Error('Could not update complaint status.')
  }
  revalidatePath('/staff-portal')
  revalidatePath('/dashboard/complaints')
  revalidatePath('/dashboard')
}
