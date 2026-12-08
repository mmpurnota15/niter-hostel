import { GraduationCap, Info, ShieldCheck } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { HostelLogo } from '@/components/hostel-logo'
import { buttonVariants } from '@/components/ui/button'
import { hostel } from '@/lib/hostel-data'
import { cn } from '@/lib/utils'

export function LoginScreen() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-12 pb-24 sm:px-6">
      <div className="absolute inset-0 grid w-full grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="relative hidden min-w-0 lg:block">
          <Image
            src="/images/login-hostel.png"
            alt=""
            fill
            sizes="50vw"
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-primary/85" />
          <div className="absolute inset-x-0 bottom-0 p-12 text-primary-foreground">
            <p className="text-xs font-medium tracking-widest uppercase opacity-80">
              {hostel.tagline}
            </p>
            <h2 className="mt-3 max-w-md text-3xl font-semibold tracking-tight text-balance">
              Every resident, room and meal, managed in one place.
            </h2>
            <p className="mt-3 max-w-md text-sm opacity-80">
              Secure administrator access for {hostel.name}.
            </p>
          </div>
        </div>
        <div className="min-w-0 bg-muted" />
      </div>

      <section
        aria-labelledby="login-title"
        className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8"
      >
        <div className="flex flex-col items-center text-center">
          <HostelLogo className="size-12 [&_svg]:size-6" />
          <p className="mt-4 text-sm font-medium text-muted-foreground">{hostel.name}</p>
          <h1 id="login-title" className="mt-1 text-2xl font-semibold tracking-tight">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-muted-foreground text-pretty">
            Choose a demo account to explore the portal.
          </p>
        </div>

        <div className="mt-8 space-y-3">
          <Link href="/admin" className={cn(buttonVariants({ size: 'lg' }), 'h-11 w-full text-sm')}>
            <ShieldCheck aria-hidden="true" />
            Login as Admin (Warden)
          </Link>
          <Link
            href="/student"
            className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-11 w-full text-sm')}
          >
            <GraduationCap aria-hidden="true" />
            Login as Student
          </Link>
        </div>

        <p className="mt-6 flex items-start justify-center gap-2 text-xs text-muted-foreground">
          <Info aria-hidden="true" className="mt-px size-3.5 shrink-0" />
          <span className="text-pretty">
            Demo mode: no password is needed and no data is protected yet.
          </span>
        </p>
      </section>
    </main>
  )
}
