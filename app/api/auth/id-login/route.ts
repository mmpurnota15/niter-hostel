import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

type LoginRole = 'staff' | 'student'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const role = body?.role as LoginRole
    const identifier = typeof body?.identifier === 'string' ? body.identifier.trim() : ''
    const password = typeof body?.password === 'string' ? body.password : ''

    if (!['staff', 'student'].includes(role) || !identifier || !password) {
      return NextResponse.json({ error: 'Enter your ID and password.' }, { status: 400 })
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return NextResponse.json(
        { error: 'ID login is not configured yet. Please contact the administrator.' },
        { status: 503 },
      )
    }

    // This privileged client is server-only. It is used only to resolve an ID to an email;
    // the password is still verified by Supabase Auth using the public/anon client.
    const adminDb = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
    const authClient = createClient(supabaseUrl, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    const normalizedIdentifier = role === 'staff' ? identifier.toUpperCase() : identifier

    const { data: account, error: lookupError } =
      role === 'student'
        ? await adminDb
            .from('students')
            .select('email')
            .eq('university_id', normalizedIdentifier)
            .maybeSingle()
        : await adminDb
            .from('staff')
            .select('email')
            .eq('staff_code', normalizedIdentifier)
            .maybeSingle()

    if (lookupError || !account?.email) {
      return NextResponse.json({ error: 'Invalid ID or password.' }, { status: 401 })
    }

    const { data, error } = await authClient.auth.signInWithPassword({
      email: account.email,
      password,
    })

    if (error || !data.session || !data.user) {
      return NextResponse.json({ error: 'Invalid ID or password.' }, { status: 401 })
    }

    // Confirm that the authenticated account is actually registered for the
    // requested application role before returning its session to the browser.
    const { data: roleRecord, error: roleError } = await adminDb
      .from('user_roles')
      .select('role')
      .eq('user_id', data.user.id)
      .maybeSingle()

    if (roleError || roleRecord?.role !== role) {
      await authClient.auth.signOut()
      return NextResponse.json({ error: 'Invalid ID or password.' }, { status: 401 })
    }

    return NextResponse.json({
      session: {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      },
    }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json({ error: 'Unable to sign in right now. Please try again.' }, { status: 500 })
  }
}
