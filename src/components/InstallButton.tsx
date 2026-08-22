'use client'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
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
  const [isSafari, setIsSafari] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    if (typeof window === 'undefined') return

    // La détection de plateforme passe en premier et sans early-return : même si
    // la détection du mode standalone échoue, le bouton doit rester utilisable.
    try {
      const ua = navigator.userAgent
      setIsIOS(/iPad|iPhone|iPod/.test(ua) || (ua.includes('Mac') && 'ontouchend' in document))
      setIsSafari(/^((?!chrome|android|crios|fxios|edgios|opios).)*safari/i.test(ua))
    } catch {}

    // Seule raison de masquer le bouton : l'app tourne déjà en mode installé.
    try {
      const standalone = window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true
      if (standalone) setInstalled(true)
    } catch {}

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
    }
    const handleInstalled = () => {
      setInstalled(true)
      setInstallPrompt(null)
      setShowModal(false)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('appinstalled', handleInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  // Bloque le scroll de la page derrière la modale (sinon iOS scrolle le fond).
  useEffect(() => {
    if (!showModal) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [showModal])

  const handleClick = async () => {
    // Chrome/Edge Android et desktop : vraie invite d'installation native.
    if (installPrompt) {
      try {
        await installPrompt.prompt()
        const { outcome } = await installPrompt.userChoice
        if (outcome === 'accepted') setInstallPrompt(null)
        return
      } catch {
        // L'invite native a échoué : on retombe sur les instructions manuelles.
      }
    }
    // Partout ailleurs (iOS en tête, où aucune API d'installation n'existe) :
    // instructions manuelles plutôt qu'un bouton qui ne fait rien.
    setShowModal(true)
  }

  // Le bouton reste affiché par défaut : il ne disparaît que si l'app est
  // déjà installée. Auparavant il n'apparaissait qu'après détection réussie,
  // et il restait donc invisible sur iPhone.
  if (installed) return null

  const steps: string[] = isIOS
    ? [t('install.iosStep1'), t('install.iosStep2'), t('install.iosStep3')]
    : [t('install.manualStep1'), t('install.manualStep2'), t('install.manualStep3')]

  const modal = (
    <div
      className="fixed inset-0 z-[100] flex h-[100dvh] items-end justify-center bg-black/60 p-4 sm:items-center"
      onClick={() => setShowModal(false)}
      role="dialog"
      aria-modal="true"
    >
      {/* dvh plutôt que vh : sur Safari iOS, vh inclut la barre d'outils, donc
          85vh peut pousser le bas de la feuille hors de l'écran visible. */}
      <div
        className="max-h-[85dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-2xl border border-parchment-200 bg-white p-6 shadow-2xl dark:border-primary-800 dark:bg-primary-900 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold text-primary-900 dark:text-parchment-50">
              {isIOS ? t('install.iosTitle') : t('install.manualTitle')}
            </h3>
            <p className="mt-1 text-xs text-primary-600 dark:text-parchment-300">
              {isIOS ? t('install.iosSubtitle') : t('install.manualSubtitle')}
            </p>
          </div>
          <button
            onClick={() => setShowModal(false)}
            className="ml-3 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-primary-500 hover:bg-primary-100 dark:text-parchment-300 dark:hover:bg-primary-800"
            aria-label={t('install.close')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z" />
            </svg>
          </button>
        </div>

        {isIOS && !isSafari && (
          <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 dark:border-amber-700 dark:bg-amber-900/30">
            <p className="text-xs font-semibold text-amber-900 dark:text-amber-100">
              ⚠️ {t('install.iosNotSafariTitle')}
            </p>
            <p className="mt-1 text-xs text-amber-800 dark:text-amber-200">
              {t('install.iosNotSafari')}
            </p>
          </div>
        )}

        <ol className="space-y-4">
          {steps.map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary-700 text-sm font-bold text-white dark:bg-gold-500 dark:text-primary-950">
                {i + 1}
              </span>
              <div className="flex-1">
                <p className="text-sm text-primary-800 dark:text-parchment-100">{step}</p>

                {isIOS && i === 0 && (
                  <div className="mt-2 inline-flex items-center gap-2 rounded-md bg-parchment-100 px-3 py-1.5 dark:bg-primary-800">
                    <svg width="18" height="22" viewBox="0 0 18 22" fill="none" className="text-primary-700 dark:text-gold-300">
                      <path d="M9 1L9 14M9 1L5 5M9 1L13 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M3 10V19C3 20.1 3.9 21 5 21H13C14.1 21 15 20.1 15 19V10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="text-xs font-medium text-primary-700 dark:text-parchment-100">{t('install.iosShareIcon')}</span>
                  </div>
                )}

                {isIOS && i === 1 && (
                  <div className="mt-2 inline-flex items-center gap-2 rounded-md bg-parchment-100 px-3 py-1.5 dark:bg-primary-800">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-primary-700 dark:text-gold-300">
                      <rect x="3" y="3" width="18" height="18" rx="3" />
                      <line x1="12" y1="8" x2="12" y2="16" />
                      <line x1="8" y1="12" x2="16" y2="12" />
                    </svg>
                    <span className="text-xs font-medium text-primary-700 dark:text-parchment-100">{t('install.iosAddIcon')}</span>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-6 flex items-center gap-3 rounded-lg bg-gradient-to-r from-primary-50 to-gold-50 p-3 dark:from-primary-800 dark:to-primary-900">
          <img src="/icon-192.png" alt="" width={40} height={40} className="h-10 w-10 rounded-md" />
          <div>
            <p className="text-xs font-semibold text-primary-900 dark:text-parchment-50">Iqra &amp; Qalam</p>
            <p className="text-[10px] text-primary-600 dark:text-parchment-300">{t('install.iosDone')}</p>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <button
        onClick={handleClick}
        className="group flex w-full max-w-md items-center gap-4 rounded-2xl border border-primary-300 bg-gradient-to-br from-white to-primary-50 p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary-500 hover:shadow-md dark:border-primary-700 dark:from-primary-900 dark:to-primary-950 dark:hover:border-primary-500"
      >
        <img src="/icon-192.png" alt="" width={56} height={56} className="h-14 w-14 flex-shrink-0 rounded-lg object-contain transition-transform group-hover:scale-110" />
        <div className="flex-1 text-left">
          <p className="text-sm font-semibold text-primary-900 dark:text-parchment-50">
            {isIOS ? t('install.iosButton') : t('install.title')}
          </p>
          <p className="text-xs text-primary-600 dark:text-parchment-300">
            {t('install.subtitle')}
          </p>
        </div>
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-700 text-white transition group-hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:group-hover:bg-gold-400">
          {isIOS ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
              <polyline points="16 6 12 2 8 6" />
              <line x1="12" y1="2" x2="12" y2="15" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          )}
        </div>
      </button>

      {/* Portail : la modale sort du footer, qui est un contexte d'empilement
          (body > * { z-index: 1 }) où elle passait sous le bouton flottant. */}
      {showModal && mounted && createPortal(modal, document.body)}
    </>
  )
}
