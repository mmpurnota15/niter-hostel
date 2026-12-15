type Announcement = {
  announcement_id: number
  title: string
  content: string
  created_at: string
  expires_at: string | null
}

export function AnnouncementList({ announcements }: { announcements: Announcement[] }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Hostel Notices</h2>
        <p className="text-sm text-muted-foreground">Important updates published by the warden.</p>
      </div>
      {announcements.length === 0 ? (
        <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">There are no active notices right now.</div>
      ) : announcements.map((item) => (
        <article key={item.announcement_id} className="space-y-2 rounded-xl border bg-card p-5">
          <h3 className="font-semibold">{item.title}</h3>
          <p className="whitespace-pre-wrap text-sm leading-6">{item.content}</p>
          <p className="text-xs text-muted-foreground">Posted {new Date(item.created_at).toLocaleDateString('en-BD', { timeZone: 'Asia/Dhaka' })}{item.expires_at ? ` · Valid through ${new Date(item.expires_at).toLocaleDateString('en-BD', { timeZone: 'Asia/Dhaka' })}` : ''}</p>
        </article>
      ))}
    </section>
  )
}
