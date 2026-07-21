'use client'
import { useEffect, useState } from 'react'
import { useT } from '@/lib/i18n/context'

export function OfflineIndicator() {
  const { t } = useT()
  const [online, setOnline] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    setOnline(navigator.onLine)
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  if (!mounted || online) return null

  return (
    <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full border border-gold-600 bg-gold-500 px-4 py-2 text-sm font-medium text-primary-950 shadow-lg">
      📶 {t('common.offline')}
    </div>
  )
}