'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useAudioStore } from '@/store/audio-store'
import { useBookmarksStore } from '@/store/bookmarks-store'
import { useMemorizationStore } from '@/store/memorization-store'
import { useSettingsStore } from '@/store/settings-store'
import { useT } from '@/lib/i18n/context'
import { AyahCard } from './AyahCard'
import { PlayerBar } from './PlayerBar'
import type { Surah, AyahWithTranslation } from '@/types/quran'

export function SurahReader({ surah, ayahs }: { surah: Surah; ayahs: AyahWithTranslation[] }) {
  const { t } = useT()
  const { data: session } = useSession()
  const setAyahs = useAudioStore((s) => s.setAyahs)
  const play = useAudioStore((s) => s.play)
  const stop = useAudioStore((s) => s.stop)
  const currentIndex = useAudioStore((s) => s.currentIndex)
  const setBookmarks = useBookmarksStore((s) => s.setBookmarks)
  const clearBookmarks = useBookmarksStore((s) => s.clear)
  const setMemItems = useMemorizationStore((s) => s.setItems)
  const clearMem = useMemorizationStore((s) => s.clear)
  const tajwidEnabled = useSettingsStore((s) => s.tajwidEnabled)
  const toggleTajwid = useSettingsStore((s) => s.toggleTajwid)
  const wbwEnabled = useSettingsStore((s) => s.wbwEnabled)
  const toggleWbw = useSettingsStore((s) => s.toggleWbw)

  const [showInfo, setShowInfo] = useState(false)
  const [dismissedLogin, setDismissedLogin] = useState(false)
  const lastSavedRef = useRef<number>(-1)

  useEffect(() => {
    setAyahs(ayahs)
    return () => stop()
  }, [ayahs, setAyahs, stop])

  useEffect(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem('login-prompt-dismissed')) {
      setDismissedLogin(true)
    }
  }, [])

  useEffect(() => {
    if (!session?.user) { clearBookmarks(); clearMem(); return }
    fetch(`/api/bookmarks?surah=${surah.number}`).then((r) => r.json()).then((d) => { if (Array.isArray(d)) setBookmarks(d) }).catch(() => {})
    fetch(`/api/memorization?surah=${surah.number}`).then((r) => r.json()).then((d) => { if (Array.isArray(d)) setMemItems(d) }).catch(() => {})
  }, [session, surah.number, setBookmarks, clearBookmarks, setMemItems, clearMem])

  useEffect(() => {
    if (!session?.user) return
    const ayahNumber = currentIndex !== null && ayahs[currentIndex] ? ayahs[currentIndex].numberInSurah : 1
    if (lastSavedRef.current === ayahNumber) return
    lastSavedRef.current = ayahNumber
    fetch('/api/progress', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ surahNumber: surah.number, ayahNumber }) }).catch(() => {})
  }, [session, surah.number, currentIndex, ayahs])

  const dismissLoginPrompt = () => {
    sessionStorage.setItem('login-prompt-dismissed', '1')
    setDismissedLogin(true)
  }

  const toggleBtn = (active: boolean, label: string, onClick: () => void) => (
    <button onClick={onClick} className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition ${active ? 'border-gold-500 bg-gold-100 text-gold-800 dark:border-gold-500 dark:bg-gold-900/50 dark:text-gold-200' : 'border-parchment-300 bg-white text-primary-700 hover:bg-parchment-50 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100 dark:hover:bg-primary-800'}`}>
      {label} {active ? '✓' : ''}
    </button>
  )

  return (
    <>
      <header className="mb-6 border-b border-parchment-200 pb-6 text-center dark:border-primary-800">
        <p className="mb-2 font-arabic text-5xl text-primary-800 dark:text-gold-300">{surah.name}</p>
        <h1 className="text-2xl font-bold text-primary-900 dark:text-parchment-50">{surah.englishName}</h1>
        <p className="mb-4 text-sm text-primary-600 dark:text-parchment-200">
          {surah.englishNameTranslation} · {surah.number} · {surah.numberOfAyahs} {t('coran.verses')}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button onClick={() => play(0)} className="inline-flex items-center gap-2 rounded-lg bg-primary-700 px-6 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
            {t('reader.listenSurah')}
          </button>
          {toggleBtn(tajwidEnabled, t('reader.tajwid'), toggleTajwid)}
          {toggleBtn(wbwEnabled, t('reader.wbw'), toggleWbw)}
          <button onClick={() => setShowInfo(!showInfo)} className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition ${showInfo ? 'border-primary-500 bg-primary-100 text-primary-800 dark:border-primary-500 dark:bg-primary-800 dark:text-parchment-100' : 'border-parchment-300 bg-white text-primary-700 hover:bg-parchment-50 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100 dark:hover:bg-primary-800'}`}>
            {showInfo ? `❌ ${t('readerInfo.hide')}` : t('readerInfo.guide')}
          </button>
        </div>
      </header>

      {/* Guide panel */}
      {showInfo && (
        <div className="mb-6 space-y-4 rounded-xl border border-primary-200 bg-primary-50/50 p-6 dark:border-primary-700 dark:bg-primary-900/40">
          <div>
            <h3 className="mb-1 font-semibold text-primary-900 dark:text-parchment-50">{t('readerInfo.hifzTitle')}</h3>
            <p className="text-sm text-primary-700 dark:text-parchment-200">{t('readerInfo.hifzDesc')}</p>
          </div>
          <div>
            <h3 className="mb-1 font-semibold text-primary-900 dark:text-parchment-50">{t('readerInfo.wbwTitle')}</h3>
            <p className="text-sm text-primary-700 dark:text-parchment-200">{t('readerInfo.wbwDesc')}</p>
          </div>
          <div>
            <h3 className="mb-1 font-semibold text-primary-900 dark:text-parchment-50">{t('readerInfo.tajwidTitle')}</h3>
            <p className="text-sm text-primary-700 dark:text-parchment-200">{t('readerInfo.tajwidDesc')}</p>
          </div>
        </div>
      )}

      {/* Login prompt */}
      {!session && !dismissedLogin && (
        <div className="mb-6 rounded-xl border border-gold-300 bg-gold-50/80 p-5 dark:border-gold-600 dark:bg-gold-900/30">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="mb-2 font-semibold text-primary-900 dark:text-parchment-50">{t('readerInfo.loginTitle')}</p>
              <p className="text-sm text-primary-700 dark:text-parchment-200">{t('readerInfo.loginDesc')}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link href="/login" className="rounded-lg bg-primary-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400">
                  {t('nav.login')}
                </Link>
                <Link href="/register" className="rounded-lg border border-primary-700 bg-white px-4 py-2 text-sm font-medium text-primary-700 transition hover:bg-parchment-50 dark:border-gold-500 dark:bg-primary-900 dark:text-parchment-100 dark:hover:bg-primary-800">
                  {t('nav.register')}
                </Link>
              </div>
            </div>
            <button onClick={dismissLoginPrompt} className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-primary-500 transition hover:bg-primary-100 dark:text-parchment-300 dark:hover:bg-primary-800" aria-label="Close">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z" /></svg>
            </button>
          </div>
        </div>
      )}

      <div className="space-y-6 pb-32">
        {ayahs.map((ayah, index) => (
          <AyahCard key={ayah.numberInSurah} ayah={ayah} index={index} surahNumber={surah.number} />
        ))}
      </div>
      <PlayerBar />
    </>
  )
}