'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { resetBook } from '@/lib/useDailyProgress'
import type { Lang } from '@/lib/i18n/translations'

const copy = {
  fr: ['Remettre tous les compteurs à zéro', 'Remettre à zéro les compteurs du jour de tous les chapitres de ce recueil ?', 'Compteurs remis à zéro.', 'Vérifie ta connexion et réessaie.'],
  en: ['Reset all counters', 'Reset today’s counters for every chapter in this collection?', 'Counters reset.', 'Check your connection and try again.'],
  es: ['Reiniciar todos los contadores', '¿Reiniciar los contadores de hoy de todos los capítulos de esta colección?', 'Contadores reiniciados.', 'Comprueba la conexión y vuelve a intentarlo.'],
  id: ['Atur ulang semua penghitung', 'Atur ulang hitungan hari ini untuk semua bab dalam kumpulan ini?', 'Penghitung telah diatur ulang.', 'Periksa koneksi dan coba lagi.'],
  zh: ['重置所有计数器', '要重置本书所有章节今天的计数吗？', '计数器已重置。', '请检查网络连接后重试。'],
}

export function ResetCounters({ book, lang='fr', onReset }: {
  book: 'mathourat' | 'citadelle'
  lang?: Lang
  onReset?: () => void
}) {
  const {data,status} = useSession()
  const [busy,setBusy] = useState(false)
  const [message,setMessage] = useState('')
  const [label,question,success,error] = copy[lang]
  const title = book === 'mathourat' ? 'Al-Ma’thourât' : 'La Citadelle du Musulman'
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(''), 5000)
    return () => window.clearTimeout(timer)
  }, [message])

  async function reset() {
    if (busy || !window.confirm(title + '\n\n' + question)) return
    setBusy(true)
    setMessage('')
    try {
      await resetBook(book,data?.user?.id)
      onReset?.()
      setMessage(success)
    } catch {
      setMessage(error)
    } finally {
      setBusy(false)
    }
  }

  return <div className="my-3 text-center text-sm">
    <button type="button" disabled={busy || status === 'loading'} onClick={reset}
      className="min-h-11 rounded-full border border-primary-400 px-4 py-2 font-semibold hover:border-gold-500 disabled:opacity-50 dark:border-primary-500">
      <span aria-hidden>↺ </span>{label}{busy && '…'}
    </button>
    <p role="status" className="mt-1 text-xs">{message}</p>
  </div>
}
