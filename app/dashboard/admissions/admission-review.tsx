'use client'

import { useActionState } from 'react'
import { FileText, Clock3, ShieldCheck, UserRound, ExternalLink, History } from 'lucide-react'
import { reviewHostelApplication, type AdmissionReviewState } from './actions'

type Submission = {
  submission_id: number
  revision_number: number
  submitted_at: string
  submission_data: Record<string, string>
  documents: { label: string; url: string }[]
}

type Application = {
  application_id: number
  university_id: string
  full_name: string
  email: string
  phone: string
  department: string
  batch: string
  guardian_name: string
  guardian_phone: string
  status: string
  admin_note: string | null
  student_id: number | null
  created_at: string
  submissions: Submission[]
}

const statusStyles: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  in_review: 'bg-sky-100 text-sky-800',
  needs_correction: 'bg-orange-100 text-orange-800',
  rejected: 'bg-rose-100 text-rose-800',
  approved_awaiting_room: 'bg-emerald-100 text-emerald-800',
  admitted: 'bg-green-100 text-green-800',
}

function formatStatus(status: string) {
  return status.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

function Detail({ label, value }: { label: string; value?: string }) {
  if (!value) return null
  return <div className="min-w-0"><p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p><p className="mt-1 break-words text-sm font-medium text-foreground">{value}</p></div>
}

function ApplicationCard({ application }: { application: Application }) {
  const initialState: AdmissionReviewState = {}
  const [state, action, pending] = useActionState(
    reviewHostelApplication.bind(null, application.application_id),
    initialState,
  )
  const canReview = ['pending', 'in_review'].includes(application.status)
  const latest = application.submissions[application.submissions.length - 1]

  return (
    <article className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
      <div className="h-1.5 bg-gradient-to-r from-blue-700 via-sky-500 to-cyan-400" />
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-gradient-to-r from-blue-50/70 to-transparent px-5 py-5 dark:from-blue-950/20 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-200"><UserRound className="size-5" /></div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Application #{application.application_id}</p>
            <h2 className="mt-1 truncate text-lg font-semibold tracking-tight">{application.full_name}</h2>
            <p className="mt-1 font-mono text-xs text-muted-foreground">{application.university_id}</p>
          </div>
        </div>
        <span className={`inline-flex shrink-0 items-center rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[application.status] ?? 'bg-muted text-foreground'}`}>
          {formatStatus(application.status)}
        </span>
      </div>

      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="min-w-0 space-y-5">
          <section className="rounded-xl border border-border/70 p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-2"><UserRound className="size-4 text-primary" /><h3 className="text-sm font-semibold">Applicant information</h3></div>
            <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
              <Detail label="Email" value={application.email} />
              <Detail label="Phone" value={application.phone} />
              <Detail label="Department" value={application.department} />
              <Detail label="Batch / session" value={application.batch} />
              <Detail label="Guardian" value={application.guardian_name} />
              <Detail label="Guardian phone" value={application.guardian_phone} />
              <Detail label="Existing student record" value={application.student_id ? `Student #${application.student_id}` : 'Not created'} />
            </div>
          </section>

          {application.admin_note && (
            <div className="rounded-xl bg-muted/60 p-3">
              <p className="text-xs font-semibold text-muted-foreground">Previous Warden note</p>
              <p className="mt-1 text-sm">{application.admin_note}</p>
            </div>
          )}

          <section>
            <h3 className="mb-3 text-sm font-semibold">Submission history</h3>
            <div className="space-y-3">
              {application.submissions.map((submission, index) => (
                <div key={submission.submission_id} className={index === application.submissions.length - 1 ? "rounded-xl border border-blue-200 bg-blue-50/50 p-4 dark:border-blue-900 dark:bg-blue-950/20" : "rounded-xl border border-border p-4"}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-2 text-sm font-semibold"><FileText className="size-4 text-primary" />Version {submission.revision_number}{index === application.submissions.length - 1 && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-blue-700 dark:bg-blue-900/60 dark:text-blue-200">Latest</span>}</p>
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Clock3 className="size-3.5" />{formatDate(submission.submitted_at)}</p>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Detail label="Name" value={submission.submission_data.full_name} />
                    <Detail label="Email" value={submission.submission_data.email} />
                    <Detail label="Phone" value={submission.submission_data.phone} />
                    <Detail label="Department" value={submission.submission_data.department} />
                    <Detail label="Batch / session" value={submission.submission_data.batch} />
                    <Detail label="Guardian" value={submission.submission_data.guardian_name} />
                    <Detail label="Guardian phone" value={submission.submission_data.guardian_phone} />
                    <Detail label="Date of birth" value={submission.submission_data.date_of_birth} />
                    <Detail label="Present address" value={submission.submission_data.present_address} />
                    <Detail label="Emergency contact" value={submission.submission_data.emergency_contact} />
                    <Detail label="Preferred room" value={submission.submission_data.preferred_room_type} />
                    <Detail label="Blood group" value={submission.submission_data.blood_group} />
                  </div>
                  {submission.documents.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {submission.documents.map((document) => (
                        <a key={document.url} href={document.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-muted">
                          View {document.label}<ExternalLink className="size-3" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl bg-muted/40 p-4">
            <p className="text-xs text-muted-foreground">First submitted</p>
            <p className="mt-1 text-sm font-medium">{formatDate(application.created_at)}</p>
            <p className="mt-3 text-xs text-muted-foreground">Total submissions</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{application.submissions.length}</p>
            {latest && <p className="mt-1 text-xs text-muted-foreground">Latest: version {latest.revision_number}</p>}
          </div>

          {canReview ? (
            <form action={action} className="space-y-3 rounded-xl border border-blue-200/80 bg-blue-50/30 p-4 dark:border-blue-900/70 dark:bg-blue-950/10">
              <div className="flex items-center gap-2"><ShieldCheck className="size-4 text-primary" /><h3 className="text-sm font-semibold">Warden decision</h3></div>
              <label className="block text-xs font-medium text-muted-foreground">
                Note for applicant
                <textarea name="admin_note" rows={4} maxLength={1000} placeholder="Explain missing information or the reason for rejection..." className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-normal text-foreground outline-none focus:ring-2 focus:ring-primary/20" />
              </label>
              {state.error && <p role="alert" className="text-xs text-destructive">{state.error}</p>}
              {state.success && <p role="status" className="text-xs text-emerald-700">{state.success}</p>}
              <button name="decision" value="in_review" type="submit" disabled={pending} className="h-10 w-full rounded-lg border border-input px-4 text-sm font-medium disabled:opacity-60">Mark as in review</button>
              <button name="decision" value="approve" type="submit" disabled={pending} className="h-10 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60">
                {pending ? 'Saving decision...' : 'Approve & create student record'}
              </button>
              <button name="decision" value="needs_correction" type="submit" disabled={pending} className="h-10 w-full rounded-lg border border-input px-4 text-sm font-medium disabled:opacity-60">
                Request correction
              </button>
              <button name="decision" value="rejected" type="submit" disabled={pending} className="h-10 w-full rounded-lg border border-destructive/30 px-4 text-sm font-medium text-destructive disabled:opacity-60">
                Reject application
              </button>
              <p className="text-[11px] leading-4 text-muted-foreground">Approval creates one student record. Room assignment and login-account creation remain separate Warden actions.</p>
            </form>
          ) : (
            <div className="rounded-xl border border-border p-4">
              <p className="text-sm font-semibold">No further review action</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {application.status === 'approved_awaiting_room'
                  ? 'The student record has been created. Assign a room when a bed becomes available, then create the login account from Login Accounts.'
                  : application.status === 'admitted'
                    ? 'A room has been assigned. Create the student login account from Login Accounts when ready.'
                    : 'This application is not currently awaiting a Warden decision.'}
              </p>
              {state.success && <p role="status" className="mt-2 text-xs text-emerald-700">{state.success}</p>}
            </div>
          )}
        </aside>
      </div>
    </article>
  )
}

export function AdmissionReviewList({ applications }: { applications: Application[] }) {
  if (applications.length === 0) {
    return <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center"><p className="font-semibold">No admission applications yet</p><p className="mt-1 text-sm text-muted-foreground">New public applications will appear here for Warden review.</p></div>
  }

  return <div className="space-y-5">{applications.map((application) => <ApplicationCard key={application.application_id} application={application} />)}</div>
}
