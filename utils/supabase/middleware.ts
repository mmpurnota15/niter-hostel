import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

import { getSupabaseConfig } from '@/utils/supabase/config'

const LOGIN_PATH = '/login'

function redirectToLogin(request: NextRequest) {
  const loginUrl = request.nextUrl.clone()
  loginUrl.pathname = LOGIN_PATH
  loginUrl.search = ''
  return NextResponse.redirect(loginUrl)
}

// Refreshes the Supabase session on each request and fails closed: if Supabase
// is not configured or no user is signed in, protected requests go to the login page.
export async function updateSession(request: NextRequest) {
  const config = getSupabaseConfig()
  if (!config) {
    return redirectToLogin(request)
  }

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(config.url, config.anonKey, {
    cookieOptions: { secure: process.env.NODE_ENV === 'production' },
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        supabaseResponse = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        )
      },
    },
  })

  // Keep no code between createServerClient and getUser(); it refreshes the session.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return redirectToLogin(request)
  }

  return supabaseResponse
}
