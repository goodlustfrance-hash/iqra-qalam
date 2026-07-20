'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { useT } from '@/lib/i18n/context'

export default function LoginPage() {
  const { t } = useT()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError('')
    const res = await signIn('credentials', { email, password, redirect: false })
    setLoading(false)
    if (res?.error) setError(t('auth.wrongCreds'))
    else { router.push('/coran'); router.refresh() }
  }

  return (
    <>
      <Header />
      <main className="mx-auto flex max-w-md flex-col items-center px-6 py-16">
        <h1 className="mb-8 text-3xl font-bold text-primary-900 dark:text-parchment-50">{t('auth.loginTitle')}</h1>
        <form onSubmit={handleSubmit} className="w-full space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-primary-800 dark:text-parchment-100" htmlFor="email">{t('auth.email')}</label>
            <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-parchment-200 bg-white px-4 py-2 text-primary-900 focus:border-primary-500 focus:outline-none dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-50 dark:focus:border-gold-500" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-primary-800 dark:text-parchment-100" htmlFor="password">{t('auth.password')}</label>
            <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg border border-parchment-200 bg-white px-4 py-2 text-primary-900 focus:border-primary-500 focus:outline-none dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-50 dark:focus:border-gold-500" />
          </div>
          {error && <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-900/40 dark:text-red-200">{error}</p>}
          <button type="submit" disabled={loading} className="w-full rounded-lg bg-primary-700 px-4 py-2 font-medium text-white transition hover:bg-primary-800 disabled:opacity-50 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400">
            {loading ? t('auth.signingIn') : t('auth.signInBtn')}
          </button>
        </form>
        <p className="mt-6 text-sm text-primary-700 dark:text-parchment-200">
          {t('auth.noAccount')} <Link href="/register" className="font-medium text-primary-900 underline dark:text-gold-300">{t('auth.signUpLink')}</Link>
        </p>
      </main>
    </>
  )
}