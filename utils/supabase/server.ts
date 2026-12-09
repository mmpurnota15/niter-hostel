import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

import { getSupabaseConfig, supabaseNotConfiguredMessage } from '@/utils/supabase/config'

// Create a new client per request; never share one across requests.
export async function createClient() {
  const config = getSupabaseConfig()
  if (!config) {
    throw new Error(supabaseNotConfiguredMessage)
  }

  const cookieStore = await cookies()

  return createServerClient(config.url, config.anonKey, {
    cookieOptions: { secure: process.env.NODE_ENV === 'production' },
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Called from a Server Component, which cannot set cookies; the middleware refreshes them.
        }
      },
    },
  })
}
