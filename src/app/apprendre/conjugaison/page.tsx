'use client'
import Link from 'next/link'
import { Header } from '@/components/Header'

async function speak(text: string) {
  try { await new Audio(`/api/tts?text=${encodeURIComponent(text)}&lang=ar`).play() } catch {}
}

function Sound({ ar }: { ar: string }) {
  return (
    <button onClick={() => speak(ar)} className="ml-2 text-primary-500 hover:text-gold-500" title="Écouter">🔊</button>
  )
}

export default function ConjugaisonPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-6 py-8">
        <Link href="/apprendre" className="mb-4 inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-800 dark:text-parchment-300 dark:hover:text-gold-300">
          ← Retour à Apprendre
        </Link>

        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-primary-900 dark:text-parchment-50">Règles de conjugaison — قَوَاعِد التَّصْرِيف</h1>
          <p className="text-sm text-primary-600 dark:text-parchment-200">Les bases de la conjugaison arabe</p>
        </div>

        {/* Pronoms personnels */}
        <section className="mb-10 rounded-xl border border-parchment-200 bg-white/60 p-6 dark:border-primary-800 dark:bg-primary-900/50">
          <h2 className="mb-4 text-xl font-bold text-primary-900 dark:text-parchment-50">1. Les pronoms personnels — الضَّمَائِر</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { ar: 'أَنَا', tr: 'anā', fr: 'Je / Moi' },
              { ar: 'أَنْتَ', tr: 'anta', fr: 'Tu (masc.)' },
              { ar: 'أَنْتِ', tr: 'anti', fr: 'Tu (fém.)' },
              { ar: 'هُوَ', tr: 'huwa', fr: 'Il' },
              { ar: 'هِيَ', tr: 'hiya', fr: 'Elle' },
              { ar: 'نَحْنُ', tr: 'naḥnu', fr: 'Nous' },
              { ar: 'أَنْتُمْ', tr: 'antum', fr: 'Vous (masc. pl.)' },
              { ar: 'أَنْتُنَّ', tr: 'antunna', fr: 'Vous (fém. pl.)' },
              { ar: 'هُمْ', tr: 'hum', fr: 'Ils' },
              { ar: 'هُنَّ', tr: 'hunna', fr: 'Elles' },
            ].map((p) => (
              <div key={p.ar} className="flex items-center justify-between rounded-lg border border-parchment-200 bg-white p-3 dark:border-primary-700 dark:bg-primary-950">
                <p className="text-sm text-primary-700 dark:text-parchment-100">{p.fr} <span className="italic text-primary-500 dark:text-parchment-300">({p.tr})</span></p>
                <p className="font-arabic text-2xl text-gold-600 dark:text-gold-300">{p.ar}<Sound ar={p.ar} /></p>
              </div>
            ))}
          </div>
        </section>

        {/* Verbe accompli (passé) */}
        <section className="mb-10 rounded-xl border border-parchment-200 bg-white/60 p-6 dark:border-primary-800 dark:bg-primary-900/50">
          <h2 className="mb-2 text-xl font-bold text-primary-900 dark:text-parchment-50">2. Le passé (accompli) — الْمَاضِي</h2>
          <p className="mb-4 text-sm text-primary-600 dark:text-parchment-200">
            En arabe, le verbe se conjugue en ajoutant des suffixes à la racine. Prenons le verbe <span className="font-arabic text-lg">كَتَبَ</span> (<em>kataba</em>, écrire) :
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gold-300 text-primary-700 dark:text-parchment-100">
                <tr>
                  <th className="p-2 text-left">Pronom</th>
                  <th className="p-2 text-left">Conjugaison</th>
                  <th className="p-2 text-left">Translittération</th>
                  <th className="p-2 text-left">Traduction</th>
                </tr>
              </thead>
              <tbody className="text-primary-800 dark:text-parchment-100">
                {[
                  { pr: 'أَنَا', ar: 'كَتَبْتُ', tr: 'katabtu', fr: "J'ai écrit" },
                  { pr: 'أَنْتَ', ar: 'كَتَبْتَ', tr: 'katabta', fr: "Tu as écrit (m.)" },
                  { pr: 'أَنْتِ', ar: 'كَتَبْتِ', tr: 'katabti', fr: "Tu as écrit (f.)" },
                  { pr: 'هُوَ', ar: 'كَتَبَ', tr: 'kataba', fr: "Il a écrit" },
                  { pr: 'هِيَ', ar: 'كَتَبَتْ', tr: 'katabat', fr: "Elle a écrit" },
                  { pr: 'نَحْنُ', ar: 'كَتَبْنَا', tr: 'katabnā', fr: "Nous avons écrit" },
                  { pr: 'أَنْتُمْ', ar: 'كَتَبْتُمْ', tr: 'katabtum', fr: "Vous avez écrit (m.)" },
                  { pr: 'هُمْ', ar: 'كَتَبُوا', tr: 'katabū', fr: "Ils ont écrit" },
                  { pr: 'هُنَّ', ar: 'كَتَبْنَ', tr: 'katabna', fr: "Elles ont écrit" },
                ].map((r) => (
                  <tr key={r.ar} className="border-b border-parchment-200 dark:border-primary-800">
                    <td className="p-2 font-arabic text-lg text-gold-600 dark:text-gold-300">{r.pr}</td>
                    <td className="p-2 font-arabic text-xl">{r.ar}<Sound ar={r.ar} /></td>
                    <td className="p-2 italic text-primary-600 dark:text-parchment-300">{r.tr}</td>
                    <td className="p-2">{r.fr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Verbe inaccompli (présent) */}
        <section className="mb-10 rounded-xl border border-parchment-200 bg-white/60 p-6 dark:border-primary-800 dark:bg-primary-900/50">
          <h2 className="mb-2 text-xl font-bold text-primary-900 dark:text-parchment-50">3. Le présent (inaccompli) — الْمُضَارِع</h2>
          <p className="mb-4 text-sm text-primary-600 dark:text-parchment-200">
            Le présent se forme avec des <strong>préfixes</strong> et parfois des <strong>suffixes</strong>. Toujours avec <span className="font-arabic text-lg">كَتَبَ</span> :
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gold-300 text-primary-700 dark:text-parchment-100">
                <tr>
                  <th className="p-2 text-left">Pronom</th>
                  <th className="p-2 text-left">Conjugaison</th>
                  <th className="p-2 text-left">Translittération</th>
                  <th className="p-2 text-left">Traduction</th>
                </tr>
              </thead>
              <tbody className="text-primary-800 dark:text-parchment-100">
                {[
                  { pr: 'أَنَا', ar: 'أَكْتُبُ', tr: 'aktubu', fr: "J'écris" },
                  { pr: 'أَنْتَ', ar: 'تَكْتُبُ', tr: 'taktubu', fr: "Tu écris (m.)" },
                  { pr: 'أَنْتِ', ar: 'تَكْتُبِينَ', tr: 'taktubīna', fr: "Tu écris (f.)" },
                  { pr: 'هُوَ', ar: 'يَكْتُبُ', tr: 'yaktubu', fr: "Il écrit" },
                  { pr: 'هِيَ', ar: 'تَكْتُبُ', tr: 'taktubu', fr: "Elle écrit" },
                  { pr: 'نَحْنُ', ar: 'نَكْتُبُ', tr: 'naktubu', fr: "Nous écrivons" },
                  { pr: 'أَنْتُمْ', ar: 'تَكْتُبُونَ', tr: 'taktubūna', fr: "Vous écrivez (m.)" },
                  { pr: 'هُمْ', ar: 'يَكْتُبُونَ', tr: 'yaktubūna', fr: "Ils écrivent" },
                ].map((r) => (
                  <tr key={r.ar+r.pr} className="border-b border-parchment-200 dark:border-primary-800">
                    <td className="p-2 font-arabic text-lg text-gold-600 dark:text-gold-300">{r.pr}</td>
                    <td className="p-2 font-arabic text-xl">{r.ar}<Sound ar={r.ar} /></td>
                    <td className="p-2 italic text-primary-600 dark:text-parchment-300">{r.tr}</td>
                    <td className="p-2">{r.fr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Impératif */}
        <section className="mb-10 rounded-xl border border-parchment-200 bg-white/60 p-6 dark:border-primary-800 dark:bg-primary-900/50">
          <h2 className="mb-4 text-xl font-bold text-primary-900 dark:text-parchment-50">4. L&apos;impératif — الْأَمْر</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { ar: 'اُكْتُبْ', tr: 'uktub', fr: 'Écris ! (m.)' },
              { ar: 'اُكْتُبِي', tr: 'uktubī', fr: 'Écris ! (f.)' },
              { ar: 'اُكْتُبُوا', tr: 'uktubū', fr: 'Écrivez !' },
            ].map((r) => (
              <div key={r.ar} className="rounded-lg border border-parchment-200 bg-white p-3 text-center dark:border-primary-700 dark:bg-primary-950">
                <p className="font-arabic text-2xl text-gold-600 dark:text-gold-300">{r.ar}<Sound ar={r.ar} /></p>
                <p className="text-xs italic text-primary-500 dark:text-parchment-300">{r.tr}</p>
                <p className="text-sm text-primary-700 dark:text-parchment-100">{r.fr}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Astuce */}
        <section className="rounded-xl border border-gold-300 bg-gold-50 p-5 dark:border-gold-600 dark:bg-primary-900">
          <h3 className="mb-2 text-sm font-bold text-gold-800 dark:text-gold-300">💡 Astuce</h3>
          <p className="text-sm text-primary-800 dark:text-parchment-100">
            La plupart des verbes arabes ont une <strong>racine à 3 consonnes</strong> (ex : ك-ت-ب pour <em>écrire</em>). Une fois cette racine mémorisée, tu peux former des dizaines de mots dérivés en appliquant les mêmes schémas. Explore le module <Link href="/apprendre/racines" className="underline">Racines</Link> pour approfondir.
          </p>
        </section>
      </main>
    </>
  )
}
