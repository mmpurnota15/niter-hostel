'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { createClient } from '@/utils/supabase/client'

const loginRoles = [
  { value: 'admin', label: 'Admin', route: '/dashboard' },
  { value: 'staff', label: 'Staff', route: '/staff-portal' },
  { value: 'student', label: 'Student', route: '/student-portal' },
] as const

type LoginRoleOption = (typeof loginRoles)[number]

// Credential errors stay generic so the form does not reveal which emails are registered.
// Errors the user can act on are passed through.
function loginErrorMessage(error: unknown): string {
  const { code, status } = (error ?? {}) as { code?: string; status?: number }

  if (code === 'email_not_confirmed') {
    return 'Please confirm your email address before signing in.'
  }
  if (code === 'over_request_rate_limit' || status === 429) {
    return 'Too many attempts. Please wait a moment and try again.'
  }
  if (code === 'invalid_credentials') {
    return 'Invalid email or password.'
  }
  return 'Something went wrong. Please try again.'
}

export function LoginForm() {
  const router = useRouter()
  const [selectedRole, setSelectedRole] = useState<LoginRoleOption>(loginRoles[0])
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const supabase = createClient()
      let userId: string

      if (selectedRole.value === 'admin') {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: identifier.trim(),
          password,
        })

        if (error) {
          setErrorMessage(loginErrorMessage(error))
          return
        }
        userId = data.user.id
      } else {
        const response = await fetch('/api/auth/id-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            role: selectedRole.value,
            identifier,
            password,
          }),
        })
        const result = await response.json()

        if (!response.ok || !result.session) {
          setErrorMessage(result.error ?? 'Invalid ID or password.')
          return
        }

        const { data, error } = await supabase.auth.setSession(result.session)
        if (error || !data.user) {
          setErrorMessage('We could not complete sign-in. Please try again.')
          return
        }
        userId = data.user.id
      }

      const { data: roleRecord, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .maybeSingle()

      if (roleError) {
        await supabase.auth.signOut()
        setErrorMessage('We could not verify your role. Please try again.')
        return
      }

      if (roleRecord?.role !== selectedRole.value) {
        await supabase.auth.signOut()
        setErrorMessage(
          `This account does not have ${selectedRole.label} access. Select the correct tab and try again.`,
        )
        return
      }

      router.replace(selectedRole.route)
      router.refresh()
    } catch {
      setErrorMessage('Sign-in is not available right now. Please try again later.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div
        role="group"
        aria-label="Sign in as"
        className="grid grid-cols-3 gap-1.5 rounded-xl border border-border/70 bg-muted/60 p-1.5"
      >
        {loginRoles.map((option) => {
          const isSelected = selectedRole.value === option.value

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedRole(option)}
              className={cn(
                'h-10 rounded-lg text-sm font-semibold transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                isSelected
                  ? 'bg-card text-primary shadow-sm ring-1 ring-border/60'
                  : 'text-muted-foreground hover:bg-background/70 hover:text-foreground',
              )}
            >
              {option.label}
            </button>
          )
        })}
      </div>

      <div className="space-y-2">
        <label htmlFor="login-identifier" className="text-sm font-medium">
          {selectedRole.value === 'student' ? 'University ID' : selectedRole.value === 'staff' ? 'Staff Code' : 'Admin Email'}
        </label>
        <Input
          id="login-identifier"
          name="identifier"
          type="text"
          autoComplete="username"
          placeholder={selectedRole.value === "student" ? "e.g., CS 2405056" : selectedRole.value === "staff" ? "e.g., STF-001" : "admin@niter.edu"}
          required
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          className="h-12 rounded-xl px-3 shadow-sm transition focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="login-password" className="text-sm font-medium">
          Password
        </label>
        <Input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="h-11 px-3"
        />
      </div>

      {errorMessage && (
        <p role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <Button type="submit" size="lg" disabled={isSubmitting} className="h-12 w-full rounded-xl text-sm font-semibold shadow-md shadow-primary/15 transition hover:brightness-105">
        {isSubmitting ? 'Logging in...' : 'Login'}
      </Button>
    </form>
  )
}
