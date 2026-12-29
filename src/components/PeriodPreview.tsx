import type { Lang } from '@/lib/i18n/translations'

const wording = {
  fr: ['Nous voici au matin', 'Nous voici au soir'],
  en: ['Morning has come', 'Evening has come'],
  es: ['Ha llegado la mañana', 'Ha llegado la tarde'],
  id: ['Kami memasuki pagi', 'Kami memasuki petang'],
  zh: ['我们迎来了早晨', '我们迎来了傍晚'],
}

// Show the first changing word even when the reader starts with a shared verse.
export function PeriodPreview({ evening, lang = 'fr', action, onClick }: {
  evening: boolean, lang?: Lang, action: string, onClick: () => void
}) {
  const colors = evening
    ? 'bg-indigo-950 text-indigo-50 ring-indigo-400'
    : 'bg-amber-50 text-amber-950 ring-amber-400'
  return (
    <button type="button" onClick={onClick}
      className={`mx-auto my-3 flex w-full max-w-lg items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left ring-1 transition-colors ${colors}`}>
      <span aria-live="polite">
        <span className="block text-base font-bold">{evening ? '☾' : '☀'} {wording[lang][Number(evening)]}</span>
        <span className="text-xs underline underline-offset-4">{action} ↓</span>
      </span>
      <span className="shrink-0 text-center">
        <span className="block font-arabic text-3xl leading-relaxed" dir="rtl" lang="ar">{evening ? 'أَمْسَيْنَا' : 'أَصْبَحْنَا'}</span>
        <span lang="ar-Latn" className="text-sm font-medium">{evening ? 'Amsaynâ' : 'Aṣbaḥnâ'}</span>
      </span>
    </button>
  )
}
