'use client'
import { useRef, useState } from 'react'
import { useAudioStore } from '@/store/audio-store'
import { annotateTajwid, TAJWID_COLORS } from '@/lib/tajwid'
import { cn } from '@/lib/utils'

export function ArabicText({
  arabic,
  surahNumber,
  ayahNumber,
  ayahIndex,
  tajwid,
  wbw,
  className,
}: {
  arabic: string
  surahNumber: number
  ayahNumber: number
  ayahIndex: number
  tajwid: boolean
  wbw: boolean
  className?: string
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playingIndex, setPlayingIndex] = useState<number | null>(null)
  const fallbackTriedRef = useRef(false)

  const currentAyahIndex = useAudioStore((s) => s.currentIndex)
  const isPlaying = useAudioStore((s) => s.isPlaying)
  const currentWordIndex = useAudioStore((s) => s.currentWordIndex)
  const stopAudioStore = useAudioStore((s) => s.stop)

  const isThisAyahPlaying = currentAyahIndex === ayahIndex && isPlaying
  const words = arabic.split(/\s+/).filter(Boolean)

  const pad3 = (n: number) => String(n).padStart(3, '0')

  const stopAllAudio = () => {
    stopAudioStore()
    if (typeof document !== 'undefined') {
      document.querySelectorAll('audio').forEach((a) => {
        if (a !== audioRef.current) {
          a.pause()
          a.currentTime = 0
        }
      })
    }
  }

  const playWord = (wordIndex: number) => {
    const audio = audioRef.current
    if (!audio) return

    stopAllAudio()
    audio.pause()
    audio.currentTime = 0
    fallbackTriedRef.current = false

    const wordText = words[wordIndex]
    const qurancdnUrl = `https://audio.qurancdn.com/wbw/${pad3(surahNumber)}_${pad3(ayahNumber)}_${pad3(wordIndex + 1)}.mp3`
    const ttsUrl = `/api/tts-edge?v=hamed1&text=${encodeURIComponent(wordText)}`

    setPlayingIndex(wordIndex)

    const tryUrl = (url: string) => {
      audio.src = url
      audio.play().catch(() => {
        if (!fallbackTriedRef.current) {
          fallbackTriedRef.current = true
          tryUrl(ttsUrl)
        } else {
          setPlayingIndex(null)
        }
      })
    }

    // Error handler triggers TTS fallback if qurancdn URL fails to load
    audio.onerror = () => {
      if (!fallbackTriedRef.current) {
        fallbackTriedRef.current = true
        tryUrl(ttsUrl)
      } else {
        setPlayingIndex(null)
      }
    }

    tryUrl(qurancdnUrl)
  }

  const renderTokens = (word: string) => {
    if (!tajwid) {
      return <span className="text-primary-900 dark:text-parchment-50">{word}</span>
    }
    const segments = annotateTajwid(word)
    return segments.map((seg, j) => {
      if (!seg.rule) {
        return <span key={j} className="text-primary-900 dark:text-parchment-50">{seg.text}</span>
      }
      const c = TAJWID_COLORS[seg.rule]
      return (
        <span key={j} className={`${c.light} ${c.dark} font-semibold`} title={c.label}>
          {seg.text}
        </span>
      )
    })
  }

  return (
    <div dir="rtl" className={cn('font-arabic text-3xl leading-loose', className)}>
      <audio
        ref={audioRef}
        onEnded={() => setPlayingIndex(null)}
        preload="none"
      />
      {words.map((word, i) => {
        const isKaraokeCurrent = isThisAyahPlaying && currentWordIndex === i
        const wordPlayed = playingIndex === i

        const wrapperClass = cn(
          'mx-1 rounded px-1.5 py-0.5 transition',
          isKaraokeCurrent && 'bg-gold-300 ring-2 ring-gold-500 dark:bg-gold-700 dark:ring-gold-400',
          wordPlayed && !isKaraokeCurrent && 'bg-gold-200 dark:bg-gold-800/70',
          wbw && !isKaraokeCurrent && !wordPlayed && 'hover:bg-gold-100 dark:hover:bg-gold-900/40 cursor-pointer'
        )

        if (wbw) {
          return (
            <button
              key={i}
              onClick={() => playWord(i)}
              className={wrapperClass}
              title={`Écouter le mot ${i + 1}`}
            >
              {renderTokens(word)}
            </button>
          )
        }
        return (
          <span key={i} className={wrapperClass}>
            {renderTokens(word)}
          </span>
        )
      })}
    </div>
  )
}