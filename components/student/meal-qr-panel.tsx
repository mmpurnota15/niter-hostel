'use client'

import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { issueMealQrToken } from '@/app/student-portal/meals/actions'

type MealType = 'Lunch' | 'Dinner'

export function MealQrPanel({
  lunchAvailable,
  dinnerAvailable,
  hasCredits,
}: {
  lunchAvailable: boolean
  dinnerAvailable: boolean
  hasCredits: boolean
}) {
  const [activeMeal, setActiveMeal] = useState<MealType | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!activeMeal) return

    let cancelled = false
    const refreshToken = async () => {
      setLoading(true)
      const result = await issueMealQrToken(activeMeal)
      if (cancelled) return
      if (result.error) {
        setToken(null)
        setError(result.error)
        setActiveMeal(null)
      } else {
        setToken(result.token ?? null)
        setError(null)
      }
      setLoading(false)
    }

    void refreshToken()
    const interval = window.setInterval(() => void refreshToken(), 30_000)
    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [activeMeal])

  function openMeal(meal: MealType) {
    setToken(null)
    setError(null)
    setActiveMeal(meal)
  }

  return (
    <section className="space-y-4 rounded-xl border bg-card p-5">
      <div>
        <h2 className="font-semibold">Digital Meal Token</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Show your QR code to Kitchen staff to collect a meal. You may let someone else present it for you.
        </p>
      </div>

      {!hasCredits && (
        <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          You have no available meal credits. Contact the Warden about your payment.
        </p>
      )}

      {!activeMeal ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={!hasCredits || !lunchAvailable}
            onClick={() => openMeal('Lunch')}
            className="h-11 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            {lunchAvailable ? 'Show Lunch QR' : 'Lunch already collected'}
          </button>
          <button
            type="button"
            disabled={!hasCredits || !dinnerAvailable}
            onClick={() => openMeal('Dinner')}
            className="h-11 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            {dinnerAvailable ? 'Show Dinner QR' : 'Dinner already collected'}
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl bg-muted/40 p-5 text-center">
          <p className="font-semibold">{activeMeal} token</p>
          {token ? (
            <div className="rounded-xl bg-white p-3">
              <QRCodeSVG value={token} size={220} level="M" includeMargin />
            </div>
          ) : (
            <div className="flex h-[244px] w-[244px] items-center justify-center rounded-xl border bg-background text-sm text-muted-foreground">
              {loading ? 'Generating secure QR…' : 'QR unavailable'}
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            This QR refreshes automatically every 30 seconds and expires after 60 seconds.
          </p>
          <button type="button" onClick={() => setActiveMeal(null)} className="rounded-lg border px-4 py-2 text-sm">
            Close QR
          </button>
        </div>
      )}

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <p className="text-xs text-muted-foreground">
        Each QR can be used once only. Lunch and Dinner are separate tokens.
      </p>
    </section>
  )
}
