'use client'

import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { claimAudio, onAudioClaim, stopAudio } from '@/lib/audio'
import type { CitadelleDua } from '@/lib/citadelle'
import { cn } from '@/lib/utils'
import { ArabicWords } from './ArabicWords'
import { DegreeBadge } from './DegreeBadge'
import { WordAudio } from './WordAudio'
import { useDailyProgress, useResumeReading } from '@/lib/useDailyProgress'
import { nextUnfinished, type Values } from '@/lib/dailyCounters'
import { ProgressStatus } from '@/components/ProgressStatus'
import { PeriodPreview } from '@/components/PeriodPreview'

type Mode = 'chapter' | 'dua' | 'sequence' | 'word'
interface Playback {
  mode: Mode
  index: number
  word: number | null
  status: 'loading' | 'playing' | 'paused'
}

const primary = 'rounded-full bg-primary-700 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-800 dark:bg-gold-400 dark:text-primary-950 dark:hover:bg-gold-300'
const secondary = 'rounded-full border border-primary-300 px-3 py-2 text-sm font-semibold hover:border-gold-500 dark:border-primary-600'

function Grading({ grading }: { grading: CitadelleDua['grading'] }) {
  const { degree, scope, authority, label, url, note, other, opinions } = grading
  const link = 'font-medium underline underline-offset-2'
  return (
    <div className="mt-4 rounded-xl bg-parchment-100/80 p-3 text-sm leading-relaxed dark:bg-primary-950/60">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-semibold">{scope ?? 'Degré du récit'}</h3>
        <DegreeBadge tone={degree === 'Faible' ? 'red' : degree.startsWith('Bon') || degree === 'Chaîne bonne' ? 'blue' : 'green'}>
          {degree}
        </DegreeBadge>
      </div>
      <p className="mt-1">
        {authority ? `Selon ${authority} · ` : 'Sahîh · '}
        <a className={link} href={url}>{label}</a>
      </p>
      {note && <p className="mt-1">{note}</p>}
      {other && <p className="mt-1"><strong>Autre avis</strong> · {other}</p>}
      {opinions && opinions.length > 0 && (
        <details className="mt-2">
          <summary className="cursor-pointer py-1 font-semibold">Avis des savants</summary>
          <dl className="divide-y divide-primary-500/20">
            {opinions.map(({ name, grade }) => (
              <div key={name} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <dt>{name}</dt>
                <dd><DegreeBadge tone={/faible/i.test(grade) ? 'red' : /authentique/i.test(grade) ? 'green' : 'blue'}>{grade}</DegreeBadge></dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </div>
  )
}

type Period = 'morning' | 'evening'

function unfinished(dua: CitadelleDua, selected: Period, values: Values) {
  const group = dua.plan.period === 'both' ? selected : dua.plan.period ?? 'session'
  const prefix = dua.id + '-' + group
  const short = values[prefix + '-short'] === 1
  return dua.plan.steps.some(([, count], index) => {
    if (count === null) return false
    const target = short ? 1 : count
    return (values[`${prefix}-${index}-${target}`] ?? 0) < target
  })
}

const Repetitions = memo(function Repetitions({ dua, selected, values, update, ready, advance }:
  { dua: CitadelleDua, selected: Period, advance: (dua: CitadelleDua, values: Values) => void } & ReturnType<typeof useDailyProgress>) {
  const { steps, note, period, source } = dua.plan
  const group = period === 'both' ? selected : period ?? 'session'
  const variant = `${dua.id}-${group}-short`
  const short = values[variant] === 1
  const moment = group === 'morning' ? 'Matin' : group === 'evening' ? 'Soir' : group === 'day' ? 'Par jour' : ''
  if ((period === 'morning' || period === 'evening') && period !== selected) {
    return <p className="mt-3 text-sm">{moment} uniquement · Aucun objectif pour cette période.</p>
  }
  return (
    <section aria-label={`Répétitions de la fiche ${dua.id}`} className="mt-3 space-y-2 rounded-xl border border-gold-400/50 p-3 text-sm">
      {moment && <h3 className="font-semibold">{moment}</h3>}
      {dua.id === 92 && (
        <label className="flex items-center gap-2">
          <input type="checkbox" disabled={!ready} checked={short} onChange={e => update(variant, Number(e.target.checked))} />
          Choisir la variante en une seule récitation
        </label>
      )}
      {steps.map(([label, count], index) => {
        const target = short ? 1 : count
        const key = `${dua.id}-${group}-${index}-${target}`
        const value = values[key] ?? 0
        const done = target !== null && value >= target
        return (
          <div key={key} className="flex flex-wrap items-center gap-2">
            <span className="min-w-24 flex-1 font-medium">{label}</span>
            <button type="button" disabled={!ready || done}
              className="min-h-10 min-w-24 rounded-full bg-primary-700 px-3 font-semibold tabular-nums text-white disabled:bg-emerald-700 dark:bg-gold-400 dark:text-primary-950 dark:disabled:bg-emerald-300"
              aria-label={`${label} · ${done ? 'Terminé' : 'Ajouter une répétition'} · ${value}${target ? ' sur ' + target : ''}`}
              onClick={() => {
                const latest = update(key, target ?? 1000000, true)
                if (latest && target !== null && !unfinished(dua, selected, latest)) advance(dua, latest)
              }}>
              <span aria-live="polite">{done ? '✓' : '+'} {value}{target && ` / ${target}`}</span>
            </button>
            <button type="button" className="h-10 w-10 rounded-full border border-primary-300 text-lg disabled:opacity-40"
              aria-label={`Remettre à zéro · ${label}`} disabled={!value}
              onClick={() => update(key, 0)}>↺</button>
          </div>
        )
      })}
      {note && <p className="leading-relaxed">{note}{' '}
        {source && <a className="underline underline-offset-2" href={source[1]}>{source[0]}</a>}
      </p>}
    </section>
  )
})

const Translation = memo(function Translation({ dua }: { dua: CitadelleDua }) {
  const { text, source } = dua.benefit
  const [book, number] = source?.split(':') ?? []
  const collections: Record<string, string> = { bukhari: 'Al-Bukhârî', muslim: 'Muslim', tirmidhi: 'At-Tirmidhî' }
  return (
    <>
      <p className="mt-3 rounded-lg border border-parchment-200 bg-parchment-50 p-3 text-sm leading-relaxed text-primary-800 dark:border-primary-800 dark:bg-primary-950/50 dark:text-parchment-100">{dua.fr}</p>
      <div className="mt-4 border-l-2 border-gold-500 pl-3">
        <h2 className="font-bold">{source ? 'Mérite rapporté' : 'Bienfait recherché'}</h2>
        <p className="mt-1 text-sm leading-relaxed">
          {text}{' '}
          {source && (
            <a className="font-medium underline underline-offset-2" href={'https://sunnah.com/' + source}>
              {collections[book]} n° {number}
            </a>
          )}
        </p>
      </div>
      <Grading grading={dua.grading} />
      <div className="mt-4 border-t border-parchment-200 pt-3 text-sm leading-relaxed dark:border-primary-700">
        <h3 className="font-semibold">Sources du texte</h3>
        <p>{dua.reference}</p>
        <a className="font-medium underline underline-offset-2" href={`https://sunnah.com/hisn:${dua.id}`}>
          Hisn al-Muslim n° {dua.id}
        </a>
      </div>
    </>
  )
})

export function RecitationPlayer({ duas: all }: { duas: CitadelleDua[] }) {
  const timed = all.some(dua => dua.plan.period === 'both')
  const progressToday = useDailyProgress('citadelle:' + all[0].id, timed)
  const selected: Period = progressToday.values.evening ? 'evening' : 'morning'
  const duas = useMemo(() => all
    .filter(({ plan }) => plan.period !== (selected === 'evening' ? 'morning' : 'evening'))
    .map(dua => selected === 'evening' && dua.evening ? { ...dua, ...dua.evening } : dua),
  [all, selected])
  const next = timed && duas.find(dua => dua.plan.period !== 'day' && unfinished(dua, selected, progressToday.values))
  useResumeReading(progressToday, !timed ? undefined : next ? 'dua-' + next.id : 'period-complete')
  const owner = useRef(Symbol('citadelle'))
  const [player] = useState(() => new WordAudio())
  const audio = useRef<HTMLAudioElement>(null)
  const progress = useRef<HTMLInputElement>(null)
  const [playback, setPlayback] = useState<Playback | null>(null)
  const [error, setError] = useState<number | null>(null)
  const frame = useRef(0)

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current)
    const track = audio.current
    if (track) {
      track.onplaying = track.onended = track.onerror = track.onpause = null
      track.pause()
    }
    player.stop()
    setPlayback(null)
  }, [player])

  const advance = useCallback((current: CitadelleDua, values: Values) => {
    const following = nextUnfinished(duas, duas.indexOf(current), dua =>
      (!timed || dua.plan.period !== 'day' || current.plan.period === 'day') && unfinished(dua, selected, values))
    if (following < 0 && !timed) return
    stop()
    requestAnimationFrame(() => {
      const destination = document.getElementById(following < 0 ? 'period-complete' : 'dua-' + duas[following].id)
      destination?.focus({ preventScroll: true })
      destination?.scrollIntoView({ block: 'start', behavior: 'instant' })
    })
  }, [duas, selected, stop, timed])

  useEffect(() => {
    stop()
    setError(null)
  }, [selected, stop])

  useEffect(() => {
    const off = onAudioClaim(id => {
      if (id !== owner.current) stop()
    })
    const track = audio.current
    return () => {
      off()
      cancelAnimationFrame(frame.current)
      if (track) {
        track.onplaying = track.onended = track.onerror = track.onpause = null
        track.pause()
      }
      player.dispose()
    }
  }, [player, stop])

  const begin = useCallback(() => {
    stop()
    stopAudio()
    claimAudio(owner.current)
    setError(null)
  }, [stop])

  const listen = useCallback((index: number, start = 0, sequence = false) => {
    begin()
    const mode = sequence ? 'sequence' : 'word'
    setPlayback({ mode, index, word: start, status: 'loading' })
    void player.play(duas[index].words, start, sequence,
      word => setPlayback({ mode, index, word, status: 'playing' }),
      failed => {
        if (failed) setError(index)
        setPlayback(null)
      })
  }, [begin, duas, player])

  // Les autres invocations du chapitre restent inchangées à chaque mot lu.
  const selectWord = useMemo(() => duas.map((_, index) =>
    (word: number) => listen(index, word)), [duas, listen])

  function recite(index: number, mode: 'chapter' | 'dua') {
    const track = audio.current
    if (!track) return
    begin()
    const dua = duas[index]
    const current = { mode, index, word: null }
    setPlayback({ ...current, status: 'loading' })
    let previous: number | null = null

    function follow() {
      if (!track || track.paused || track.ended) return
      if (progress.current && track.duration) progress.current.valueAsNumber = track.currentTime / track.duration * 1000
      const time = track.currentTime * 1000
      const word = dua.cues.find(([from, to]) => from <= time && time < to)?.[2] ?? null
      if (word !== previous) {
        previous = word
        setPlayback({ ...current, status: 'playing', word })
      }
      frame.current = requestAnimationFrame(follow)
    }

    track.onplaying = () => {
      previous = null
      setPlayback({ ...current, status: 'playing' })
      cancelAnimationFrame(frame.current)
      follow()
    }
    track.onpause = () => {
      cancelAnimationFrame(frame.current)
      if (!track.ended && track.paused) setPlayback({ ...current, status: 'paused' })
    }
    track.onended = () => {
      if (mode === 'chapter' && index + 1 < duas.length) recite(index + 1, mode)
      else stop()
    }
    const fail = () => {
      if (track.onerror !== fail) return
      stop()
      setError(index)
    }
    track.onerror = fail
    track.src = dua.audio
    void track.play().catch(fail)
  }

  function toggle() {
    const track = audio.current
    if (!track || !playback) return
    if (playback.mode === 'sequence' || playback.mode === 'word' || playback.status === 'loading') {
      stop()
    } else if (track.paused) {
      const fail = track.onerror
      void track.play().catch(() => {
        if (fail === track.onerror) {
          stop()
          setError(playback.index)
        }
      })
    } else {
      track.pause()
    }
  }

  const command = playback?.status === 'paused' ? '▶ Reprendre'
    : playback?.status === 'loading' || playback?.mode === 'sequence' || playback?.mode === 'word'
      ? '■ Arrêter' : 'Ⅱ Pause'

  return (
    <>
      <audio ref={audio} preload="none" />
      <div className="mb-5 text-center text-sm">
        {timed && (
          <div role="group" aria-label="Moment de récitation" className="mb-3 flex flex-wrap justify-center gap-2">
            {(['morning', 'evening'] as const).map(period => (
              <button key={period} type="button" aria-pressed={selected === period}
                disabled={!progressToday.ready} className={selected === period ? primary : secondary} onClick={() => progressToday.update('evening', Number(period === 'evening'))}>
                {period === 'morning' ? '☀ Matin' : '☾ Soir'}
              </button>
            ))}
          </div>
        )}
        {timed && <PeriodPreview evening={selected === 'evening'}
          action={selected === 'morning' ? 'Voir la première formule du matin' : 'Voir la première formule du soir'}
          onClick={() => document.getElementById('dua-77')?.scrollIntoView({ block: 'start' })} />}
        {duas.length > 1 && (
          <button disabled={timed && !progressToday.ready} className={cn(primary, 'mb-3')} onClick={() => playback?.mode === 'chapter' ? toggle() : recite(0, 'chapter')}>
            {playback?.mode === 'chapter' ? command : timed ? (selected === 'morning' ? '▶ Écouter les invocations du matin' : '▶ Écouter les invocations du soir') : '▶ Écouter tout le chapitre'}
          </button>
        )}
        <p>Appuie sur + pour compter. Le repère 1 indique une lecture simple. Sans nombre précisé dans le récit, le compteur reste libre.</p>
        <ProgressStatus status={progressToday.syncStatus} />
        {timed && !next && <p id="period-complete" tabIndex={-1} className="mt-4 scroll-mt-24 rounded-xl bg-emerald-100 p-4 font-semibold text-emerald-950">
          ✓ Lecture du {selected === 'morning' ? 'matin' : 'soir'} terminée
        </p>}
      </div>
      <ol className="space-y-5">
        {duas.map((dua, index) => {
          const current = playback?.index === index ? playback : null
          const recording = current?.mode === 'dua' || current?.mode === 'chapter'
          return (
            <li key={dua.id} id={`dua-${dua.id}`} tabIndex={-1} className="scroll-mt-24 rounded-2xl border border-parchment-200 bg-white/70 p-4 dark:border-primary-800 dark:bg-primary-900/60 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="rounded-full bg-gold-500 px-2 py-1 text-xs font-bold text-primary-950">
                  {duas.length > 1 ? `${index + 1} / ${duas.length}` : dua.id}
                </span>
                {timed && <span className="text-center text-xs font-semibold text-primary-700 dark:text-gold-300">
                  {dua.evening ? (selected === 'morning' ? '☀ Formule du matin' : '☾ Formule du soir')
                    : dua.plan.period === 'day' ? 'Sur la journée' : dua.plan.period === 'both' ? 'Matin et soir'
                    : selected === 'morning' ? '☀ Matin uniquement' : '☾ Soir uniquement'}
                </span>}
                {duas.length > 1 && <span className="text-xs font-medium">Hisn al-Muslim n° {dua.id}</span>}
              </div>
              <div className="flex flex-wrap gap-2">
                <button className={primary} onClick={() => recording ? toggle() : recite(index, 'dua')}>
                  {recording ? command : '▶ Écouter la récitation'}
                </button>
                <button className={secondary} onClick={() => current?.mode === 'sequence' ? stop() : listen(index, 0, true)}>
                  {current?.mode === 'sequence' ? '■ Arrêter' : '▶ Mot à mot'}
                </button>
              </div>
              {error === index && <p role="alert" className="mt-2 text-sm">Audio indisponible. Réessaie ou choisis l’autre mode d’écoute.</p>}
              <ArabicWords
                words={dua.words}
                active={current?.status === 'playing' ? current.word : null}
                loading={current?.status === 'loading' ? current.word : null}
                onWord={selectWord[index]}
              />
              <Repetitions dua={dua} selected={selected} advance={advance} {...progressToday} />
              <Translation dua={dua} />
            </li>
          )
        })}
      </ol>
      {playback && playback.mode !== 'word' && (
        <div className="fixed inset-x-2 bottom-2 z-30 mx-auto flex max-w-xl flex-wrap items-center justify-between gap-2 rounded-2xl border border-parchment-200 bg-white p-2 shadow-lg dark:border-primary-700 dark:bg-primary-900">
          {playback.mode !== 'sequence' && (
            <input
              ref={progress} key={playback.index} type="range" min={0} max={1000} defaultValue={0}
              aria-label="Position dans la récitation" className="h-2 w-full cursor-pointer accent-gold-500"
              onChange={event => {
                const track = audio.current
                if (track?.duration) track.currentTime = event.target.valueAsNumber / 1000 * track.duration
              }}
            />
          )}
          <span className="pl-2 text-sm">
            {playback.status === 'loading' ? 'Chargement…' : playback.mode === 'sequence'
              ? `Mot ${(playback.word ?? 0) + 1} / ${duas[playback.index]?.words.length ?? 0}`
              : `Invocation ${playback.index + 1} / ${duas.length}`}
          </span>
          <button className={cn(primary, 'ml-auto')} onClick={toggle}>{command}</button>
          {playback.mode !== 'sequence' && playback.status !== 'loading' &&
            <button className={secondary} aria-label="Arrêter la récitation" onClick={stop}>■</button>}
        </div>
      )}
    </>
  )
}
