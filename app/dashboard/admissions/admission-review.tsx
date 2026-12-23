'use client'

import { useActionState } from 'react'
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
  return <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-0.5 break-words text-sm font-medium">{value}</p></div>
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
    <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Application #{application.application_id}</p>
          <h2 className="mt-1 text-lg font-semibold">{application.full_name}</h2>
          <p className="mt-1 font-mono text-xs text-muted-foreground">{application.university_id}</p>
        </div>
        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[application.status] ?? 'bg-muted text-foreground'}`}>
          {formatStatus(application.status)}
        </span>
      </div>

      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <section>
            <h3 className="mb-3 text-sm font-semibold">Applicant information</h3>
            <div className="grid gap-4 sm:grid-cols-2">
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
              {application.submissions.map((submission) => (
                <div key={submission.submission_id} className="rounded-xl border border-border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold">Version {submission.revision_number}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(submission.submitted_at)}</p>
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
                        <a key={document.url} href={document.url} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-lg border border-border px-3 py-2 text-xs font-medium text-primary hover:bg-muted">
                          View {document.label}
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
            <form action={action} className="space-y-3 rounded-xl border border-border p-4">
              <h3 className="text-sm font-semibold">Warden decision</h3>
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
