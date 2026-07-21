'use client'
import { useState } from 'react'
import { useT } from '@/lib/i18n/context'

export function ShareButton() {
  const { t } = useT()
  const [copied, setCopied] = useState(false)

  const handleShare = async () => {
    const url = typeof window !== 'undefined' ? window.location.origin : ''
    const shareData = {
      title: 'Iqra & Qalam',
      text: t('share.shareText'),
      url,
    }

    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share(shareData)
        return
      } catch {
        // User cancelled or share failed, fall through to copy
      }
    }

    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      window.prompt('Copie ce lien :', url)
    }
  }

  return (
    <button
      onClick={handleShare}
      className="group flex w-full max-w-md items-center gap-4 rounded-2xl border border-gold-300 bg-gradient-to-br from-white to-parchment-50 p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-gold-400 hover:shadow-md dark:border-gold-600 dark:from-primary-900 dark:to-primary-950 dark:hover:border-gold-500"
    >
      <img
        src="/logo.png"
        alt=""
        className="h-14 w-14 flex-shrink-0 rounded-lg object-contain transition-transform group-hover:scale-110"
      />
      <div className="flex-1 text-left">
        <p className="text-sm font-semibold text-primary-900 dark:text-parchment-50">
          {copied ? t('share.copied') : t('share.title')}
        </p>
        <p className="text-xs text-primary-600 dark:text-parchment-300">
          {t('share.subtitle')}
        </p>
      </div>
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-700 text-white transition group-hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:group-hover:bg-gold-400">
        {copied ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
        )}
      </div>
    </button>
  )
}