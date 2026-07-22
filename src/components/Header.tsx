'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { UserMenu } from './UserMenu'
import { ThemeToggle } from './ThemeToggle'
import { LanguageSelector } from './LanguageSelector'
import { useT } from '@/lib/i18n/context'

export function Header() {
  const { t } = useT()
  const { data: session } = useSession()
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const navLinks = [
    { href: '/apprendre', label: t('nav.apprendre') },
    { href: '/coran', label: t('nav.lecture') },
    { href: '/priere', label: t('prayer.title') },
    { href: '/dhikr', label: t('dhikr.title') },
    { href: '/qalam', label: t('nav.qalam') },
    { href: '/tajwid', label: t('nav.tajwid') },
    { href: '/chat', label: t('chat.title') },
  ]

  const userLinks = session
    ? [
        { href: '/dashboard', label: t('userMenu.dashboard') },
        { href: '/bookmarks', label: t('userMenu.bookmarks') },
        { href: '/memorization', label: t('userMenu.memorization') },
        { href: '/revisions', label: t('userMenu.revisions') },
        { href: '/settings', label: t('userMenu.settings') },
      ]
    : []

  return (
    <header className="sticky top-0 z-50 border-b border-parchment-200 bg-parchment-50/80 backdrop-blur-md transition-colors dark:border-primary-800 dark:bg-primary-950/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center" onClick={() => setOpen(false)}>
          <img src="/logo.png" alt="Iqra & Qalam" className="h-10 w-auto sm:h-12" />
        </Link>

        {/* Desktop nav — visible ≥ 1024px */}
        <nav className="hidden items-center gap-5 text-sm font-medium text-primary-700 dark:text-parchment-200 lg:flex">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-primary-900 dark:hover:text-white">
              {l.label}
            </Link>
          ))}
          <Link href="/search" className="hover:text-primary-900 dark:hover:text-white" aria-label={t('nav.search')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
          </Link>
          <LanguageSelector />
          <ThemeToggle />
          <UserMenu />
        </nav>

        {/* Mobile controls — visible < 1024px */}
        <div className="flex items-center gap-1 lg:hidden">
          <LanguageSelector />
          <ThemeToggle />
          <button
            onClick={() => setOpen(!open)}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-primary-700 transition hover:bg-parchment-200 dark:text-parchment-200 dark:hover:bg-primary-800"
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="border-t border-parchment-200 bg-parchment-50 dark:border-primary-800 dark:bg-primary-950 lg:hidden">
          <nav className="mx-auto max-w-6xl px-4 py-3">
            <div className="flex flex-col gap-1">
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-4 py-3 text-base font-medium text-primary-800 transition hover:bg-parchment-200 dark:text-parchment-100 dark:hover:bg-primary-800"
                >
                  {l.label}
                </Link>
              ))}
              <Link
                href="/search"
                onClick={() => setOpen(false)}
                className="rounded-lg px-4 py-3 text-base font-medium text-primary-800 transition hover:bg-parchment-200 dark:text-parchment-100 dark:hover:bg-primary-800"
              >
                {t('nav.search')}
              </Link>
            </div>

            {session ? (
              <div className="mt-3 border-t border-parchment-200 pt-3 dark:border-primary-800">
                <div className="mb-2 flex items-center gap-3 px-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-700 text-sm font-bold text-white dark:bg-gold-500 dark:text-primary-950">
                    {(session.user?.name || session.user?.email || '?')[0].toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-primary-900 dark:text-parchment-100">
                      {session.user?.name || t('userMenu.user')}
                    </p>
                    <p className="truncate text-xs text-primary-600 dark:text-parchment-300">
                      {session.user?.email}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  {userLinks.map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className="rounded-lg px-4 py-2.5 text-sm text-primary-700 transition hover:bg-parchment-200 dark:text-parchment-200 dark:hover:bg-primary-800"
                    >
                      {l.label}
                    </Link>
                  ))}
                  <button
                    onClick={() => { setOpen(false); signOut({ callbackUrl: '/' }) }}
                    className="rounded-lg px-4 py-2.5 text-left text-sm text-primary-700 transition hover:bg-parchment-200 dark:text-parchment-200 dark:hover:bg-primary-800"
                  >
                    {t('nav.logout')}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-3 flex gap-2 border-t border-parchment-200 px-4 pt-3 dark:border-primary-800">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-lg border border-parchment-300 bg-white px-4 py-2.5 text-center text-sm font-medium text-primary-700 transition hover:bg-parchment-50 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100 dark:hover:bg-primary-800"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-lg bg-primary-700 px-4 py-2.5 text-center text-sm font-medium text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}