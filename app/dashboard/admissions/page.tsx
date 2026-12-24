import type { Metadata } from 'next'
import { ClipboardList, FileCheck2, MessageSquareText, Users, BedDouble } from 'lucide-react'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { createServiceClient } from '@/utils/supabase/service'
import { AdmissionReviewList } from './admission-review'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Admission Applications | NITER Girls Hostel',
  description: 'Review hostel admission applications and submission history.',
}

type SubmissionRow = {
  submission_id: number
  application_id: number
  revision_number: number
  submission_data: Record<string, string>
  document_paths: Record<string, string>
  submitted_at: string
}

export default async function AdmissionsPage() {
  await requireRole('admin')
  const supabase = await createClient()

  const { data: applicationRows, error: applicationsError } = await supabase
    .from('hostel_applications')
    .select('application_id, university_id, full_name, email, phone, department, batch, guardian_name, guardian_phone, status, admin_note, student_id, created_at')
    .order('created_at', { ascending: false })

  if (applicationsError) {
    console.error('Admission applications query failed:', applicationsError.message)
    throw new Error('Could not load admission applications.')
  }

  const applications = applicationRows ?? []
  const ids = applications.map((application) => application.application_id)
  let submissions: SubmissionRow[] = []

  if (ids.length > 0) {
    const { data, error } = await supabase
      .from('hostel_application_submissions')
      .select('submission_id, application_id, revision_number, submission_data, document_paths, submitted_at')
      .in('application_id', ids)
      .order('revision_number', { ascending: true })

    if (error) {
      console.error('Admission history query failed:', error.message)
      throw new Error('Could not load application history.')
    }
    submissions = (data ?? []) as SubmissionRow[]
  }

  const service = createServiceClient()
  const signedSubmissions = await Promise.all(submissions.map(async (submission) => {
    const documents = await Promise.all(Object.entries(submission.document_paths ?? {}).map(async ([key, path]) => {
      const { data } = await service.storage.from('admission-documents').createSignedUrl(path, 60 * 10)
      return data?.signedUrl ? {
        label: key === 'university_id_card' ? 'University ID card' : 'Identity document',
        url: data.signedUrl,
      } : null
    }))

    return {
      ...submission,
      documents: documents.filter((document): document is { label: string; url: string } => Boolean(document)),
    }
  }))

  const result = applications.map((application) => ({
    ...application,
    submissions: signedSubmissions.filter((submission) => submission.application_id === application.application_id),
  }))

  const pendingCount = applications.filter((application) => ['pending', 'in_review'].includes(application.status)).length
  const correctionCount = applications.filter((application) => application.status === 'needs_correction').length
  const approvedCount = applications.filter((application) => application.status === 'approved_awaiting_room').length
  const admittedCount = applications.filter((application) => application.status === 'admitted').length
  const stats = [
    { label: 'Awaiting review', value: pendingCount, detail: 'Applications needing a decision', icon: ClipboardList, tone: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300' },
    { label: 'Correction requested', value: correctionCount, detail: 'Applicants asked to update details', icon: MessageSquareText, tone: 'bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300' },
    { label: 'Approved · awaiting room', value: approvedCount, detail: 'Student record created', icon: FileCheck2, tone: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300' },
    { label: 'Room assigned', value: admittedCount, detail: 'Admission process completed', icon: BedDouble, tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' },
  ]

  return (
    <DashboardShell>
      <div className="space-y-7">
        <header className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-gradient-to-br from-blue-50 via-white to-sky-50 p-5 shadow-sm dark:border-blue-900/60 dark:from-slate-900 dark:via-card dark:to-blue-950/40 sm:p-7">
          <div className="relative z-10 flex items-start gap-4">
            <div className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-200 sm:flex"><Users className="size-6" /></div>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Admissions · Warden workspace</p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Admission Applications</h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Review applicant details, compare submitted documents and track each application through to room allocation.</p>
            </div>
          </div>
          <div className="pointer-events-none absolute -right-8 -top-12 size-48 rounded-full border-[28px] border-blue-100/60 dark:border-blue-900/20" />
          <div className="pointer-events-none absolute -bottom-24 right-28 size-48 rounded-full bg-sky-100/50 blur-2xl dark:bg-blue-900/20" />
        </header>

        <section aria-label="Admission overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ label, value, detail, icon: Icon, tone }) => (
            <a key={label} href="#applications-to-review" className="group block rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-sm font-medium text-muted-foreground">{label}</p><p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{value}</p></div>
                <div className={"flex size-11 items-center justify-center rounded-xl " + tone}><Icon className="size-5" /></div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">{detail}</p>
            </a>
          ))}
        </section>

        <section id="applications-to-review" className="space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Applicant queue</p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight">Applications to review</h2>
              <p className="mt-1 text-sm text-muted-foreground">Open each application to review its information, history and decision options.</p>
            </div>
            <p className="text-sm font-medium text-muted-foreground">{applications.length} {applications.length === 1 ? 'application' : 'applications'} total</p>
          </div>
          <AdmissionReviewList applications={result} />
        </section>
      </div>
    </DashboardShell>
  )
}
