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
    <article className="rounded-2xl border border-[#dce6ef] bg-white p-5 shadow-[0_6px_22px_rgba(23,59,94,.045)] transition-shadow hover:shadow-[0_10px_28px_rgba(23,59,94,.08)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl text-lg ${account.role === 'student' ? 'bg-[#e8f0f7] text-[#245b86]' : 'bg-[#edf2fa] text-[#365b88]'}`} aria-hidden="true">
            {account.role === 'student' ? '👩‍🎓' : '🧑‍💼'}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-[#173b5e]">{account.name}</p>
            <p className="mt-1 truncate text-sm text-slate-500">{account.email}</p>
            <p className="mt-1 font-mono text-xs text-slate-500">{account.identifier}</p>
          </div>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${account.linked ? 'bg-[#e8f4ef] text-[#24704f]' : account.conflict ? 'bg-rose-50 text-rose-700' : 'bg-[#fff4e5] text-[#a45b16]'}`}>
          {account.linked ? 'Account linked' : account.conflict ? 'Role conflict' : 'No login account'}
        </span>
      </div>
      {!account.linked && !account.conflict && (
        <form action={action} className="mt-4 space-y-3 border-t border-[#e7edf3] pt-4">
          <input type="hidden" name="role" value={account.role} />
          <input type="hidden" name="identifier" value={account.identifier} />
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            <span>Set initial password</span>
            <input name="password" type="password" minLength={8} autoComplete="new-password" required placeholder="At least 8 characters" className="h-11 w-full rounded-xl border border-[#d7e1eb] bg-[#fbfdff] px-3 text-sm font-normal text-slate-800 outline-none transition focus:border-[#6d96b8] focus:ring-2 focus:ring-[#dceaf6]" />
          </label>
          <p className="text-xs leading-5 text-slate-500">Share this password privately with the account holder. They can sign in using this ID and password.</p>
          {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
          {state.success && <p role="status" className="text-sm text-green-700">{state.success}</p>}
          <button type="submit" disabled={pending} className="h-10 rounded-xl bg-[#245b86] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#173b5e] disabled:opacity-60">{pending ? 'Creating account...' : 'Create login account'}</button>
        </form>
      )}
      {account.linked && (
        <form action={resetAction} className="mt-4 space-y-3 border-t border-[#e7edf3] pt-4">
          <input type="hidden" name="role" value={account.role} />
          <input type="hidden" name="identifier" value={account.identifier} />
          <p className="text-sm leading-5 text-slate-600">Forgotten password? Set a new temporary password for this account. The existing password cannot be viewed.</p>
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            <span>New password</span>
            <input name="password" type="password" minLength={8} autoComplete="new-password" required placeholder="At least 8 characters" className="h-11 w-full rounded-xl border border-[#d7e1eb] bg-[#fbfdff] px-3 text-sm font-normal text-slate-800 outline-none transition focus:border-[#6d96b8] focus:ring-2 focus:ring-[#dceaf6]" />
          </label>
          {resetState.error && <p role="alert" className="text-sm text-destructive">{resetState.error}</p>}
          {resetState.success && <p role="status" className="text-sm text-green-700">{resetState.success}</p>}
          <button type="submit" disabled={resetPending} className="h-10 rounded-xl border border-[#cbd9e6] bg-white px-4 text-sm font-semibold text-[#245b86] transition-colors hover:bg-[#f3f7fb] disabled:opacity-60">{resetPending ? 'Resetting password...' : 'Reset password'}</button>
        </form>
      )}
      {account.conflict && <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm leading-5 text-rose-700">The ID is already connected under a different role. Review the user_roles table before changing it.</p>}
    </article>
  )
}

export function AccountSetup({ students, staff }: { students: AccountRow[]; staff: AccountRow[] }) {
  return (
    <div className="space-y-7">
      <section className="space-y-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e8f0f7] text-lg" aria-hidden="true">👩‍🎓</span>
          <div>
            <h2 className="text-lg font-semibold text-[#173b5e]">Student accounts</h2>
            <p className="text-sm text-slate-600">Students sign in with their University ID and the initial password you set here.</p>
          </div>
        </div>
        {students.length === 0 ? <p className="rounded-2xl border border-dashed border-[#cbd9e6] bg-white p-6 text-sm text-slate-500">Register students first. Their records will appear here when ready for login setup.</p> : <div className="grid gap-4 lg:grid-cols-2">{students.map((account) => <AccountCard key={account.identifier} account={account} />)}</div>}
      </section>
      <section className="space-y-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#edf2fa] text-lg" aria-hidden="true">🧑‍💼</span>
          <div>
            <h2 className="text-lg font-semibold text-[#173b5e]">Staff accounts</h2>
            <p className="text-sm text-slate-600">Staff sign in with their Staff Code and the initial password you set here.</p>
          </div>
        </div>
        {staff.length === 0 ? <p className="rounded-2xl border border-dashed border-[#cbd9e6] bg-white p-6 text-sm text-slate-500">Register staff members first. Their records will appear here when ready for login setup.</p> : <div className="grid gap-4 lg:grid-cols-2">{staff.map((account) => <AccountCard key={account.identifier} account={account} />)}</div>}
      </section>
    </div>
  )
}
