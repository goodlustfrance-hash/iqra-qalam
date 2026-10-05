'use client'
import { useRef, useState } from 'react'
import { useAudioStore } from '@/store/audio-store'
import { annotateTajwid, TAJWID_COLORS } from '@/lib/tajwid'
import { ttsUrl } from '@/lib/audio'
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
  const [state, setState] = useState<{ idx: number; kind: 'loading' | 'playing' } | null>(null)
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

  const playWord = (i: number) => {
    if (state) return
    const audio = audioRef.current
    if (!audio) return

    stopAllAudio()
    audio.pause()
    audio.currentTime = 0
    fallbackTriedRef.current = false

    const wordText = words[i]
    const qurancdnUrl = `https://audio.qurancdn.com/wbw/${pad3(surahNumber)}_${pad3(ayahNumber)}_${pad3(i + 1)}.mp3`
    // Meme constructeur d'URL que le reste de l'app : normalisation de l'alif
    // wasla et version de voix communes, plutot qu'une URL forgee a la main
    // qui derivait (ancienne voix, wasla non corrigee).
    const wordTtsUrl = ttsUrl(wordText)

    setState({ idx: i, kind: 'loading' })

    const tryUrl = (url: string) => {
      audio.src = url
      audio.play().catch(() => {
        if (!fallbackTriedRef.current) {
          fallbackTriedRef.current = true
          tryUrl(wordTtsUrl)
        } else {
          setState(null)
        }
      })
    }

    audio.onplaying = () => setState({ idx: i, kind: 'playing' })
    audio.onended = () => setState(null)
    audio.onerror = () => {
      if (!fallbackTriedRef.current) {
        fallbackTriedRef.current = true
        tryUrl(wordTtsUrl)
      } else {
        setState(null)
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
    <div lang="ar" dir="rtl" className={cn('flex min-w-0 flex-wrap items-baseline gap-x-2 font-arabic text-3xl leading-loose', className)}>
      <audio ref={audioRef} preload="none" />
      {words.map((word, i) => {
        const isKaraokeCurrent = isThisAyahPlaying && currentWordIndex === i
        const mine = state?.idx === i ? state.kind : null

        const wrapperClass = cn(
          'min-w-0 max-w-full break-words rounded px-1.5 py-0.5 transition',
          isKaraokeCurrent && 'bg-gold-300 ring-2 ring-gold-500 dark:bg-gold-700 dark:ring-gold-400',
          mine === 'playing' && !isKaraokeCurrent && 'bg-gold-300 ring-2 ring-gold-500 animate-pulse dark:bg-gold-700 dark:ring-gold-400',
          mine === 'loading' && !isKaraokeCurrent && 'bg-gold-100 ring-2 ring-gold-400 dark:bg-gold-900/50 dark:ring-gold-500',
          wbw && !isKaraokeCurrent && !mine && 'hover:bg-gold-100 dark:hover:bg-gold-900/40 cursor-pointer'
        )

        if (wbw) {
          return (
            <button
              key={i}
              onClick={() => playWord(i)}
              disabled={!!state}
              className={cn(wrapperClass, 'disabled:cursor-wait')}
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
