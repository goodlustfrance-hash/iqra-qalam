'use client'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useQalamProgress } from './useQalamProgress'
import { validPhrase } from '@/lib/qalam-progress'
import { Header } from '@/components/Header'
import { CalligraphyCanvas } from '@/components/CalligraphyCanvas'
import { PlayButton } from '@/components/PlayButton'
import { ARABIC_ALPHABET as letters, getLetterForms } from '@/lib/arabic-alphabet'
import { cn } from '@/lib/utils'
import { phrases, strokes, unmarked } from './models'

const tabs = ['Lettres', 'Mots', 'Phrases', 'Création libre']
const outline = 'rounded-xl border border-primary-300 px-3 py-2 text-sm font-semibold hover:border-gold-500 disabled:opacity-40 dark:border-primary-600'
const active = 'bg-primary-700 text-white dark:bg-gold-400 dark:text-primary-950'
function Puzzle({ text, sentence, position, onProgress }: {
  text: string, sentence: boolean, position: number, onProgress: (value: number) => void
}) {
  const tokens = sentence ? text.split(' ') : Array.from(unmarked(text))
  const chosen = tokens.slice(0, position)
  const [hint, setHint] = useState(false)
  const [incorrect, setIncorrect] = useState(false)
  const order = tokens.map((_,i) => i).reverse()
  if (order.map(i => tokens[i]).join('') === tokens.join('')) order.push(order.shift()!)
  const solved = chosen.length === tokens.length
  function pick(i: number) {
    if (tokens[i] !== tokens[chosen.length]) { setIncorrect(true); return }
    onProgress(chosen.length + 1)
    setIncorrect(false)
    setHint(false)
  }
  return <div className="my-4 rounded-2xl bg-parchment-100 p-4 dark:bg-primary-950">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-sm font-semibold">{sentence ? 'Remets les mots dans l’ordre.' : 'Assemble les lettres du mot.'} Commence à droite.</h3>
      <button className="text-sm font-medium underline" onClick={() => { if (solved) { onProgress(0); setIncorrect(false) } else setHint(true) }}>{solved ? 'Rejouer' : 'Un indice'}</button>
    </div>
    <div className="my-3 min-h-16 rounded-xl border border-dashed border-primary-400 px-4 text-right font-arabic text-3xl" lang="ar" dir="rtl" aria-live="polite">
      {chosen.join(sentence ? ' ' : '')}{!solved && <span className="text-gold-600"> …</span>}
    </div>
    <div dir="rtl" className="flex flex-wrap justify-center gap-2">
      {order.map(i => <button key={i} disabled={i < chosen.length} onClick={() => pick(i)} lang="ar"
        className={cn('min-w-12 rounded-xl border bg-white px-3 font-arabic text-2xl text-primary-900 shadow-sm disabled:opacity-30',hint && i===chosen.length ? 'border-amber-600 ring-2 ring-amber-400' : 'border-parchment-300')}>{tokens[i]}</button>)}
    </div>
    <p role="status" className="mt-2 text-center text-sm font-semibold">{solved ? '★ Bien joué ! À toi de l’écrire maintenant.' : incorrect ? 'Essaie encore. Écoute le modèle ou demande un indice.' : chosen.length + ' / ' + tokens.length}</p>
  </div>
}

