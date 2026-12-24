'use client'

import { useActionState } from 'react'
import { UserRoundPlus } from 'lucide-react'
import { createStaff, type StaffActionState } from './actions'

const initialState: StaffActionState = {}
const fieldClass = 'h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring'

export function StaffForm() {
  const [state, action, pending] = useActionState(createStaff, initialState)

  return (
    <form action={action} className="space-y-5 rounded-2xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><UserRoundPlus className="size-5" /></div>
        <div><h2 className="font-semibold">Register staff member</h2><p className="mt-1 text-sm text-muted-foreground">Add a staff record and assign the appropriate hostel sector.</p></div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="space-y-1.5 text-sm font-medium">Staff code
          <input name="staff_code" required placeholder="e.g. STF-001" className={fieldClass} />
        </label>
        <label className="space-y-1.5 text-sm font-medium">Full name
          <input name="staff_name" required placeholder="e.g. Ayesha Begum" className={fieldClass} />
        </label>
        <label className="space-y-1.5 text-sm font-medium">Email address
          <input name="email" type="email" required placeholder="staff@example.com" className={fieldClass} />
        </label>
        <label className="space-y-1.5 text-sm font-medium">Phone number
          <input name="phone" type="tel" placeholder="01XXXXXXXXX" className={fieldClass} />
        </label>
        <label className="space-y-1.5 text-sm font-medium">Job title / role
          <input name="role" required placeholder="e.g. Kitchen Supervisor" className={fieldClass} />
        </label>
        <label className="space-y-1.5 text-sm font-medium">Sector
          <select name="sector" required defaultValue="" className={fieldClass}>
            <option value="" disabled>Select sector</option>
            <option value="Kitchen">Kitchen</option>
            <option value="Security">Security</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </label>
        <label className="space-y-1.5 text-sm font-medium sm:col-span-2 lg:col-span-3">Monthly salary (৳) <span className="font-normal text-muted-foreground">— optional</span>
          <input name="salary" type="number" min="0" step="0.01" placeholder="e.g. 18000" className={fieldClass} />
        </label>
      </div>
      <div className="grid gap-4 rounded-xl border border-border bg-muted/20 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-end">
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" name="create_login_account" className="size-4 accent-primary" />
            Create login account now
          </label>
          <p className="text-xs leading-5 text-muted-foreground">The staff member can sign in using their Staff Code and this password. Share it privately.</p>
        </div>
        <label className="block space-y-1.5 text-sm font-medium">
          <span>Initial password <span className="font-normal text-muted-foreground">— required only if creating an account</span></span>
          <input name="initial_password" type="password" minLength={8} autoComplete="new-password" placeholder="At least 8 characters" className={fieldClass} />
        </label>
      </div>
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-green-700">{state.success}</p>}
      <button disabled={pending} className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity disabled:opacity-60">{pending ? 'Saving...' : 'Add staff member'}</button>
    </form>
  )
}
