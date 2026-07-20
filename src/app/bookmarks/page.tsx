import { cookies } from 'next/headers'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Header } from '@/components/Header'
import { translations, type Lang } from '@/lib/i18n/translations'

export const dynamic = 'force-dynamic'

export default async function BookmarksPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect('/login')

  const langCookie = cookies().get('lang')?.value
  const validLangs: Lang[] = ['fr', 'en', 'es', 'id', 'zh']
  const lang: Lang = validLangs.includes(langCookie as Lang) ? (langCookie as Lang) : 'fr'
  const t = translations[lang]

  const bookmarks = await prisma.bookmark.findMany({ where: { userId: session.user.id }, orderBy: { createdAt: 'desc' } })

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="mb-8 text-3xl font-bold text-primary-900 dark:text-parchment-50">{t.bookmarks.title}</h1>

        {bookmarks.length === 0 ? (
          <div className="rounded-xl border border-parchment-200 bg-white/60 p-10 text-center dark:border-primary-800 dark:bg-primary-900/50">
            <p className="mb-4 text-primary-700 dark:text-parchment-200">{t.bookmarks.empty}</p>
            <Link href="/coran" className="inline-block rounded-lg bg-primary-700 px-6 py-2 text-sm font-medium text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400">
              {t.bookmarks.explore}
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {bookmarks.map((b) => (
              <Link key={b.id} href={`/coran/${b.surahNumber}#ayah-${b.ayahNumber - 1}`} className="block rounded-xl border border-parchment-200 bg-white/60 p-4 transition hover:border-gold-300 hover:bg-white hover:shadow-sm dark:border-primary-800 dark:bg-primary-900/50 dark:hover:border-gold-500 dark:hover:bg-primary-900">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-primary-900 dark:text-parchment-50">{t.bookmarks.surah} {b.surahNumber} · {t.common.reveal === 'Reveal' ? 'Verse' : t.home.verse} {b.ayahNumber}</p>
                    {b.note && <p className="mt-1 text-xs text-primary-600 dark:text-parchment-200">{b.note}</p>}
                  </div>
                  <p className="text-xs text-primary-500 dark:text-parchment-300">{new Date(b.createdAt).toLocaleDateString(lang)}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </>
  )
}