'use client'
import { useLessonState } from '@/store/LearningProvider'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { PlayButton } from '@/components/PlayButton'
import { GatedAyah } from '@/components/GatedAyah'
import { GlyphCheck } from '@/components/GlyphCheck'
import { ReadingLegend } from '@/components/ReadingLegend'
import {
  PALIERS, getPalier, acquiredGlyphs, glyphInfo, surahProgress, HARAKA_LABELS,
  getAyahByKey,
} from '@/lib/learn-data/paliers'
import { usePaliersStore, unlockedPalier } from '@/store/paliers-store'
import { cn } from '@/lib/utils'

/** Intitulé d'étape : un numéro, ce qu'on fait, et l'ordre à suivre. */
function Etape({ n, titre, consigne }: { n: number; titre: string; consigne: string }) {
  return (
    <div className="mb-3">
      <h2 className="flex items-center gap-2.5 text-lg font-semibold text-primary-900 dark:text-parchment-50">
        <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gold-500 text-sm font-bold text-primary-950">
          {n}
        </span>
        {titre}
      </h2>
      <p className="mt-1 text-sm text-primary-600 dark:text-parchment-300">{consigne}</p>
    </div>
  )
}

export default function PalierPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const palierId = Number(params.id)
  const palier = getPalier(palierId)

  const completed = usePaliersStore((s) => s.completed)
  const complete = usePaliersStore((s) => s.complete)
  const unlocked = unlockedPalier(completed)
  const isDone = completed.has(palierId)

  // Une fois le palier validé, la vérification n'est plus une condition :
  // revenir relire une leçon acquise ne doit pas obliger à refaire un test.
  const [verifie, setVerifie] = useLessonState('verifie', false)

  if (!palier) {
    return (
      <>
        <Header />
        <main className="mx-auto max-w-2xl px-6 py-16 text-center">
          <p className="text-primary-700 dark:text-parchment-200">Ce palier n&apos;existe pas.</p>
          <Link href="/apprendre/paliers" className="mt-4 inline-block text-gold-600 underline dark:text-gold-400">
            Retour aux paliers
          </Link>
        </main>
      </>
    )
  }

  // Un palier verrouillé afficherait des lettres jamais introduites : on refuse.
  if (palierId > unlocked) {
    return (
      <>
        <Header />
        <main className="mx-auto max-w-2xl px-6 py-16 text-center">
          <p className="mb-2 text-3xl">🔒</p>
          <p className="mb-1 text-primary-700 dark:text-parchment-200">
            Ce palier s&apos;ouvrira quand tu auras validé le palier {palierId - 1}.
          </p>
          <p className="mb-4 text-sm text-primary-600 dark:text-parchment-300">
            Les paliers se suivent : celui-ci suppose les lettres du précédent.
          </p>
          <Link href={`/apprendre/paliers/${unlocked}`} className="inline-block rounded-xl bg-primary-700 px-6 py-3 font-semibold text-white dark:bg-gold-500 dark:text-primary-950">
            Aller au palier {unlocked} →
          </Link>
        </main>
      </>
    )
  }

  // Ce qui est acquis PENDANT le palier inclut ses propres lettres : c'est ce
  // qui permet de voir le verset s'allumer au fil de la leçon.
  const before = acquiredGlyphs(palierId - 1)
  const after = acquiredGlyphs(palierId)
  const pctBefore = palierId === 1 ? 0 : surahProgress(palierId - 1, palier.surah)
  const pctAfter = surahProgress(palierId, palier.surah)
  const next = PALIERS.find((p) => p.id === palierId + 1)
  const peutValider = isDone || verifie

  const onValidate = () => {
    complete(palierId)
    router.push(next ? `/apprendre/paliers/${next.id}` : '/apprendre/paliers')
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <Link href="/apprendre/paliers" className="mb-5 inline-block text-sm text-primary-600 hover:text-gold-600 dark:text-parchment-300 dark:hover:text-gold-400">
          ← Tous les paliers
        </Link>

        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-600 dark:text-gold-400">
            Palier {palier.id} sur {PALIERS.length} · Sourate {palier.surahLabel}
          </p>
          <h1 className="text-3xl font-bold text-primary-900 dark:text-parchment-50">{palier.title}</h1>
          <p className="text-primary-700 dark:text-parchment-200">{palier.subtitle}</p>
          <p className="mt-3 rounded-lg bg-parchment-100 px-4 py-2.5 text-sm text-primary-700 dark:bg-primary-900 dark:text-parchment-200">
            À la fin de ce palier, tu déchiffreras{' '}
            <span className="font-semibold text-gold-700 dark:text-gold-300">{pctAfter}%</span>{' '}
            de la sourate {palier.surahLabel}
            {pctBefore > 0 && <> — contre {pctBefore}% maintenant</>}.
            Compte cinq à dix minutes.
          </p>
        </div>

        {/* 1 — Les nouveaux signes */}
        <section className="mb-9">
          <Etape
            n={1}
            titre="Découvre les lettres"
            consigne="Appuie sur 🔊 pour entendre chaque lettre dans un mot, et répète à voix haute. Observe surtout sa forme : c'est elle que tu devras reconnaître."
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {palier.glyphs.map((g) => {
              const info = glyphInfo(g)
              return (
                <div key={g} className="flex items-center gap-4 rounded-xl border border-parchment-200 bg-white/60 p-4 dark:border-primary-800 dark:bg-primary-900/50">
                  <p className="font-arabic text-5xl leading-none text-primary-900 dark:text-gold-300">{g}</p>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-primary-900 dark:text-parchment-50">{info.latinName}</p>
                    <p className="font-arabic text-lg text-primary-600 dark:text-parchment-300">{info.arabicName}</p>
                    <p className="text-xs text-primary-600 dark:text-parchment-300">{info.frenchHint}</p>
                  </div>
                  <PlayButton text={info.example?.arabic || g} size="md" />
                </div>
              )
            })}
          </div>

          {palier.harakat.length > 0 && (
            <div className="mt-3 rounded-xl border border-parchment-200 bg-white/60 p-4 dark:border-primary-800 dark:bg-primary-900/50">
              <h3 className="mb-1 text-sm font-semibold text-primary-900 dark:text-parchment-50">
                Signes de vocalisation
              </h3>
              <p className="mb-2.5 text-xs text-primary-600 dark:text-parchment-300">
                Ce ne sont pas des lettres, mais les petits signes au-dessus et
                au-dessous qui indiquent les voyelles.
              </p>
              <div className="flex flex-col gap-2">
                {palier.harakat.map((h) => {
                  const k = HARAKA_LABELS[h]
                  return (
                    <div key={h} className="flex items-center gap-3">
                      <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded border border-parchment-300 font-arabic text-2xl text-primary-800 dark:border-primary-700 dark:text-gold-300">
                        {k.sign}
                      </span>
                      <p className="text-sm text-primary-700 dark:text-parchment-200">
                        <span className="font-semibold">{k.name}</span> — {k.hint}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </section>

        {/* 2 — Le texte s'allume */}
        <section className="mb-9">
          <Etape
            n={2}
            titre="Regarde ce que ces lettres débloquent"
            consigne="Ces versets contiennent les lettres que tu viens de voir. Essaie de les déchiffrer lettre par lettre, puis écoute la récitation pour te corriger."
          />

          <ReadingLegend className="mb-3" />

          <div className="mb-3 flex items-center gap-3 rounded-lg bg-parchment-100 px-4 py-2.5 text-sm dark:bg-primary-900">
            <span className="text-primary-600 dark:text-parchment-300">Avant</span>
            <span className="font-semibold tabular-nums text-primary-500 dark:text-parchment-400">{pctBefore}%</span>
            <span className="flex-1 border-t border-dashed border-parchment-300 dark:border-primary-700" />
            <span className="text-primary-600 dark:text-parchment-300">Après ce palier</span>
            <span className="font-bold tabular-nums text-gold-600 dark:text-gold-400">{pctAfter}%</span>
          </div>

          <div className="flex flex-col gap-3">
            {palier.ayahs.map((key) => {
              const ayah = getAyahByKey(key)
              if (!ayah) return null
              return <GatedAyah key={key} ayah={ayah} acquired={after} showWords />
            })}
          </div>
        </section>

        {/* 3 — Le point à retenir */}
        <section className="mb-9">
          <Etape
            n={3}
            titre="Retiens ceci"
            consigne="La règle que ce palier t'apprend, en une phrase."
          />
          <div className="rounded-xl border-l-4 border-gold-500 bg-gold-50/60 p-4 dark:bg-gold-900/15">
            <p className="text-primary-800 dark:text-parchment-100">{palier.takeaway}</p>
          </div>
        </section>

        {/* 4 — La vérification */}
        <section className="mb-9">
          <Etape
            n={4}
            titre="Vérifie que tu les reconnais"
            consigne="Une question par lettre nouvelle. Si tu te trompes, la bonne réponse s'affiche et tu réessaies — il n'y a rien à perdre."
          />
          <GlyphCheck
            glyphs={palier.glyphs}
            passed={isDone}
            onPass={() => setVerifie(true)}
          />
        </section>

        <div className="rounded-xl border border-parchment-200 bg-white/60 p-5 dark:border-primary-800 dark:bg-primary-900/50">
          <p className="mb-3 text-sm text-primary-700 dark:text-parchment-200">
            <span className="font-semibold text-primary-900 dark:text-parchment-50">
              Valider
            </span>{' '}
            enregistre ces {palier.glyphs.length} lettres comme acquises : elles
            resteront foncées partout dans l&apos;application, et le palier suivant
            s&apos;ouvrira.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={onValidate}
              disabled={!peutValider}
              className={cn(
                'flex-1 rounded-xl px-6 py-3.5 font-semibold transition',
                !peutValider
                  ? 'cursor-not-allowed bg-parchment-200 text-primary-400 dark:bg-primary-800 dark:text-parchment-400'
                  : isDone
                    ? 'border border-parchment-300 bg-white/60 text-primary-700 hover:border-gold-400 dark:border-primary-700 dark:bg-primary-900/50 dark:text-parchment-200'
                    : 'bg-primary-700 text-white hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400'
              )}
            >
              {isDone
                ? next ? `Aller au palier ${next.id} →` : 'Revoir les paliers'
                : next ? 'Valider et continuer →' : 'Valider — sourate terminée'}
            </button>
            <Link
              href="/apprendre/paliers"
              className="rounded-xl border border-parchment-300 px-6 py-3.5 text-center font-medium text-primary-700 transition hover:border-gold-400 dark:border-primary-700 dark:text-parchment-200 dark:hover:border-gold-500"
            >
              Retour
            </Link>
          </div>

          {!peutValider && (
            <p className="mt-3 text-center text-xs text-primary-500 dark:text-parchment-400">
              Termine l&apos;étape 4 pour débloquer la validation.
            </p>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-primary-500 dark:text-parchment-400">
          Signes acquis : {after.size} sur 28
          {before.size > 0 && ` (+${after.size - before.size} à ce palier)`}
        </p>
      </main>
    </>
  )
}
