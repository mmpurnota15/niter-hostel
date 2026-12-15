'use server'

import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'
import { requireRole } from '@/utils/supabase/require-role'

export type AccountSetupState = { error?: string; success?: string }

export async function createLoginAccount(_state: AccountSetupState, formData: FormData): Promise<AccountSetupState> {
  await requireRole('admin')

  const role = String(formData.get('role') ?? '')
  const identifier = String(formData.get('identifier') ?? '').trim()
  const password = String(formData.get('password') ?? '')

  if (!['student', 'staff'].includes(role) || !identifier) {
    return { error: 'Invalid account selection. Refresh the page and try again.' }
  }
  if (password.length < 8) return { error: 'Use an initial password with at least 8 characters.' }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Account setup is missing server-side Supabase configuration.')
    return { error: 'Account setup is not configured. Contact the administrator.' }
  }

  // This client uses the service-role key and must remain on the server.
  const admin = createSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const table = role === 'student' ? 'students' : 'staff'
  const idColumn = role === 'student' ? 'university_id' : 'staff_code'
  const nameColumn = role === 'student' ? 'full_name' : 'staff_name'
  const normalizedIdentifier = role === 'staff' ? identifier.toUpperCase() : identifier

  const { data: record, error: lookupError } = await admin
    .from(table)
    .select(`${idColumn}, email, ${nameColumn}`)
    .eq(idColumn, normalizedIdentifier)
    .maybeSingle()

  if (lookupError || !record?.email) return { error: 'Could not find that registered student or staff record.' }

  const { data: existingRole, error: roleLookupError } = await admin
    .from('user_roles')
    .select('role')
    .eq('university_id', normalizedIdentifier)
    .maybeSingle()

  if (roleLookupError) return { error: 'Could not verify the account status. Please try again.' }
  if (existingRole) {
    return { error: existingRole.role === role ? 'This record already has a login account.' : 'This ID is already linked to a different role.' }
  }

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: record.email,
    password,
    email_confirm: true,
  })

  if (createError || !created.user) {
    console.error('Auth user creation failed:', createError?.message)
    return { error: 'Could not create the login account. The email may already have an Auth account.' }
  }

  const { error: linkError } = await admin.from('user_roles').insert({
    user_id: created.user.id,
    role,
    university_id: normalizedIdentifier,
  })

  if (linkError) {
    console.error('Account role linking failed:', linkError.message)
    const { error: rollbackError } = await admin.auth.admin.deleteUser(created.user.id)
    if (rollbackError) console.error('Auth user rollback failed:', rollbackError.message)
    return { error: 'The login account could not be linked to the record. Please retry or contact the administrator.' }
  }

  revalidatePath('/dashboard/accounts')
  revalidatePath('/dashboard/students')
  revalidatePath('/dashboard/staff')
  return { success: `Login account created for ${record[nameColumn] ?? normalizedIdentifier}.` }
}


export async function resetLoginPassword(_state: AccountSetupState, formData: FormData): Promise<AccountSetupState> {
  await requireRole('admin')

  const role = String(formData.get('role') ?? '')
  const identifier = String(formData.get('identifier') ?? '').trim()
  const password = String(formData.get('password') ?? '')

  if (!['student', 'staff'].includes(role) || !identifier) {
    return { error: 'Invalid account selection. Refresh the page and try again.' }
  }
  if (password.length < 8) return { error: 'Use a new password with at least 8 characters.' }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Password reset is missing server-side Supabase configuration.')
    return { error: 'Password reset is not configured. Contact the administrator.' }
  }

  // Admin Auth operations must stay server-side. Never send this key to the browser.
  const admin = createSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const normalizedIdentifier = role === 'staff' ? identifier.toUpperCase() : identifier
  const { data: roleRecord, error: lookupError } = await admin
    .from('user_roles')
    .select('user_id, role')
    .eq('university_id', normalizedIdentifier)
    .maybeSingle()

  if (lookupError) {
    console.error('Password reset account lookup failed:', lookupError.message)
    return { error: 'Could not verify this account. Please try again.' }
  }
  if (!roleRecord || roleRecord.role !== role) {
    return { error: 'No matching login account was found for this ID and role.' }
  }

  const { error: updateError } = await admin.auth.admin.updateUserById(roleRecord.user_id, {
    password,
  })

  if (updateError) {
    console.error('Password reset failed:', updateError.message)
    return { error: 'Could not reset this password. Please try again.' }
  }

  revalidatePath('/dashboard/accounts')
  return { success: `Password reset successfully for ${normalizedIdentifier}. Share the new password privately.` }
}
