'use client'
import { VocabModule } from '@/components/VocabModule'
import {
  NUMBERS_0_10, NUMBERS_11_20,
  NUMBERS_21_30, NUMBERS_31_40, NUMBERS_41_50, NUMBERS_51_60,
  NUMBERS_61_70, NUMBERS_71_80, NUMBERS_81_90, NUMBERS_91_100,
  HUNDREDS,
} from '@/lib/learn-data/numbers'

export default function ChiffresPage() {
  return (
    <VocabModule
      title="Les chiffres — الْأَرْقَام"
      subtitle="Apprends à compter en arabe de 0 à 1000"
      categories={[
        { name: 'De 0 à 10', arabic: '٠ – ١٠', items: NUMBERS_0_10 },
        { name: 'De 11 à 20', arabic: '١١ – ٢٠', items: NUMBERS_11_20 },
        { name: 'De 21 à 30', arabic: '٢١ – ٣٠', items: NUMBERS_21_30 },
        { name: 'De 31 à 40', arabic: '٣١ – ٤٠', items: NUMBERS_31_40 },
        { name: 'De 41 à 50', arabic: '٤١ – ٥٠', items: NUMBERS_41_50 },
        { name: 'De 51 à 60', arabic: '٥١ – ٦٠', items: NUMBERS_51_60 },
        { name: 'De 61 à 70', arabic: '٦١ – ٧٠', items: NUMBERS_61_70 },
        { name: 'De 71 à 80', arabic: '٧١ – ٨٠', items: NUMBERS_71_80 },
        { name: 'De 81 à 90', arabic: '٨١ – ٩٠', items: NUMBERS_81_90 },
        { name: 'De 91 à 100', arabic: '٩١ – ١٠٠', items: NUMBERS_91_100 },
        { name: 'Les centaines et mille', arabic: 'الْمِئَات وَالْأَلْف', items: HUNDREDS },
      ]}
    />
  )
}
