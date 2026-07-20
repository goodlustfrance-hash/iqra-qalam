import Link from 'next/link'
import type { Surah } from '@/types/quran'
import { translations, type Lang } from '@/lib/i18n/translations'

export function SurahCard({ surah, lang = 'fr' }: { surah: Surah; lang?: Lang }) {
  const t = translations[lang]
  return (
    <Link
      href={`/coran/${surah.number}`}
      className="group flex items-center gap-4 rounded-xl border border-parchment-200 bg-white/60 p-4 transition-all duration-200 hover:-translate-y-1 hover:border-gold-400 hover:bg-white hover:shadow-lg dark:border-primary-800 dark:bg-primary-900/50 dark:hover:border-gold-500 dark:hover:bg-primary-900"
    >
      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-primary-700 font-bold text-white transition group-hover:scale-110 group-hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:group-hover:bg-gold-400">
        {surah.number}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-semibold text-primary-900 dark:text-parchment-50">{surah.englishName}</h3>
        <p className="text-xs text-primary-600 dark:text-parchment-200">
          {surah.englishNameTranslation} · {surah.numberOfAyahs} {t.coran.verses} · {surah.revelationType === 'Meccan' ? t.coran.mecca : t.coran.medina}
        </p>
      </div>
      <div className="font-arabic text-2xl text-primary-800 dark:text-gold-300">{surah.name}</div>
    </Link>
  )
}