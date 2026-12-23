'use client'

import { useActionState } from 'react'
import { submitAdmissionApplication, type AdmissionFormState } from './actions'

const initialState: AdmissionFormState = {}

const inputClass = 'mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15'
const labelClass = 'block text-sm font-medium text-foreground'

export function AdmissionApplicationForm() {
  const [state, action, pending] = useActionState(submitAdmissionApplication, initialState)

  return (
    <form action={action} className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-8">
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Hostel admission</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">Student application form</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Use your official NITER University ID. The Warden will review your details and documents before approving your application.
        </p>
      </div>

      <div className="space-y-7">
        <section>
          <h3 className="mb-4 text-sm font-semibold">Student information</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>University ID *
              <input className={inputClass} name="university_id" required maxLength={40} placeholder="Your official University ID" />
            </label>
            <label className={labelClass}>Full name *
              <input className={inputClass} name="full_name" required maxLength={120} />
            </label>
            <label className={labelClass}>Email address *
              <input className={inputClass} name="email" type="email" required maxLength={160} />
            </label>
            <label className={labelClass}>Phone number *
              <input className={inputClass} name="phone" type="tel" required maxLength={30} placeholder="01XXXXXXXXX" />
            </label>
            <label className={labelClass}>Date of birth
              <input className={inputClass} name="date_of_birth" type="date" />
            </label>
            <label className={labelClass}>Department *
              <input className={inputClass} name="department" required maxLength={80} placeholder="e.g. CSE" />
            </label>
            <label className={labelClass}>Batch / session *
              <input className={inputClass} name="batch" required maxLength={40} placeholder="e.g. 24" />
            </label>
            <label className={labelClass}>Blood group
              <select className={inputClass} name="blood_group" defaultValue="">
                <option value="">Select if known</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => <option key={group}>{group}</option>)}
              </select>
            </label>
            <label className={`${labelClass} sm:col-span-2`}>Present address *
              <textarea className="mt-1.5 min-h-24 w-full rounded-xl border border-input bg-background px-3 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" name="present_address" required maxLength={1000} />
            </label>
          </div>
        </section>

        <section className="border-t border-border pt-6">
          <h3 className="mb-4 text-sm font-semibold">Guardian and emergency contact</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>Guardian name *
              <input className={inputClass} name="guardian_name" required maxLength={120} />
            </label>
            <label className={labelClass}>Guardian phone *
              <input className={inputClass} name="guardian_phone" required maxLength={30} />
            </label>
            <label className={labelClass}>Emergency contact
              <input className={inputClass} name="emergency_contact" type="tel" maxLength={30} />
            </label>
            <label className={labelClass}>Preferred room type <span className="font-normal text-muted-foreground">(optional)</span>
              <select className={inputClass} name="preferred_room_type" defaultValue="">
                <option value="">No preference</option>
                <option value="Single">Single</option>
                <option value="Double">Double</option>
                <option value="Shared">Shared</option>
              </select>
            </label>
          </div>
        </section>

        <section className="border-t border-border pt-6">
          <h3 className="mb-2 text-sm font-semibold">Required documents</h3>
          <p className="mb-4 text-xs leading-5 text-muted-foreground">PDF, JPG or PNG · Maximum 5 MB per file. Documents are stored privately and can only be reviewed by authorized hostel administrators.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>University ID card *
              <input className="mt-2 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-muted file:px-3 file:py-2 file:text-xs file:font-semibold" name="student_id_document" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" required />
            </label>
            <label className={labelClass}>NID / Birth certificate <span className="font-normal text-muted-foreground">(optional)</span>
              <input className="mt-2 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-muted file:px-3 file:py-2 file:text-xs file:font-semibold" name="identity_document" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" />
            </label>
          </div>
        </section>

        <div className="hidden" aria-hidden="true">
          <label>Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>

        <label className="flex items-start gap-3 rounded-xl bg-muted/50 p-4 text-xs leading-5 text-muted-foreground">
          <input className="mt-0.5 size-4 shrink-0 accent-primary" type="checkbox" required />
          I confirm that the information provided is accurate and that the Warden may contact me or my guardian to verify it.
        </label>

        {state.error && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{state.error}</p>}
        {state.success && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{state.success}</p>}

        <button type="submit" disabled={pending} className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
          {pending ? 'Submitting application...' : 'Submit application'}
        </button>
      </div>
    </form>
  )
}
