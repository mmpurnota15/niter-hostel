'import 'server-only'

import { createClient as createSupabaseClient } from '@supabase/supabase-js'

export type AccountRole = 'student' | 'staff'

export async function provisionLoginAccount(input: {
  role: AccountRole
  identifier: string
  email: string
  displayName: string
  password: string
}): Promise<{ error?: string }> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Account setup is missing server-side Supabase configuration.')
    return { error: 'Account setup is not configured. Contact the administrator.' }
  }

  const admin = createSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const identifier = input.role === 'staff' ? input.identifier.toUpperCase() : input.identifier
  const { data: existingRole, error: roleLookupError } = await admin
    .from('user_roles')
    .select('role')
    .eq('university_id', identifier)
    .maybeSingle()

  if (roleLookupError) return { error: 'Could not verify the account status. Please try again.' }
  if (existingRole) {
    return { error: existingRole.role === input.role ? 'This record already has a login account.' : 'This ID is already linked to a different role.' }
  }

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
  })

  if (createError || !created.user) {
    console.error('Auth user creation failed:', createError?.message)
    return { error: 'Could not create the login account. The email may already have an Auth account.' }
  }

  const { error: linkError } = await admin.from('user_roles').insert({
    user_id: created.user.id,
    role: input.role,
    university_id: identifier,
  })

  if (linkError) {
    console.error('Account role linking failed:', linkError.message)
    const { error: rollbackError } = await admin.auth.admin.deleteUser(created.user.id)
    if (rollbackError) console.error('Auth user rollback failed:', rollbackError.message)
    return { error: 'The login account could not be linked to the record. You can retry from Login Accounts.' }
  }

  return {}
}
