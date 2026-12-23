import Link from 'next/link'
import { ArrowRight, Building2, ClipboardCheck, ShieldCheck } from 'lucide-react'
import { HostelLogo } from '@/components/hostel-logo'
import { AdmissionApplicationForm } from '@/app/apply/admission-application-form'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#f5f8fb] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <HostelLogo className="size-11 rounded-xl bg-[#173d63] text-white" />
            <div><p className="text-sm font-bold tracking-wide">NITER</p><p className="text-xs text-slate-500">Girls Hostel Portal</p></div>
          </div>
          <Link href="/login" className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
            Portal login <ArrowRight className="size-4" />
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden bg-[#173d63] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(130,190,180,0.25),transparent_35%),linear-gradient(115deg,rgba(15,43,70,0.2),transparent)]" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b9d9d5]">NITER · Student accommodation</p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">A safe and supportive place to call home.</h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">The NITER Girls Hostel Portal helps students apply for accommodation and gives the hostel administration a clear process to review applications and manage residence services.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#apply" className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-[#173d63] transition hover:bg-slate-100">Apply for hostel <ArrowRight className="size-4" /></a>
              <Link href="/login" className="inline-flex h-12 items-center rounded-xl border border-white/25 px-5 text-sm font-semibold text-white transition hover:bg-white/10">Existing resident login</Link>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <div className="rounded-2xl border border-white/15 bg-white/[0.08] p-5 backdrop-blur"><ClipboardCheck className="size-5 text-[#b9d9d5]" /><p className="mt-3 text-sm font-semibold">Simple application</p><p className="mt-1 text-xs leading-5 text-white/65">Submit your details and supporting documents in one place.</p></div>
            <div className="rounded-2xl border border-white/15 bg-white/[0.08] p-5 backdrop-blur"><ShieldCheck className="size-5 text-[#b9d9d5]" /><p className="mt-3 text-sm font-semibold">Manual verification</p><p className="mt-1 text-xs leading-5 text-white/65">The Warden reviews each application before approval.</p></div>
            <div className="rounded-2xl border border-white/15 bg-white/[0.08] p-5 backdrop-blur"><Building2 className="size-5 text-[#b9d9d5]" /><p className="mt-3 text-sm font-semibold">Room allocation</p><p className="mt-1 text-xs leading-5 text-white/65">Approved applicants wait until a suitable bed becomes available.</p></div>
          </div>
        </div>
      </section>

      <section id="apply" className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:px-8 lg:py-16">
        <AdmissionApplicationForm />
        <aside className="space-y-4 lg:pt-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Before you apply</h2>
            <ul className="mt-3 space-y-3 text-sm leading-6 text-slate-600">
              <li>• Use the University ID issued by NITER.</li>
              <li>• Enter your name and academic details accurately.</li>
              <li>• Keep a clear photo or PDF of your university ID card ready.</li>
              <li>• Use the same University ID if the Warden asks you to correct and resubmit information.</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-[#d7e5ed] bg-[#edf4f8] p-5">
            <h2 className="font-semibold text-[#173d63]">What happens next?</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Your application is reviewed manually. If information is missing, the Warden can request a corrected submission. Approval creates your hostel student record; room allocation happens separately when a bed is available.</p>
          </div>
          <p className="px-1 text-xs leading-5 text-slate-500">This is a separate hostel portal and is not currently connected to the university ERP system.</p>
        </aside>
      </section>

      <footer className="border-t border-slate-200 bg-white px-4 py-6 text-center text-xs text-slate-500">
        NITER Girls Hostel Portal · Student accommodation and hostel administration
      </footer>
    </main>
  )
}
