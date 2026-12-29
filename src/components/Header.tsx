'use client'
import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { UserMenu } from './UserMenu'
import { ThemeToggle } from './ThemeToggle'
import { LanguageSelector } from './LanguageSelector'
import { WhatsNewBell } from './WhatsNewBell'
import { useT } from '@/lib/i18n/context'

export function Header() {
  const { t } = useT()
  const { data: session } = useSession()
  const [open, setOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const pathname = usePathname()
  const moreRef = useRef<HTMLDivElement>(null)

  useEffect(() => { setOpen(false); setMoreOpen(false) }, [pathname])

  useEffect(() => {
    document.body.classList.toggle('menu-open', open)
    return () => document.body.classList.remove('menu-open')
  }, [open])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  const primaryNav = [
    { href: '/apprendre', label: t('nav.apprendre'), icon: '📖' },
    { href: '/coran', label: t('nav.lecture'), icon: '📕' },
    { href: '/dhikr', label: t('dhikr.title'), icon: '📿' },
    { href: '/chat', label: 'IRSHAD IA', icon: '💬' },
  ]

  const moreNav = [
    { href: '/priere', label: t('prayer.title'), icon: '🕌', desc: 'Horaires & Qibla' },
    { href: '/asma-allah', label: '99 Noms d\'Allah', icon: '✨', desc: 'أَسْمَاء اللَّه الْحُسْنَى' },
    { href: '/citadelle', label: 'Citadelle du Musulman', icon: '🛡️', desc: 'حصن المسلم — invocations avec audio' },
    { href: '/mathourat', label: 'Al-Ma’thourât', icon: '🌅', desc: 'المأثورات — matin et soir' },
    { href: '/tasbih', label: 'Tasbih numérique', icon: '📿', desc: 'Compteur & routines' },
    { href: '/khoutba', label: 'Khoutba en direct', icon: '🎙️', desc: 'Traduction instantanée du prêche' },
    { href: '/qalam', label: t('nav.qalam'), icon: '🖋️', desc: 'Calligraphie' },
    { href: '/tajwid', label: t('nav.tajwid'), icon: '🎨', desc: 'Règles de récitation' },
    { href: '/search', label: t('nav.search'), icon: '🔍', desc: 'Chercher un verset' },
  ]

  const mobileSections = [
    { title: '📖 Apprendre & Lire', items: [
      { href: '/apprendre', label: t('nav.apprendre') },
      { href: '/coran', label: t('nav.lecture') },
      { href: '/asma-allah', label: '99 Noms d\'Allah' },
    ]},
    { title: '🕌 Spiritualité', items: [
      { href: '/priere', label: 'Horaires & Qibla' },
      { href: '/dhikr', label: 'Dhikr & invocations' },
      { href: '/citadelle', label: 'Citadelle du Musulman' },
      { href: '/mathourat', label: 'Al-Ma’thourât' },
      { href: '/tasbih', label: 'Tasbih numérique' },
      { href: '/khoutba', label: 'Khoutba en direct' },
    ]},
    { title: '🎨 Créer & Assistant', items: [
      { href: '/qalam', label: 'Qalam — Calligraphie' },
      { href: '/tajwid', label: 'Tajwid' },
      { href: '/chat', label: 'IRSHAD IA' },
    ]},
    { title: '🔍 Outils', items: [
      { href: '/search', label: 'Rechercher un verset' },
    ]},
  ]

  const userLinks = session ? [
    { href: '/dashboard', label: t('userMenu.dashboard') },
    { href: '/bookmarks', label: t('userMenu.bookmarks') },
    { href: '/memorization', label: t('userMenu.memorization') },
    { href: '/revisions', label: t('userMenu.revisions') },
    { href: '/settings', label: t('userMenu.settings') },
  ] : []

  return (
    <header className={`sticky top-0 border-b border-parchment-200 bg-parchment-50/80 backdrop-blur-md transition-colors dark:border-primary-800 dark:bg-primary-950/80 ${open ? 'z-[60]' : 'z-40'}`}>
      <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2 sm:px-6 sm:py-3">
        <Link href="/" className="flex items-center flex-shrink-0" onClick={() => setOpen(false)}>
          <img src="/logo.png" alt="Iqra & Qalam" className="logo-no-reflection h-14 w-auto sm:h-16" />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 text-sm font-medium text-primary-700 dark:text-parchment-200 lg:flex">
          {primaryNav.map((l) => {
            const active = pathname === l.href || pathname.startsWith(l.href + '/')
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-3 py-2 transition ${
                  active
                    ? 'bg-primary-700 text-white dark:bg-gold-500 dark:text-primary-950'
                    : 'hover:bg-parchment-200 hover:text-primary-900 dark:hover:bg-primary-800 dark:hover:text-white'
                }`}
              >
                {l.label}
              </Link>
            )
          })}

          {/* Plus dropdown */}
          <div ref={moreRef} className="relative">
            <button
              onClick={() => setMoreOpen((o) => !o)}
              className="flex items-center gap-1 rounded-lg px-3 py-2 hover:bg-parchment-200 hover:text-primary-900 dark:hover:bg-primary-800 dark:hover:text-white"
            >
              Plus
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`transition-transform ${moreOpen ? 'rotate-180' : ''}`}>
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            {moreOpen && (
              <div className="absolute right-0 top-11 z-50 w-72 rounded-xl border border-parchment-200 bg-white shadow-xl dark:border-primary-700 dark:bg-primary-900">
                <ul className="py-2">
                  {moreNav.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        onClick={() => setMoreOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-parchment-50 dark:hover:bg-primary-800"
                      >
                        <span className="text-xl">{l.icon}</span>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-primary-900 dark:text-parchment-50">{l.label}</p>
                          <p className="text-[11px] text-primary-500 dark:text-parchment-300">{l.desc}</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="mx-1 h-6 w-px bg-parchment-300 dark:bg-primary-700" />
          <WhatsNewBell />
          <LanguageSelector />
          <ThemeToggle />
          <UserMenu />
        </nav>

        {/* Mobile toggle */}
        <div className="flex items-center gap-1 lg:hidden">
          <WhatsNewBell />
          <LanguageSelector />
          <ThemeToggle />
          <button
            onClick={() => setOpen(!open)}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-primary-700 transition hover:bg-parchment-200 dark:text-parchment-200 dark:hover:bg-primary-800"
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
        <div className="border-t border-parchment-200 bg-parchment-50 dark:border-primary-800 dark:bg-primary-950 lg:hidden overflow-y-auto" style={{ maxHeight: 'calc(100vh - 68px)' }}>
          <nav className="mx-auto max-w-6xl px-4 py-4 pb-8">
            {mobileSections.map((section) => (
              <div key={section.title} className="mb-4">
                <p className="mb-1 px-3 text-[11px] font-bold uppercase tracking-widest text-primary-500 dark:text-parchment-400">
                  {section.title}
                </p>
                <div className="flex flex-col">
                  {section.items.map((l) => {
                    const active = pathname === l.href || pathname.startsWith(l.href + '/')
                    return (
                      <Link
                        key={l.href}
                        href={l.href}
                        onClick={() => setOpen(false)}
                        className={`rounded-lg px-4 py-2.5 text-base font-medium transition ${
                          active
                            ? 'bg-primary-700 text-white dark:bg-gold-500 dark:text-primary-950'
                            : 'text-primary-800 hover:bg-parchment-200 dark:text-parchment-100 dark:hover:bg-primary-800'
                        }`}
                      >
                        {l.label}
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}

            {session ? (
              <div className="border-t border-parchment-200 pt-4 dark:border-primary-800">
                <div className="mb-3 flex items-center gap-3 px-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-700 text-sm font-bold text-white dark:bg-gold-500 dark:text-primary-950">
                    {(session.user?.name || session.user?.email || '?')[0].toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-primary-900 dark:text-parchment-100">{session.user?.name || t('userMenu.user')}</p>
                    <p className="truncate text-xs text-primary-600 dark:text-parchment-300">{session.user?.email}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-0.5">
                  {userLinks.map((l) => (
                    <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-4 py-2 text-sm text-primary-700 transition hover:bg-parchment-200 dark:text-parchment-200 dark:hover:bg-primary-800">
                      {l.label}
                    </Link>
                  ))}
                  <button onClick={() => { setOpen(false); signOut({ callbackUrl: '/' }) }} className="rounded-lg px-4 py-2 text-left text-sm text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40">
                    {t('nav.logout')}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-2 flex gap-2 border-t border-parchment-200 px-4 pt-4 dark:border-primary-800">
                <Link href="/login" onClick={() => setOpen(false)} className="flex-1 rounded-lg border border-parchment-300 bg-white px-4 py-2.5 text-center text-sm font-medium text-primary-700 transition hover:bg-parchment-50 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100 dark:hover:bg-primary-800">
                  {t('nav.login')}
                </Link>
                <Link href="/register" onClick={() => setOpen(false)} className="flex-1 rounded-lg bg-primary-700 px-4 py-2.5 text-center text-sm font-medium text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400">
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
