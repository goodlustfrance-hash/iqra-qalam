'use client'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { useLearningStore } from '@/store/learning-store'
import { usePaliersStore, highestCompleted } from '@/store/paliers-store'
import { PALIERS } from '@/lib/learn-data/paliers'
import { ARABIC_ALPHABET } from '@/lib/arabic-alphabet'
import { useT } from '@/lib/i18n/context'

interface Level { href: string; icon: string; title: string; desc: string; progressLabel: string; progress: number }
interface Section { name: string; arabic: string; color: string; levels: Level[] }

export default function ApprendrePage() {
  const { t } = useT()
  const learnedLetters = useLearningStore((s) => s.learnedLetters)
  const bestQuizScore = useLearningStore((s) => s.bestQuizScore)

  // Deux sourates sont désormais couvertes : la progression se compte en
  // paliers validés, pas en pourcentage d'une sourate unique.
  const paliersDone = highestCompleted(usePaliersStore((s) => s.completed))
  const paliersPct = Math.round((paliersDone / PALIERS.length) * 100)

  const alphabetPct = Math.round((learnedLetters.size / ARABIC_ALPHABET.length) * 100)
  const quizPct = Math.round((bestQuizScore / 10) * 100)

  const sections: Section[] = [
    {
      name: t('apprendre.beginner'),
      arabic: 'مُبْتَدِئ',
      color: 'from-emerald-500 to-emerald-700',
      levels: [
        { href: '/apprendre/paliers', icon: '📖', title: 'Du Alif au Verset', desc: 'Lis Al-Ikhlâṣ puis Al-Fâtiḥa — 22 lettres suffisent', progress: paliersPct, progressLabel: `${paliersDone}/${PALIERS.length} paliers validés` },
        { href: '/apprendre/alphabet', icon: '🔤', title: t('apprendreLevels.alphabet.title'), desc: t('apprendreLevels.alphabet.desc'), progress: alphabetPct, progressLabel: `${learnedLetters.size}/28 ${t('apprendre.learned')}` },
        { href: '/apprendre/quiz', icon: '🎯', title: t('apprendreLevels.quiz.title'), desc: t('apprendreLevels.quiz.desc'), progress: quizPct, progressLabel: `${t('apprendre.record')} : ${bestQuizScore}/10` },
        { href: '/apprendre/harakat', icon: '✨', title: t('apprendreLevels.harakat.title'), desc: t('apprendreLevels.harakat.desc'), progress: 0, progressLabel: t('apprendre.toDiscover') },
        { href: '/apprendre/syllabes', icon: '🗣️', title: t('apprendreLevels.syllabes.title'), desc: t('apprendreLevels.syllabes.desc'), progress: 0, progressLabel: t('apprendre.toDiscover') },
        { href: '/apprendre/chiffres', icon: '🔢', title: 'Les chiffres', desc: 'Compter de 0 à 1000 avec audio', progress: 0, progressLabel: t('apprendre.toDiscover') },
        { href: '/apprendre/couleurs', icon: '🎨', title: 'Les couleurs', desc: 'Le vocabulaire des couleurs illustré', progress: 0, progressLabel: t('apprendre.toDiscover') },
      ],
    },
    {
      name: t('apprendre.intermediate'),
      arabic: 'مُتَوَسِّط',
      color: 'from-gold-500 to-gold-700',
      levels: [
        { href: '/apprendre/formes', icon: '🔗', title: t('apprendreLevels.formes.title'), desc: t('apprendreLevels.formes.desc'), progress: 0, progressLabel: t('apprendre.toDiscover') },
        { href: '/apprendre/mots', icon: '📚', title: t('apprendreLevels.mots.title'), desc: t('apprendreLevels.mots.desc'), progress: 0, progressLabel: t('apprendre.toDiscover') },
        { href: '/apprendre/phrases', icon: '💬', title: t('apprendreLevels.phrases.title'), desc: t('apprendreLevels.phrases.desc'), progress: 0, progressLabel: t('apprendre.toDiscover') },
        { href: '/apprendre/lettres-solaires', icon: '☀️', title: t('apprendreLevels.solaires.title'), desc: t('apprendreLevels.solaires.desc'), progress: 0, progressLabel: t('apprendre.toDiscover') },
        { href: '/apprendre/objets', icon: '🏠', title: 'Objets du quotidien', desc: 'Maison, cuisine, corps, famille, nature…', progress: 0, progressLabel: t('apprendre.toDiscover') },
        { href: '/apprendre/expressions', icon: '💬', title: 'Expressions & phrases', desc: 'Salutations, politesse, questions, islam', progress: 0, progressLabel: t('apprendre.toDiscover') },
      ],
    },
    {
      name: t('apprendre.advanced'),
      arabic: 'مُتَقَدِّم',
      color: 'from-primary-600 to-primary-900',
      levels: [
        { href: '/apprendre/conjugaison', icon: '📝', title: 'Règles de conjugaison', desc: 'Pronoms, passé, présent, impératif', progress: 0, progressLabel: t('apprendre.toDiscover') },
        { href: '/apprendre/vocabulaire', icon: '🕋', title: t('apprendreLevels.vocabulaire.title'), desc: t('apprendreLevels.vocabulaire.desc'), progress: 0, progressLabel: t('apprendre.toDiscover') },
        { href: '/apprendre/racines', icon: '🌳', title: t('apprendreLevels.racines.title'), desc: t('apprendreLevels.racines.desc'), progress: 0, progressLabel: t('apprendre.toDiscover') },
        { href: '/apprendre/asma-allah', icon: '✨', title: 'Les 99 Noms d\'Allah', desc: 'أَسْمَاء اللَّه الْحُسْنَى — avec signification et audio', progress: 0, progressLabel: '99 noms' },
      ],
    },
  ]

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="mb-8 text-center">
          <h1 className="mb-3 text-4xl font-bold text-primary-900 dark:text-parchment-50">{t('apprendre.title')}</h1>
          <p className="text-primary-700 dark:text-parchment-200">{t('apprendre.subtitle')}</p>
        </div>

        {sections.map((section) => (
          <section key={section.name} className="mb-10">
            <div className={`mb-4 rounded-lg bg-gradient-to-r ${section.color} px-5 py-3`}>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">{section.name}</h2>
                <p className="font-arabic text-2xl text-white/90">{section.arabic}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {section.levels.map((lvl) => (
                <Link key={lvl.href} href={lvl.href} className="group rounded-xl border border-parchment-200 bg-white/60 p-5 transition-all hover:-translate-y-1 hover:border-gold-400 hover:bg-white hover:shadow-md dark:border-primary-800 dark:bg-primary-900/50 dark:hover:border-gold-500 dark:hover:bg-primary-900">
                  <div className="mb-3 flex items-start justify-between">
                    <p className="text-3xl">{lvl.icon}</p>
                    <p className="text-xs font-semibold text-primary-600 dark:text-parchment-300">{lvl.progress}%</p>
                  </div>
                  <h3 className="mb-2 font-semibold text-primary-900 dark:text-parchment-50">{lvl.title}</h3>
                  <p className="mb-3 text-sm text-primary-700 dark:text-parchment-200">{lvl.desc}</p>
                  <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-parchment-200 dark:bg-primary-800">
                    <div className="h-full bg-primary-600 transition-all dark:bg-gold-500" style={{ width: `${lvl.progress}%` }} />
                  </div>
                  <p className="text-xs text-primary-500 dark:text-parchment-300">{lvl.progressLabel}</p>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </main>
    </>
  )
}