'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

async function runSecurityAction(formData: FormData, rpc: 'record_leave_exit' | 'record_leave_return') {
  const user = await requireRole('staff')
  const id = Number(formData.get('leave_request_id'))
  if (!Number.isInteger(id) || id < 1) throw new Error('Invalid leave request.')
  const supabase = await createClient()
  const { data: role } = await supabase.from('user_roles').select('university_id').eq('user_id', user.id).maybeSingle()
  if (!role?.university_id) throw new Error('Staff account is not linked.')
  const { data: member } = await supabase.from('staff').select('sector').eq('staff_code', role.university_id).maybeSingle()
  if (member?.sector !== 'Security') throw new Error('Only Security staff can record exits and returns.')
  const { error } = await supabase.rpc(rpc, { p_leave_request_id: id })
  if (error) {
    console.error('Outpass security action failed:', error.message)
    throw new Error(rpc === 'record_leave_exit' ? 'Could not record student exit.' : 'Could not record student return.')
  }
  revalidatePath('/staff-portal/outpass')
  revalidatePath('/dashboard/leaves')
}

export async function recordLeaveExit(formData: FormData) {
  return runSecurityAction(formData, 'record_leave_exit')
}

export async function recordLeaveReturn(formData: FormData) {
  return runSecurityAction(formData, 'record_leave_return')
}
