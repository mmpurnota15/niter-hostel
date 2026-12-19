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
    <form action={action} className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div>
        <h2 className="text-lg font-semibold">Add a student</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter the student and guardian details. Fields marked required must be completed.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <label key={field.name} className="space-y-1.5 text-sm font-medium">
            <span>{field.label}{'required' in field && field.required ? ' *' : ''}</span>
            <input
              name={field.name}
              type={'type' in field ? field.type : 'text'}
              placeholder={field.placeholder}
              required={'required' in field ? field.required : false}
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal transition-colors focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
        ))}
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-4">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" name="create_login_account" className="size-4 accent-primary" />
          Create login account now
        </label>
        <label className="block space-y-1.5 text-sm font-medium">
          <span>Initial password <span className="font-normal text-muted-foreground">— required only if creating an account</span></span>
          <input name="initial_password" type="password" minLength={8} autoComplete="new-password" placeholder="At least 8 characters" className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal" />
        </label>
        <p className="text-xs text-muted-foreground">The student can sign in using their University ID and this password. Share it privately.</p>
      </div>

      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-green-700">{state.success}</p>}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? 'Saving...' : 'Add student'}
      </button>
    </form>
  )
}
