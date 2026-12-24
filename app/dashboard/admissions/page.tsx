import type { Metadata } from 'next'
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

  return (
    <DashboardShell>
      <div className="mx-auto w-full max-w-7xl space-y-7 px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Student admissions</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Admission Applications</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Review applicant information, compare resubmissions and make admission decisions.</p>
          </div>
        </header>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Awaiting review</p><p className="mt-2 text-2xl font-semibold tabular-nums">{pendingCount}</p></div>
          <div className="rounded-2xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Correction requested</p><p className="mt-2 text-2xl font-semibold tabular-nums">{correctionCount}</p></div>
          <div className="rounded-2xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Approved · awaiting room</p><p className="mt-2 text-2xl font-semibold tabular-nums">{approvedCount}</p></div>
          <div className="rounded-2xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Room assigned</p><p className="mt-2 text-2xl font-semibold tabular-nums">{admittedCount}</p></div>
        </div>

        <AdmissionReviewList applications={result} />
      </div>
    </DashboardShell>
  )
}
