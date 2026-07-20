'use client'
import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { useState, useRef, useEffect } from 'react'
import { useT } from '@/lib/i18n/context'

export function UserMenu() {
  const { t } = useT()
  const { data: session, status } = useSession()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  if (status === 'loading') return <div className="h-9 w-9 animate-pulse rounded-full bg-parchment-200 dark:bg-primary-800" />

  if (!session) {
    return (
      <div className="flex items-center gap-3">
        <Link href="/login" className="text-sm font-medium text-primary-700 hover:text-primary-900 dark:text-parchment-200 dark:hover:text-white">
          {t('nav.login')}
        </Link>
        <Link href="/register" className="rounded-md bg-primary-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400">
          {t('nav.register')}
        </Link>
      </div>
    )
  }

  const initial = (session.user?.name || session.user?.email || '?')[0].toUpperCase()

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-700 text-sm font-bold text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400" aria-label={t('userMenu.user')}>
        {initial}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-56 overflow-hidden rounded-lg border border-parchment-200 bg-white shadow-lg dark:border-primary-800 dark:bg-primary-900">
          <div className="border-b border-parchment-200 px-4 py-3 dark:border-primary-800">
            <p className="text-sm font-medium text-primary-900 dark:text-parchment-100">{session.user?.name || t('userMenu.user')}</p>
            <p className="truncate text-xs text-primary-600 dark:text-parchment-400">{session.user?.email}</p>
          </div>
          {[
            { href: '/dashboard', label: t('userMenu.dashboard') },
            { href: '/bookmarks', label: t('userMenu.bookmarks') },
            { href: '/memorization', label: t('userMenu.memorization') },
            { href: '/revisions', label: t('userMenu.revisions') },
            { href: '/settings', label: t('userMenu.settings') },
          ].map((it) => (
            <Link key={it.href} href={it.href} onClick={() => setOpen(false)} className="block px-4 py-2 text-sm text-primary-700 transition hover:bg-parchment-50 dark:text-parchment-200 dark:hover:bg-primary-800">
              {it.label}
            </Link>
          ))}
          <button onClick={() => signOut({ callbackUrl: '/' })} className="block w-full border-t border-parchment-200 px-4 py-2 text-left text-sm text-primary-700 transition hover:bg-parchment-50 dark:border-primary-800 dark:text-parchment-200 dark:hover:bg-primary-800">
            {t('nav.logout')}
          </button>
        </div>
      )}
    </div>
  )
}