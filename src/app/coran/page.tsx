import { cookies } from 'next/headers'
import { getAllSurahs } from '@/lib/quran-api'
import { SurahCard } from '@/components/SurahCard'
import { Header } from '@/components/Header'
import { translations, type Lang } from '@/lib/i18n/translations'

export const metadata = { title: 'Iqra&Qalam — Coran' }

export default async function CoranPage() {
  const langCookie = cookies().get('lang')?.value
  const validLangs: Lang[] = ['fr', 'en', 'es', 'id', 'zh']
  const lang: Lang = validLangs.includes(langCookie as Lang) ? (langCookie as Lang) : 'fr'
  const t = translations[lang]
  const surahs = await getAllSurahs()

  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8">
          <h1 className="mb-2 text-4xl font-bold text-primary-900 dark:text-parchment-50">
            {t.coran.allSurahsTitle}
          </h1>
          <p className="text-primary-700 dark:text-parchment-200">{t.coran.allSurahsSubtitle}</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {surahs.map((surah) => (
            <SurahCard key={surah.number} surah={surah} lang={lang} />
          ))}
        </div>
      </main>
    </>
  )
}