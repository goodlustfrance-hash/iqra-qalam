'use client'
import Link from 'next/link'
import { useT } from '@/lib/i18n/context'
import { LearningProvider,useLearning } from '@/store/LearningProvider'
import { learned } from '@/store/learning-store'
import { highestCompleted,unlockedPalier } from '@/store/paliers-store'
import { latestLesson } from '@/lib/learning-progress'
import { PALIERS } from '@/lib/learn-data/paliers'
import { ARABIC_ALPHABET } from '@/lib/arabic-alphabet'
import type { Lang } from '@/lib/i18n/translations'

const labels = {
  fr:['Paliers','Lettres','Record quiz','Commencer','Reprendre','Palier','Chiffres','Couleurs','Objets','Expressions','Conjugaison','99 Noms','Progression locale'],
  en:['Levels','Letters','Best quiz','Start','Resume','Level','Numbers','Colors','Objects','Expressions','Conjugation','99 Names','Local progress'],
  es:['Niveles','Letras','Récord','Empezar','Continuar','Nivel','Números','Colores','Objetos','Expresiones','Conjugación','99 nombres','Progreso local'],
  id:['Tahap','Huruf','Kuis terbaik','Mulai','Lanjutkan','Tahap','Angka','Warna','Benda','Ungkapan','Konjugasi','99 Nama','Progres lokal'],
  zh:['关卡','字母','最佳成绩','开始','继续','关卡','数字','颜色','物品','表达','变位','99尊名','本地进度'],
}

export function HomeLearning({lang}:{lang:Lang}) {
  return <LearningProvider home><Card lang={lang}/></LearningProvider>
}

function Card({lang}:{lang:Lang}) {
  const {data,offline}=useLearning()
  const {t}=useT()
  const l=labels[lang]
  const completed=new Set(data.completed)
  const letters=learned(data.letters)
  const metrics=[[highestCompleted(completed),PALIERS.length],[letters.size,ARABIC_ALPHABET.length],[data.best,10]]
  const last=latestLesson(data)
  const next=unlockedPalier(completed)
  let topic=last || (completed.size ? 'paliers/'+next : letters.size ? 'alphabet' : data.best ? 'quiz' : '')
  if (topic.startsWith('paliers/') && Number(topic.split('/')[1])>next) topic='paliers/'+next
  const state=data.lessons[topic]?.values
  const names:Record<string,string>={chiffres:l[6],couleurs:l[7],objets:l[8],expressions:l[9],conjugaison:l[10],'asma-allah':l[11]}
  let title=topic.startsWith('paliers/') ? l[5]+' '+topic.split('/')[1] : topic ?
    names[topic] ?? t('apprendreLevels.'+(topic==='lettres-solaires'?'solaires':topic)+'.title') : t('apprendre.subtitle')
  if ((topic==='alphabet'||topic==='formes') && typeof state?.selectedIdx==='number') title+=' · '+ARABIC_ALPHABET[state.selectedIdx].char
  if (topic==='quiz'||topic==='harakat') title+=state?.done ? ' · '+state.score+'/10' : ' · '+t('quiz.question')+' '+(Number(state?.current ?? 0)+1)+'/10'
  return <Link href={topic ? '/apprendre/'+topic : '/apprendre'} className="group mb-6 block w-full max-w-2xl rounded-2xl border border-primary-300 bg-white/80 p-5 text-left text-primary-900 shadow-sm transition hover:shadow-md focus-visible:ring-2 focus-visible:ring-gold-500 dark:border-primary-600 dark:bg-primary-900 dark:text-parchment-50">
    <h2 className="text-xl font-bold">{t('nav.apprendre')} <span className="ml-1 font-arabic text-2xl text-gold-700 dark:text-gold-300" lang="ar">تعلّم</span></h2>
    <div className="my-3 grid grid-cols-3 gap-3">
      {metrics.map(([done,total],i)=><div key={i} className="text-xs font-semibold">
        <div className="flex flex-wrap justify-between gap-x-1"><span>{l[i]}</span><span>{done}/{total}</span></div>
        <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-parchment-200 dark:bg-primary-700">
          <div className="h-full bg-emerald-700 dark:bg-gold-400" style={{width:100*done/total+'%'}} />
        </div>
      </div>)}
    </div>
    <div className="flex items-center justify-between gap-2 border-t border-primary-300/40 pt-3 text-sm">
      <span>{title}</span><span className="shrink-0 font-bold group-hover:underline">{topic ? l[4] : l[3]} →</span>
    </div>
    {offline && <p className="text-xs">{l[12]}</p>}
  </Link>
}
