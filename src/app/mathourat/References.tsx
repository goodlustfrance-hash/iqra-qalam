import type { Lang } from '@/lib/i18n/translations'

const labels = {
  fr: ['Sources du texte', 'Coran', 'extrait', 'formulation proche'],
  en: ['Text sources', 'Quran', 'excerpt', 'similar wording'],
  es: ['Fuentes del texto', 'Corán', 'fragmento', 'formulación similar'],
  id: ['Sumber teks', 'Al-Qur’an', 'kutipan', 'redaksi serupa'],
  zh: ['文本出处', '古兰经', '节选', '相近表述'],
}

type Citation = { id: string; url?: string; variant?: boolean; excerpt?: boolean }
const books: Record<string, string> = {
  bukhari: 'Al-Bukhârî', muslim: 'Muslim', tirmidhi: 'At-Tirmidhî', abudawud: 'Abû Dâwûd', ibnmajah: 'Ibn Mâjah',
}

// La piste du matin identifie le passage dans les deux lectures.
const readings: Record<string, Citation> = {
  'fatiha.mp3': { id: 'abudawud:775', excerpt: true },
  'asbahna-matin.mp3': { id: 'Al-Bazzâr 8685', url: 'https://dorar.net/h/13QVLQ7P?osoul=1', variant: true },
  'fitrat-islam-matin.mp3': { id: 'Ahmad 15360', url: 'https://dorar.net/h/lKugJPPf/osoul', variant: true },
  'inni-asbahtu-matin.mp3': { id: 'Ibn as-Sunnî 55', url: 'https://dorar.net/h/N8OyZfIv/osoul' },
  'ma-asbaha-matin.mp3': { id: 'abudawud:5073', variant: true },
  'ya-rabbi-laka-l-hamd.mp3': { id: 'ibnmajah:3801' },
  'raditou-billahi.mp3': { id: 'abudawud:5072', variant: true },
  'bismillahi-lladhi.mp3': { id: 'abudawud:5088' },
  'allahumma-inna-naoudhou.mp3': { id: 'Ahmad 19606', url: 'https://dorar.net/h/mPHTtyAI?osoul=1' },
  'aoudhou-bikalimati-llahi.mp3': { id: 'muslim:2709a' },
  'al-hamm-wal-hazan.mp3': { id: 'bukhari:6369', variant: true },
  'afini-fi-badani.mp3': { id: 'abudawud:5090', excerpt: true },
  'al-kufr-wal-faqr.mp3': { id: 'abudawud:5090', excerpt: true },
  'astaghfiru-llah-al-qayyum.mp3': { id: 'abudawud:1517' },
  'subhanaka-llahumma-wa-bihamdika.mp3': { id: 'tirmidhi:3433' },
  'salat-ala-sayyidina-muhammad.mp3': { id: 'bukhari:4797' },
}

export function References({ passage, lang }: {
  passage: { recording: string; ref?: string; source?: string }
  lang: Lang
}) {
  const [title, quran, excerpt, variant] = labels[lang]
  const blessing = passage.recording === 'salat-ala-sayyidina-muhammad.mp3'
  const verse = blessing ? '33:56' : passage.ref
  const citation: Citation | undefined = readings[passage.recording] ??
    (passage.source ? { id: passage.source } : undefined)
  const [book, number] = citation?.id.split(':') ?? []
  const link = 'font-medium underline underline-offset-2'
  return (
    <div lang={lang} className="mt-4 border-t border-parchment-200 pt-3 text-sm leading-relaxed dark:border-primary-700">
      <h3 className="font-semibold">{title}</h3>
      {verse && (
        <a className={link} href={'https://quran.com/' + verse.split('-')[0].replace(':', '/')}>
          {quran} {verse}{verse === '9:129' && ' (' + excerpt + ')'}
        </a>
      )}
      {verse && citation && ' · '}
      {citation && <>
        <a className={link} href={citation.url ?? 'https://sunnah.com/' + citation.id}>
          {citation.url ? citation.id : books[book] + ' ' + number}
        </a>
        {citation.variant && ' (' + variant + ')'}
        {citation.excerpt && ' (' + excerpt + ')'}
      </>}
    </div>
  )
}
