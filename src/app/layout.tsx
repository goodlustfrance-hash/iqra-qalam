import type { Metadata, Viewport } from 'next'
import { Inter, Amiri, Noto_Naskh_Arabic } from 'next/font/google'
import { cookies } from 'next/headers'
import { AuthProvider } from '@/components/AuthProvider'
import { I18nProvider } from '@/lib/i18n/context'
import { ServiceWorkerRegister } from '@/components/ServiceWorkerRegister'
import { FloatingChat } from '@/components/FloatingChat'
import { Footer } from '@/components/Footer'
import type { Lang } from '@/lib/i18n/translations'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' })

const amiri = Amiri({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-arabic',
  display: 'swap',
})

const notoArabic = Noto_Naskh_Arabic({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-arabic-fallback',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Iqra & Qalam',
  description: 'Lire, mémoriser et écrire le Coran.',
  manifest: '/manifest.json',
  // iOS remplit la transparence en noir : l'icône apple doit être opaque.
  icons: { icon: '/icon-192.png', apple: '/icon-180.png' },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Iqra & Qalam',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fdfcf7' },
    { media: '(prefers-color-scheme: dark)', color: '#0c2119' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const store = cookies()
  const theme = store.get('theme')?.value
  const isDark = theme !== 'light'
  const langCookie = store.get('lang')?.value
  const validLangs: Lang[] = ['fr', 'en', 'es', 'id', 'zh']
  const initialLang: Lang = validLangs.includes(langCookie as Lang) ? (langCookie as Lang) : 'fr'

  return (
    <html
      lang={initialLang}
      className={`${inter.variable} ${amiri.variable} ${notoArabic.variable} ${isDark ? 'dark' : ''}`}
      suppressHydrationWarning
    >
      <body
        className="min-h-screen bg-parchment-50 font-sans text-primary-950 antialiased transition-colors dark:bg-primary-950 dark:text-parchment-50"
        suppressHydrationWarning
      >
        <I18nProvider initialLang={initialLang}>
          <AuthProvider>
            {children}
            <Footer />
          </AuthProvider>
          <FloatingChat />
        </I18nProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  )
}