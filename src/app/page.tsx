import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { cookies } from 'next/headers'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getAllSurahs, getAyah } from '@/lib/quran-api'
import { Header } from '@/components/Header'
import { HomeProgress } from '@/components/HomeProgress'
import { HomeQalam } from '@/components/HomeQalam'
import { HomeLearning } from '@/components/HomeLearning'
import passages from '@/data/mathourat.json'
import duas from '@/data/citadelle/duas.json'
import { recitationPlan } from '@/lib/citadelle-repetitions'
import { getVerseOfDayNumber } from '@/lib/verse-of-day'
import { DEFAULT_RECITER, getTranslationForLang } from '@/lib/constants'
import { translations, type Lang } from '@/lib/i18n/translations'

export const dynamic = 'force-dynamic'

// Send only counter keys and targets to the homepage, not the full readings.
function goalsFor(period: 'morning' | 'evening' | 'day') {
  return duas['27'].flatMap(({ id }) => {
    const plan = recitationPlan(id)
    if (plan.period !== period && !(plan.period === 'both' && period !== 'day')) return []
    const targets = plan.steps.flatMap(([, n]) => n === null ? [] : [n])
    return targets.length ? [{ key: id + '-' + period, targets }] : []
  })
}

function passagesFor(period: 'morning' | 'evening') {
  return passages.flatMap(({ repeat }, i) => {
    const target = repeat[period]
    return target ? [{ key: period + i, targets: [target] }] : []
  })
}
const citadelle = { scope: 'citadelle:' + duas['27'][0].id, morning: goalsFor('morning'), evening: goalsFor('evening'), day: goalsFor('day') }
const mathourat = { scope: 'mathourat', morning: passagesFor('morning'), evening: passagesFor('evening') }

const invocationNews = {
  fr: ['Nouveautés', 'Tes invocations au quotidien', 'Écoute mot à mot et suis la phonétique surlignée sous chaque mot arabe. Connecte-toi pour retrouver tes compteurs sur tous tes appareils.', 'Matin et soir', 'Citadelle du musulman', '267 invocations et leurs bienfaits'],
  en: ['New', 'Your daily supplications', 'Listen word by word and follow the highlighted pronunciation under each Arabic word. Sign in to sync counters across devices.', 'Morning and evening', 'Fortress of the Muslim', '267 supplications and their benefits'],
  es: ['Novedades', 'Tus súplicas diarias', 'Escucha palabra por palabra y sigue la pronunciación resaltada bajo cada palabra árabe. Inicia sesión para sincronizar tus contadores entre dispositivos.', 'Mañana y tarde', 'La fortaleza del musulmán', '267 súplicas y sus beneficios'],
  id: ['Baru', 'Doa harianmu', 'Dengarkan kata demi kata dan ikuti pelafalan yang disorot di bawah setiap kata Arab. Masuk untuk menyinkronkan hitungan di semua perangkat.', 'Pagi dan petang', 'Hisnul Muslim', '267 doa dan manfaatnya'],
  zh: ['新功能', '每日祈祷', '逐词听读，跟随每个阿拉伯语单词下方高亮的发音。登录后可在所有设备上同步计数。', '早晚诵读', '穆斯林的堡垒', '267 条祈祷及其益处'],
}

