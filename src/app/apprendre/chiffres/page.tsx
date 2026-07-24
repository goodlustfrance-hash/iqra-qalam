'use client'
import { VocabModule } from '@/components/VocabModule'
import { NUMBERS_0_10, NUMBERS_11_20, NUMBERS_TENS } from '@/lib/learn-data/numbers'

export default function ChiffresPage() {
  return (
    <VocabModule
      title="Les chiffres — الْأَرْقَام"
      subtitle="Apprends à compter en arabe de 0 à 1000"
      categories={[
        { name: 'De 0 à 10', arabic: '٠ – ١٠', items: NUMBERS_0_10 },
        { name: 'De 11 à 20', arabic: '١١ – ٢٠', items: NUMBERS_11_20 },
        { name: 'Les dizaines et centaines', arabic: '٣٠ – ١٠٠٠', items: NUMBERS_TENS },
      ]}
    />
  )
}
