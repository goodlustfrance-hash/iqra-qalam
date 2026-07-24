'use client'
import { useRef, useState } from 'react'
import { cn } from '@/lib/utils'

export function DhikrArabicText({ arabic }: { arabic: string }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playingIndex, setPlayingIndex] = useState<number | null>(null)

  const words = arabic.split(/\s+/).filter(Boolean)

  const stopAllAudio = () => {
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
    const url = `/api/tts-edge?v=hamed1&text=${encodeURIComponent(words[wordIndex])}`
    audio.src = url
    setPlayingIndex(wordIndex)
    audio.play().catch(() => setPlayingIndex(null))
  }

  return (
    <div dir="rtl" className="font-arabic text-3xl leading-loose">
      <audio ref={audioRef} onEnded={() => setPlayingIndex(null)} preload="none" />
      {words.map((word, i) => {
        const isPlaying = playingIndex === i
        return (
          <button
            key={i}
            onClick={() => playWord(i)}
            className={cn(
              'mx-1 rounded px-1.5 py-0.5 transition text-primary-900 dark:text-parchment-50',
              isPlaying
                ? 'bg-gold-300 ring-2 ring-gold-500 dark:bg-gold-700 dark:ring-gold-400'
                : 'hover:bg-gold-100 dark:hover:bg-gold-900/40 cursor-pointer'
            )}
            title={`Écouter le mot ${i + 1}`}
          >
            {word}
          </button>
        )
      })}
    </div>
  )
}