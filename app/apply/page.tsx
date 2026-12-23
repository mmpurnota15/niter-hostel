import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { AdmissionApplicationForm } from './admission-application-form'

export const metadata: Metadata = {
  title: 'Apply for Hostel | NITER Girls Hostel',
  description: 'Submit an application for NITER Girls Hostel accommodation.',
}

export default function ApplyPage() {
  return (
    <main className="min-h-screen bg-[#f5f8fb] px-4 py-8 text-slate-900 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-[#173d63]"><ArrowLeft className="size-4" /> Back to homepage</Link>
        <div className="mb-8 mt-8 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#28745e]">Hostel admission</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Apply for NITER Girls Hostel</h1>
          <p className="mt-3 text-sm leading-7 text-slate-600">Complete the application below using your official University ID. The Warden will review your details and documents before making an admission decision.</p>
        </div>
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <AdmissionApplicationForm />
          <aside className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-semibold">Before you apply</h2>
              <ul className="mt-3 space-y-3 text-sm leading-6 text-slate-600">
                <li>• Use the University ID issued by NITER.</li>
                <li>• Enter your personal and academic details accurately.</li>
                <li>• Keep a clear photo or PDF of your University ID card ready.</li>
                <li>• If the Warden asks for corrections, resubmit using the same University ID.</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-[#d7e5ed] bg-[#edf4f8] p-5">
              <h2 className="font-semibold text-[#173d63]">What happens next?</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">The Warden reviews applications manually. Approval creates your hostel student record. Room allocation happens separately when a bed is available.</p>
            </div>
            <p className="px-1 text-xs leading-5 text-slate-500">This portal is not currently connected to the university ERP system.</p>
          </aside>
        </div>
      </div>
    </main>
  )
}
