'use client'
import { useState, useEffect } from 'react'
import { Header } from '@/components/Header'
import { PrayerTimes } from '@/components/PrayerTimes'
import { QiblaCompass } from '@/components/QiblaCompass'
import { useT } from '@/lib/i18n/context'

export default function PrayerPage() {
  const { t } = useT()
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null)
  const [error, setError] = useState<string | null>(null)

  const requestLocation = () => {
    setError(null)
    if (!navigator.geolocation) {
      setError(t('prayer.compassUnavailable'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => setError(t('prayer.locationDenied')),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  useEffect(() => {
    requestLocation()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <div className="mb-8 text-center">
          <p className="mb-2 font-arabic text-4xl text-primary-800 dark:text-gold-300">الصَّلَاة</p>
          <h1 className="mb-2 text-3xl font-bold text-primary-900 dark:text-parchment-50">
            {t('prayer.title')}
          </h1>
          <p className="text-sm text-primary-600 dark:text-parchment-200">{t('prayer.subtitle')}</p>
        </div>

        {!location && !error && (
          <div className="rounded-xl border border-parchment-200 bg-white/60 p-10 text-center dark:border-primary-800 dark:bg-primary-900/50">
            <p className="text-primary-700 dark:text-parchment-200">{t('prayer.locationRequesting')}</p>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-300 bg-red-50 p-6 text-center dark:border-red-700 dark:bg-red-900/40">
            <p className="mb-4 text-sm text-red-700 dark:text-red-200">{error}</p>
            <button
              onClick={requestLocation}
              className="rounded-lg bg-primary-700 px-6 py-2 text-sm font-medium text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400"
            >
              {t('prayer.retry')}
            </button>
          </div>
        )}

        {location && (
          <>
            <PrayerTimes lat={location.lat} lon={location.lon} />
            <QiblaCompass lat={location.lat} lon={location.lon} />
          </>
        )}
      </main>
    </>
  )
}