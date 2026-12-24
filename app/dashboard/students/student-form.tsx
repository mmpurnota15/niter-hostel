'use client'

import { useActionState } from 'react'

import { createStudent, type StudentFormState } from './actions'

const initialState: StudentFormState = {}

const fields = [
  { name: 'university_id', label: 'University ID', placeholder: 'e.g. CS 2405056', required: true },
  { name: 'full_name', label: 'Full name', placeholder: 'Student full name', required: true },
  { name: 'email', label: 'Email address', placeholder: 'student@example.com', type: 'email', required: true },
  { name: 'phone', label: 'Student phone', placeholder: '01XXXXXXXXX', required: true },
  { name: 'guardian_name', label: 'Guardian name', placeholder: 'Guardian full name', required: true },
  { name: 'guardian_phone', label: 'Guardian phone', placeholder: '01XXXXXXXXX', required: true },
  { name: 'department', label: 'Department', placeholder: 'e.g. CSE', required: true },
  { name: 'batch', label: 'Batch', placeholder: 'e.g. 24', required: true },
  { name: 'blood_group', label: 'Blood group', placeholder: 'e.g. B+' },
] as const

export function StudentForm() {
  const [state, action, pending] = useActionState(createStudent, initialState)

  return (
    <form action={action} className="space-y-5 rounded-2xl border border-[#dce6ef] bg-white p-5 shadow-[0_6px_22px_rgba(23,59,94,.045)] sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#e8f0f7] text-xl" aria-hidden="true">👤</span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#52718e]">New resident</p>
          <h2 className="mt-1 text-lg font-semibold text-[#173b5e]">Add a student</h2>
          <p className="mt-1 text-sm leading-5 text-slate-600">Enter the student and guardian details. Fields marked required must be completed.</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {fields.map((field) => (
          <label key={field.name} className="space-y-1.5 text-sm font-medium text-slate-700">
            <span>{field.label}{'required' in field && field.required ? ' *' : ''}</span>
            <input
              name={field.name}
              type={'type' in field ? field.type : 'text'}
              placeholder={field.placeholder}
              required={'required' in field ? field.required : false}
              className="h-11 w-full rounded-xl border border-[#d7e1eb] bg-[#fbfdff] px-3 text-sm font-normal text-slate-800 outline-none transition focus:border-[#6d96b8] focus:ring-2 focus:ring-[#dceaf6]"
            />
          </label>
        ))}
      </div>

      <div className="space-y-3 rounded-xl border border-[#dce6ef] bg-[#f7faff] p-4">
        <div>
          <h3 className="text-sm font-semibold text-[#173b5e]">Student login</h3>
          <p className="mt-1 text-xs leading-5 text-slate-600">You can create a portal account now or add the login later.</p>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <input type="checkbox" name="create_login_account" className="size-4 accent-[#245b86]" />
          Create login account now
        </label>
        <label className="block max-w-xl space-y-1.5 text-sm font-medium text-slate-700">
          <span>Initial password <span className="font-normal text-slate-500">— required only if creating an account</span></span>
          <input name="initial_password" type="password" minLength={8} autoComplete="new-password" placeholder="At least 8 characters" className="h-11 w-full rounded-xl border border-[#d7e1eb] bg-white px-3 text-sm font-normal text-slate-800 outline-none transition focus:border-[#6d96b8] focus:ring-2 focus:ring-[#dceaf6]" />
        </label>
        <p className="text-xs text-slate-500">The student can sign in using their University ID and this password. Share it privately.</p>
      </div>

      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-green-700">{state.success}</p>}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 items-center justify-center rounded-xl bg-[#245b86] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#173b5e] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? 'Saving...' : 'Add student'}
      </button>
    </form>
  )
}
