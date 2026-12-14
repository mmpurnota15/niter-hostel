'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { provisionLoginAccount } from '@/utils/supabase/provision-login-account'

export type StaffActionState = { error?: string; success?: string }

const sectors = ['Kitchen', 'Security', 'Maintenance'] as const

export async function createStaff(_state: StaffActionState, formData: FormData): Promise<StaffActionState> {
  await requireRole('admin')

  const staff_code = String(formData.get('staff_code') ?? '').trim().toUpperCase()
  const staff_name = String(formData.get('staff_name') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const phone = String(formData.get('phone') ?? '').trim()
  const role = String(formData.get('role') ?? '').trim()
  const sector = String(formData.get('sector') ?? '').trim()
  const salaryValue = String(formData.get('salary') ?? '').trim()

  if (!staff_code || !staff_name || !email || !role || !sector) return { error: 'Complete all required fields.' }
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) return { error: 'Enter a valid email address.' }
  if (!sectors.includes(sector as (typeof sectors)[number])) return { error: 'Choose a valid staff sector.' }
  const salary = salaryValue === '' ? null : Number(salaryValue)
  if (salary !== null && (!Number.isFinite(salary) || salary < 0)) return { error: 'Salary must be zero or more.' }

  const createAccount = formData.get('create_login_account') === 'on'
  const password = String(formData.get('initial_password') ?? '')
  if (createAccount && password.length < 8) return { error: 'For a login account, use an initial password with at least 8 characters.' }

  const supabase = await createClient()
  const { error } = await supabase.from('staff').insert({ staff_code, staff_name, email, phone: phone || null, role, sector, salary })
  if (error?.code === '23505') return { error: 'That staff code or email is already registered.' }
  if (error) {
    console.error('Staff creation failed:', error.message)
    return { error: 'Could not save this staff record. Please check the details.' }
  }

  let message = 'Staff record added successfully.'
  if (createAccount) {
    const account = await provisionLoginAccount({ role: 'staff', identifier: staff_code, email, displayName: staff_name, password })
    message = account.error
      ? `Staff record saved, but the login account was not created: ${account.error} Open Login Accounts to retry.`
      : 'Staff record and login account created successfully.'
  }

  revalidatePath('/dashboard/staff')
  revalidatePath('/dashboard/accounts')
  return { success: message }
}
