import type { LessonAyah } from '@/lib/learn-data/lesson-text'

/**
 * Sourate 1 — Al-Fâtiḥa, découpée mot à mot.
 *
 * Vocalisation simplifiée (imlaei) : alif simple ا plutôt que l'alif wasla ٱ du
 * rasm uthmani, et alif plein dans مَالِكِ, الْعَالَمِينَ, الصِّرَاطَ. C'est la
 * graphie des supports d'apprentissage, et surtout elle évite d'imposer au
 * débutant deux glyphes distincts pour un même son — ce que la progression par
 * paliers compterait comme deux lettres à enseigner.
 *
 * Seule exception conservée : l'alif suscrit ٰ de الرَّحْمَٰن, introduit
 * explicitement au palier 5 parce qu'il se lit comme un ā long sans en avoir
 * l'apparence.
 */
export const SURAH_FATIHA: LessonAyah[] = [
  {
    surah: 1,
    ayah: 1,
    globalNumber: 1,
    arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    translit: 'bismi llāhi r-raḥmāni r-raḥīm',
    translation: "Au nom d'Allah, le Tout Miséricordieux, le Très Miséricordieux.",
    words: [
      { position: 1, arabic: 'بِسْمِ', translit: 'bismi', gloss: 'Au nom de' },
      { position: 2, arabic: 'اللَّهِ', translit: 'llāhi', gloss: 'Allah' },
      { position: 3, arabic: 'الرَّحْمَٰنِ', translit: 'r-raḥmāni', gloss: 'le Tout Miséricordieux' },
      { position: 4, arabic: 'الرَّحِيمِ', translit: 'r-raḥīmi', gloss: 'le Très Miséricordieux' },
    ],
  },
  {
    surah: 1,
    ayah: 2,
    globalNumber: 2,
    arabic: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
    translit: 'al-ḥamdu lillāhi rabbi l-ʿālamīn',
    translation: "Louange à Allah, Seigneur de l'univers.",
    words: [
      { position: 1, arabic: 'الْحَمْدُ', translit: 'al-ḥamdu', gloss: 'la louange' },
      { position: 2, arabic: 'لِلَّهِ', translit: 'lillāhi', gloss: 'à Allah' },
      { position: 3, arabic: 'رَبِّ', translit: 'rabbi', gloss: 'Seigneur de' },
      { position: 4, arabic: 'الْعَالَمِينَ', translit: 'al-ʿālamīna', gloss: 'les mondes' },
    ],
  },
  {
    surah: 1,
    ayah: 3,
    globalNumber: 3,
    arabic: 'الرَّحْمَٰنِ الرَّحِيمِ',
    translit: 'ar-raḥmāni r-raḥīm',
    translation: 'Le Tout Miséricordieux, le Très Miséricordieux,',
    words: [
      { position: 1, arabic: 'الرَّحْمَٰنِ', translit: 'ar-raḥmāni', gloss: 'le Tout Miséricordieux' },
      { position: 2, arabic: 'الرَّحِيمِ', translit: 'r-raḥīmi', gloss: 'le Très Miséricordieux' },
    ],
  },
  {
    surah: 1,
    ayah: 4,
    globalNumber: 4,
    arabic: 'مَالِكِ يَوْمِ الدِّينِ',
    translit: 'māliki yawmi d-dīn',
    translation: 'Maître du Jour de la rétribution.',
    words: [
      { position: 1, arabic: 'مَالِكِ', translit: 'māliki', gloss: 'Maître de' },
      { position: 2, arabic: 'يَوْمِ', translit: 'yawmi', gloss: 'le jour de' },
      { position: 3, arabic: 'الدِّينِ', translit: 'ad-dīni', gloss: 'la rétribution' },
    ],
  },
  {
    surah: 1,
    ayah: 5,
    globalNumber: 5,
    arabic: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ',
    translit: 'iyyāka naʿbudu wa-iyyāka nastaʿīn',
    translation: "C'est Toi [Seul] que nous adorons, et c'est Toi [Seul] dont nous implorons secours.",
    words: [
      { position: 1, arabic: 'إِيَّاكَ', translit: 'iyyāka', gloss: "C'est Toi seul que" },
      { position: 2, arabic: 'نَعْبُدُ', translit: 'naʿbudu', gloss: 'nous adorons' },
      { position: 3, arabic: 'وَإِيَّاكَ', translit: 'wa-iyyāka', gloss: "et c'est Toi seul dont" },
      { position: 4, arabic: 'نَسْتَعِينُ', translit: 'nastaʿīnu', gloss: 'nous implorons le secours' },
    ],
  },
  {
    surah: 1,
    ayah: 6,
    globalNumber: 6,
    arabic: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ',
    translit: 'ihdinā ṣ-ṣirāṭa l-mustaqīm',
    translation: 'Guide-nous dans le droit chemin,',
    words: [
      { position: 1, arabic: 'اهْدِنَا', translit: 'ihdinā', gloss: 'guide-nous' },
      { position: 2, arabic: 'الصِّرَاطَ', translit: 'aṣ-ṣirāṭa', gloss: 'le chemin' },
      { position: 3, arabic: 'الْمُسْتَقِيمَ', translit: 'al-mustaqīma', gloss: 'droit' },
    ],
  },
  {
    surah: 1,
    ayah: 7,
    globalNumber: 7,
    arabic: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    translit: 'ṣirāṭa lladhīna anʿamta ʿalayhim ghayri l-maghḍūbi ʿalayhim wa-lā ḍ-ḍāllīn',
    translation: 'le chemin de ceux que Tu as comblés de faveurs, non pas de ceux qui ont encouru Ta colère, ni des égarés.',
    words: [
      { position: 1, arabic: 'صِرَاطَ', translit: 'ṣirāṭa', gloss: 'le chemin de' },
      { position: 2, arabic: 'الَّذِينَ', translit: 'alladhīna', gloss: 'ceux que' },
      { position: 3, arabic: 'أَنْعَمْتَ', translit: 'anʿamta', gloss: 'Tu as comblés de faveurs' },
      { position: 4, arabic: 'عَلَيْهِمْ', translit: 'ʿalayhim', gloss: 'sur eux' },
      { position: 5, arabic: 'غَيْرِ', translit: 'ghayri', gloss: 'non pas' },
      { position: 6, arabic: 'الْمَغْضُوبِ', translit: 'al-maghḍūbi', gloss: 'ceux qui ont encouru la colère' },
      { position: 7, arabic: 'عَلَيْهِمْ', translit: 'ʿalayhim', gloss: 'sur eux' },
      { position: 8, arabic: 'وَلَا', translit: 'wa-lā', gloss: 'ni' },
      { position: 9, arabic: 'الضَّالِّينَ', translit: 'aḍ-ḍāllīna', gloss: 'les égarés' },
    ],
  },
]
