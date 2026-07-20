import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { cookies } from 'next/headers'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getAllSurahs, getAyah } from '@/lib/quran-api'
import { Header } from '@/components/Header'
import { getVerseOfDayNumber } from '@/lib/verse-of-day'
import { DEFAULT_TRANSLATION, DEFAULT_RECITER } from '@/lib/constants'
import { translations, type Lang } from '@/lib/i18n/translations'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const session = await getServerSession(authOptions)
  const langCookie = cookies().get('lang')?.value
  const validLangs: Lang[] = ['fr', 'en', 'es', 'id', 'zh']
  const lang: Lang = validLangs.includes(langCookie as Lang) ? (langCookie as Lang) : 'fr'
  const t = translations[lang]

  let translation = DEFAULT_TRANSLATION
  let reciter = DEFAULT_RECITER
  let continueInfo: { surahName: string; surahNumber: number; ayahNumber: number } | null = null

  if (session?.user?.id) {
    const [user, progress] = await Promise.all([
      prisma.user.findUnique({
        where: { id: session.user.id },
        select: { preferredTranslation: true, preferredReciter: true },
      }),
      prisma.readingProgress.findUnique({ where: { userId: session.user.id } }),
    ])
    if (user?.preferredTranslation) translation = user.preferredTranslation
    if (user?.preferredReciter) reciter = user.preferredReciter

    if (progress) {
      try {
        const surahs = await getAllSurahs()
        const surah = surahs.find((s) => s.number === progress.lastSurahNumber)
        if (surah) {
          continueInfo = {
            surahName: surah.englishName,
            surahNumber: progress.lastSurahNumber,
            ayahNumber: progress.lastAyahNumber,
          }
        }
      } catch {}
    }
  }

  const verseOfDay = await getAyah(getVerseOfDayNumber(), translation, reciter).catch(() => null)

  return (
    <>
      <Header />
      <main className="mx-auto flex max-w-4xl flex-col items-center px-6 py-20 text-center">
        <div className="logo-shimmer mb-6">
          <img src="/logo.png" alt="Iqra & Qalam" className="logo-glow h-80 w-auto" />
        </div>
        <p className="mb-10 max-w-xl text-lg text-primary-700 dark:text-parchment-300">
          {t.home.description}
        </p>

        {verseOfDay && (
          <Link
            href={`/coran/${verseOfDay.surahNumber}#ayah-${verseOfDay.ayahNumber - 1}`}
            className="mb-8 block w-full max-w-2xl rounded-xl border border-gold-300 bg-white/60 p-6 text-left transition hover:border-gold-400 hover:shadow-md dark:border-gold-600 dark:bg-primary-900/50 dark:hover:border-gold-500 dark:hover:bg-primary-900"
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-gold-700 dark:text-gold-300">
                {t.home.verseOfDay}
              </p>
              <p className="font-arabic text-xl text-primary-800 dark:text-gold-300">
                {verseOfDay.surahName}
              </p>
            </div>
            <p dir="rtl" className="mb-3 font-arabic text-2xl leading-loose text-primary-900 dark:text-parchment-50">
              {verseOfDay.arabic}
            </p>
            {verseOfDay.phonetic && (
              <p className="mb-2 text-sm italic text-primary-500 dark:text-gold-300">{verseOfDay.phonetic}</p>
            )}
            <p className="mb-3 text-sm text-primary-700 dark:text-parchment-200">{verseOfDay.translation}</p>
            <p className="text-xs font-medium text-primary-600 dark:text-parchment-300">
              {verseOfDay.englishName} · {t.home.verse} {verseOfDay.ayahNumber} →
            </p>
          </Link>
        )}

        {continueInfo && (
          <div className="mb-8 w-full max-w-md rounded-xl border border-gold-300 bg-gold-50/60 p-5 dark:border-gold-600 dark:bg-gold-900/30">
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-primary-600 dark:text-parchment-100">
              {t.home.resume}
            </p>
            <Link
              href={`/coran/${continueInfo.surahNumber}#ayah-${continueInfo.ayahNumber - 1}`}
              className="inline-flex items-center gap-2 rounded-lg bg-gold-500 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-gold-600"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
              {continueInfo.surahName} · {t.home.verse} {continueInfo.ayahNumber}
            </Link>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="/coran"
            className="rounded-lg bg-primary-700 px-6 py-3 font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-primary-800 hover:shadow-md dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400"
          >
            {continueInfo ? t.home.allSurahs : t.home.startReading}
          </Link>
          <Link
            href="/apprendre"
            className="rounded-lg border border-gold-300 bg-white/60 px-6 py-3 font-medium text-primary-700 transition hover:border-gold-400 hover:bg-white dark:border-primary-700 dark:bg-primary-900/40 dark:text-parchment-200 dark:hover:border-gold-500 dark:hover:bg-primary-900"
          >
            {t.home.learnArabic}
          </Link>
        </div>
      </main>
    </>
  )
}