function Composer({ pages = {}, update }: ReturnType<typeof useQalamProgress>) {
  const draft = pages.draft?.text ?? ''
  const text = draft.trim().replace(/\s+/g,' ')
  const saved = Object.entries(pages).filter(([id,p])=>id.startsWith('f-') && p.text)
    .sort((a,b)=>b[1].at-a[1].at)
  const existing = saved.find(([,p])=>p.text === text)
  const full = saved.length >= 40 && !existing
  const selected = pages.selected?.text
  function setDraft(value: string) {
    if (value.length <= 72 && /^[ء-غف-يً-ْٰٱـ ،؟!.]*$/.test(value)) update({}, undefined, { draft: { text: value } })
  }
  function open(id: string, phrase: string) {
    update({mode:3}, undefined, { selected: { text: id }, draft: { text: phrase },
      ...(!pages[id] ? { [id]: { text: phrase } } : {}) })
  }
  function remove(id: string) {
    if (!window.confirm('Supprimer cette phrase et son tracé sur tous tes appareils ?')) return
    update({}, undefined, { [id]: { text: '' },
      ...(selected === id ? { selected: { text: '' } } : {}),
      ...(text === pages[id].text ? { draft: { text: '' } } : {}) })
  }
  return <div className="space-y-3">
    <label className="block text-sm font-semibold">Compose ta phrase en arabe ou touche les mots proposés.
      <input lang="ar" dir="rtl" value={draft} maxLength={72} onChange={e=>setDraft(e.target.value)} placeholder="اكتب هنا"
        className="mt-2 block w-full rounded-xl border border-gold-400 bg-white px-4 font-arabic text-2xl text-primary-950" />
    </label>
    <div className="flex flex-wrap gap-2" dir="rtl">
      {['أَنَا','أَكْتُبُ','أَقْرَأُ','أُحِبُّ','كِتَابًا','بِالْقَلَمِ','هَذَا','كِتَابِي','بَيْتِي','هَذِهِ','مَدْرَسَتِي','الْعَرَبِيَّةَ'].map(w =>
        <button key={w} lang="ar" disabled={(draft+' '+w).trim().length>72} className="rounded-lg bg-parchment-100 px-3 font-arabic text-xl text-primary-900 disabled:opacity-40" onClick={()=>setDraft((draft+' '+w).trim())}>{w}</button>)}
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <button className={outline} onClick={()=>setDraft(draft.trim().split(/\s+/).slice(0,-1).join(' '))}>Retirer un mot</button>
      <button className={cn(outline,active)} disabled={!validPhrase(text) || !!full} onClick={()=>open(existing?.[0] ?? 'f-' + crypto.randomUUID(),text)}>Écrire ma phrase</button>
      <button className={outline} onClick={()=>update({},undefined,{draft:{text:''},selected:{text:''}})}>Nouvelle phrase</button>
    </div>
    <p className="text-xs">Jusqu’à 32 caractères arabes, espaces compris, hors voyelles brèves. La composition libre ne vérifie pas la grammaire.</p>
    {full && <p role="status">Ton carnet est plein. Supprime une phrase pour en ajouter une nouvelle.</p>}
    {saved.length > 0 && <details className="rounded-xl border border-primary-300 p-3">
      <summary className="cursor-pointer text-sm font-semibold">Mes phrases ({saved.length})</summary>
      <div className="mt-2 max-h-56 overflow-y-auto">
        {saved.map(([id,p])=><div key={id} className="flex items-center gap-2 border-t py-1">
          <button className="flex-1 break-all px-2 text-right font-arabic text-2xl" lang="ar" dir="rtl" aria-pressed={selected===id} onClick={()=>open(id,p.text)}>{p.text}</button>
          <button className={outline} onClick={()=>remove(id)}>Supprimer</button>
        </div>)}
      </div>
    </details>}
  </div>
}

export default function QalamPage() {
  const { data, status } = useSession()
  const account = data?.user?.id
  return <><Header />{status === 'loading' ? <Loading /> : <Workshop key={account ?? 'guest'} account={account} />}</>
}

function Loading() {
  return <main role="status" className="py-12 text-center">Chargement de ta progression Qalam…</main>
}

