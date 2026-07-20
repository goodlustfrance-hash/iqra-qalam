'use client'
import { useEffect, useRef } from 'react'
import { useAudioStore } from '@/store/audio-store'
import { useT } from '@/lib/i18n/context'

export function PlayerBar() {
  const { t } = useT()
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const ayahs = useAudioStore((s) => s.ayahs)
  const currentIndex = useAudioStore((s) => s.currentIndex)
  const isPlaying = useAudioStore((s) => s.isPlaying)
  const rate = useAudioStore((s) => s.rate)
  const toggle = useAudioStore((s) => s.toggle)
  const next = useAudioStore((s) => s.next)
  const prev = useAudioStore((s) => s.prev)
  const stop = useAudioStore((s) => s.stop)
  const setRate = useAudioStore((s) => s.setRate)
  const setWordProgress = useAudioStore((s) => s.setWordProgress)

  const currentAyah = currentIndex !== null ? ayahs[currentIndex] : null

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !currentAyah?.audioUrl) return
    if (audio.src !== currentAyah.audioUrl) { audio.src = currentAyah.audioUrl; audio.load() }
    audio.playbackRate = rate
    if (isPlaying) audio.play().catch(() => {})
    else audio.pause()
  }, [currentAyah, isPlaying, rate])

  useEffect(() => {
    if (currentIndex !== null) { const el = document.getElementById(`ayah-${currentIndex}`); el?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }
  }, [currentIndex])

  const handleTimeUpdate = () => {
    const audio = audioRef.current
    if (!audio || !currentAyah || !audio.duration || isNaN(audio.duration)) return
    const words = currentAyah.arabic.split(/\s+/).filter(Boolean)
    if (words.length === 0) return
    const progress = audio.currentTime / audio.duration
    setWordProgress(Math.min(words.length - 1, Math.floor(progress * words.length)), progress)
  }

  if (!currentAyah) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-parchment-200 bg-parchment-50/95 shadow-lg backdrop-blur-md dark:border-primary-800 dark:bg-primary-950/95">
      <audio ref={audioRef} onEnded={next} onTimeUpdate={handleTimeUpdate} preload="auto" />
      <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-primary-600 dark:text-parchment-400">{t('player.verse')} {currentAyah.numberInSurah} · {currentIndex! + 1}/{ayahs.length}</p>
          <p className="truncate text-sm text-primary-800 dark:text-parchment-200">{currentAyah.translation}</p>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={prev} disabled={currentIndex === 0} className="rounded-full p-2 text-primary-700 transition hover:bg-primary-100 disabled:opacity-30 dark:text-parchment-200 dark:hover:bg-primary-800" aria-label={t('player.prev')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" /></svg>
          </button>
          <button onClick={toggle} className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-700 text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400" aria-label={isPlaying ? 'Pause' : 'Play'}>
            {isPlaying ? <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></svg> : <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>}
          </button>
          <button onClick={next} disabled={currentIndex === ayahs.length - 1} className="rounded-full p-2 text-primary-700 transition hover:bg-primary-100 disabled:opacity-30 dark:text-parchment-200 dark:hover:bg-primary-800" aria-label={t('player.next')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6z" /></svg>
          </button>
        </div>
        <select value={rate} onChange={(e) => setRate(parseFloat(e.target.value))} className="rounded-md border border-parchment-200 bg-white px-2 py-1 text-xs text-primary-700 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-200" aria-label={t('player.speed')}>
          <option value="0.75">0.75x</option><option value="1">1x</option><option value="1.25">1.25x</option><option value="1.5">1.5x</option>
        </select>
        <button onClick={stop} className="rounded-full p-2 text-primary-500 transition hover:bg-primary-100 dark:text-parchment-400 dark:hover:bg-primary-800" aria-label={t('player.closePlayer')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z" /></svg>
        </button>
      </div>
    </div>
  )
}