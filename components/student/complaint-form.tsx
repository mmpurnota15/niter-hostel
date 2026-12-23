'use client'

import { useActionState } from 'react'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { submitComplaint, type ComplaintFormState } from '@/app/student-portal/complaint-actions'

const initialState: ComplaintFormState = {}

export function ComplaintForm() {
  const [state, action, pending] = useActionState(submitComplaint, initialState)
  return (
    <Card className="overflow-hidden rounded-2xl border-[#dce8dd] shadow-lg shadow-[#244b32]/[0.06]">
      <CardHeader className="border-b border-[#e4ece4] bg-gradient-to-r from-[#edf5ee] via-[#f7faf7] to-white">
        <CardTitle>Submit a Complaint</CardTitle>
        <CardDescription>Describe the issue. Your complaint will be saved and sent to the warden for review.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} className="space-y-6">
          <div className="space-y-3">
            <label htmlFor="complaint-details" className="text-sm font-medium">Describe your issue</label>
            <Textarea id="complaint-details" name="issue_description" required minLength={5} rows={5} maxLength={500} className="min-h-32 rounded-xl border-[#dce6dc] bg-[#fbfdfb] shadow-sm transition focus-visible:bg-white focus-visible:ring-primary/20" placeholder="For example: The bathroom tap in my room is leaking." />
            <p className="flex items-center justify-between text-xs text-muted-foreground">Maximum 500 characters.</p>
          </div>
          {state.error && <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">{state.error}</p>}
          {state.success && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{state.success}</p>}
          <div className="flex justify-end">
            <Button type="submit" disabled={pending}><Send aria-hidden="true" />{pending ? 'Submitting...' : 'Submit Complaint'}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
