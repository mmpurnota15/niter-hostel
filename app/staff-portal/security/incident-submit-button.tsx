'use client'

import { useFormStatus } from 'react-dom'

export function IncidentSubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? 'Submitting…' : 'Submit incident report'}
    </button>
  )
}
