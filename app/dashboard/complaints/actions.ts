'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export async function assignComplaint(formData: FormData) {
  await requireRole('admin')
  const complaintId = Number(formData.get('complaint_id'))
  const staffId = Number(formData.get('staff_id'))
  if (!Number.isInteger(complaintId) || complaintId < 1 || !Number.isInteger(staffId) || staffId < 1) {
    throw new Error('Choose a valid complaint and staff member.')
  }
  const supabase = await createClient()
  const { error } = await supabase.rpc('admin_assign_complaint', {
    p_complaint_id: complaintId,
    p_staff_id: staffId,
  })
  if (error) {
    console.error('Complaint assignment failed:', error.message)
    throw new Error('Could not assign this complaint. Please refresh and try again.')
  }
  revalidatePath('/dashboard/complaints')
  revalidatePath('/staff-portal')
  revalidatePath('/dashboard')
}
