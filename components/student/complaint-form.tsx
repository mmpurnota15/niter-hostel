'use client'

import { useState, type FormEvent } from 'react'
import { Send } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'

const MAX_COMPLAINT_LENGTH = 500
const SUBMITTED_MESSAGE = 'Complaint received for review. Demo mode: it is not saved yet.'

export function ComplaintForm() {
  const [complaint, setComplaint] = useState('')
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setComplaint('')
    setStatusMessage(SUBMITTED_MESSAGE)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Submit a Complaint</CardTitle>
        <CardDescription>
          Describe the issue and the warden will review it in the Complaints queue.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="complaint-details" className="text-sm font-medium">
              Describe your issue
            </label>
            <Textarea
              id="complaint-details"
              name="complaint"
              required
              rows={5}
              maxLength={MAX_COMPLAINT_LENGTH}
              value={complaint}
              onChange={(event) => setComplaint(event.target.value)}
              placeholder="For example: The bathroom tap in my room is leaking."
            />
            <p className="text-right text-xs text-muted-foreground tabular-nums">
              {complaint.length}/{MAX_COMPLAINT_LENGTH}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="text-sm text-muted-foreground">
              {statusMessage}
            </p>
            <Button type="submit">
              <Send aria-hidden="true" />
              Submit Complaint
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
