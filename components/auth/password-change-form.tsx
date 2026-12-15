'use client'

import { useActionState } from 'react'
import { changeOwnPassword, type PasswordChangeState } from '@/app/account-settings/actions'

const initialState: PasswordChangeState = {}

export function PasswordChangeForm({ role }: { role: 'student' | 'staff' }) {
  const [state, action, pending] = useActionState(changeOwnPassword, initialState)
  return (
    <form action={action} className="space-y-4 rounded-xl border bg-card p-5">
      <input type="hidden" name="role" value={role} />
      <label className="block space-y-1.5 text-sm font-medium">
        <span>Current password</span>
        <input name="current_password" type="password" autoComplete="current-password" required className="h-11 w-full rounded-lg border border-input bg-background px-3 font-normal" />
      </label>
      <label className="block space-y-1.5 text-sm font-medium">
        <span>New password</span>
        <input name="new_password" type="password" minLength={8} autoComplete="new-password" required className="h-11 w-full rounded-lg border border-input bg-background px-3 font-normal" />
      </label>
      <label className="block space-y-1.5 text-sm font-medium">
        <span>Confirm new password</span>
        <input name="confirm_password" type="password" minLength={8} autoComplete="new-password" required className="h-11 w-full rounded-lg border border-input bg-background px-3 font-normal" />
      </label>
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-green-700">{state.success}</p>}
      <button type="submit" disabled={pending} className="h-10 w-full rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60">{pending ? 'Updating password...' : 'Change password'}</button>
      <p className="text-xs text-muted-foreground">Use at least 8 characters. Never share your password with anyone.</p>
    </form>
  )
}
