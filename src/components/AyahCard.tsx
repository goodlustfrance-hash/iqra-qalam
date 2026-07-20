'use client'
import { useSession } from 'next-auth/react'
import { useAudioStore } from '@/store/audio-store'
import { useBookmarksStore } from '@/store/bookmarks-store'
import { useMemorizationStore, type MemStatus } from '@/store/memorization-store'
import { useSettingsStore } from '@/store/settings-store'
import { useT } from '@/lib/i18n/context'
import { ArabicText } from './ArabicText'
import type { AyahWithTranslation } from '@/types/quran'
import { cn } from '@/lib/utils'

export function AyahCard({ ayah, index, surahNumber }: { ayah: AyahWithTranslation; index: number; surahNumber: number }) {
  const { t } = useT()
  const { data: session } = useSession()
  const currentIndex = useAudioStore((s) => s.currentIndex)
  const isPlaying = useAudioStore((s) => s.isPlaying)
  const play = useAudioStore((s) => s.play)
  const toggle = useAudioStore((s) => s.toggle)
  const bookmarkedAyahs = useBookmarksStore((s) => s.bookmarkedAyahs)
  const addBookmark = useBookmarksStore((s) => s.addBookmark)
  const removeBookmark = useBookmarksStore((s) => s.removeBookmark)
  const memItems = useMemorizationStore((s) => s.items)
  const hiddenAyahs = useMemorizationStore((s) => s.hiddenAyahs)
  const setMemStatus = useMemorizationStore((s) => s.setStatus)
  const removeMem = useMemorizationStore((s) => s.remove)
  const toggleHidden = useMemorizationStore((s) => s.toggleHidden)
  const tajwidEnabled = useSettingsStore((s) => s.tajwidEnabled)
  const wbwEnabled = useSettingsStore((s) => s.wbwEnabled)

  const key = `${surahNumber}:${ayah.numberInSurah}`
  const isCurrent = currentIndex === index
  const isCurrentPlaying = isCurrent && isPlaying
  const isBookmarked = bookmarkedAyahs.has(key)
  const memStatus = memItems.get(key)
  const isHidden = hiddenAyahs.has(key)

  const handlePlay = () => { isCurrent ? toggle() : play(index) }
  const requireAuth = () => { if (!session?.user) { window.location.href = '/login'; return false } return true }

  const handleBookmark = async () => {
    if (!requireAuth()) return
    if (isBookmarked) { removeBookmark(surahNumber, ayah.numberInSurah); await fetch('/api/bookmarks', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ surahNumber, ayahNumber: ayah.numberInSurah }) }) }
    else { addBookmark(surahNumber, ayah.numberInSurah); await fetch('/api/bookmarks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ surahNumber, ayahNumber: ayah.numberInSurah }) }) }
  }

  const handleMemorization = async () => {
    if (!requireAuth()) return
    let nextStatus: MemStatus | null
    if (!memStatus) nextStatus = 'learning'
    else if (memStatus === 'learning') nextStatus = 'mastered'
    else nextStatus = null
    if (nextStatus === null) {
      removeMem(surahNumber, ayah.numberInSurah)
      await fetch('/api/memorization', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ surahNumber, ayahNumber: ayah.numberInSurah }) })
    } else {
      setMemStatus(surahNumber, ayah.numberInSurah, nextStatus)
      await fetch('/api/memorization', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ surahNumber, ayahNumber: ayah.numberInSurah, status: nextStatus }) })
    }
  }

  const memLabel = memStatus === 'mastered' ? t('ayah.mastered') : memStatus === 'learning' ? t('ayah.learning') : t('ayah.hifz')

  return (
    <article id={`ayah-${index}`} className={cn('rounded-xl border p-6 transition-all', isCurrent ? 'border-gold-400 bg-gold-50/80 shadow-md dark:border-gold-500 dark:bg-gold-900/30' : memStatus === 'mastered' ? 'border-primary-300 bg-primary-50/40 dark:border-primary-700 dark:bg-primary-900/50' : memStatus === 'learning' ? 'border-gold-200 bg-parchment-50/60 dark:border-gold-800 dark:bg-primary-900/40' : 'border-parchment-200 bg-white/60 dark:border-primary-800 dark:bg-primary-900/40')}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-700 text-xs font-bold text-white dark:bg-gold-500 dark:text-primary-950">{ayah.numberInSurah}</span>
        <button onClick={handlePlay} className={cn('flex h-9 w-9 items-center justify-center rounded-full transition', isCurrentPlaying ? 'bg-gold-500 text-white hover:bg-gold-600' : 'bg-primary-100 text-primary-700 hover:bg-primary-200 dark:bg-primary-800 dark:text-parchment-200 dark:hover:bg-primary-700')} aria-label={isCurrentPlaying ? t('ayah.pause') : t('ayah.play')}>
          {isCurrentPlaying ? <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></svg> : <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>}
        </button>
        <button onClick={handleBookmark} className={cn('flex h-9 w-9 items-center justify-center rounded-full transition', isBookmarked ? 'bg-gold-100 text-gold-600 hover:bg-gold-200 dark:bg-gold-900/50 dark:text-gold-300' : 'bg-primary-100 text-primary-500 hover:bg-primary-200 hover:text-primary-700 dark:bg-primary-800 dark:text-parchment-300 dark:hover:bg-primary-700')} aria-label={isBookmarked ? t('ayah.unbookmark') : t('ayah.bookmark')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill={isBookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
        </button>
        <button onClick={handleMemorization} className={cn('flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition', memStatus === 'mastered' ? 'bg-primary-600 text-white hover:bg-primary-700' : memStatus === 'learning' ? 'bg-gold-400 text-white hover:bg-gold-500' : 'bg-primary-100 text-primary-500 hover:bg-primary-200 hover:text-primary-700 dark:bg-primary-800 dark:text-parchment-300 dark:hover:bg-primary-700')}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" /></svg>
          {memLabel}
        </button>
        {memStatus && (
          <button onClick={() => toggleHidden(surahNumber, ayah.numberInSurah)} className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-100 text-primary-600 transition hover:bg-primary-200 dark:bg-primary-800 dark:text-parchment-300 dark:hover:bg-primary-700" aria-label={isHidden ? t('ayah.reveal') : t('ayah.hide')}>
            {isHidden ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg> : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>}
          </button>
        )}
      </div>
      <div className={cn('mb-3 transition-all', isHidden && 'select-none blur-md hover:blur-none')}>
        <ArabicText arabic={ayah.arabic} surahNumber={surahNumber} ayahNumber={ayah.numberInSurah} ayahIndex={index} tajwid={tajwidEnabled} wbw={wbwEnabled} />
      </div>
      {ayah.phonetic && <p className={cn('mb-3 text-sm italic text-primary-500 dark:text-gold-300', isHidden && 'select-none blur-sm hover:blur-none')}>{ayah.phonetic}</p>}
      <p className={cn('text-primary-700 dark:text-parchment-300', isHidden && 'select-none blur-sm hover:blur-none')}>{ayah.translation}</p>
    </article>
  )
}