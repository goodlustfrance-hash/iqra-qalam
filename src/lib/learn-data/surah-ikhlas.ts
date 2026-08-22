/**
 * Sourate 112 — Al-Ikhlâṣ, découpée mot à mot.
 *
 * Embarquée en local plutôt que récupérée par l'API : c'est le texte support de
 * toute la progression par paliers, il doit s'afficher instantanément et hors
 * ligne. Quinze mots, le coût est nul.
 *
 * La glose est la traduction du mot SEUL, pas de la phrase — c'est ce qui permet
 * à l'apprenant de relier chaque bloc arabe à un sens avant de lire l'ensemble.
 */

import type { LessonAyah } from '@/lib/learn-data/lesson-text'

export const SURAH_IKHLAS: LessonAyah[] = [
  {
    surah: 112,
    ayah: 1,
    globalNumber: 6222,
    arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ',
    translit: 'qul huwa llāhu aḥad',
    translation: 'Dis : « Il est Allah, Unique. »',
    words: [
      { position: 1, arabic: 'قُلْ', translit: 'qul', gloss: 'Dis' },
      { position: 2, arabic: 'هُوَ', translit: 'huwa', gloss: 'Il / Lui' },
      { position: 3, arabic: 'اللَّهُ', translit: 'llāhu', gloss: 'Allah' },
      { position: 4, arabic: 'أَحَدٌ', translit: 'aḥadun', gloss: 'Unique' },
    ],
  },
  {
    surah: 112,
    ayah: 2,
    globalNumber: 6223,
    arabic: 'اللَّهُ الصَّمَدُ',
    translit: 'allāhu ṣ-ṣamad',
    translation: 'Allah, Celui vers qui l\'on se tourne.',
    words: [
      { position: 1, arabic: 'اللَّهُ', translit: 'allāhu', gloss: 'Allah' },
      { position: 2, arabic: 'الصَّمَدُ', translit: 'aṣ-ṣamadu', gloss: 'Celui vers qui l\'on se tourne' },
    ],
  },
  {
    surah: 112,
    ayah: 3,
    globalNumber: 6224,
    arabic: 'لَمْ يَلِدْ وَلَمْ يُولَدْ',
    translit: 'lam yalid wa-lam yūlad',
    translation: 'Il n\'a pas engendré et n\'a pas été engendré.',
    words: [
      { position: 1, arabic: 'لَمْ', translit: 'lam', gloss: 'ne… pas (passé)' },
      { position: 2, arabic: 'يَلِدْ', translit: 'yalid', gloss: 'Il engendre' },
      { position: 3, arabic: 'وَلَمْ', translit: 'wa-lam', gloss: 'et ne… pas' },
      { position: 4, arabic: 'يُولَدْ', translit: 'yūlad', gloss: 'Il est engendré' },
    ],
  },
  {
    surah: 112,
    ayah: 4,
    globalNumber: 6225,
    arabic: 'وَلَمْ يَكُن لَهُ كُفُوًا أَحَدٌ',
    translit: 'wa-lam yakun lahu kufuwan aḥad',
    translation: 'Et nul n\'est égal à Lui.',
    words: [
      { position: 1, arabic: 'وَلَمْ', translit: 'wa-lam', gloss: 'et ne… pas' },
      { position: 2, arabic: 'يَكُن', translit: 'yakun', gloss: 'il est' },
      { position: 3, arabic: 'لَهُ', translit: 'lahu', gloss: 'à Lui' },
      { position: 4, arabic: 'كُفُوًا', translit: 'kufuwan', gloss: 'égal, équivalent' },
      { position: 5, arabic: 'أَحَدٌ', translit: 'aḥadun', gloss: 'quiconque' },
    ],
  },
]
