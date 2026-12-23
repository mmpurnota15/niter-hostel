import Image from 'next/image'
import Link from 'next/link'

import { LoginForm } from '@/components/auth/login-form'
import { HostelLogo } from '@/components/hostel-logo'
import { hostel } from '@/lib/hostel-data'

export function LoginScreen() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#eef3f7] px-4 py-12 sm:px-6">
      <div className="absolute inset-0 grid grid-cols-1 lg:grid-cols-2">
        <div className="relative hidden min-w-0 lg:block">
          <Image src="/images/login-hostel.png" alt="" fill sizes="50vw" priority className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-br from-[#102B46]/90 via-[#173B5E]/75 to-[#245B86]/85" />
          <div className="absolute left-10 top-10 flex items-center gap-3 text-white xl:left-14 xl:top-12">
            <HostelLogo className="size-12 rounded-xl bg-white/10 text-white" />
            <div className="leading-tight"><p className="text-base font-bold tracking-wide">NITER</p><p className="text-xs text-white/70">Girls Hostel</p></div>
          </div>
          <div className="absolute inset-x-0 bottom-0 p-10 text-white xl:p-14">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d5e7f5]">{hostel.tagline}</p>
            <h2 className="mt-4 max-w-lg text-4xl font-bold leading-tight tracking-tight xl:text-5xl">A better way to manage hostel life.</h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-white/75">A secure digital space for residents, staff and hostel administration.</p>
          </div>
        </div>
        <div className="hidden bg-gradient-to-br from-[#e8f0f7] via-[#f5f8fb] to-[#dce8f1] lg:block" />
      </div>
      <section aria-labelledby="login-title" className="relative z-10 w-full max-w-md rounded-3xl border border-[#d5e1eb] bg-white/95 p-6 shadow-[0_24px_70px_rgba(16,43,70,.18)] backdrop-blur-sm sm:p-9">
        <div className="flex flex-col items-center text-center">
          <HostelLogo className="size-12 [&_svg]:size-6" />
          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#4d7596]">Welcome back</p>
          <h1 id="login-title" className="mt-2 text-2xl font-bold tracking-tight text-[#182638]">NITER Girls Hostel Portal</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">For existing residents and authorized hostel staff.</p>
        </div>
        <div className="mt-8"><LoginForm /></div>
        <div className="mt-7 border-t border-slate-100 pt-5 text-center">
          <p className="text-sm text-slate-500">New applicant?</p>
          <Link href="/apply" className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-[#245B86] hover:underline">Apply for hostel <span aria-hidden="true">→</span></Link>
          <p className="mt-5 text-xs text-slate-400"><Link href="/" className="transition hover:text-[#245B86] hover:underline">Back to main website</Link></p>
        </div>
      </section>
    </main>
  )
}
