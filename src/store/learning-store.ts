import { useLearning } from './LearningProvider'

export function learned(data: Record<string,number>) {
  return new Set(Object.keys(data).filter(k=>data[k]>0).map(Number))
}

export function useLearningStore<T>(select:(state:{
  learnedLetters:Set<number>, bestQuizScore:number, markLetterLearned:(index:number)=>void,
  unmarkLetter:(index:number)=>void, setBestQuizScore:(score:number)=>void
})=>T) {
  const {data,change}=useLearning()
  function mark(index:number,sign:number) {
    change(d=>{d.letters[index]=sign*Math.max(Date.now(),Math.abs(d.letters[index] ?? 0)+1)})
  }
  return select({
    learnedLetters:learned(data.letters), bestQuizScore:data.best,
    markLetterLearned:i=>mark(i,1), unmarkLetter:i=>mark(i,-1),
    setBestQuizScore:score=>change(d=>{d.best=Math.max(d.best,score)})
  })
}
