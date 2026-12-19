'use client'

import { useActionState } from 'react'
import { createLoginAccount, resetLoginPassword, type AccountSetupState } from './actions'

const initialState: AccountSetupState = {}

type AccountRow = {
  identifier: string
  name: string
  email: string
  role: 'student' | 'staff'
  linked: boolean
  conflict: boolean
}

function AccountCard({ account }: { account: AccountRow }) {
  const [state, action, pending] = useActionState(createLoginAccount, initialState)
  const [resetState, resetAction, resetPending] = useActionState(resetLoginPassword, initialState)
  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{account.name}</p>
          <p className="mt-1 text-sm text-muted-foreground">{account.email}</p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">{account.identifier}</p>
        </div>
        <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">
          {account.linked ? 'Account linked' : account.conflict ? 'Role conflict' : 'No login account'}
        </span>
      </div>
      {!account.linked && !account.conflict && (
        <form action={action} className="mt-4 space-y-3 border-t border-border pt-4">
          <input type="hidden" name="role" value={account.role} />
          <input type="hidden" name="identifier" value={account.identifier} />
          <label className="block space-y-1.5 text-sm font-medium">
            <span>Set initial password</span>
            <input name="password" type="password" minLength={8} autoComplete="new-password" required placeholder="At least 8 characters" className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal transition-colors focus-visible:ring-2 focus-visible:ring-ring" />
          </label>
          <p className="text-xs text-muted-foreground">Share this password privately with the account holder. They can sign in using this ID and password.</p>
          {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
          {state.success && <p role="status" className="text-sm text-green-700">{state.success}</p>}
          <button type="submit" disabled={pending} className="h-9 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60">{pending ? 'Creating account...' : 'Create login account'}</button>
        </form>
      )}
      {account.linked && (
        <form action={resetAction} className="mt-4 space-y-3 border-t border-border pt-4">
          <input type="hidden" name="role" value={account.role} />
          <input type="hidden" name="identifier" value={account.identifier} />
          <p className="text-sm text-muted-foreground">Forgotten password? Set a new temporary password for this account. The existing password cannot be viewed.</p>
          <label className="block space-y-1.5 text-sm font-medium">
            <span>New password</span>
            <input name="password" type="password" minLength={8} autoComplete="new-password" required placeholder="At least 8 characters" className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal" />
          </label>
          {resetState.error && <p role="alert" className="text-sm text-destructive">{resetState.error}</p>}
          {resetState.success && <p role="status" className="text-sm text-green-700">{resetState.success}</p>}
          <button type="submit" disabled={resetPending} className="h-9 rounded-lg border border-input px-4 text-sm font-medium disabled:opacity-60">{resetPending ? 'Resetting password...' : 'Reset password'}</button>
        </form>
      )}
      {account.conflict && <p className="mt-3 text-sm text-destructive">The ID is already connected under a different role. Review the user_roles table before changing it.</p>}
    </article>
  )
}

export function AccountSetup({ students, staff }: { students: AccountRow[]; staff: AccountRow[] }) {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div><h2 className="text-lg font-semibold">Student accounts</h2><p className="text-sm text-muted-foreground">Students sign in with their University ID and the initial password you set here.</p></div>
        {students.length === 0 ? <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">Register students first.</p> : <div className="grid gap-3 lg:grid-cols-2">{students.map((account) => <AccountCard key={account.identifier} account={account} />)}</div>}
      </section>
      <section className="space-y-3">
        <div><h2 className="text-lg font-semibold">Staff accounts</h2><p className="text-sm text-muted-foreground">Staff sign in with their Staff Code and the initial password you set here.</p></div>
        {staff.length === 0 ? <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">Register staff members first.</p> : <div className="grid gap-3 lg:grid-cols-2">{staff.map((account) => <AccountCard key={account.identifier} account={account} />)}</div>}
      </section>
    </div>
  )
}
