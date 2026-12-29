'use client'

import { useEffect, useRef, useState } from 'react'
import passages from '@/data/mathourat.json'
import timings from '@/data/mathourat-timings.json'
import { claimAudio, onAudioClaim, stopAudio } from '@/lib/audio'
import { useT } from '@/lib/i18n/context'
import { LANGUAGES, type Lang } from '@/lib/i18n/translations'
import { ArabicWords } from '@/components/citadelle/ArabicWords'
import { References } from './References'
import { Grading } from './Grading'
import { useDailyProgress, useResumeReading } from '@/lib/useDailyProgress'
import { nextUnfinished } from '@/lib/dailyCounters'

import { ProgressStatus } from '@/components/ProgressStatus'
import { PeriodPreview } from '@/components/PeriodPreview'

const mosque = 'https://mathurat.mosquee-creteil.fr'
const introduction = {
  fr: 'Al-Ma’thourât réunit des versets du Coran et des invocations à réciter le matin et le soir pour se souvenir d’Allah, Le remercier, demander Son pardon et chercher Sa protection.',
  en: 'Al-Ma’thourât brings together Quranic verses and prayers to recite morning and evening to remember Allah, thank Him and seek His forgiveness and protection.',
  es: 'Al-Ma’thourât reúne versículos del Corán y súplicas para recitar por la mañana y por la tarde, recordar a Alá, darle las gracias y pedir Su perdón y protección.',
  id: 'Al-Ma’thourât adalah kumpulan ayat Al-Qur’an dan doa yang dibaca pagi dan petang untuk mengingat Allah, bersyukur kepada-Nya serta memohon ampunan dan perlindungan-Nya.',
  zh: '《Al-Ma’thourât》汇集了早晚诵读的《古兰经》经文和祈祷词，帮助我们记念真主、感谢真主，并祈求他的宽恕和庇护。',
}
const labels = {
  fr: {
    free: 'Lecture libre', freeHint: 'Aucun nombre retenu pour ce moment. Cette lecture est facultative.',
    single: 'Une lecture suffit pour valider ce passage. Le récit ne fixe pas de répétition supplémentaire.',
    tracked: 'Passages avec objectif',
    morning: 'Matin', night: 'Soir', sequential: 'Mot à mot',
    stop: 'Arrêter', hint: 'Touche un mot ou sa phonétique pour l’écouter.', intention: 'Bienfait recherché',
    merit: 'Mérite rapporté', count: 'J’ai récité', done: 'Lecture terminée',
    error: 'Audio indisponible. Réessaie.', listen: 'Récitation', finish: 'Terminer',
  },
  en: {
    free: 'Free reading', freeHint: 'No count selected for this time. This reading is optional.',
    single: 'One reading marks this passage complete. The report specifies no further repetitions.',
    tracked: 'Passages with a target',
    morning: 'Morning', night: 'Evening', sequential: 'Word by word',
    stop: 'Stop', hint: 'Tap a word or its transliteration to listen.', intention: 'Intention',
    merit: 'Reported virtue', count: 'Recited', done: 'Reading complete',
    error: 'Audio unavailable. Try again.', listen: 'Recitation', finish: 'Finish',
  },
  es: {
    free: 'Lectura libre', freeHint: 'Sin cantidad fijada para este momento. La lectura es opcional.',
    single: 'Una lectura completa el pasaje. El relato no indica más repeticiones.',
    tracked: 'Pasajes con objetivo',
    morning: 'Mañana', night: 'Tarde', sequential: 'Palabra por palabra',
    stop: 'Detener', hint: 'Toca una palabra o su transcripción para escucharla.', intention: 'Beneficio buscado',
    merit: 'Mérito narrado', count: 'Recité', done: 'Lectura completa',
    error: 'Audio no disponible. Inténtalo de nuevo.', listen: 'Recitación', finish: 'Finalizar',
  },
  id: {
    free: 'Bacaan bebas', freeHint: 'Tidak ada jumlah yang ditetapkan untuk waktu ini. Bacaan ini opsional.',
    single: 'Satu bacaan menandai bagian ini selesai. Riwayat tidak menentukan pengulangan tambahan.',
    tracked: 'Bagian dengan target',
    morning: 'Pagi', night: 'Petang', sequential: 'Kata demi kata',
    stop: 'Berhenti', hint: 'Ketuk kata atau transliterasinya untuk mendengarnya.', intention: 'Tujuan doa',
    merit: 'Keutamaan dalam hadis', count: 'Sudah dibaca', done: 'Bacaan selesai',
    error: 'Audio tidak tersedia. Coba lagi.', listen: 'Bacaan', finish: 'Selesai',
  },
  zh: {
    free: '自由诵读', freeHint: '此时段未设次数，可自由选择是否诵读。',
    single: '诵读一遍即可标记完成。传述未指定额外次数。',
    tracked: '有目标的段落',
    morning: '早晨', night: '傍晚', sequential: '逐词播放',
    stop: '停止', hint: '点击阿拉伯语单词或其音译即可收听。', intention: '祈愿',
    merit: '圣训所述的功德', count: '已诵读', done: '诵读完成',
    error: '音频不可用，请重试。', listen: '诵读', finish: '完成',
  },
}

