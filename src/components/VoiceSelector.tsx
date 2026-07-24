'use client'
import { useEffect, useState } from 'react'
import { AZURE_VOICES, getStoredVoice, setStoredVoice, speakArabic } from '@/lib/audio'

export function VoiceSelector() {
  const [open, setOpen] = useState(false)
  const [voice, setVoice] = useState<string>('ar-SA-HamedNeural')

  useEffect(() => { setVoice(getStoredVoice()) }, [])

  const select = (id: string) => {
    setVoice(id)
    setStoredVoice(id)
    setOpen(false)
    speakArabic('السلام عليكم', id)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 w-9 items-center justify-center rounded-full text-primary-700 hover:bg-parchment-100 dark:text-gold-300 dark:hover:bg-primary-800"
        aria-label="Voix"
        title="Choisir la voix"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z" />
        </svg>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-11 z-50 w-72 rounded-xl border border-parchment-200 bg-white shadow-xl dark:border-primary-700 dark:bg-primary-900">
            <div className="border-b border-parchment-200 px-4 py-2 dark:border-primary-800">
              <p className="text-sm font-semibold text-primary-900 dark:text-parchment-50">Voix arabe</p>
              <p className="text-[10px] text-primary-500 dark:text-parchment-300">Un clic pour tester</p>
            </div>
            <ul className="max-h-80 overflow-y-auto py-1">
              {AZURE_VOICES.map((v) => (
                <li key={v.id}>
                  <button
                    onClick={() => select(v.id)}
                    className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm hover:bg-parchment-50 dark:hover:bg-primary-800 ${
                      voice === v.id ? 'font-semibold text-gold-600 dark:text-gold-300' : 'text-primary-800 dark:text-parchment-100'
                    }`}
                  >
                    <span>{v.label}</span>
                    {voice === v.id && <span>✓</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  )
}
