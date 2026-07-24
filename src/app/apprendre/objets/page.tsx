'use client'
import { VocabModule } from '@/components/VocabModule'
import { HOME_OBJECTS, KITCHEN_OBJECTS, FRUITS_VEG, BODY_PARTS, FAMILY, TIME_DAYS, NATURE } from '@/lib/learn-data/objects'

export default function ObjetsPage() {
  return (
    <VocabModule
      title="Objets du quotidien — الْأَشْيَاء الْيَوْمِيَّة"
      subtitle="Le vocabulaire essentiel de la vie de tous les jours"
      categories={[
        { name: 'La maison', arabic: 'الْبَيْت', items: HOME_OBJECTS },
        { name: 'La cuisine', arabic: 'الْمَطْبَخ', items: KITCHEN_OBJECTS },
        { name: 'Fruits et légumes', arabic: 'الْفَوَاكِه وَالْخُضَار', items: FRUITS_VEG },
        { name: 'Le corps humain', arabic: 'جِسْم الْإِنْسَان', items: BODY_PARTS },
        { name: 'La famille', arabic: 'الْعَائِلَة', items: FAMILY },
        { name: 'Le temps et les jours', arabic: 'الْوَقْت وَالْأَيَّام', items: TIME_DAYS },
        { name: 'La nature', arabic: 'الطَّبِيعَة', items: NATURE },
      ]}
    />
  )
}
