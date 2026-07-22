'use client'
import { useState, useEffect } from 'react'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

interface Timings {
  Fajr: string
  Sunrise: string
  Dhuhr: string
  Asr: string
  Maghrib: string
  Isha: string
}

// Mapping langue UI → méthode de calcul aladhan
// 12 = UOIF (France), 2 = ISNA (Amérique du Nord), 3 = MWL (Muslim World League),
// 20 = Kemenag (Indonésie)
const LANG_TO_METHOD: Record<string, number> = {
  fr: 12,
  en: 2,
  es: 3,
  id: 20,
  zh: 3,
}

export function PrayerTimes({ lat, lon }: { lat: number; lon: number }) {
  const { t, lang } = useT()
  const method = LANG_TO_METHOD[lang] || 3
  const [timings, setTimings] = useState<Timings | null>(null)
  const [loading, setLoading] = useState(true)
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    setLoading(true)
    const d = new Date()
    const dateStr = `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`
    fetch(`https://api.aladhan.com/v1/timings/${dateStr}?latitude=${lat}&longitude=${lon}&method=${method}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.code === 200) setTimings(data.data.timings)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [lat, lon, method])

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(interval)
  }, [])

  if (loading) return <p className="text-center text-primary-600 dark:text-parchment-200">{t('common.loading')}</p>
  if (!timings) return null

  const prayers = [
    { key: 'fajr', name: t('prayer.fajr'), time: timings.Fajr, icon: '🌄' },
    { key: 'sunrise', name: t('prayer.sunrise'), time: timings.Sunrise, icon: '🌅', muted: true },
    { key: 'dhuhr', name: t('prayer.dhuhr'), time: timings.Dhuhr, icon: '☀️' },
    { key: 'asr', name: t('prayer.asr'), time: timings.Asr, icon: '🌤️' },
    { key: 'maghrib', name: t('prayer.maghrib'), time: timings.Maghrib, icon: '🌇' },
    { key: 'isha', name: t('prayer.isha'), time: timings.Isha, icon: '🌙' },
  ]

  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const obligatoryPrayers = prayers.filter((p) => !p.muted)
  const nextPrayer = obligatoryPrayers.find((p) => {
    const [h, m] = p.time.split(':').map(Number)
    return h * 60 + m > nowMinutes
  }) || obligatoryPrayers[0]

  const nextTimeMin = (() => {
    const [h, m] = nextPrayer.time.split(':').map(Number)
    let diff = h * 60 + m - nowMinutes
    if (diff < 0) diff += 24 * 60
    return diff
  })()

  const hoursLeft = Math.floor(nextTimeMin / 60)
  const minsLeft = nextTimeMin % 60

  return (
    <section className="mb-8 rounded-xl border border-gold-300 bg-gold-50/60 p-6 dark:border-gold-600 dark:bg-gold-900/30">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-primary-600 dark:text-parchment-100">
        {t('prayer.nextPrayer')}
      </p>
      <div className="mb-4 flex items-center gap-4">
        <span className="text-5xl">{nextPrayer.icon}</span>
        <div>
          <p className="text-3xl font-bold text-primary-900 dark:text-parchment-50">
            {nextPrayer.name}
          </p>
          <p className="text-lg text-primary-700 dark:text-parchment-200">
            {nextPrayer.time} · {hoursLeft > 0 ? `${hoursLeft}h ` : ''}{minsLeft}min
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {prayers.map((p) => (
          <div
            key={p.key}
            className={cn(
              'rounded-lg border p-3 text-center',
              p.key === nextPrayer.key
                ? 'border-gold-500 bg-gold-100 dark:border-gold-500 dark:bg-gold-900/60'
                : p.muted
                ? 'border-parchment-200 bg-white/40 opacity-60 dark:border-primary-800 dark:bg-primary-900/30'
                : 'border-parchment-200 bg-white/60 dark:border-primary-800 dark:bg-primary-900/50'
            )}
          >
            <p className="mb-1 text-2xl">{p.icon}</p>
            <p className="text-xs font-medium text-primary-700 dark:text-parchment-200">{p.name}</p>
            <p className="mt-1 font-bold text-primary-900 dark:text-parchment-50">{p.time}</p>
          </div>
        ))}
      </div>
    </section>
  )
}