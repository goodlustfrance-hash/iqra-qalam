'use client'
import { useT } from '@/lib/i18n/context'
import { ShareButton } from './ShareButton'
import { InstallButton } from './InstallButton'

export function Footer() {
  const { t } = useT()
  return (
    <footer className="mt-16 border-t border-parchment-200 bg-parchment-50/40 py-10 dark:border-primary-800 dark:bg-primary-950/40">
      <div className="mx-auto max-w-2xl px-6 text-center">
        {/* Boutons install + share */}
        <div className="mb-10 flex flex-col items-center gap-3">
          <InstallButton />
          <ShareButton />
        </div>

        {/* Ornement doré */}
        <div className="mb-5 flex items-center justify-center gap-3">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold-500/60" />
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-gold-500 dark:text-gold-400">
            <path d="M12 2l2 6h6l-5 4 2 6-5-4-5 4 2-6-5-4h6z" fill="currentColor" />
          </svg>
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold-500/60" />
        </div>

        {/* Bismillah */}
        <p className="mb-4 font-arabic text-2xl text-primary-800 dark:text-gold-300">
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </p>

        {/* Dédicace */}
        <p className="mb-5 font-display text-sm italic leading-relaxed text-primary-700 dark:text-parchment-200">
          {t('footer.dedication')}
        </p>

        {/* Dua arabe */}
        <p className="font-arabic text-xl text-gold-600 dark:text-gold-400">
          رَحِمَهُمُ اللَّه
        </p>

        <div className="mt-5 flex items-center justify-center gap-3">
          <span className="h-px w-16 bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />
        </div>
      </div>
    </footer>
  )
}