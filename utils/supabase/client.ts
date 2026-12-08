import { createBrowserClient } from '@supabase/ssr'

import { getSupabaseConfig, supabaseNotConfiguredMessage } from '@/utils/supabase/config'

export function createClient() {
  const config = getSupabaseConfig()
  if (!config) {
    throw new Error(supabaseNotConfiguredMessage)
  }

  return createBrowserClient(config.url, config.anonKey, {
    // Secure cookies in production only, so localhost sessions still work.
    cookieOptions: { secure: process.env.NODE_ENV === 'production' },
  })
}
