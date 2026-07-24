'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useT } from '@/lib/i18n/context'

const KAABA_LAT = 21.4225
const KAABA_LON = 39.8262
const SMOOTH_ALPHA = 0.15
const LOCK_TOLERANCE = 4

function calculateQibla(lat: number, lon: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180
  const toDeg = (r: number) => (r * 180) / Math.PI
  const φ1 = toRad(lat)
  const φ2 = toRad(KAABA_LAT)
  const Δλ = toRad(KAABA_LON - lon)
  const y = Math.sin(Δλ)
  const x = Math.cos(φ1) * Math.tan(φ2) - Math.sin(φ1) * Math.cos(Δλ)
  return (toDeg(Math.atan2(y, x)) + 360) % 360
}

function shortestDelta(from: number, to: number): number {
  return ((to - from + 540) % 360) - 180
}

export function QiblaCompass({ lat, lon }: { lat: number; lon: number }) {
  const { t } = useT()
  const qiblaBearing = calculateQibla(lat, lon)
  const [heading, setHeading] = useState<number | null>(null)
  const [status, setStatus] = useState<'prompt' | 'granted' | 'denied' | 'unavailable'>('prompt')
  const [needsCalibration, setNeedsCalibration] = useState(false)

  const smoothedRef = useRef<number | null>(null)
  const rafRef = useRef<number | null>(null)
  const latestRawRef = useRef<number | null>(null)
  const usedAbsoluteRef = useRef(false)
  const lockedVibratedRef = useRef(false)

  const applyFilter = useCallback(() => {
    const raw = latestRawRef.current
    if (raw === null) { rafRef.current = null; return }
    if (smoothedRef.current === null) {
      smoothedRef.current = raw
    } else {
      const delta = shortestDelta(smoothedRef.current, raw)
      smoothedRef.current = (smoothedRef.current + delta * SMOOTH_ALPHA + 360) % 360
    }
    setHeading(smoothedRef.current)
    rafRef.current = requestAnimationFrame(applyFilter)
  }, [])

  const handleOrientation = useCallback((e: DeviceOrientationEvent) => {
    let raw: number | null = null
    const iosHeading = (e as unknown as { webkitCompassHeading?: number; webkitCompassAccuracy?: number }).webkitCompassHeading
    const iosAccuracy = (e as unknown as { webkitCompassAccuracy?: number }).webkitCompassAccuracy

    if (typeof iosHeading === 'number') {
      raw = iosHeading
      if (typeof iosAccuracy === 'number' && iosAccuracy < 0) setNeedsCalibration(true)
      else if (typeof iosAccuracy === 'number' && iosAccuracy >= 0) setNeedsCalibration(false)
    } else if (e.alpha !== null) {
      const screenAngle = (typeof screen !== 'undefined' && screen.orientation) ? screen.orientation.angle : 0
      raw = (360 - e.alpha + screenAngle) % 360
      if (e.absolute === false) setNeedsCalibration(true)
    }

    if (raw === null) return
    latestRawRef.current = raw
    if (rafRef.current === null) rafRef.current = requestAnimationFrame(applyFilter)
  }, [applyFilter])

  const handleAbsolute = useCallback((e: DeviceOrientationEvent) => {
    usedAbsoluteRef.current = true
    if (e.alpha === null) return
    const screenAngle = (typeof screen !== 'undefined' && screen.orientation) ? screen.orientation.angle : 0
    const raw = (360 - e.alpha + screenAngle) % 360
    latestRawRef.current = raw
    if (rafRef.current === null) rafRef.current = requestAnimationFrame(applyFilter)
  }, [applyFilter])

  const requestPermission = async () => {
    if (typeof window === 'undefined') return
    const iOSPermission = (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission
    if (typeof iOSPermission === 'function') {
      try {
        const result = await iOSPermission()
        if (result !== 'granted') { setStatus('denied'); return }
      } catch { setStatus('denied'); return }
    }
    if (!('DeviceOrientationEvent' in window)) { setStatus('unavailable'); return }
    setStatus('granted')

    const hasAbsolute = 'ondeviceorientationabsolute' in window
    if (hasAbsolute) {
      window.addEventListener('deviceorientationabsolute', handleAbsolute as EventListener, true)
      window.setTimeout(() => {
        if (!usedAbsoluteRef.current) {
          window.addEventListener('deviceorientation', handleOrientation, true)
        }
      }, 400)
    } else {
      window.addEventListener('deviceorientation', handleOrientation, true)
    }
  }

  useEffect(() => {
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleAbsolute as EventListener, true)
      window.removeEventListener('deviceorientation', handleOrientation, true)
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [handleOrientation, handleAbsolute])

  const arrowRotation = heading !== null ? qiblaBearing - heading : qiblaBearing
  const diff = heading !== null ? Math.abs(shortestDelta(heading, qiblaBearing)) : 999
  const locked = diff <= LOCK_TOLERANCE

  useEffect(() => {
    if (locked && !lockedVibratedRef.current && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(80)
      lockedVibratedRef.current = true
    } else if (!locked) {
      lockedVibratedRef.current = false
    }
  }, [locked])

  return (
    <section className="rounded-xl border border-parchment-200 bg-white/60 p-6 text-center dark:border-primary-800 dark:bg-primary-900/50">
      <h2 className="mb-1 text-2xl font-bold text-primary-900 dark:text-parchment-50">
        {t('prayer.qibla')}
      </h2>
      <p className="mb-6 text-sm text-primary-600 dark:text-parchment-200">
        {t('prayer.qiblaDirection')} · <span className="font-semibold text-gold-600 dark:text-gold-300">{qiblaBearing.toFixed(1)}°</span>
      </p>

      {status === 'prompt' && (
        <button
          onClick={requestPermission}
          className="rounded-lg bg-primary-700 px-6 py-3 text-sm font-medium text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400"
        >
          {t('prayer.enableCompass')}
        </button>
      )}

      {status === 'denied' && (
        <p className="text-sm text-red-600 dark:text-red-300">{t('prayer.compassDenied')}</p>
      )}

      {status === 'unavailable' && (
        <p className="text-sm text-primary-600 dark:text-parchment-200">{t('prayer.compassUnavailable')}</p>
      )}

      {(status === 'granted' || status === 'unavailable') && (
        <div className="mx-auto mt-4 flex flex-col items-center">
          {needsCalibration && (
            <p className="mb-3 rounded-md bg-amber-50 px-3 py-1.5 text-xs text-amber-900 dark:bg-amber-900/40 dark:text-amber-100">
              {t('prayer.calibrate')}
            </p>
          )}
          <div className="relative flex h-64 w-64 items-center justify-center">
            <div className={`absolute inset-0 rounded-full border-4 bg-gradient-to-br from-parchment-50 to-parchment-200 transition-colors dark:from-primary-900 dark:to-primary-950 ${locked ? 'border-green-500 shadow-lg shadow-green-500/40' : 'border-primary-700 dark:border-gold-500'}`} />
            <div className="absolute inset-2 flex items-center justify-center">
              <span className="absolute top-2 text-sm font-bold text-primary-800 dark:text-parchment-200">N</span>
              <span className="absolute bottom-2 text-sm font-bold text-primary-800 dark:text-parchment-200">S</span>
              <span className="absolute left-2 text-sm font-bold text-primary-800 dark:text-parchment-200">O</span>
              <span className="absolute right-2 text-sm font-bold text-primary-800 dark:text-parchment-200">E</span>
            </div>
            <div
              className="absolute inset-0 flex items-start justify-center pt-4"
              style={{ transform: `rotate(${arrowRotation}deg)`, transition: 'transform 120ms linear', willChange: 'transform' }}
            >
              <div className="flex flex-col items-center">
                <span className="text-4xl">🕋</span>
                <div className={`mt-2 h-24 w-1.5 rounded-full ${locked ? 'bg-gradient-to-b from-green-500 to-transparent' : 'bg-gradient-to-b from-gold-500 to-transparent'}`} />
              </div>
            </div>
            <div className={`absolute h-3 w-3 rounded-full ${locked ? 'bg-green-500' : 'bg-primary-700 dark:bg-gold-500'}`} />
          </div>
          <p className={`mt-4 text-xs font-medium ${locked ? 'text-green-600 dark:text-green-400' : 'text-primary-600 dark:text-parchment-200'}`}>
            {locked ? t('prayer.qiblaLocked') : t('prayer.pointToKaaba')}
          </p>
          {heading !== null && (
            <p className="mt-1 text-[10px] text-primary-500 dark:text-parchment-300">
              {t('prayer.deviation')}: {diff.toFixed(0)}°
            </p>
          )}
        </div>
      )}
    </section>
  )
}