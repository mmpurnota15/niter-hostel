import Link from 'next/link'
import { ArrowRight, Building2, ClipboardCheck, Users } from 'lucide-react'
import { HostelLogo } from '@/components/hostel-logo'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#f7f9fb] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <HostelLogo className="size-11 rounded-xl bg-[#173d63] text-white" />
            <span><span className="block text-sm font-bold tracking-wide">NITER</span><span className="block text-xs text-slate-500">Girls Hostel</span></span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/apply" className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 sm:inline-flex">Apply for hostel</Link>
            <Link href="/login" className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#173d63] px-4 text-sm font-semibold text-white transition hover:bg-[#102f4e]">Portal login <ArrowRight className="size-4" /></Link>
          </div>
        </nav>
      </header>

      <section className="relative isolate overflow-hidden bg-[#173d63] text-white">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_85%_15%,rgba(151,198,190,0.22),transparent_38%),radial-gradient(ellipse_at_10%_100%,rgba(105,150,184,0.18),transparent_42%)]" />
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c2ded9]">NITER · Student residence</p>
          <div className="mt-5 max-w-3xl">
            <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">Welcome to the NITER Girls Hostel</h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">The official digital space for hostel admission applications and resident services. Find the information you need, apply for accommodation, or access the hostel portal.</p>
          </div>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/apply" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-[#173d63] transition hover:bg-slate-100">Apply for hostel <ArrowRight className="size-4" /></Link>
            <Link href="/login" className="inline-flex h-12 items-center justify-center rounded-xl border border-white/30 px-6 text-sm font-semibold text-white transition hover:bg-white/10">Existing resident / staff login</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#28745e]">One hostel · One portal</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">What can you do here?</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">Choose the path that matches what you need. Applicants and existing hostel users have separate entry points, all from one website.</p>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="flex size-11 items-center justify-center rounded-xl bg-[#edf4f8] text-[#173d63]"><ClipboardCheck className="size-5" /></span>
            <h3 className="mt-5 text-lg font-semibold">Apply for accommodation</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">New applicants can submit their University ID, personal details and required documents for Warden review.</p>
            <Link href="/apply" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#173d63] hover:underline">Start an application <ArrowRight className="size-4" /></Link>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="flex size-11 items-center justify-center rounded-xl bg-[#edf4f8] text-[#173d63]"><Users className="size-5" /></span>
            <h3 className="mt-5 text-lg font-semibold">Resident services</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">Current residents can sign in to view their hostel information, notices, meal details and complaints.</p>
            <Link href="/login" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#173d63] hover:underline">Resident login <ArrowRight className="size-4" /></Link>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="flex size-11 items-center justify-center rounded-xl bg-[#edf4f8] text-[#173d63]"><Building2 className="size-5" /></span>
            <h3 className="mt-5 text-lg font-semibold">Hostel administration</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">Authorized Warden, admin and staff members can access the management portal using their assigned credentials.</p>
            <Link href="/login" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#173d63] hover:underline">Staff & admin login <ArrowRight className="size-4" /></Link>
          </article>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1fr] lg:items-center lg:px-8">
          <div><h2 className="text-2xl font-semibold tracking-tight">How hostel applications work</h2><p className="mt-3 text-sm leading-7 text-slate-600">Applications are reviewed manually by the hostel administration. Approval and room allocation are separate steps, depending on verification and bed availability.</p></div>
          <ol className="grid gap-3 sm:grid-cols-3">
            <li className="rounded-xl bg-[#f3f6f8] p-4"><span className="text-xs font-bold text-[#28745e]">01</span><p className="mt-2 text-sm font-semibold">Submit details</p><p className="mt-1 text-xs leading-5 text-slate-500">Complete the form and attach documents.</p></li>
            <li className="rounded-xl bg-[#f3f6f8] p-4"><span className="text-xs font-bold text-[#28745e]">02</span><p className="mt-2 text-sm font-semibold">Warden review</p><p className="mt-1 text-xs leading-5 text-slate-500">Your information is checked manually.</p></li>
            <li className="rounded-xl bg-[#f3f6f8] p-4"><span className="text-xs font-bold text-[#28745e]">03</span><p className="mt-2 text-sm font-semibold">Room allocation</p><p className="mt-1 text-xs leading-5 text-slate-500">A room is assigned when available.</p></li>
          </ol>
        </div>
      </section>

      <footer className="bg-[#122f4a] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="flex items-center gap-3"><HostelLogo className="size-9 bg-white/10 text-white" /><div><p className="text-sm font-semibold">NITER Girls Hostel</p><p className="text-xs text-white/60">Hostel information and digital services</p></div></div>
          <div className="flex flex-wrap gap-5 text-sm text-white/75"><Link href="/apply" className="hover:text-white">Apply for hostel</Link><Link href="/login" className="hover:text-white">Portal login</Link></div>
        </div>
      </footer>
    </main>
  )
}
