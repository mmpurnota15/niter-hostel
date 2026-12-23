import Image from 'next/image'
import Link from 'next/link'

import { LoginForm } from '@/components/auth/login-form'
import { HostelLogo } from '@/components/hostel-logo'
import { hostel } from '@/lib/hostel-data'

export function LoginScreen() {
  return (
    <main className="grid min-h-dvh bg-[#f4f7fa] lg:grid-cols-2">
      <section className="relative hidden min-h-dvh overflow-hidden bg-[#173B5E] lg:block">
        <Image src="/images/login-hostel.png" alt="" fill sizes="50vw" priority className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#102B46]/90 via-[#173B5E]/75 to-[#245B86]/60" />
        <div className="absolute left-10 top-10 flex items-center gap-3 text-white xl:left-14 xl:top-12">
          <HostelLogo className="size-12 rounded-xl bg-white/10 text-white" />
          <div className="leading-tight"><p className="text-base font-bold tracking-wide">NITER</p><p className="text-xs text-white/70">Girls Hostel</p></div>
        </div>
        <div className="absolute inset-x-0 bottom-0 p-10 text-white xl:p-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d5e7f5]">{hostel.tagline}</p>
          <h2 className="mt-4 max-w-lg text-4xl font-bold leading-tight tracking-tight xl:text-5xl">A better way to manage hostel life.</h2>
          <p className="mt-5 max-w-md text-sm leading-7 text-white/75">A secure digital space for residents, staff and hostel administration.</p>
        </div>
      </section>

      <section className="flex min-h-dvh items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">
            <HostelLogo className="size-11" />
            <div className="leading-tight"><p className="text-sm font-bold tracking-wide text-[#173B5E]">NITER</p><p className="text-xs text-slate-500">Girls Hostel</p></div>
          </div>
          <div className="rounded-3xl border border-[#dce5ed] bg-white p-6 shadow-[0_18px_55px_rgba(23,59,94,.10)] sm:p-9">
            <div className="text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#e8f0f7]"><HostelLogo className="size-10" /></div>
              <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#4d7596]">Welcome back</p>
              <h1 id="login-title" className="mt-2 text-2xl font-bold tracking-tight text-[#182638]">NITER Girls Hostel Portal</h1>
              <p className="mt-2 text-sm leading-6 text-slate-500">Sign in to continue to your resident or staff workspace.</p>
            </div>
            <div className="mt-8"><LoginForm /></div>
            <div className="mt-7 border-t border-slate-100 pt-5 text-center">
              <p className="text-sm text-slate-500">New applicant?</p>
              <Link href="/apply" className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-[#245B86] hover:underline">Apply for hostel <span aria-hidden="true">→</span></Link>
              <p className="mt-5 text-xs text-slate-400"><Link href="/" className="transition hover:text-[#245B86] hover:underline">Back to main website</Link></p>
            </div>
          </div>
          <p className="mt-6 text-center text-xs text-slate-400">NITER Girls Hostel · Resident and staff access</p>
        </div>
      </section>
    </main>
  )
}
