'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { updateStaff, type EditStaffState } from '../../actions'

const initialState: EditStaffState = {}

export function EditStaffForm({ staff }: {
  staff: { staff_id: number; staff_code: string; staff_name: string; email: string; phone: string | null; role: string; sector: string; salary: number | null }
}) {
  const actionForStaff = updateStaff.bind(null, staff.staff_id)
  const [state, action, pending] = useActionState(actionForStaff, initialState)

  return (
    <form action={action} className="space-y-5 rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
      <div>
        <h1 className="text-xl font-semibold">Edit staff details</h1>
        <p className="mt-1 text-sm text-muted-foreground">Staff code and login email are kept unchanged so sign-in remains connected.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm font-medium">Staff code<input value={staff.staff_code} readOnly className="h-11 w-full rounded-xl border bg-muted px-3 text-sm font-normal" /></label>
        <label className="space-y-1.5 text-sm font-medium">Login email<input value={staff.email} readOnly className="h-10 w-full rounded-lg border bg-muted px-3 text-sm font-normal" /></label>
        <label className="space-y-1.5 text-sm font-medium">Full name<input name="staff_name" required defaultValue={staff.staff_name} className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal transition-colors focus-visible:ring-2 focus-visible:ring-ring" /></label>
        <label className="space-y-1.5 text-sm font-medium">Phone number<input name="phone" defaultValue={staff.phone ?? ''} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal" /></label>
        <label className="space-y-1.5 text-sm font-medium">Job title / role<input name="role" required defaultValue={staff.role} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal" /></label>
        <label className="space-y-1.5 text-sm font-medium">Sector<select name="sector" required defaultValue={staff.sector} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal"><option value="Kitchen">Kitchen</option><option value="Security">Security</option><option value="Maintenance">Maintenance</option></select></label>
        <label className="space-y-1.5 text-sm font-medium sm:col-span-2">Monthly salary (৳)<input name="salary" type="number" min="0" step="0.01" defaultValue={staff.salary ?? ''} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal" /></label>
      </div>
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-green-700">{state.success}</p>}
      <div className="flex flex-wrap gap-2">
        <button disabled={pending} className="h-10 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground disabled:opacity-60">{pending ? 'Saving...' : 'Save changes'}</button>
        <Link href={`/dashboard/staff/${staff.staff_id}`} className="inline-flex h-10 items-center rounded-lg border px-5 text-sm font-medium">Cancel</Link>
      </div>
    </form>
  )
}
