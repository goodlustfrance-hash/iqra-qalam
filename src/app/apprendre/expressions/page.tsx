'use client'
import { VocabModule } from '@/components/VocabModule'
import { GREETINGS, COURTESY, QUESTIONS, ISLAMIC } from '@/lib/learn-data/expressions'

export default function ExpressionsPage() {
  return (
    <VocabModule
      title="Expressions et phrases — الْعِبَارَات"
      subtitle="Les phrases indispensables pour communiquer"
      categories={[
        { name: 'Salutations', arabic: 'التَّحِيَّات', items: GREETINGS },
        { name: 'Politesse', arabic: 'الْأَدَب', items: COURTESY },
        { name: 'Poser des questions', arabic: 'الْأَسْئِلَة', items: QUESTIONS },
        { name: 'Expressions islamiques', arabic: 'عِبَارَات إِسْلَامِيَّة', items: ISLAMIC },
      ]}
    />
  )
}
