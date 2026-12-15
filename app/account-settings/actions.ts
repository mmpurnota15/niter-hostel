'use server'

import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'
import { requireRole, type AppRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export type PasswordChangeState = { error?: string; success?: string }

export async function changeOwnPassword(
  _state: PasswordChangeState,
  formData: FormData,
): Promise<PasswordChangeState> {
  const roleValue = String(formData.get('role') ?? '')
  if (roleValue !== 'student' && roleValue !== 'staff') {
    return { error: 'Invalid account type. Refresh the page and try again.' }
  }
  const role = roleValue as AppRole
  const user = await requireRole(role)
  const currentPassword = String(formData.get('current_password') ?? '')
  const newPassword = String(formData.get('new_password') ?? '')
  const confirmPassword = String(formData.get('confirm_password') ?? '')

  if (!currentPassword || !newPassword) return { error: 'Complete all password fields.' }
  if (newPassword.length < 8) return { error: 'Your new password must be at least 8 characters.' }
  if (newPassword !== confirmPassword) return { error: 'The new passwords do not match.' }
  if (currentPassword === newPassword) return { error: 'Choose a password different from your current one.' }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!supabaseUrl || !anonKey || !user.email) {
    return { error: 'Password change is not configured for this account. Contact the Warden.' }
  }

  // Verify the current password independently without replacing the user's active session.
  const verifier = createSupabaseClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { error: verifyError } = await verifier.auth.signInWithPassword({
    email: user.email,
    password: currentPassword,
  })
  if (verifyError) return { error: 'Your current password is incorrect.' }

  const supabase = await createClient()
  const { error: updateError } = await supabase.auth.updateUser({ password: newPassword })
  if (updateError) {
    console.error('Self-service password change failed:', updateError.message)
    return { error: 'Could not update your password. Please try again.' }
  }

  revalidatePath('/student-portal')
  revalidatePath('/staff-portal')
  return { success: 'Your password has been changed successfully.' }
}