export default async function HomePage() {
  const session = await getServerSession(authOptions)
  const langCookie = cookies().get('lang')?.value
  const validLangs: Lang[] = ['fr', 'en', 'es', 'id', 'zh']
  const lang: Lang = validLangs.includes(langCookie as Lang) ? (langCookie as Lang) : 'fr'
  const t = translations[lang]
  const [news, title, details, times, fortress, benefits] = invocationNews[lang]

  let translation = getTranslationForLang(lang)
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
    if (user?.preferredTranslation && user.preferredTranslation !== 'fr.hamidullah') {
      translation = user.preferredTranslation
    }
    if (user?.preferredReciter) reciter = user.preferredReciter

    if (progress) {
      try {
        const surahs = await getAllSurahs()
        const surah = surahs.find((s) => s.number === progress.lastSurahNumber)
        if (surah) {
          continueInfo = { surahName: surah.englishName, surahNumber: progress.lastSurahNumber, ayahNumber: progress.lastAyahNumber }
        }
      } catch {}
    }
  }

  const verseOfDay = await getAyah(getVerseOfDayNumber(), translation, reciter).catch(() => null)

  return (
    <>
      <Header />
      <main className="mx-auto flex max-w-4xl flex-col items-center px-4 pb-20 pt-6 text-center sm:px-6">
        <div className="logo-shimmer mb-3">
           <img src="/logo.png" alt="Iqra & Qalam" className="logo-glow logo-no-reflection h-40 w-auto sm:h-56" />
        </div>
        <p className="mb-6 max-w-xl text-lg text-primary-700 dark:text-parchment-300">{t.home.description}</p>

        <section className="mb-6 w-full max-w-2xl rounded-2xl bg-primary-900 p-5 text-left text-white shadow-md ring-1 ring-gold-500/50 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-gold-300">{news}</p>
          <h2 className="mt-1 text-xl font-semibold">{title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-parchment-100">{details}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[['/mathourat', 'Al-Ma’thourât', times, '/mathourat'], ['/citadelle', fortress, benefits, '/citadelle/27']].map(([href, name, description, reader]) => (
              <div key={href} className="flex flex-col rounded-xl border border-gold-300/40 bg-white/5 p-3">
                <Link href={href} className="mb-3 block flex-1 rounded-md hover:underline">
                  <span className="flex justify-between gap-2 font-semibold text-gold-200">{name}<span aria-hidden>→</span></span>
                  <span className="text-sm text-parchment-100">{description}</span>
                </Link>
                <HomeProgress lang={lang} name={name} reader={reader} goals={href === '/mathourat' ? mathourat : citadelle} />
              </div>
            ))}
          </div>
        </section>

        <HomeQalam lang={lang} />
        <HomeLearning lang={lang} />

        {verseOfDay && (
          <Link href={`/coran/${verseOfDay.surahNumber}#ayah-${verseOfDay.ayahNumber - 1}`} className="mb-8 block w-full max-w-2xl rounded-xl border border-gold-300 bg-white/60 p-6 text-left transition hover:border-gold-400 hover:shadow-md dark:border-gold-600 dark:bg-primary-900/50 dark:hover:border-gold-500 dark:hover:bg-primary-900">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-gold-700 dark:text-gold-300">{t.home.verseOfDay}</p>
              <p className="font-arabic text-xl text-primary-800 dark:text-gold-300">{verseOfDay.surahName}</p>
            </div>
            <p dir="rtl" className="mb-3 font-arabic text-2xl leading-loose text-primary-900 dark:text-parchment-50">{verseOfDay.arabic}</p>
            {verseOfDay.phonetic && <p className="mb-2 text-sm italic text-primary-500 dark:text-gold-300">{verseOfDay.phonetic}</p>}
            <p className="mb-3 text-sm text-primary-700 dark:text-parchment-200">{verseOfDay.translation}</p>
            <p className="text-xs font-medium text-primary-600 dark:text-parchment-300">{verseOfDay.englishName} · {t.home.verse} {verseOfDay.ayahNumber} →</p>
          </Link>
        )}

        {continueInfo && (
          <div className="mb-8 w-full max-w-md rounded-xl border border-gold-300 bg-gold-50/60 p-5 dark:border-gold-600 dark:bg-gold-900/30">
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-primary-600 dark:text-parchment-100">{t.home.resume}</p>
            <Link href={`/coran/${continueInfo.surahNumber}#ayah-${continueInfo.ayahNumber - 1}`} className="inline-flex items-center gap-2 rounded-lg bg-gold-500 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-gold-600">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
              {continueInfo.surahName} · {t.home.verse} {continueInfo.ayahNumber}
            </Link>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/coran" className="rounded-lg bg-primary-700 px-6 py-3 font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-primary-800 hover:shadow-md dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400">
            {continueInfo ? t.home.allSurahs : t.home.startReading}
          </Link>
          <Link href="/apprendre" className="rounded-lg border border-gold-300 bg-white/60 px-6 py-3 font-medium text-primary-700 transition hover:border-gold-400 hover:bg-white dark:border-primary-700 dark:bg-primary-900/40 dark:text-parchment-200 dark:hover:border-gold-500 dark:hover:bg-primary-900">
            {t.home.learnArabic}
          </Link>
        </div>
      </main>
    </>
  )
}
