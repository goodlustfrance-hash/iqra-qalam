'use client'
import { useEffect, useState } from 'react'
import { useT } from '@/lib/i18n/context'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function InstallButton() {
  const { t } = useT()
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return

    // Déjà installée en mode standalone
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true
    if (isStandalone) {
      setInstalled(true)
      return
    }

    // Détection iOS
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    setIsIOS(iOS)

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
    }

    const handleInstalled = () => {
      setInstalled(true)
      setInstallPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('appinstalled', handleInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  const handleClick = async () => {
    if (isIOS) {
      setShowModal(true)
      return
    }
    if (!installPrompt) return
    await installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    if (outcome === 'accepted') {
      setInstallPrompt(null)
    }
  }

  if (installed) return null
  if (!installPrompt && !isIOS) return null

  return (
    <>
      <button
        onClick={handleClick}
        className="group flex w-full max-w-md items-center gap-4 rounded-2xl border border-primary-300 bg-gradient-to-br from-white to-primary-50 p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary-500 hover:shadow-md dark:border-primary-700 dark:from-primary-900 dark:to-primary-950 dark:hover:border-primary-500"
      >
        <img
          src="/logo.png"
          alt=""
          className="h-14 w-14 flex-shrink-0 rounded-lg object-contain transition-transform group-hover:scale-110"
        />
        <div className="flex-1 text-left">
          <p className="text-sm font-semibold text-primary-900 dark:text-parchment-50">
            {t('install.title')}
          </p>
          <p className="text-xs text-primary-600 dark:text-parchment-300">
            {t('install.subtitle')}
          </p>
        </div>
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-700 text-white transition group-hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:group-hover:bg-gold-400">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
        </div>
      </button>

      {/* Modal iOS */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setShowModal(false)}>
          <div
            className="w-full max-w-md rounded-2xl border border-parchment-200 bg-white p-6 shadow-2xl dark:border-primary-800 dark:bg-primary-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between">
              <h3 className="text-lg font-bold text-primary-900 dark:text-parchment-50">
                {t('install.iosTitle')}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-primary-500 hover:bg-primary-100 dark:text-parchment-300 dark:hover:bg-primary-800"
                aria-label={t('install.close')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z" />
                </svg>
              </button>
            </div>

            <ol className="space-y-3">
              {[
                { step: '1', text: t('install.iosStep1'), icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                    <polyline points="16 6 12 2 8 6" />
                    <line x1="12" y1="2" x2="12" y2="15" />
                  </svg>
                )},
                { step: '2', text: t('install.iosStep2'), icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                )},
                { step: '3', text: t('install.iosStep3'), icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )},
              ].map((item) => (
                <li key={item.step} className="flex items-start gap-3">
                  <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary-700 text-sm font-bold text-white dark:bg-gold-500 dark:text-primary-950">
                    {item.step}
                  </span>
                  <div className="flex-1 pt-1">
                    <p className="text-sm text-primary-800 dark:text-parchment-100">{item.text}</p>
                  </div>
                  <span className="mt-1 text-primary-600 dark:text-gold-300">{item.icon}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </>
  )
}