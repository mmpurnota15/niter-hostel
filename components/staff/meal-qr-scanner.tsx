'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { redeemMealQrToken } from '@/app/staff-portal/meals/actions'

type MealType = 'Lunch' | 'Dinner'
type DetectedCode = { rawValue: string }
type Detector = { detect: (source: HTMLVideoElement) => Promise<DetectedCode[]> }
type DetectorConstructor = new (options?: { formats: string[] }) => Detector

export function MealQrScanner() {
  const router = useRouter()
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const frameRef = useRef<number | null>(null)
  const busyRef = useRef(false)
  const lastTokenRef = useRef<string | null>(null)
  const [mealType, setMealType] = useState<MealType>('Lunch')
  const [scanning, setScanning] = useState(false)
  const [cameraSupported, setCameraSupported] = useState(true)
  const [message, setMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [manualToken, setManualToken] = useState('')
  const [redeeming, setRedeeming] = useState(false)

  function stopCamera() {
    if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current)
    frameRef.current = null
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setScanning(false)
  }

  async function submitToken(rawToken: string) {
    const token = rawToken.trim().toLowerCase()
    if (!/^[0-9a-f]{64}$/.test(token) || busyRef.current) {
      if (!busyRef.current) setMessage({ kind: 'error', text: 'That QR code is not valid.' })
      return
    }

    busyRef.current = true
    setRedeeming(true)
    lastTokenRef.current = token
    setMessage(null)
    try {
      const result = await redeemMealQrToken(token, mealType)
      if (result.error) {
        setMessage({ kind: 'error', text: result.error })
      } else if (result.success && result.collection) {
        setMessage({
          kind: 'success',
          text: `${result.collection.student_name} · ${result.collection.university_id} · ${result.collection.meal_type} accepted. 1 credit deducted.`,
        })
        router.refresh()
      }
    } catch {
      setMessage({ kind: 'error', text: 'The meal token could not be processed. Please try again.' })
    } finally {
      busyRef.current = false
      setRedeeming(false)
      setManualToken('')
    }
  }
  async function startCamera() {
    setMessage(null)
    const DetectorClass = (window as unknown as { BarcodeDetector?: DetectorConstructor }).BarcodeDetector
    if (!DetectorClass || !navigator.mediaDevices?.getUserMedia) {
      setCameraSupported(false)
      setMessage({ kind: 'error', text: 'Automatic QR scanning is not supported by this browser. Use the manual token field below or open this page in Chrome.' })
      return
    }

    try {
      const detector = new DetectorClass({ formats: ['qr_code'] })
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      })
      streamRef.current = stream
      if (!videoRef.current) return
      videoRef.current.srcObject = stream
      await videoRef.current.play()
      setScanning(true)
      lastTokenRef.current = null

      const scanFrame = async () => {
        const video = videoRef.current
        if (!video || !streamRef.current) return
        try {
          const codes = await detector.detect(video)
          const token = codes.find((code) => /^[0-9a-f]{64}$/i.test(code.rawValue.trim()))?.rawValue
          if (token && token.toLowerCase() !== lastTokenRef.current && !busyRef.current) {
            await submitToken(token)
          }
          if (!token) lastTokenRef.current = null
        } catch {
          setMessage({ kind: 'error', text: 'Could not read the QR code. Keep it steady in front of the camera.' })
        }
        if (streamRef.current) frameRef.current = window.requestAnimationFrame(scanFrame)
      }
      frameRef.current = window.requestAnimationFrame(scanFrame)
    } catch (error) {
      setMessage({ kind: 'error', text: error instanceof Error ? error.message : 'Camera access was denied or unavailable.' })
      stopCamera()
    }
  }

  useEffect(() => () => {
    if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current)
    streamRef.current?.getTracks().forEach((track) => track.stop())
  }, [])

  return (
    <section className="space-y-5 rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-[0_8px_28px_rgba(24,55,39,.06)] sm:p-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-[#173b5e]">Quick QR Meal Scanner</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose the current meal session once. Then scan students one after another; successful scans are recorded automatically.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => { stopCamera(); setMealType('Lunch'); setMessage(null) }} aria-pressed={mealType === 'Lunch'} className={`rounded-lg px-4 py-2 text-sm font-medium ${mealType === 'Lunch' ? 'bg-primary text-primary-foreground' : 'border hover:bg-muted'}`}>Lunch session</button>
        <button type="button" onClick={() => { stopCamera(); setMealType('Dinner'); setMessage(null) }} aria-pressed={mealType === 'Dinner'} className={`rounded-lg px-4 py-2 text-sm font-medium ${mealType === 'Dinner' ? 'bg-primary text-primary-foreground' : 'border hover:bg-muted'}`}>Dinner session</button>
        {!scanning ? (
          <button type="button" onClick={startCamera} className="rounded-xl bg-[#245b86] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#173b5e]">Start camera</button>
        ) : (
          <button type="button" onClick={stopCamera} className="rounded-xl border border-[#dce7f0] bg-white px-4 py-2.5 text-sm font-semibold text-[#526b82] hover:bg-[#edf4fa]">Stop camera</button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(240px,0.8fr)]">
        <div className="overflow-hidden rounded-2xl bg-[#10251b] shadow-inner">
          <video ref={videoRef} muted playsInline className="aspect-video w-full object-cover" />
          {!scanning && <div className="flex aspect-video items-center justify-center bg-muted text-center text-sm text-muted-foreground">Camera is off. Select the meal session and start scanning.</div>}
        </div>
        <div className="space-y-3">
          <div className="rounded-xl border border-[#dce7f0] bg-[#f6f9fc] p-4">
            <p className="text-sm font-medium">Scanner status</p>
            <p className="mt-1 text-sm text-muted-foreground">{scanning ? `Ready to scan ${mealType.toLowerCase()} tokens.` : 'Camera is not running.'}</p>
          </div>
          <form onSubmit={(event) => { event.preventDefault(); void submitToken(manualToken) }} className="space-y-2">
            <label htmlFor="manual-meal-token" className="text-sm font-medium">Manual token fallback</label>
            <input id="manual-meal-token" value={manualToken} onChange={(event) => setManualToken(event.target.value)} placeholder="Paste 64-character token" autoComplete="off" className="h-11 w-full rounded-xl border border-[#dce7f0] bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#83a9c8]" />
            <button type="submit" disabled={!manualToken.trim() || redeeming} className="h-11 w-full rounded-xl border border-[#dce7f0] bg-white px-3 text-sm font-semibold text-[#245b86] hover:bg-[#edf4fa] disabled:opacity-50">{redeeming ? 'Redeeming…' : 'Redeem token'}</button>
          </form>
          {!cameraSupported && <p className="text-xs text-muted-foreground">Camera scanning needs a supported browser and camera permission. The page is served over HTTPS.</p>}
        </div>
      </div>

      {message && <p role={message.kind === 'error' ? 'alert' : 'status'} className={`rounded-lg p-3 text-sm ${message.kind === 'success' ? 'border border-emerald-300 bg-emerald-50 text-emerald-800' : 'border border-destructive/30 bg-destructive/5 text-destructive'}`}>{message.text}</p>}
    </section>
  )
}
