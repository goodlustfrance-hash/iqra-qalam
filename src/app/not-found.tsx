import { cookies } from 'next/headers'
import Link from 'next/link'
import { translations, type Lang } from '@/lib/i18n/translations'

export default function NotFound() {
  const langCookie = cookies().get('lang')?.value
  const validLangs: Lang[] = ['fr', 'en', 'es', 'id', 'zh']
  const lang: Lang = validLangs.includes(langCookie as Lang) ? (langCookie as Lang) : 'fr'
  const t = translations[lang]

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-6 text-center">
      <h1 className="mb-2 text-4xl font-bold text-primary-900 dark:text-parchment-50">{t.notFound.title}</h1>
      <p className="mb-8 text-primary-700 dark:text-parchment-200">{t.notFound.desc}</p>
      <Link href="/" className="rounded-lg bg-primary-700 px-6 py-3 font-medium text-white shadow-sm transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400">
        {t.notFound.back}
      </Link>
    </main>
  )
}