type Passage = typeof passages[number]
// Index de départ dans le recueil complet, indépendant des filtres matin et soir.
const starts = [0, 5, 8, 12, 15, 21, 24]
const chapters = {
  fr: ['Choisir un chapitre', 'Ouverture et versets du Coran', 'Les trois sourates protectrices', 'Formules du matin et du soir', 'Louange et gratitude', 'Protection et santé', 'Pardon et unicité d’Allah', 'Invocations de clôture'],
  en: ['Choose a chapter', 'Opening and Quranic verses', 'Three protective surahs', 'Morning and evening prayers', 'Praise and gratitude', 'Protection and health', 'Forgiveness and oneness of Allah', 'Closing prayers'],
  es: ['Elegir un capítulo', 'Apertura y versículos del Corán', 'Tres suras protectoras', 'Súplicas de la mañana y de la tarde', 'Alabanza y gratitud', 'Protección y salud', 'Perdón y unicidad de Alá', 'Súplicas finales'],
  id: ['Pilih bab', 'Pembukaan dan ayat Al-Qur’an', 'Tiga surah pelindung', 'Doa pagi dan petang', 'Pujian dan syukur', 'Perlindungan dan kesehatan', 'Ampunan dan tauhid', 'Doa penutup'],
  zh: ['选择章节', '开篇和古兰经经文', '三篇护佑经文', '早晚祈祷', '赞颂与感恩', '庇护与健康', '求饶与认主独一', '结束祈祷'],
}
const periodLabels = {
  fr: ['Matin et soir', 'Formule du matin', 'Formule du soir', 'Matin uniquement', 'Soir uniquement', 'Voir les formules du matin', 'Voir les formules du soir'],
  en: ['Morning and evening', 'Morning wording', 'Evening wording', 'Morning only', 'Evening only', 'Go to morning prayers', 'Go to evening prayers'],
  es: ['Mañana y tarde', 'Fórmula de la mañana', 'Fórmula de la tarde', 'Solo por la mañana', 'Solo por la tarde', 'Ver las súplicas de la mañana', 'Ver las súplicas de la tarde'],
  id: ['Pagi dan petang', 'Lafal pagi', 'Lafal petang', 'Khusus pagi', 'Khusus petang', 'Lihat doa pagi', 'Lihat doa petang'],
  zh: ['早晚通用', '晨祷词', '晚祷词', '仅限早晨', '仅限傍晚', '查看晨祷词', '查看晚祷词'],
}

// A passage with no fixed count in either period stays available for free reading.
function available(p: Passage, evening: boolean) {
  return p.repeat[evening ? 'evening' : 'morning'] !== null ||
    p.repeat[evening ? 'morning' : 'evening'] === null
}
// Chaque repère contient le début et la fin en millisecondes, puis l'index
// du mot affiché. Les reprises et les pauses suivent la piste enregistrée.
const cues: Record<string, number[][]> = timings

function currentWord(track: HTMLAudioElement, recording: string) {
  const time = track.currentTime * 1000
  return cues[recording]?.find(([start, end]) => time >= start && time < end)?.[2] ?? null
}
const outline = 'rounded-full border border-primary-300 px-3 py-2 text-sm font-semibold hover:border-gold-500 disabled:opacity-40 dark:border-primary-600'
const filled = 'rounded-full bg-primary-800 px-4 py-2 text-sm font-semibold text-white dark:bg-gold-400 dark:text-primary-950'

