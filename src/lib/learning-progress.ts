import { PALIERS } from './learn-data/paliers'

export const topics = ['alphabet','quiz','harakat','syllabes','chiffres','couleurs','formes','mots','phrases','lettres-solaires','objets','expressions','conjugaison','vocabulaire','racines','asma-allah']
export function isTopic(key: string) {
  return topics.includes(key) || PALIERS.some(p => key === 'paliers/' + p.id)
}
export type Lesson = { at: number, values: Record<string, unknown> }
export type Learning = {
  letters: Record<string, number> // A negative timestamp records a letter unmarked by the learner.
  completed: number[]
  best: number
  lessons: Record<string, Lesson>
}
export const emptyLearning = (): Learning => ({ letters:{}, completed:[], best:0, lessons:{} })
export function latestLesson(data: Learning) {
  return Object.keys(data.lessons).sort((a,b)=>data.lessons[b].at-data.lessons[a].at)[0]
}
const record = (v: unknown) => !!v && typeof v === 'object' && !Array.isArray(v)
const bounded = (v: unknown, max: number) => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max
function validValue(key: string, v: any) {
  switch (key) {
    case 'position': return bounded(v,1000000)
    case 'selectedIdx': return v === null || bounded(v,27)
    case 'expanded': return v === null || bounded(v,99)
    case 'category': return typeof v === 'string' && v.length < 120
    case 'revealed': return Array.isArray(v) && v.length <= 500 && v.every(i=>bounded(i,500))
    case 'showAll': case 'verifie': case 'redo': case 'done': return typeof v === 'boolean'
    case 'mode': return v === 'discover' || v === 'quiz'
    case 'current': return bounded(v,29)
    case 'score': return bounded(v,10) || (record(v) && bounded(v.correct,1e6) && bounded(v.total,1e6))
    case 'quiz': return v === null || (record(v) && typeof v.letter === 'string' && v.letter.length <= 3 && ['solar','lunar'].includes(v.correct))
    case 'glyph': return bounded(v,28)
    case 'questions': return Array.isArray(v) && v.length === 10 && v.every(q=>q && bounded(q.correct,27) &&
      Array.isArray(q.options) && q.options.length === 4 && q.options.every((n: unknown)=>bounded(n,27)) && q.options.includes(q.correct))
    default: return false
  }
}
export function validLearning(value: unknown): value is Learning {
  const v = value as Learning
  const max = Date.now()+86400000
  return record(v) && bounded(v.best,10) && Array.isArray(v.completed) &&
    v.completed.length <= PALIERS.length && v.completed.every(n=>bounded(n,PALIERS.length) && n>0) &&
    record(v.letters) && Object.entries(v.letters).every(([i,t])=>String(Number(i))===i && bounded(Number(i),27) && typeof t === 'number' && bounded(Math.abs(t),max)) &&
    record(v.lessons) && Object.entries(v.lessons).every(([key,l])=>isTopic(key) && l && bounded(l.at,max) && record(l.values) &&
      JSON.stringify(l.values).length < 5000 && Object.entries(l.values).every(([field,x])=>validValue(field,x)) &&
      (l.values.score === undefined || (['quiz','harakat'].includes(key) ? typeof l.values.score === 'number' : record(l.values.score))))
}
export function mergeLearning(a: Learning,b: Learning): Learning {
  const letters = {...a.letters}, lessons = {...a.lessons}
  for (const [id,t] of Object.entries(b.letters)) if (Math.abs(t) >= Math.abs(letters[id] ?? 0)) letters[id]=t
  for (const [id,l] of Object.entries(b.lessons)) if (!lessons[id] || l.at >= lessons[id].at) lessons[id]=l
  return {letters, completed:[...new Set([...a.completed,...b.completed])].sort((x,y)=>x-y), best:Math.max(a.best,b.best), lessons}
}
