'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { NEWS, unseenCount, markAllSeen, onSeen } from '@/lib/whats-new'

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

export function WhatsNewBell() {
  const [open, setOpen] = useState(false)
  // null tant que le stockage local n'est pas lu : le premier rendu, identique
  // à celui du serveur, n'affiche pas de pastille.
  const [unseen, setUnseen] = useState<number | null>(null)
  // Nouveautés non lues à l'ouverture : elles gardent leur étiquette tant que
  // le panneau reste ouvert, bien que la pastille soit déjà éteinte.
  const [fresh, setFresh] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    setUnseen(unseenCount())
    return onSeen(() => setUnseen(0))
  }, [])

  useEffect(() => { setOpen(false) }, [pathname])

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const toggle = () => {
    if (!open) {
      setFresh(unseen ?? 0)
      markAllSeen()
    }
    setOpen(!open)
  }

  const label = unseen ? `Nouveautés (${unseen} non lue${unseen > 1 ? 's' : ''})` : 'Nouveautés'

  return (
    // Sur mobile le panneau se cale sur la barre d'en-tête, pas sur la cloche :
    // ancré à elle, il déborderait de l'écran par la gauche.
    <div ref={ref} className="lg:relative">
      <button
        onClick={toggle}
        aria-label={label}
        aria-expanded={open}
        title="Nouveautés"
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-primary-700 transition hover:bg-parchment-200 dark:text-gold-300 dark:hover:bg-primary-800"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {!!unseen && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-parchment-50 dark:ring-primary-950">
            {unseen > 9 ? '9+' : unseen}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute left-3 right-3 top-full z-50 mt-2 overflow-hidden rounded-xl border border-parchment-200 bg-white shadow-xl dark:border-primary-700 dark:bg-primary-900 lg:left-auto lg:right-0 lg:top-11 lg:mt-0 lg:w-80">
          <p className="border-b border-parchment-200 px-4 py-2.5 text-sm font-bold text-primary-900 dark:border-primary-800 dark:text-parchment-50">
            Nouveautés
          </p>
          <ul className="max-h-[65vh] overflow-y-auto py-1">
            {NEWS.map((item, i) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-2.5 hover:bg-parchment-50 dark:hover:bg-primary-800"
                >
                  <p className="flex items-center gap-2 text-sm font-semibold text-primary-900 dark:text-parchment-50">
                    {item.title}
                    {i < fresh && (
                      <span className="rounded-full bg-gold-500 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-950">
                        Nouveau
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-primary-600 dark:text-parchment-300">{item.desc}</p>
                  <p className="mt-1 text-[11px] text-primary-400 dark:text-parchment-400">{formatDate(item.date)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
