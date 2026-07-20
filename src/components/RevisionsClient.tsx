'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useT } from '@/lib/i18n/context'

type ReviewRating = 'easy' | 'medium' | 'hard'
export interface RevisionItem { id: string; surahNumber: number; ayahNumber: number; surahName: string; arabic: string; translation: string; phonetic?: string }

export function RevisionsClient({ items }: { items: RevisionItem[] }) {
  const { t } = useT()
  const router = useRouter()
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [rating, setRating] = useState<ReviewRating | null>(null)
  const [saving, setSaving] = useState(false)

  const current = items[index]
  const total = items.length
  const isDone = index >= total

  async function handleRate(r: ReviewRating) {
    if (saving) return
    setSaving(true); setRating(r)
    await fetch('/api/revisions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ memorizationId: current.id, rating: r }) }).catch(() => {})
    setTimeout(() => { setSaving(false); setRating(null); setRevealed(false); setIndex((i) => i + 1) }, 400)
  }

  if (isDone) return (
    <div className="rounded-xl border border-primary-200 bg-primary-50/40 p-10 text-center dark:border-primary-700 dark:bg-primary-800/50">
      <p className="mb-4 text-5xl">✨</p>
      <h1 className="mb-2 text-3xl font-bold text-primary-900 dark:text-parchment-50">{t('revisions.done')}</h1>
      <p className="mb-8 text-primary-700 dark:text-parchment-200">{t('revisions.youReviewed')} {total}. {t('revisions.doneDesc')}</p>
      <button onClick={() => router.push('/dashboard')} className="rounded-lg bg-primary-700 px-6 py-3 font-medium text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400">{t('revisions.dashboard')}</button>
    </div>
  )

  return (
    <div>
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-sm">
          <p className="text-primary-600 dark:text-parchment-200">{current.surahName} · {t('search.verse')} {current.ayahNumber}</p>
          <p className="text-primary-600 dark:text-parchment-200">{index + 1} / {total}</p>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-parchment-200 dark:bg-primary-800">
          <div className="h-full bg-primary-600 transition-all dark:bg-gold-500" style={{ width: `${((index + 1) / total) * 100}%` }} />
        </div>
      </div>

      <article className="rounded-xl border border-parchment-200 bg-white/60 p-8 dark:border-primary-800 dark:bg-primary-900/50">
        {!revealed ? (
          <div className="py-16 text-center">
            <p className="mb-8 text-sm text-primary-600 dark:text-parchment-200">{t('revisions.reciteInstruction')} {current.ayahNumber} — {current.surahName}. {t('revisions.beforeCheck')}</p>
            <button onClick={() => setRevealed(true)} className="rounded-lg bg-primary-700 px-8 py-3 font-medium text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400">{t('revisions.reveal')}</button>
          </div>
        ) : (
          <>
            <p dir="rtl" className="mb-4 font-arabic text-3xl leading-loose text-primary-900 dark:text-parchment-50">{current.arabic}</p>
            {current.phonetic && <p className="mb-4 text-sm italic text-primary-500 dark:text-gold-300">{current.phonetic}</p>}
            <p className="mb-8 text-primary-700 dark:text-parchment-200">{current.translation}</p>
            <div className="mb-4 border-t border-parchment-200 pt-6 dark:border-primary-800">
              <p className="mb-4 text-center text-sm font-medium text-primary-800 dark:text-parchment-100">{t('revisions.howWasIt')}</p>
              <div className="grid grid-cols-3 gap-3">
                {(['hard', 'medium', 'easy'] as ReviewRating[]).map((r) => (
                  <button key={r} onClick={() => handleRate(r)} disabled={saving}
                    className={`rounded-lg px-4 py-3 text-sm font-medium transition disabled:opacity-50 ${rating === r ? (r === 'hard' ? 'bg-red-500 text-white' : r === 'medium' ? 'bg-gold-500 text-white' : 'bg-primary-600 text-white') : (r === 'hard' ? 'border border-red-300 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-700 dark:bg-red-900/40 dark:text-red-200' : r === 'medium' ? 'border border-gold-300 bg-gold-50 text-gold-700 hover:bg-gold-100 dark:border-gold-700 dark:bg-gold-900/40 dark:text-gold-200' : 'border border-primary-300 bg-primary-50 text-primary-700 hover:bg-primary-100 dark:border-primary-700 dark:bg-primary-800/50 dark:text-parchment-100 dark:hover:bg-primary-800')}`}>
                    {t(`revisions.${r}`)}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </article>
    </div>
  )
}