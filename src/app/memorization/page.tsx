import { cookies } from 'next/headers'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getAllSurahs } from '@/lib/quran-api'
import { Header } from '@/components/Header'
import { translations, type Lang } from '@/lib/i18n/translations'

export const dynamic = 'force-dynamic'

export default async function MemorizationPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect('/login')

  const langCookie = cookies().get('lang')?.value
  const validLangs: Lang[] = ['fr', 'en', 'es', 'id', 'zh']
  const lang: Lang = validLangs.includes(langCookie as Lang) ? (langCookie as Lang) : 'fr'
  const t = translations[lang]

  const [items, surahs] = await Promise.all([
    prisma.memorization.findMany({ where: { userId: session.user.id }, orderBy: [{ surahNumber: 'asc' }, { ayahNumber: 'asc' }] }),
    getAllSurahs().catch(() => []),
  ])

  const bySurah = new Map<number, typeof items>()
  for (const item of items) {
    const arr = bySurah.get(item.surahNumber) || []
    arr.push(item)
    bySurah.set(item.surahNumber, arr)
  }

  const totalMastered = items.filter((i) => i.status === 'mastered').length
  const totalLearning = items.filter((i) => i.status === 'learning').length

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="mb-2 text-3xl font-bold text-primary-900 dark:text-parchment-50">{t.memorization.title}</h1>
        <p className="mb-8 text-sm text-primary-600 dark:text-parchment-200">{t.memorization.subtitle}</p>

        {items.length === 0 ? (
          <div className="rounded-xl border border-parchment-200 bg-white/60 p-10 text-center dark:border-primary-800 dark:bg-primary-900/50">
            <p className="mb-4 text-primary-700 dark:text-parchment-200">{t.memorization.empty}</p>
            <Link href="/coran" className="inline-block rounded-lg bg-primary-700 px-6 py-2 text-sm font-medium text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400">{t.memorization.explore}</Link>
          </div>
        ) : (
          <>
            <div className="mb-8 grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-gold-200 bg-gold-50/50 p-5 dark:border-gold-600 dark:bg-gold-900/30">
                <p className="text-xs font-medium uppercase tracking-wide text-primary-600 dark:text-parchment-100">{t.memorization.learning}</p>
                <p className="mt-1 text-3xl font-bold text-primary-900 dark:text-parchment-50">{totalLearning}</p>
              </div>
              <div className="rounded-xl border border-primary-200 bg-primary-50/40 p-5 dark:border-primary-700 dark:bg-primary-800/50">
                <p className="text-xs font-medium uppercase tracking-wide text-primary-600 dark:text-parchment-100">{t.memorization.mastered}</p>
                <p className="mt-1 text-3xl font-bold text-primary-900 dark:text-parchment-50">{totalMastered}</p>
              </div>
            </div>

            <div className="space-y-4">
              {Array.from(bySurah.entries()).map(([surahNumber, surahItems]) => {
                const surah = surahs.find((s) => s.number === surahNumber)
                const mastered = surahItems.filter((i) => i.status === 'mastered').length
                const total = surahItems.length
                const pct = Math.round((mastered / total) * 100)
                return (
                  <div key={surahNumber} className="rounded-xl border border-parchment-200 bg-white/60 p-5 dark:border-primary-800 dark:bg-primary-900/50">
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-primary-900 dark:text-parchment-50">{surah?.englishName || `${t.bookmarks.surah} ${surahNumber}`}</p>
                        <p className="text-xs text-primary-600 dark:text-parchment-200">{mastered}/{total} {t.memorization.versesMastered}</p>
                      </div>
                      <p className="font-arabic text-2xl text-primary-800 dark:text-gold-300">{surah?.name}</p>
                    </div>
                    <div className="mb-3 h-2 overflow-hidden rounded-full bg-parchment-200 dark:bg-primary-800">
                      <div className="h-full bg-primary-600 transition-all dark:bg-gold-500" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {surahItems.map((it) => (
                        <Link key={it.id} href={`/coran/${it.surahNumber}#ayah-${it.ayahNumber - 1}`} className={`rounded-full px-3 py-1 text-xs font-medium transition ${it.status === 'mastered' ? 'bg-primary-100 text-primary-800 hover:bg-primary-200 dark:bg-primary-700 dark:text-parchment-50 dark:hover:bg-primary-600' : 'bg-gold-100 text-gold-800 hover:bg-gold-200 dark:bg-gold-800 dark:text-gold-100 dark:hover:bg-gold-700'}`}>
                          V{it.ayahNumber}
                        </Link>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </main>
    </>
  )
}