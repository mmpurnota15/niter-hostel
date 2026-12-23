import Image from 'next/image'
import Link from 'next/link'

import { LoginForm } from '@/components/auth/login-form'
import { HostelLogo } from '@/components/hostel-logo'
import { hostel } from '@/lib/hostel-data'

export function LoginScreen() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-12 pb-24 sm:px-6">
      <div className="absolute inset-0 grid w-full grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="relative hidden min-w-0 lg:block">
          <Image src="/images/login-hostel.png" alt="" fill sizes="50vw" priority className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-br from-[#123f34]/85 via-[#145342]/70 to-[#0b2b23]/90" />
          <div className="absolute inset-x-0 bottom-0 p-12 text-primary-foreground">
            <p className="text-xs font-medium tracking-widest uppercase opacity-80">{hostel.tagline}</p>
            <h2 className="mt-3 max-w-md text-3xl font-semibold tracking-tight text-balance">Every resident, room and meal, managed in one place.</h2>
            <p className="mt-3 max-w-md text-sm opacity-80">Secure portal access for {hostel.name}.</p>
          </div>
        </div>
        <div className="min-w-0 bg-gradient-to-br from-[#e8efe7] via-[#f7f7f3] to-[#dce9df]" />
      </div>
      <section aria-labelledby="login-title" className="relative w-full max-w-md rounded-3xl border border-border/80 bg-card/95 p-6 shadow-2xl shadow-[#123f34]/15 backdrop-blur-sm sm:p-8">
        <div className="flex flex-col items-center text-center">
          <HostelLogo className="size-12 [&_svg]:size-6" />
          <h1 id="login-title" className="mt-4 text-2xl font-semibold tracking-tight text-balance">NITER Girls Hostel Portal</h1>
          <p className="mt-2 text-sm text-muted-foreground text-pretty">For existing residents and authorized hostel staff.</p>
        </div>
        <div className="mt-8"><LoginForm /></div>
        <div className="mt-6 border-t border-border pt-5 text-center">
          <p className="text-sm text-muted-foreground">New applicant?</p>
          <Link href="/apply" className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">Apply for hostel <ArrowRightFallback /></Link>
          <p className="mt-4 text-xs text-muted-foreground"><Link href="/" className="hover:underline">Back to main website</Link></p>
        </div>
      </section>
    </main>
  )
}

function ArrowRightFallback() {
  return <span aria-hidden="true">→</span>
}
