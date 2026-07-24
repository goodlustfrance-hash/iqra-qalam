'use client'
import { useRef, useState } from 'react'
import { cn } from '@/lib/utils'

interface Props {
  text: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function AudioButton({ text, size = 'md', className }: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)

  const url = `/api/tts-edge?v=hamed1&text=${encodeURIComponent(text)}`

  const fallbackTTS = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = 'ar-SA'
    utter.rate = 0.8
    utter.onstart = () => setPlaying(true)
    utter.onend = () => setPlaying(false)
    utter.onerror = () => setPlaying(false)
    window.speechSynthesis.speak(utter)
  }

  const play = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    const audio = audioRef.current
    if (!audio) {
      fallbackTTS()
      return
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    audio.currentTime = 0
    audio.play().catch((err) => {
      console.warn('TTS proxy failed, using browser voice', err)
      fallbackTTS()
    })
  }

  const sizes = { sm: 'h-7 w-7', md: 'h-9 w-9', lg: 'h-11 w-11' }
  const iconSize = { sm: 12, md: 14, lg: 18 }[size]

  return (
    <>
      <audio
        ref={audioRef}
        src={url}
        preload="none"
        onPlay={() => setPlaying(true)}
        onEnded={() => setPlaying(false)}
        onError={() => setPlaying(false)}
      />
      <button
        onClick={play}
        className={cn(
          'flex flex-shrink-0 items-center justify-center rounded-full bg-primary-700 text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400',
          sizes[size],
          className
        )}
        aria-label="Écouter"
        title="Écouter la prononciation"
      >
        {playing ? (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
          </svg>
        )}
      </button>
    </>
  )
}