function Listening({ item, lang }: { item: Passage; lang: Lang }) {
  const { sequential, stop, hint, error, listen } = labels[lang]
  const full = useRef<HTMLAudioElement>(null)
  const word = useRef<HTMLAudioElement>(null)
  const alternate = useRef<HTMLAudioElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>()
  const owner = useRef(Symbol('mathourat'))
  const [isolated, setIsolated] = useState<{ index: number; playing: boolean } | null>(null)
  const [recited, setRecited] = useState<number | null>(null)
  const active = isolated?.playing ? isolated.index : recited
  const [failed, setFailed] = useState(false)
  const [trackFailed, setTrackFailed] = useState(false)
  const tokens = item.ar.split(' ')

  function cancelWords() {
    clearTimeout(timer.current)
    for (const player of [word.current, alternate.current]) {
      if (!player) continue
      player.onended = player.onerror = player.onplaying = null
      player.pause()
    }
    setIsolated(null)
  }

  useEffect(() => {
    const track = full.current
    if (!track) return
    let frame = 0
    function follow() {
      if (!track || track.paused || track.ended) return
      setRecited(currentWord(track, item.recording))
      frame = requestAnimationFrame(follow)
    }
    function clear() {
      cancelAnimationFrame(frame)
      setRecited(null)
    }
    function resume() {
      cancelAnimationFrame(frame)
      follow()
    }
    track.addEventListener('playing', resume)
    track.addEventListener('seeked', resume)
    track.addEventListener('pause', clear)
    track.addEventListener('ended', clear)
    track.addEventListener('error', clear)
    const players = [word.current, alternate.current]
    const off = onAudioClaim(id => {
      if (id === owner.current) return
      track.pause()
      cancelWords()
    })
    return () => {
      clearTimeout(timer.current)
      cancelAnimationFrame(frame)
      track.removeEventListener('playing', resume)
      track.removeEventListener('seeked', resume)
      track.removeEventListener('pause', clear)
      track.removeEventListener('ended', clear)
      track.removeEventListener('error', clear)
      off()
      track.pause()
      for (const player of players) {
        if (!player) continue
        player.onended = player.onerror = player.onplaying = null
        player.pause()
      }
    }
  }, [item.recording])

  function takeAudio() {
    stopAudio()
    claimAudio(owner.current)
    cancelWords()
  }

  function wordUrl(index: number) {
    // Les invocations ont leur propre voix masculine, sans repli vers une autre voix.
    const clip = item.words[index]
    return clip.startsWith('hamed/') ? '/mathourat/' + clip + '.mp3' : 'https://audio.qurancdn.com/wbw/' + clip + '.mp3'
  }

  function play(index: number, sequence = false) {
    // Deux éléments alternent pour charger le mot suivant pendant l'écoute.
    const [player, buffer] = index % 2 ? [alternate.current, word.current] : [word.current, alternate.current]
    if (!player) return
    full.current?.pause()
    takeAudio()
    setFailed(false)
    setRecited(null)
    setIsolated({ index, playing: false })
    player.onplaying = () => setIsolated({ index, playing: true })
    const url = wordUrl(index)
    player.onended = () => {
      if (sequence && index + 1 < tokens.length) play(index + 1, true)
      else setIsolated(null)
    }
    const fail = () => {
      if (player.onerror !== fail) return
      cancelWords()
      setFailed(true)
    }
    player.onerror = fail
    timer.current = setTimeout(fail, 15000)
    if (player.getAttribute('src') !== url || player.error) player.src = url
    else player.currentTime = 0
    player.play().then(() => {
      if (player.onerror === fail) clearTimeout(timer.current)
    }, fail)
    if (buffer && sequence && index + 1 < tokens.length) {
      buffer.src = wordUrl(index + 1)
    }
  }

  return <>
    <div className="flex flex-wrap items-center gap-2">
      <audio controls preload="none" ref={full} aria-label={listen} onPlay={takeAudio}
        onError={() => setTrackFailed(true)} onPlaying={() => setTrackFailed(false)}
        className="h-11 w-full min-w-0 sm:w-auto sm:flex-1" src={mosque + '/ressources/' + item.recording} />
      <audio ref={word} preload="auto" />
      <audio ref={alternate} preload="auto" />
      <button className={outline} onClick={() => isolated === null ? play(0, true) : cancelWords()}>
        {isolated === null ? '▶ ' + sequential : '■ ' + stop + ' · ' + (isolated.index + 1) + '/' + tokens.length}
      </button>
    </div>
    {(failed || trackFailed) && <p role="alert" className="mt-2 text-sm">{error}</p>}
    <p className="mt-3 text-xs opacity-75">{hint}</p>
    <ArabicWords
      words={tokens.map((ar, i) => ({ ar, ph: item.ph[i], after: item.ends?.includes(i + 1) ? '۝' : '' }))}
      active={active}
      loading={isolated && !isolated.playing ? isolated.index : null}
      onWord={i => play(i)}
    />
  </>
}

