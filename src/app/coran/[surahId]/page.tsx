import { cookies } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { getSurahWithTranslation } from '@/lib/quran-api'
import { Header } from '@/components/Header'
import { SurahReader } from '@/components/SurahReader'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { DEFAULT_RECITER, getTranslationForLang } from '@/lib/constants'
import { translations, type Lang } from '@/lib/i18n/translations'

export const dynamic = 'force-dynamic'

export default async function SurahPage({ params }: { params: { surahId: string } }) {
  const id = parseInt(params.surahId, 10)
  if (isNaN(id) || id < 1 || id > 114) notFound()

  const langCookie = cookies().get('lang')?.value
  const validLangs: Lang[] = ['fr', 'en', 'es', 'id', 'zh']
  const lang: Lang = validLangs.includes(langCookie as Lang) ? (langCookie as Lang) : 'fr'
  const t = translations[lang]

  // Traduction basée sur la langue UI
  let translation = getTranslationForLang(lang)
  let reciter = DEFAULT_RECITER

  const session = await getServerSession(authOptions)
  if (session?.user?.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { preferredTranslation: true, preferredReciter: true },
    })
    // Si l'utilisateur a explicitement changé sa traduction (autre que le défaut fr par défaut du schéma), on l'utilise
    if (user?.preferredTranslation && user.preferredTranslation !== 'fr.hamidullah') {
      translation = user.preferredTranslation
    } else {
      translation = getTranslationForLang(lang)
    }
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