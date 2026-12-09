import { redirect } from 'next/navigation'

import { getSupabaseConfig } from '@/utils/supabase/config'
import { createClient } from '@/utils/supabase/server'

export type AppRole = 'admin' | 'staff' | 'student'

// Fails closed: redirects to login unless a signed-in user has exactly this role in user_roles.
export async function requireRole(role: AppRole) {
  if (!getSupabaseConfig()) {
    redirect('/login')
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: roleRecord } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle()

  if (roleRecord?.role !== role) {
    redirect('/login')
  }

  return user
}