function Workshop({ account }: { account?: string }) {
  const progress = useQalamProgress(account)
  const { stars, steps, update, status, pages } = progress
  const mode = steps.mode?.value ?? 0
  const letterIndex = steps.letter?.value ?? 0
  const phraseIndex = steps.phrase?.value ?? 0
  const selected = pages?.selected?.text ?? ''
  const custom = pages?.[selected]?.text ?? ''
  if (status === 'loading') return <Loading />
  const letter = letters[letterIndex]
  const forms = getLetterForms(letter)
  const sentence = mode === 2
  const index = sentence ? phraseIndex : letterIndex
  const count = sentence ? phrases.length : letters.length
  const [arabic, phonetic, translation] = mode === 0 ? [letter.char,letter.latinName,letter.frenchHint]
    : mode === 1 ? [letter.example.arabic,letter.example.translit,letter.example.meaning]
    : sentence ? phrases[index] : [custom,'','']
  const id = mode === 3 ? selected : mode + '-' + index
  const prompt = mode===0 ? letter.char : unmarked(arabic).replace(/[،؟!.]/g,'')
  const position = steps[id]?.value ?? 0
  const solved = position >= (sentence ? arabic.split(' ').length : prompt.length)
  function reward() {
    if (mode === 3 || stars.includes(id)) return
    update({}, id)
  }
  function setMode(n: number) {
    update({ mode: n })
  }
  function select(n: number) {
    if (index === n) return
    update({ mode, [sentence ? 'phrase' : 'letter']: n })
  }
  const writing = mode===0 || mode===3 || solved
  return <main className="mx-auto max-w-4xl px-3 py-6 sm:px-6">
      <header className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold">Qalam <span className="font-arabic text-4xl text-gold-600" lang="ar">قلم</span></h1>
          <p className="text-sm">Du premier trait à ta première phrase en arabe.</p>
          <p role="status" className="mt-1 text-xs font-medium text-primary-700 dark:text-gold-300">
            {status === 'local' ? 'Sur cet appareil · Connecte-toi pour synchroniser tes progrès.'
              : status === 'synced' ? '✓ Progression synchronisée avec ton compte'
              : status === 'pending' ? 'Synchronisation…' : 'Synchronisation en attente · Nouvel essai automatique'}
          </p>
        </div>
        <div title="Modèles réussis" className="shrink-0 rounded-full bg-gold-100 px-3 py-2 text-sm font-bold text-primary-950">★ {stars.length} / {letters.length*2+phrases.length}</div>
      </header>
      <nav className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Exercices d’écriture">
        {tabs.map((title,i)=><button key={title} aria-pressed={mode===i} className={cn(outline,mode===i && active)} onClick={()=>{if(mode!==i)setMode(i)}}>{title}</button>)}
      </nav>
      <div className="rounded-3xl border border-parchment-200 bg-white/80 p-4 shadow-sm dark:border-primary-800 dark:bg-primary-900/70 sm:p-6">
        {mode===3 ? <Composer {...progress} /> : <>
          <div className="flex items-center gap-2">
            <button aria-label="Exercice précédent" className={outline} onClick={()=>select((index+count-1)%count)}>←</button>
            <select className="min-w-0 flex-1 truncate rounded-xl bg-parchment-100 p-3 text-sm font-semibold dark:bg-primary-950" aria-label="Choisir un exercice" value={index} onChange={e=>select(Number(e.target.value))}>
              {(sentence ? phrases.map(p=>p[2]) : letters.map(l=>mode===0 ? l.latinName+' · '+l.char : l.example.meaning)).map((name,i)=>
                <option key={i} value={i}>{stars.includes(mode+'-'+i)?'★ ':''}{i+1}. {name}</option>)}
            </select>
            <button aria-label="Exercice suivant" className={outline} onClick={()=>select((index+1)%count)}>→</button>
          </div>
          {mode===0 && <details className="mt-3 text-sm">
            <summary className="cursor-pointer font-semibold">Les 28 lettres de l’alphabet</summary>
            <div dir="rtl" className="mt-3 grid grid-cols-7 gap-1 sm:grid-cols-[repeat(14,minmax(0,1fr))]">
            {letters.map((l,i)=><button key={l.char} aria-pressed={index===i} className={cn('rounded-lg font-arabic text-xl',index===i?active:'bg-parchment-50 hover:ring-1 hover:ring-gold-500 dark:bg-primary-950')} onClick={()=>select(i)}>{l.char}</button>)}
            </div>
          </details>}
        </>}
        {arabic && <div key={id}>
          <div className="my-4 flex flex-wrap items-center gap-3 rounded-2xl bg-primary-900 px-4 py-3 text-white">
            {writing && <span className="max-w-full break-words font-arabic text-4xl text-gold-200" dir="rtl" lang="ar">{arabic}</span>}
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{mode===3?'Ma phrase':mode===0?phonetic:translation}</p>
              <p className="text-sm text-parchment-100">{mode===0?translation:writing?phonetic:'Écoute puis retrouve l’ordre.'}</p>
            </div>
            <PlayButton text={mode===0?letter.arabicName:arabic} className="rounded-full bg-amber-100 p-3 !text-primary-950" />
          </div>
          {mode===0 && <details className="mb-3 text-sm">
            <summary className="cursor-pointer font-semibold">Comment lier cette lettre dans un mot ?</summary>
            <div className="mb-2 grid grid-cols-4 text-center text-xs">
              {Object.values(forms).map((form,i)=><div key={i}>{['Isolée','Début','Milieu','Fin'][i]}<div className="font-arabic text-2xl" lang="ar">{form}</div></div>)}
            </div>
            <p className="mb-4 text-sm">{letter.connectsAfter?'Cette lettre peut se lier à la suivante.':'Cette lettre ne se lie pas à la lettre qui vient à sa gauche.'} <button className="font-semibold underline" onClick={()=>setMode(1)}>Écrire « {letter.example.meaning} »</button></p>
          </details>}
          {(mode===1 || mode===2) && <Puzzle text={arabic} sentence={sentence} position={position} onProgress={n=>update({ [id]: n })} />}
          {writing && <>
            <p className="mb-3 text-sm">{mode===0?'Regarde le geste, puis suis le trait doré avec ton doigt ou ton stylet.':'Recopie les lettres liées, sans les voyelles brèves. Garde les points des lettres.'} Masque ensuite le modèle pour réessayer de mémoire.</p>
            <CalligraphyCanvas guideLetter={prompt} paths={mode===0?strokes[letter.char]:undefined} onSuccess={reward}
              ink={pages?.[id]?.ink ?? ''} onInk={ink=>update({mode},undefined,{[id]:{text:mode===3?custom:'',ink}})} />
            <p className="mt-3 text-xs opacity-80">Le repère de tracé compare la forme et la position au modèle. Il ne juge ni le style ni la grammaire.</p>
            {mode!==3 && stars.includes(id) && <button className={cn(outline,active,'mt-4 w-full')} onClick={()=>select((index+1)%count)}>★ Exercice suivant →</button>}
          </>}
        </div>}
      </div>
      <p className="mt-4 text-center text-xs">Gagne une étoile par modèle réussi. {account ? 'Tes tracés, ton brouillon et tes phrases sont enregistrés avec ta progression.' : 'Connecte-toi pour retrouver tes tracés et tes phrases sur tes autres appareils.'}</p>
    </main>
}
