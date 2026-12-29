'use client'
import { usePathname } from 'next/navigation'
import { useT } from '@/lib/i18n/context'
import { ShareButton } from './ShareButton'
import { InstallButton } from './InstallButton'

const dedication = {
  fr: 'Je crée Iqra & Qalam de tout mon cœur, en mémoire de nos défunts et pour toutes celles et ceux qui souffrent dans ce monde.',
  en: 'I create Iqra & Qalam with all my heart, in memory of our departed loved ones and for everyone who suffers in this world.',
  es: 'Creo Iqra & Qalam con todo mi corazón, en memoria de nuestros seres queridos fallecidos y por todas las personas que sufren en este mundo.',
  id: 'Saya membuat Iqra & Qalam dengan sepenuh hati, untuk mengenang orang-orang tercinta yang telah berpulang dan untuk semua yang menderita di dunia ini.',
  zh: '我用心创作 Iqra & Qalam，缅怀我们逝去的亲人，也将它献给世间所有正在受苦的人。',
}

export function Footer() {
  const { t, lang } = useT()
  if (usePathname() === '/mathourat') return null
  return (
    <footer className="mt-16 border-t border-parchment-200 bg-parchment-50/40 py-10 dark:border-primary-800 dark:bg-primary-950/40">
      <div className="mx-auto max-w-2xl px-6 text-center">
        <div className="mb-10 flex flex-col items-center gap-3">
          <InstallButton />
          <ShareButton />
        </div>

        {/* Contact */}
        <div className="mb-8">
          <p className="mb-2 text-sm text-primary-700 dark:text-parchment-200">
            {t('footer.contactIntro')}
          </p>
          <a
            href="mailto:contact@iqraqalam.online"
            className="inline-flex items-center gap-2 rounded-full border border-gold-400 bg-white px-5 py-2 text-sm font-medium text-primary-800 transition hover:border-gold-500 hover:bg-gold-50 dark:border-gold-500 dark:bg-primary-900 dark:text-parchment-100 dark:hover:bg-primary-800"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
            {t('footer.contactButton')}
          </a>
        </div>

        <div className="mb-5 flex items-center justify-center gap-3">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold-500/60" />
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-gold-500 dark:text-gold-400">
            <path d="M12 2l2 6h6l-5 4 2 6-5-4-5 4 2-6-5-4h6z" fill="currentColor" />
          </svg>
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold-500/60" />
        </div>

        <p className="mb-4 font-arabic text-2xl text-primary-800 dark:text-gold-300">
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </p>
        <p className="mb-5 font-display text-sm italic leading-relaxed text-primary-700 dark:text-parchment-200">
          {t('footer.dedication')}
        </p>
        <p className="font-arabic text-xl text-gold-600 dark:text-gold-400">
          رَحِمَهُمُ اللَّه
        </p>

        <div className="mt-5 flex items-center justify-center gap-3">
          <span className="h-px w-16 bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />
        </div>
        <p lang={lang} className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-primary-800 dark:text-parchment-100">
          {dedication[lang]} <span aria-hidden className="text-rose-600 dark:text-rose-300">♥</span>
        </p>
        <a href="https://software4u.cloud" className="mt-2 inline-block py-2 text-sm text-primary-800 underline-offset-4 hover:underline dark:text-gold-300">
          <strong>Software4u</strong> · software4u.cloud
        </a>
      </div>
    </footer>
  )
}
