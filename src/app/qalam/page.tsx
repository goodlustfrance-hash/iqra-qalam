'use client'
import { useEffect, useState } from 'react'
import { Header } from '@/components/Header'
import { CalligraphyCanvas } from '@/components/CalligraphyCanvas'
import { PlayButton } from '@/components/PlayButton'
import { ARABIC_ALPHABET as letters, getLetterForms } from '@/lib/arabic-alphabet'
import { cn } from '@/lib/utils'
import { phrases, strokes, unmarked } from './models'

const tabs = ['Lettres', 'Mots', 'Phrases', 'Création libre']
const outline = 'rounded-xl border border-primary-300 px-3 py-2 text-sm font-semibold hover:border-gold-500 disabled:opacity-40 dark:border-primary-600'
const active = 'bg-primary-700 text-white dark:bg-gold-400 dark:text-primary-950'
const storage = 'iqra:qalam:practice:v1'

function Puzzle({ text, sentence, onSolved }: { text: string, sentence: boolean, onSolved: (value: boolean) => void }) {
  const tokens = sentence ? text.split(' ') : Array.from(unmarked(text))
  const [chosen, choose] = useState<number[]>([])
  const [hint, setHint] = useState(false)
  const [incorrect, setIncorrect] = useState(false)
  const order = tokens.map((_,i) => i).reverse()
  if (order.map(i => tokens[i]).join('') === tokens.join('')) order.push(order.shift()!)
  const solved = chosen.length === tokens.length
  function pick(i: number) {
    if (tokens[i] !== tokens[chosen.length]) { setIncorrect(true); return }
    choose([...chosen,i])
    setIncorrect(false)
    setHint(false)
    if (chosen.length + 1 === tokens.length) onSolved(true)
  }
  return <div className="my-4 rounded-2xl bg-parchment-100 p-4 dark:bg-primary-950">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-sm font-semibold">{sentence ? 'Remets les mots dans l’ordre.' : 'Assemble les lettres du mot.'} Commence à droite.</h3>
      <button className="text-sm font-medium underline" onClick={() => { if (solved) { choose([]); setIncorrect(false); onSolved(false) } else setHint(true) }}>{solved ? 'Rejouer' : 'Un indice'}</button>
    </div>
    <div className="my-3 min-h-16 rounded-xl border border-dashed border-primary-400 px-4 text-right font-arabic text-3xl" lang="ar" dir="rtl" aria-live="polite">
      {chosen.map(i => tokens[i]).join(sentence ? ' ' : '')}{!solved && <span className="text-gold-600"> …</span>}
    </div>
    <div dir="rtl" className="flex flex-wrap justify-center gap-2">
      {order.map(i => <button key={i} disabled={chosen.includes(i)} onClick={() => pick(i)} lang="ar"
        className={cn('min-w-12 rounded-xl border bg-white px-3 font-arabic text-2xl text-primary-900 shadow-sm disabled:opacity-30',hint && tokens[i]===tokens[chosen.length] && !chosen.includes(i) ? 'border-amber-600 ring-2 ring-amber-400' : 'border-parchment-300')}>{tokens[i]}</button>)}
    </div>
    <p role="status" className="mt-2 text-center text-sm font-semibold">{solved ? '★ Bien joué ! À toi de l’écrire maintenant.' : incorrect ? 'Essaie encore. Écoute le modèle ou demande un indice.' : chosen.length + ' / ' + tokens.length}</p>
  </div>
}

function Composer({ onCreate }: { onCreate: (text: string) => void }) {
  const [draft, setDraft] = useState('')
  const valid = /^[ء-غف-يً-ْٰٱـ ،؟!.]+$/.test(draft.trim()) && /[ء-غف-ي]/.test(draft) && unmarked(draft.trim()).length <= 32
  return <div className="space-y-3">
    <label className="block text-sm font-semibold">Compose ta phrase en arabe ou touche les mots proposés.
      <input lang="ar" dir="rtl" value={draft} maxLength={72} onChange={e=>setDraft(e.target.value)} placeholder="اكتب هنا"
        className="mt-2 block w-full rounded-xl border border-gold-400 bg-white px-4 font-arabic text-2xl text-primary-950" />
    </label>
    <div className="flex flex-wrap gap-2" dir="rtl">
      {['أَنَا','أَكْتُبُ','أَقْرَأُ','أُحِبُّ','كِتَابًا','بِالْقَلَمِ','هَذَا','كِتَابِي','بَيْتِي','هَذِهِ','مَدْرَسَتِي','الْعَرَبِيَّةَ'].map(w =>
        <button key={w} lang="ar" className="rounded-lg bg-parchment-100 px-3 font-arabic text-xl text-primary-900" onClick={()=>setDraft((draft+' '+w).trim())}>{w}</button>)}
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <button className={outline} onClick={()=>setDraft(draft.trim().split(/\s+/).slice(0,-1).join(' '))}>Retirer un mot</button>
      <button className={cn(outline,active)} disabled={!valid} onClick={()=>onCreate(draft.trim().replace(/\s+/g,' '))}>Écrire ma phrase</button>
    </div>
    <p className="text-xs">Jusqu’à 32 caractères arabes, espaces compris, hors voyelles brèves. La composition libre ne vérifie pas la grammaire.</p>
  </div>
}

