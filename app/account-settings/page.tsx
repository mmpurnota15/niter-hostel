import Link from 'next/link'
import { redirect } from 'next/navigation'
import { PasswordChangeForm } from '@/components/auth/password-change-form'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'

export default async function AccountSettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: roleRecord, error } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle()

  if (error || (roleRecord?.role !== 'student' && roleRecord?.role !== 'staff')) redirect('/login')

  const backHref = roleRecord.role === 'student' ? '/student-portal' : '/staff-portal'
  return (
    <main className="min-h-dvh bg-background px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-lg space-y-6">
        <div className="space-y-2">
          <Link href={backHref} className="text-sm text-muted-foreground hover:underline">← Back to portal</Link>
          <h1 className="text-2xl font-semibold">Account settings</h1>
          <p className="text-sm text-muted-foreground">Change your password securely. You will need your current password to confirm the change.</p>
        </div>
        <PasswordChangeForm role={roleRecord.role} />
      </div>
    </main>
  )
}
