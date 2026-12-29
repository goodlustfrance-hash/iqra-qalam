'use client'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type SetStateAction } from 'react'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { emptyLearning, isTopic, latestLesson, mergeLearning, validLearning, type Learning } from '@/lib/learning-progress'

type Change = (data: Learning) => void
const Context = createContext({ data: emptyLearning(), change: (_: Change) => {}, topic: '', offline: false })
export const useLearning = () => useContext(Context)
const guest = 'iqra:learning:v2:guest'
function read(key: string) {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (validLearning(value)) return value
  } catch {}
  return emptyLearning()
}
function save(key: string, data: Learning) {
  try { localStorage.setItem(key, JSON.stringify(data)); return true } catch { return false }
}
function initial(key: string) {
  let data = mergeLearning(read(key),read(guest))
  try {
    const old = JSON.parse(localStorage.getItem('iqra-learning') ?? 'null')?.state
    const levels = JSON.parse(localStorage.getItem('iqra-paliers') ?? 'null')?.state
    const legacy = { ...emptyLearning(), letters:Object.fromEntries((old?.learnedLetters ?? []).map((n:number)=>[n,1])),
      best:old?.bestQuizScore ?? 0, completed:levels?.completed ?? [] }
    if (validLearning(legacy)) data = mergeLearning(legacy,data)
    if (save(key,data)) {
      localStorage.removeItem('iqra-learning')
      localStorage.removeItem('iqra-paliers')
      if (key !== guest) localStorage.removeItem(guest)
    }
  } catch {}
  return data
}

export function LearningProvider({children, home=false}: {children:ReactNode, home?:boolean}) {
  const {data,status} = useSession()
  const account = data?.user?.id
  if (status === 'loading') return null
  return <Session key={account ?? 'guest'} account={account} home={home}>{children}</Session>
}

function Session({account,home,children}:{account?:string,home:boolean,children:ReactNode}) {
  const key = account ? 'iqra:learning:v2:user:'+account : guest
  const path = usePathname()
  const topic = path.replace(/^\/apprendre\//,'')
  const current = useRef(emptyLearning())
  const [data,setData] = useState<Learning>()
  const [offline,setOffline] = useState(false)
  const schedule = useRef(()=>{})
  useEffect(()=>{
    let live=true, running=false, queued=false
    let timer: number | undefined
    current.current=initial(key)
    if (!account || (home && (latestLesson(current.current) || current.current.best ||
        current.current.completed.length || Object.keys(current.current.letters).length))) setData(current.current)
    function request() {
      return fetch('/api/learning-progress',{ method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({account,progress:current.current}),keepalive:true,signal:AbortSignal.timeout(6000) })
    }
    async function sync() {
      if (!live || !account) return
      if (running) { queued=true; return }
      running=true
      queued=false
      try {
        const res=await request()
        if (!res.ok) throw Error()
        const remote=await res.json()
        if (!live) return
        if (!validLearning(remote)) throw Error()
        current.current=mergeLearning(mergeLearning(current.current,read(key)),remote)
        save(key,current.current)
        setOffline(false)
      } catch {
        if (live) setOffline(true)
      } finally {
        running=false
        if (live) {
          setData(current.current)
          if (queued) void sync()
        }
      }
    }
    schedule.current=()=>{
      if (!account) return
      queued=true
      window.clearTimeout(timer)
      timer=window.setTimeout(sync,150)
    }
    function flush() {
      window.clearTimeout(timer)
      if (queued && account) void request().catch(()=>{})
    }
    function refresh() { if (document.hidden) flush(); else void sync() }
    function changed(event:StorageEvent) {
      if (event.key!==key) return
      current.current=mergeLearning(current.current,read(key))
      setData(current.current)
    }
    void sync()
    const interval=account ? window.setInterval(()=>{if (!document.hidden) void sync()},15000) : undefined
    window.addEventListener('storage',changed)
    window.addEventListener('online',refresh)
    window.addEventListener('pagehide',flush)
    document.addEventListener('visibilitychange',refresh)
    return ()=>{
      live=false
      flush()
      window.clearInterval(interval)
      window.removeEventListener('storage',changed)
      window.removeEventListener('online',refresh)
      window.removeEventListener('pagehide',flush)
      document.removeEventListener('visibilitychange',refresh)
    }
  },[account,key,home])

  function change(edit:Change) {
    const next=mergeLearning(current.current,read(key))
    if (isTopic(topic)) {
      const latest=next.lessons[latestLesson(next)]
      next.lessons[topic]={at:Math.max(Date.now(),(latest?.at ?? 0)+1), values:{...next.lessons[topic]?.values}}
    }
    edit(next)
    current.current=next
    save(key,next)
    setData(next)
    schedule.current()
  }
  const ready=!!data
  useEffect(()=>{
    if (!ready || !isTopic(topic)) return
    const lesson=current.current.lessons[topic]
    const position=Number(lesson?.values.position ?? 0)
    change(()=>{})
    const frame=requestAnimationFrame(()=>window.scrollTo({top:position,behavior:'instant'}))
    let timer:number | undefined
    function scroll() {
      const y=Math.max(0,Math.round(window.scrollY))
      window.clearTimeout(timer)
      timer=window.setTimeout(()=>change(next=>{next.lessons[topic].values.position=y}),200)
    }
    window.addEventListener('scroll',scroll)
    return ()=>{cancelAnimationFrame(frame);window.clearTimeout(timer);window.removeEventListener('scroll',scroll)}
  },[topic,ready])

  if (!data) return home ? <div aria-busy="true" className="mb-6 h-36 w-full max-w-2xl animate-pulse rounded-2xl bg-primary-500/10" /> : <main role="status" className="p-12 text-center">Apprendre…</main>
  return <Context.Provider value={{data,topic,change,offline}}>{children}</Context.Provider>
}

// Restore controls before mounting a lesson, including the order of random quizzes.
export function useLessonState<T>(field:string, initialValue:T | (()=>T)) {
  const {data,topic,change}=useLearning()
  const [value,setValue]=useState<T>(()=>{
    const saved=data.lessons[topic]?.values[field]
    if (saved !== undefined) return (field==='revealed' ? new Set(saved as number[]) : saved) as T
    return typeof initialValue==='function' ? (initialValue as ()=>T)() : initialValue
  })
  const ref=useRef(value)
  const active=useRef(true)
  useEffect(()=>{active.current=true;return ()=>{active.current=false}},[])
  function update(action:SetStateAction<T>) {
    if (!active.current) return
    const next=typeof action==='function' ? (action as (prev:T)=>T)(ref.current) : action
    ref.current=next
    setValue(next)
    change(d=>{d.lessons[topic].values[field]=next instanceof Set ? Array.from(next) : next})
  }
  return [value,update] as const
}