const names: Record<string, string> = {
  '1:1-7': 'Al-Fâtiha', '2:1-5': 'Al-Baqara', '2:255': 'Âyat al-Kursî', '2:285-286': 'Al-Baqara',
  '9:129': 'At-Tawba (…)', '112:1-4': 'Al-Ikhlâs', '113:1-5': 'Al-Falaq', '114:1-6': 'An-Nâs', '37:180-182': 'As-Sâffât',
}

export default function Reader() {
  const { lang, setLang, t } = useT()
  const progress = useDailyProgress('mathourat', true)
  const { values: counts, update, ready, syncStatus } = progress
  const evening = !!counts.evening
  const position = evening ? 'eveningIndex' : 'morningIndex'
  // Retain the original passage IDs in saved progress when filtering the list.
  const visible = passages.map((_, i) => i).filter(i => available(passages[i], evening))
  const index = visible.includes(counts[position]) ? counts[position] : visible[0]
  const cursor = visible.indexOf(index)
  const chapter = starts.filter(start => start <= index).length - 1
  const firstVariant = passages.findIndex(p => p.evening)
  const namesByPeriod = periodLabels[lang]
  const { morning, night, intention, merit, count, done, finish } = labels[lang]
  const base = passages[index]
  const item = evening && base.evening ? { ...base, ...base.evening } : base
  const period = evening ? 'evening' : 'morning'
  const key = (i: number) => period + i
  const target = base.repeat[period]
  const { free, freeHint, single, tracked } = labels[lang]
  const current = counts[key(index)] || 0
  const reached = target !== null && current >= target
  const targets = passages.filter(p => p.repeat[period] !== null).length
  const complete = (i: number) => {
    const goal = passages[i].repeat[period]
    return goal !== null && (counts[key(i)] || 0) >= goal
  }
  const completed = passages.filter((_, i) => complete(i)).length
  const next = passages.findIndex((p, i) => p.repeat[period] !== null && !complete(i))
  useResumeReading(progress, next < 0 ? 'period-complete' : 'passage', next < 0 ? undefined : next)
  const last = cursor === visible.length - 1

  function switchPeriod(toEvening: boolean) {
    if (evening === toEvening) return
    if (base.evening) update(toEvening ? 'eveningIndex' : 'morningIndex', index)
    update('evening', Number(toEvening))
  }

  function go(i: number) {
    update(position, i)
    window.scrollTo(0, 0)
  }

  function countRecitation() {
    const values = update(key(index), target ?? 1000000, true)
    if (!values || target === null || values[key(index)] < target) return
    const following = nextUnfinished(passages, index, (p, i) => {
      const goal = p.repeat[period]
      return goal !== null && (values[key(i)] ?? 0) < goal
    })
    if (following >= 0) update(position, following)
    claimAudio(null)
    requestAnimationFrame(() => {
      const destination = document.getElementById(following < 0 ? 'period-complete' : 'passage')
      destination?.focus({ preventScroll: true })
      destination?.scrollIntoView({ block: 'start', behavior: 'instant' })
    })
  }

  return <main className="mx-auto max-w-3xl px-3 py-6 sm:px-6">
    <div className="mb-5 text-center">
      <p className="font-arabic text-4xl text-gold-700 dark:text-gold-300" lang="ar" dir="rtl">الْمَأْثُورَاتُ</p>
      <h1 className="mt-1 text-2xl font-bold">Al-Ma’thourât</h1>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed" lang={lang}>{introduction[lang]}</p>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {[morning, night].map((label, i) => <button key={i} aria-pressed={evening === !!i}
          disabled={!ready} onClick={() => switchPeriod(!!i)} className={evening === !!i ? filled : outline}>
          {i ? '☾ ' : '☀ '}{label}
        </button>)}
        <select className={outline + ' bg-parchment-50 dark:bg-primary-900'} aria-label={t('common.language')} value={lang} onChange={e => setLang(e.target.value as Lang)}>
          {Object.entries(LANGUAGES).map(([l, value]) => <option value={l} key={l}>{value.label}</option>)}
        </select>
      </div>
      <label className="mx-auto mt-4 block max-w-lg text-left text-sm font-semibold">
        {chapters[lang][0]}
        <select className="mt-1 block w-full truncate rounded-xl border border-gold-400 bg-white p-3 dark:bg-primary-950"
          disabled={!ready} value={chapter} onChange={event => {
            update(position, starts[Number(event.target.value)])
            document.getElementById('passage')?.scrollIntoView({ block: 'start' })
          }}>
          {starts.map((start, i) => <option value={i} key={start}>
            {i + 1}. {chapters[lang][i + 1]} ({visible.filter(n => n >= start && n < (starts[i + 1] ?? passages.length)).length})
          </option>)}
        </select>
      </label>
      <PeriodPreview evening={evening} lang={lang} action={namesByPeriod[evening ? 6 : 5]}
        onClick={() => {
          update(position, firstVariant)
          document.getElementById('passage')?.scrollIntoView({ block: 'start' })
        }} />
    </div>
    {next < 0 && <p id="period-complete" tabIndex={-1} className="mb-4 scroll-mt-24 rounded-xl bg-emerald-100 p-4 text-center font-semibold text-emerald-950">
      ✓ {evening ? night : morning} · {done} · {completed}/{targets}
    </p>}
    <article id="passage" tabIndex={-1} className="scroll-mt-24 rounded-3xl border border-parchment-200 bg-white/80 p-4 dark:border-primary-800 dark:bg-primary-900/60 sm:p-6">
      <p aria-live="polite" className="mb-2 text-center text-sm font-semibold text-primary-700 dark:text-gold-300">
        {evening ? '☾ ' + night : '☀ ' + morning} · {base.evening ? namesByPeriod[evening ? 2 : 1]
          : available(base, !evening) ? namesByPeriod[0] : namesByPeriod[evening ? 4 : 3]}
      </p>
      <select aria-label="Al-Ma’thourât" disabled={!ready} value={index} onChange={e => go(Number(e.target.value))}
        className="mb-2 w-full truncate rounded-xl bg-parchment-100 p-3 font-semibold dark:bg-primary-950">
        {passages.map((p, i) => available(p, evening) && <option key={i} value={i}>
          {complete(i) ? '✓ ' : ''}{i + 1}. {p.evening || !available(p, !evening) ? (evening ? '☾ ' : '☀ ') : ''}{p.repeat[period] === null ? free : p.repeat[period] + ' ×'} · {p.ref ? names[p.ref] + ' · ' + p.ref : (evening && p.evening || p).ph.slice(0, 5).join(' ') + '…'}
        </option>)}
      </select>
      <div className="mb-4 flex items-center gap-3 text-sm">
        <span>{cursor + 1} / {visible.length}</span>
        <progress className="h-1.5 min-w-0 flex-1 accent-gold-500" value={cursor + 1} max={visible.length} />
        <strong className="shrink-0 rounded-full bg-gold-100 px-3 py-1 text-primary-950">{target === null ? free : target + ' ×'}</strong>
      </div>
      {(target === null || target === 1) && <p className="mb-3 text-sm">{target === null ? freeHint : single}</p>}
      <Listening key={key(index)} item={item} lang={lang} />
      <p lang={lang} className="my-4 rounded-xl bg-parchment-50 p-4 leading-relaxed dark:bg-primary-950/60">{item[lang]}</p>
      <h2 className="font-bold">{item.source ? merit : intention}</h2>
      <p className="mt-1 text-sm leading-relaxed">{item.benefit[lang]}</p>
      <Grading recording={base.recording} lang={lang} verse={!!base.ref} />
      <References passage={base} lang={lang} />
    </article>
    <nav className="fixed inset-x-2 bottom-2 z-10 mx-auto flex max-w-2xl items-center justify-between gap-1 rounded-2xl border border-parchment-200 bg-white p-2 shadow-lg dark:border-primary-700 dark:bg-primary-900">
      <button className={outline} disabled={!cursor} aria-label={t('common.previous')} onClick={() => go(visible[cursor - 1])}>←</button>
      <button className={filled} disabled={!ready || reached} onClick={countRecitation}>
        {reached ? '✓ ' : '+ '}{count} · {target === null ? current : current + '/' + target}
      </button>
      <button className={outline} disabled={!ready} aria-label={t('common.restart')} onClick={() => update(key(index), 0)}>↺</button>
      <button className={outline} aria-label={last ? finish : t('common.next')} disabled={!ready || (last && (next < 0 || next === index))} onClick={() => go(last ? next : visible[cursor + 1])}>→</button>
    </nav>
    <div className="mt-4 pb-20 text-center text-sm" role="status">{tracked} · {completed} / {targets}{next < 0 && ' ✓ ' + done}
      <ProgressStatus lang={lang} status={syncStatus} />
    </div>
  </main>
}

