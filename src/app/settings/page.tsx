'use client'
import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Header } from '@/components/Header'
import { useT } from '@/lib/i18n/context'
import { TRANSLATIONS, RECITERS, DEFAULT_TRANSLATION, DEFAULT_RECITER } from '@/lib/constants'

export default function SettingsPage() {
  const { t } = useT()
  const { data: session, status } = useSession()
  const router = useRouter()
  const [translation, setTranslation] = useState<string>(DEFAULT_TRANSLATION)
  const [reciter, setReciter] = useState<string>(DEFAULT_RECITER)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') { router.push('/login'); return }
    if (status !== 'authenticated') return
    fetch('/api/preferences').then((r) => r.json()).then((data) => {
      if (data?.preferredTranslation) setTranslation(data.preferredTranslation)
      if (data?.preferredReciter) setReciter(data.preferredReciter)
    }).finally(() => setLoading(false))
  }, [status, router])

  async function handleSave() {
    setSaving(true); setSaved(false)
    await fetch('/api/preferences', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ preferredTranslation: translation, preferredReciter: reciter }) })
    setSaving(false); setSaved(true); router.refresh()
    setTimeout(() => setSaved(false), 2500)
  }

  if (loading || status === 'loading') {
    return <><Header /><main className="mx-auto max-w-2xl px-6 py-10"><p className="text-primary-600 dark:text-parchment-200">{t('common.loading')}</p></main></>
  }

  const selectClass = 'w-full rounded-lg border border-parchment-200 bg-white px-4 py-3 text-primary-900 focus:border-primary-500 focus:outline-none dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-50 dark:focus:border-gold-500'

  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-6 py-10">
        <h1 className="mb-2 text-3xl font-bold text-primary-900 dark:text-parchment-50">{t('settings.title')}</h1>
        <p className="mb-8 text-sm text-primary-600 dark:text-parchment-200">{t('settings.subtitle')}</p>

        <div className="space-y-6">
          <section>
            <label className="mb-2 block text-sm font-semibold text-primary-800 dark:text-parchment-100">{t('settings.translation')}</label>
            <select value={translation} onChange={(e) => setTranslation(e.target.value)} className={selectClass}>
              {TRANSLATIONS.map((tr) => <option key={tr.id} value={tr.id}>{tr.label}</option>)}
            </select>
          </section>

          <section>
            <label className="mb-2 block text-sm font-semibold text-primary-800 dark:text-parchment-100">{t('settings.reciter')}</label>
            <select value={reciter} onChange={(e) => setReciter(e.target.value)} className={selectClass}>
              {RECITERS.map((r) => <option key={r.id} value={r.id}>{r.label} — {r.country}</option>)}
            </select>
          </section>

          <div className="flex items-center gap-4">
            <button onClick={handleSave} disabled={saving} className="rounded-lg bg-primary-700 px-6 py-3 font-medium text-white transition hover:bg-primary-800 disabled:opacity-50 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400">
              {saving ? t('common.saving') : t('common.save')}
            </button>
            {saved && <p className="text-sm font-medium text-primary-700 dark:text-gold-300">{t('common.saved')}</p>}
          </div>
        </div>
      </main>
    </>
  )
}