export default function QalamPage() {
  const [mode, setMode] = useState(0)
  const [letterIndex, setLetter] = useState(0)
  const [phraseIndex, setPhrase] = useState(0)
  const [custom, setCustom] = useState('')
  const [stars, setStars] = useState<string[]>([])
  const [solved, setSolved] = useState(false)
  const letter = letters[letterIndex]
  const forms = getLetterForms(letter)
  const sentence = mode === 2
  const index = sentence ? phraseIndex : letterIndex
  const count = sentence ? phrases.length : letters.length
  const [arabic, phonetic, translation] = mode === 0 ? [letter.char,letter.latinName,letter.frenchHint]
    : mode === 1 ? [letter.example.arabic,letter.example.translit,letter.example.meaning]
    : sentence ? phrases[index] : [custom,'','']
  const id = mode + '-' + index
  const prompt = mode===0 ? letter.char : unmarked(arabic).replace(/[،؟!.]/g,'')
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storage) || '[]')
      if (Array.isArray(saved)) setStars(saved.filter(item => typeof item === 'string'))
    } catch {}
  }, [])
  function reward() {
    if (mode === 3 || stars.includes(id)) return
    const saved = [...stars,id]
    setStars(saved)
    try { localStorage.setItem(storage, JSON.stringify(saved)) } catch {}
  }
  function select(n: number) {
    if (index === n) return
    if (sentence) setPhrase(n)
    else setLetter(n)
    setSolved(false)
  }
  const writing = mode===0 || mode===3 || solved
  return <>
    <Header />
    <main className="mx-auto max-w-4xl px-3 py-6 sm:px-6">
      <header className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold">Qalam <span className="font-arabic text-4xl text-gold-600" lang="ar">قلم</span></h1>
          <p className="text-sm">Du premier trait à ta première phrase en arabe.</p>
        </div>
        <div title="Modèles tracés sur cet appareil" className="shrink-0 rounded-full bg-gold-100 px-3 py-2 text-sm font-bold text-primary-950">★ {stars.length} / {letters.length*2+phrases.length}</div>
      </header>
      <nav className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Exercices d’écriture">
        {tabs.map((title,i)=><button key={title} aria-pressed={mode===i} className={cn(outline,mode===i && active)} onClick={()=>{if(mode!==i){setMode(i);setSolved(false)}}}>{title}</button>)}
      </nav>
      <div className="rounded-3xl border border-parchment-200 bg-white/80 p-4 shadow-sm dark:border-primary-800 dark:bg-primary-900/70 sm:p-6">
        {mode===3 ? <Composer onCreate={setCustom} /> : <>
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
        {arabic && <div key={id+custom}>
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
            <p className="mb-4 text-sm">{letter.connectsAfter?'Cette lettre peut se lier à la suivante.':'Cette lettre ne se lie pas à la lettre qui vient à sa gauche.'} <button className="font-semibold underline" onClick={()=>{setMode(1);setSolved(false)}}>Écrire « {letter.example.meaning} »</button></p>
          </details>}
          {(mode===1 || mode===2) && <Puzzle text={arabic} sentence={sentence} onSolved={setSolved} />}
          {writing && <>
            <p className="mb-3 text-sm">{mode===0?'Regarde le geste, puis suis le trait doré avec ton doigt ou ton stylet.':'Recopie les lettres liées, sans les voyelles brèves. Garde les points des lettres.'} Masque ensuite le modèle pour réessayer de mémoire.</p>
            <CalligraphyCanvas guideLetter={prompt} paths={mode===0?strokes[letter.char]:undefined} onSuccess={reward} />
            <p className="mt-3 text-xs opacity-80">Le repère de tracé compare la forme et la position au modèle. Il ne juge ni le style ni la grammaire.</p>
            {mode!==3 && stars.includes(id) && <button className={cn(outline,active,'mt-4 w-full')} onClick={()=>select((index+1)%count)}>★ Exercice suivant →</button>}
          </>}
        </div>}
      </div>
      <p className="mt-4 text-center text-xs">Gagne une étoile par modèle réussi. Tes étoiles sont conservées sur cet appareil.</p>
    </main>
  </>
}
