'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { useT } from '@/lib/i18n/context'

export default function RegisterPage() {
  const { t } = useT()
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError('')
    const res = await fetch('/api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, password }) })
    if (!res.ok) { const data = await res.json(); setError(data.error || 'Error'); setLoading(false); return }
    await signIn('credentials', { email, password, redirect: false })
    router.push('/coran'); router.refresh()
  }

  const inputClass = 'w-full rounded-lg border border-parchment-200 bg-white px-4 py-2 text-primary-900 focus:border-primary-500 focus:outline-none dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-50 dark:focus:border-gold-500'
  const labelClass = 'mb-1 block text-sm font-medium text-primary-800 dark:text-parchment-100'

  return (
    <>
      <Header />
      <main className="mx-auto flex max-w-md flex-col items-center px-6 py-16">
        <h1 className="mb-8 text-3xl font-bold text-primary-900 dark:text-parchment-50">{t('auth.registerTitle')}</h1>
        <form onSubmit={handleSubmit} className="w-full space-y-4">
          <div>
            <label className={labelClass} htmlFor="name">{t('auth.name')}</label>
            <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass} htmlFor="email">{t('auth.email')}</label>
            <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass} htmlFor="password">{t('auth.passwordMin')}</label>
            <input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
          </div>
          {error && <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-900/40 dark:text-red-200">{error}</p>}
          <button type="submit" disabled={loading} className="w-full rounded-lg bg-primary-700 px-4 py-2 font-medium text-white transition hover:bg-primary-800 disabled:opacity-50 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400">
            {loading ? t('auth.signingUp') : t('auth.signUpBtn')}
          </button>
        </form>
        <p className="mt-6 text-sm text-primary-700 dark:text-parchment-200">
          {t('auth.hasAccount')} <Link href="/login" className="font-medium text-primary-900 underline dark:text-gold-300">{t('auth.signInLink')}</Link>
        </p>
      </main>
    </>
  )
}