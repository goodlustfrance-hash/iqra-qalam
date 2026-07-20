'use client'
import Link from 'next/link'
import { UserMenu } from './UserMenu'
import { ThemeToggle } from './ThemeToggle'
import { LanguageSelector } from './LanguageSelector'
import { useT } from '@/lib/i18n/context'

export function Header() {
  const { t } = useT()
  return (
    <header className="sticky top-0 z-50 border-b border-parchment-200 bg-parchment-50/80 backdrop-blur-md transition-colors dark:border-primary-800 dark:bg-primary-950/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <Link href="/" className="flex items-center">
          <img src="/logo.png" alt="Iqra & Qalam" className="h-12 w-auto" />
        </Link>

        <nav className="flex items-center gap-3 text-sm font-medium text-primary-700 dark:text-parchment-200 sm:gap-5">
          <Link href="/apprendre" className="hover:text-primary-900 dark:hover:text-white">{t('nav.apprendre')}</Link>
          <Link href="/coran" className="hover:text-primary-900 dark:hover:text-white">{t('nav.lecture')}</Link>
          <Link href="/qalam" className="hidden hover:text-primary-900 dark:hover:text-white sm:inline">{t('nav.qalam')}</Link>
          <Link href="/tajwid" className="hidden hover:text-primary-900 dark:hover:text-white sm:inline">{t('nav.tajwid')}</Link>
          <Link href="/search" className="hover:text-primary-900 dark:hover:text-white" aria-label={t('nav.search')} title={t('nav.search')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
          </Link>
          <LanguageSelector />
          <ThemeToggle />
          <UserMenu />
        </nav>
      </div>
    </header>
  )
}