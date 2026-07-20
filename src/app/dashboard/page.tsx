import { cookies } from 'next/headers'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getAllSurahs } from '@/lib/quran-api'
import { Header } from '@/components/Header'
import { StatsCharts } from '@/components/StatsCharts'
import { translations, type Lang } from '@/lib/i18n/translations'

export const dynamic = 'force-dynamic'

function StatCard({ label, value, color }: { label: string; value: number; color: 'gold' | 'primary' }) {
  return (
    <div className={`rounded-xl border p-5 ${color === 'gold' ? 'border-gold-200 bg-gold-50/50 dark:border-gold-600 dark:bg-gold-900/30' : 'border-primary-200 bg-primary-50/40 dark:border-primary-700 dark:bg-primary-800/50'}`}>
      <p className="text-xs font-medium uppercase tracking-wide text-primary-600 dark:text-parchment-100">{label}</p>
      <p className="mt-1 text-3xl font-bold text-primary-900 dark:text-parchment-50">{value}</p>
    </div>
  )
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect('/login')

  const langCookie = cookies().get('lang')?.value
  const validLangs: Lang[] = ['fr', 'en', 'es', 'id', 'zh']
  const lang: Lang = validLangs.includes(langCookie as Lang) ? (langCookie as Lang) : 'fr'
  const t = translations[lang]

  const [user, bookmarksCount, memorizations, progress, surahs] = await Promise.all([
    prisma.user.findUnique({ where: { id: session.user.id }, select: { name: true, createdAt: true } }),
    prisma.bookmark.count({ where: { userId: session.user.id } }),
    prisma.memorization.findMany({ where: { userId: session.user.id } }),
    prisma.readingProgress.findUnique({ where: { userId: session.user.id } }),
    getAllSurahs().catch(() => []),
  ])

  const learning = memorizations.filter((m) => m.status === 'learning').length
  const mastered = memorizations.filter((m) => m.status === 'mastered').length
  const uniqueSurahs = new Set(memorizations.map((m) => m.surahNumber)).size
  const daysActive = user ? Math.max(1, Math.floor((Date.now() - user.createdAt.getTime()) / 86400000) + 1) : 0

  const bySurah = new Map<number, { learning: number; mastered: number }>()
  for (const item of memorizations) {
    const entry = bySurah.get(item.surahNumber) || { learning: 0, mastered: 0 }
    if (item.status === 'learning') entry.learning++
    else if (item.status === 'mastered') entry.mastered++
    bySurah.set(item.surahNumber, entry)
  }

  const chartData = Array.from(bySurah.entries()).map(([sn, counts]) => ({
    name: surahs.find((s) => s.number === sn)?.englishName || `Sourate ${sn}`,
    shortName: `S${sn}`, En_cours: counts.learning, Maitrise: counts.mastered,
  })).sort((a, b) => b.En_cours + b.Maitrise - (a.En_cours + a.Maitrise)).slice(0, 10)

  const pieData = [
    { name: t.memorization.learning, value: learning, fill: '#eab52c' },
    { name: t.memorization.mastered, value: mastered, fill: '#287251' },
  ]

  const lastReadSurah = progress ? surahs.find((s) => s.number === progress.lastSurahNumber) : null

  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-primary-900 dark:text-parchment-50">
            {t.dashboard.hello}{user?.name ? `, ${user.name}` : ''}
          </h1>
          <p className="mt-1 text-sm text-primary-600 dark:text-parchment-200">
            {t.dashboard.activeSince} {daysActive} {daysActive > 1 ? t.dashboard.days : t.dashboard.day}
          </p>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard label={t.dashboard.favorites} value={bookmarksCount} color="gold" />
          <StatCard label={t.memorization.learning} value={learning} color="gold" />
          <StatCard label={t.memorization.mastered} value={mastered} color="primary" />
          <StatCard label={t.dashboard.surahs} value={uniqueSurahs} color="primary" />
        </div>

        {lastReadSurah && progress && (
          <div className="mb-8 rounded-xl border border-gold-300 bg-gold-50/60 p-5 dark:border-gold-600 dark:bg-gold-900/30">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-primary-600 dark:text-parchment-100">{t.dashboard.resumeReading}</p>
            <Link href={`/coran/${progress.lastSurahNumber}#ayah-${progress.lastAyahNumber - 1}`} className="inline-flex items-center gap-2 rounded-lg bg-gold-500 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-gold-600">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
              {lastReadSurah.englishName} · {t.home.verse} {progress.lastAyahNumber}
            </Link>
          </div>
        )}

        <StatsCharts chartData={chartData} pieData={pieData} />

        <div className="mt-8 grid gap-3 sm:grid-cols-4">
          {[
            { href: '/coran', icon: '📖', label: t.home.startReading },
            { href: '/memorization', icon: '🧠', label: t.memorization.title },
            { href: '/bookmarks', icon: '⭐', label: t.bookmarks.title },
            { href: '/search', icon: '🔍', label: t.search.title },
          ].map((it) => (
            <Link key={it.href} href={it.href} className="rounded-xl border border-parchment-200 bg-white/60 p-4 text-center transition hover:border-gold-300 hover:bg-white dark:border-primary-800 dark:bg-primary-900/50 dark:hover:border-gold-500 dark:hover:bg-primary-900">
              <p className="text-2xl">{it.icon}</p>
              <p className="mt-2 text-sm font-semibold text-primary-900 dark:text-parchment-100">{it.label}</p>
            </Link>
          ))}
        </div>
      </main>
    </>
  )
}