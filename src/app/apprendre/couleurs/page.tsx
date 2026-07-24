'use client'
import { VocabModule } from '@/components/VocabModule'
import { COLORS } from '@/lib/learn-data/colors'

export default function CouleursPage() {
  return (
    <VocabModule
      title="Les couleurs — الْأَلْوَان"
      subtitle="Découvre les couleurs en arabe avec leurs teintes"
      items={COLORS}
    />
  )
}
