'use client'
import { useState, useEffect, useCallback } from 'react'
import { useT } from '@/lib/i18n/context'

const KAABA_LAT = 21.4225
const KAABA_LON = 39.8262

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

export function QiblaCompass({ lat, lon }: { lat: number; lon: number }) {
  const { t } = useT()
  const qiblaBearing = calculateQibla(lat, lon)
  const [heading, setHeading] = useState<number | null>(null)
  const [status, setStatus] = useState<'prompt' | 'granted' | 'denied' | 'unavailable'>('prompt')

  const handleOrientation = useCallback((e: DeviceOrientationEvent) => {
    let h: number | null = null
    const iosHeading = (e as unknown as { webkitCompassHeading?: number }).webkitCompassHeading
    if (typeof iosHeading === 'number') {
      h = iosHeading
    } else if (e.alpha !== null) {
      h = (360 - e.alpha) % 360
    }
    if (h !== null) setHeading(h)
  }, [])

  const requestPermission = async () => {
    if (typeof window === 'undefined') return
    const iOSPermission = (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission
    if (typeof iOSPermission === 'function') {
      try {
        const result = await iOSPermission()
        if (result !== 'granted') { setStatus('denied'); return }
      } catch { setStatus('denied'); return }
    }
    if (!('DeviceOrientationEvent' in window)) {
      setStatus('unavailable')
      return
    }
    setStatus('granted')
    window.addEventListener('deviceorientationabsolute', handleOrientation as EventListener, true)
    window.addEventListener('deviceorientation', handleOrientation, true)
  }

  useEffect(() => {
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation as EventListener, true)
      window.removeEventListener('deviceorientation', handleOrientation, true)
    }
  }, [handleOrientation])

  const arrowRotation = heading !== null ? qiblaBearing - heading : qiblaBearing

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
          <div className="relative flex h-64 w-64 items-center justify-center">
            {/* Cadran de la boussole */}
            <div className="absolute inset-0 rounded-full border-4 border-primary-700 bg-gradient-to-br from-parchment-50 to-parchment-200 dark:border-gold-500 dark:from-primary-900 dark:to-primary-950" />
            {/* Points cardinaux */}
            <div className="absolute inset-2 flex items-center justify-center">
              <span className="absolute top-2 text-sm font-bold text-primary-800 dark:text-parchment-200">N</span>
              <span className="absolute bottom-2 text-sm font-bold text-primary-800 dark:text-parchment-200">S</span>
              <span className="absolute left-2 text-sm font-bold text-primary-800 dark:text-parchment-200">O</span>
              <span className="absolute right-2 text-sm font-bold text-primary-800 dark:text-parchment-200">E</span>
            </div>
            {/* Flèche Qibla */}
            <div
              className="absolute inset-0 flex items-start justify-center pt-4 transition-transform duration-300 ease-out"
              style={{ transform: `rotate(${arrowRotation}deg)` }}
            >
              <div className="flex flex-col items-center">
                <span className="text-4xl">🕋</span>
                <div className="mt-2 h-24 w-1.5 rounded-full bg-gradient-to-b from-gold-500 to-transparent" />
              </div>
            </div>
            {/* Centre */}
            <div className="absolute h-3 w-3 rounded-full bg-primary-700 dark:bg-gold-500" />
          </div>
          <p className="mt-4 text-xs text-primary-600 dark:text-parchment-200">{t('prayer.pointToKaaba')}</p>
        </div>
      )}
    </section>
  )
}