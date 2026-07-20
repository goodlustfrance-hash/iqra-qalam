import { cookies } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { getSurahWithTranslation } from '@/lib/quran-api'
import { Header } from '@/components/Header'
import { SurahReader } from '@/components/SurahReader'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { DEFAULT_TRANSLATION, DEFAULT_RECITER } from '@/lib/constants'
import { translations, type Lang } from '@/lib/i18n/translations'

export const dynamic = 'force-dynamic'

export default async function SurahPage({ params }: { params: { surahId: string } }) {
  const id = parseInt(params.surahId, 10)
  if (isNaN(id) || id < 1 || id > 114) notFound()

  const langCookie = cookies().get('lang')?.value
  const validLangs: Lang[] = ['fr', 'en', 'es', 'id', 'zh']
  const lang: Lang = validLangs.includes(langCookie as Lang) ? (langCookie as Lang) : 'fr'
  const t = translations[lang]

  let translation = DEFAULT_TRANSLATION
  let reciter = DEFAULT_RECITER

  const session = await getServerSession(authOptions)
  if (session?.user?.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { preferredTranslation: true, preferredReciter: true },
    })
    if (user?.preferredTranslation) translation = user.preferredTranslation
    if (user?.preferredReciter) reciter = user.preferredReciter
  }

  const { surah, ayahs } = await getSurahWithTranslation(id, translation, reciter)

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <Link href="/coran" className="mb-6 inline-block text-sm text-primary-600 hover:text-primary-900 dark:text-parchment-200 dark:hover:text-white">
          {t.coran.backToAll}
        </Link>
        <SurahReader surah={surah} ayahs={ayahs} />
      </main>
    </>
  )
}