import { cookies } from 'next/headers'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getSurahWithTranslation } from '@/lib/quran-api'
import { DEFAULT_TRANSLATION, DEFAULT_RECITER } from '@/lib/constants'
import { Header } from '@/components/Header'
import { RevisionsClient, type RevisionItem } from '@/components/RevisionsClient'
import { translations, type Lang } from '@/lib/i18n/translations'

export const dynamic = 'force-dynamic'

export default async function RevisionsPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect('/login')

  const langCookie = cookies().get('lang')?.value
  const validLangs: Lang[] = ['fr', 'en', 'es', 'id', 'zh']
  const lang: Lang = validLangs.includes(langCookie as Lang) ? (langCookie as Lang) : 'fr'
  const t = translations[lang]

  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { preferredTranslation: true, preferredReciter: true } })
  const translation = user?.preferredTranslation || DEFAULT_TRANSLATION
  const reciter = user?.preferredReciter || DEFAULT_RECITER

  const dueItems = await prisma.memorization.findMany({
    where: { userId: session.user.id, OR: [{ nextReviewAt: null }, { nextReviewAt: { lte: new Date() } }] },
    orderBy: [{ nextReviewAt: 'asc' }, { createdAt: 'asc' }], take: 30,
  })

  if (dueItems.length === 0) return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-6 py-16 text-center">
        <p className="mb-4 font-arabic text-5xl text-primary-700 dark:text-gold-300">☘</p>
        <h1 className="mb-2 text-3xl font-bold text-primary-900 dark:text-parchment-50">{t.revisions.nothing}</h1>
        <p className="mb-8 text-primary-700 dark:text-parchment-200">{t.revisions.allCaughtUp}</p>
        <Link href="/memorization" className="inline-block rounded-lg bg-primary-700 px-6 py-3 text-sm font-medium text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400">{t.revisions.myVerses}</Link>
      </main>
    </>
  )

  const surahNumbers = Array.from(new Set(dueItems.map((i) => i.surahNumber)))
  const surahData = await Promise.all(surahNumbers.map((sn) => getSurahWithTranslation(sn, translation, reciter).catch(() => null)))
  const surahMap = new Map(surahData.filter((sd) => sd !== null).map((sd) => [sd!.surah.number, sd!]))

  const items: RevisionItem[] = dueItems.flatMap((item) => {
    const sd = surahMap.get(item.surahNumber)
    const ayah = sd?.ayahs.find((a) => a.numberInSurah === item.ayahNumber)
    if (!ayah || !sd) return []
    return [{
      id: item.id,
      surahNumber: item.surahNumber,
      ayahNumber: item.ayahNumber,
      surahName: sd.surah.englishName,
      arabic: ayah.arabic,
      translation: ayah.translation,
      phonetic: ayah.phonetic,
    }]
  })

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="mb-2 text-3xl font-bold text-primary-900 dark:text-parchment-50">{t.revisions.title}</h1>
        <p className="mb-8 text-sm text-primary-600 dark:text-parchment-200">{items.length} {t.revisions.subtitle}.</p>
        <RevisionsClient items={items} />
      </main>
    </>
  )
}