'use client'
import { useRef, useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { TajwidText } from '@/components/TajwidText'
import { TAJWID_COLORS } from '@/lib/tajwid'
import { useT } from '@/lib/i18n/context'

interface Example { text: string; translit: string; note?: string; surah: number; ayah: number; word: number; source: string }
interface Rule { key: 'ghunnah' | 'qalqalah' | 'madd'; arabicTitle: string; frenchTitle: string; meaning: string; when: string; how: string; examples: Example[] }

const RULES: Rule[] = [
  { key: 'ghunnah', arabicTitle: 'الغُنَّة', frenchTitle: 'Ghunnah', meaning: '« Nasalisation »', when: "Sur les lettres ن et م avec shadda (ّ).", how: "Prolonger le son en le faisant résonner dans le nez pendant 2 mouvements.", examples: [
    { text: 'إِنَّ', translit: 'inna', note: 'ن + ّ', surah: 2, ayah: 6, word: 1, source: 'Al-Baqara 2:6' },
    { text: 'ثُمَّ', translit: 'thumma', note: 'م + ّ', surah: 2, ayah: 56, word: 1, source: 'Al-Baqara 2:56' },
    { text: 'إِنَّآ', translit: 'innā', note: 'ن + ّ suivi de madd', surah: 97, ayah: 1, word: 1, source: 'Al-Qadr 97:1' },
  ]},
  { key: 'qalqalah', arabicTitle: 'القَلْقَلَة', frenchTitle: 'Qalqalah', meaning: '« Rebond »', when: "Sur ق ط ب ج د avec soukoun (ْ) ou en fin de mot.", how: "Prononcer avec un léger rebond vocal, sans ajouter de voyelle.", examples: [
    { text: 'ٱقْرَأْ', translit: "iqra'", note: 'ق + ْ', surah: 96, ayah: 1, word: 1, source: 'Al-ʿAlaq 96:1' },
    { text: 'يَلِدْ', translit: 'yalid', note: 'د en fin de mot', surah: 112, ayah: 3, word: 2, source: 'Al-Ikhlāṣ 112:3' },
    { text: 'لَقَدْ', translit: 'laqad', note: 'د en fin de mot', surah: 90, ayah: 4, word: 1, source: 'Al-Balad 90:4' },
  ]},
  { key: 'madd', arabicTitle: 'المَدّ', frenchTitle: 'Madd', meaning: '« Prolongation »', when: "ا après fatha, و après damma, ي après kasra.", how: "Prolonger la voyelle pendant 2 mouvements (~1 seconde).", examples: [
    { text: 'ٱلرَّحِيمِ', translit: 'ar-Raḥīm', note: 'kasra + ي', surah: 1, ayah: 1, word: 4, source: 'Al-Fātiḥa 1:1' },
    { text: 'قَالَ', translit: 'qāla', note: 'fatha + ا', surah: 2, ayah: 30, word: 2, source: 'Al-Baqara 2:30' },
    { text: 'ٱلْعَٰلَمِينَ', translit: 'al-ʿālamīn', note: 'kasra + ي', surah: 1, ayah: 2, word: 4, source: 'Al-Fātiḥa 1:2' },
  ]},
]

function pad3(n: number) { return String(n).padStart(3, '0') }

function PlayButton({ example }: { example: Example }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const url = `https://audio.qurancdn.com/wbw/${pad3(example.surah)}_${pad3(example.ayah)}_${pad3(example.word)}.mp3`

  const fallback = () => {
    if (!('speechSynthesis' in window)) return
    const u = new SpeechSynthesisUtterance(example.text); u.lang = 'ar-SA'; u.rate = 0.75
    u.onstart = () => setPlaying(true); u.onend = () => setPlaying(false); u.onerror = () => setPlaying(false)
    window.speechSynthesis.speak(u)
  }
  const play = () => {
    const a = audioRef.current
    if (!a) { fallback(); return }
    a.currentTime = 0; a.play().catch(fallback)
  }

  return (
    <>
      <audio ref={audioRef} src={url} preload="none" onPlay={() => setPlaying(true)} onEnded={() => setPlaying(false)} onError={() => setPlaying(false)} />
      <button onClick={play} className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-primary-700 text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400" aria-label="Écouter">
        {playing ? <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></svg> : <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" /></svg>}
      </button>
    </>
  )
}

export default function TajwidPage() {
  const { t } = useT()
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="mb-2 text-4xl font-bold text-primary-900 dark:text-parchment-50">{t('tajwidPage.title')}</h1>
        <p className="mb-8 font-arabic text-3xl text-primary-800 dark:text-gold-300">التَّجْوِيد</p>

        <section className="mb-10 space-y-4 rounded-xl border border-parchment-200 bg-white/60 p-6 dark:border-primary-800 dark:bg-primary-900/50">
          <h2 className="text-xl font-bold text-primary-900 dark:text-parchment-50">{t('tajwidPage.whatIs')}</h2>
          <p className="text-primary-700 dark:text-parchment-200">{t('tajwidPage.p1')}</p>
          <p className="text-primary-700 dark:text-parchment-200">{t('tajwidPage.p2')}</p>
          <p className="text-primary-700 dark:text-parchment-200">{t('tajwidPage.p3')}</p>
          <p className="text-primary-700 dark:text-parchment-200">{t('tajwidPage.p4')}</p>
        </section>

        <div className="space-y-6">
          {RULES.map((rule) => {
            const c = TAJWID_COLORS[rule.key]
            return (
              <section key={rule.key} className="rounded-xl border border-parchment-200 bg-white/60 p-6 dark:border-primary-800 dark:bg-primary-900/50">
                <div className="mb-4 flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className={`inline-block h-4 w-4 flex-shrink-0 rounded-full ${c.light.replace('text-', 'bg-')} ${c.dark.replace('dark:text-', 'dark:bg-')}`} />
                    <div>
                      <h2 className="text-2xl font-bold text-primary-900 dark:text-parchment-50">{rule.frenchTitle}</h2>
                      <p className="font-arabic text-2xl text-primary-800 dark:text-gold-300">{rule.arabicTitle}</p>
                    </div>
                  </div>
                  <p className="mt-1 text-sm italic text-primary-600 dark:text-parchment-300">{rule.meaning}</p>
                </div>
                <div className="mb-4 space-y-2">
                  <p className="text-sm text-primary-700 dark:text-parchment-200"><strong className="text-primary-900 dark:text-parchment-50">{t('tajwidPage.when')}</strong> {rule.when}</p>
                  <p className="text-sm text-primary-700 dark:text-parchment-200"><strong className="text-primary-900 dark:text-parchment-50">{t('tajwidPage.how')}</strong> {rule.how}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-primary-600 dark:text-parchment-300">{t('tajwidPage.audioExamples')}</p>
                  {rule.examples.map((ex, i) => (
                    <div key={i} className="flex items-center gap-4 rounded-lg bg-parchment-50 p-4 dark:bg-primary-950/50">
                      <PlayButton example={ex} />
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-baseline justify-between gap-3">
                          <TajwidText arabic={ex.text} className="text-2xl" />
                          <span className="text-sm italic text-primary-600 dark:text-parchment-300">{ex.translit}</span>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          {ex.note && <p className="text-xs text-primary-500 dark:text-parchment-300">{ex.note}</p>}
                          <Link href={`/coran/${ex.surah}#ayah-${ex.ayah - 1}`} className="whitespace-nowrap text-xs font-medium text-primary-600 hover:text-primary-900 dark:text-gold-300 dark:hover:text-gold-200">{ex.source} →</Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )
          })}
        </div>

        <div className="mt-8 rounded-lg border border-gold-200 bg-gold-50/50 p-4 text-sm text-primary-700 dark:border-gold-600 dark:bg-gold-900/30 dark:text-parchment-100">
          <strong>{t('common.note')} :</strong> {t('tajwidPage.note')}
        </div>

        <div className="mt-6 flex justify-center gap-3">
          <Link href="/coran/1" className="rounded-lg bg-primary-700 px-6 py-3 text-sm font-medium text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400">{t('tajwidPage.tryFatiha')}</Link>
          <Link href="/coran" className="rounded-lg border border-parchment-300 bg-white px-6 py-3 text-sm font-medium text-primary-700 transition hover:bg-parchment-50 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100 dark:hover:bg-primary-800">{t('tajwidPage.allSurahs')}</Link>
        </div>
      </main>
    </>
  )
}