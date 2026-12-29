'use client'

import { useRouter } from 'next/navigation'
import { CITADELLE_CHAPTERS } from '@/lib/citadelle-index'

export function ChapterPicker({ id }: { id: number }) {
  const router = useRouter()
  return (
    <label className="mb-5 block text-sm font-semibold">
      Choisir un chapitre
      <select className="mt-1 block w-full truncate rounded-xl border border-gold-400 bg-white p-3 dark:bg-primary-950"
        value={id} onChange={e => router.push('/citadelle/' + e.target.value)}>
        {CITADELLE_CHAPTERS.map(chapter => (
          <option key={chapter.id} value={chapter.id}>{chapter.id}. {chapter.fr}</option>
        ))}
      </select>
    </label>
  )
}
