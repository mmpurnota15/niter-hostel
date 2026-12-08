'use client'

import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, LockKeyhole } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const AUTH_NOT_CONNECTED_MESSAGE =
  'Admin sign-in is not connected yet. Connect an authentication provider to enable access.'

export function LoginForm() {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatusMessage(AUTH_NOT_CONNECTED_MESSAGE)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="admin-email" className="text-sm font-medium">
          Admin Email
        </label>
        <Input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="username"
          placeholder="admin@hostel.edu"
          required
          className="h-11 px-3"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="admin-password" className="text-sm font-medium">
          Password
        </label>
        <div className="relative">
          <Input
            id="admin-password"
            name="password"
            type={isPasswordVisible ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            className="h-11 px-3 pr-11"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
            aria-pressed={isPasswordVisible}
            onClick={() => setIsPasswordVisible((visible) => !visible)}
            className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground"
          >
            {isPasswordVisible ? <EyeOff /> : <Eye />}
          </Button>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        <input
          type="checkbox"
          name="remember"
          className="size-4 rounded border-input accent-primary"
        />
        Remember me
      </label>

      {statusMessage && (
        <p
          role="status"
          className="rounded-lg border border-border bg-muted px-3 py-2 text-sm text-muted-foreground"
        >
          {statusMessage}
        </p>
      )}

      <Button type="submit" className="h-11 w-full text-sm">
        <LockKeyhole aria-hidden="true" />
        Secure Login
      </Button>
    </form>
  )
}
