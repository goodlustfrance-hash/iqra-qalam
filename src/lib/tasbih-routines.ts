export interface DhikrStep {
  arabic: string
  transliteration: string
  translation: string
  target: number
  source: string
  benefit?: string
}

export interface DhikrRoutine {
  id: string
  title: string
  arabic: string
  description: string
  icon: string
  color: string
  steps: DhikrStep[]
}

export const ROUTINES: DhikrRoutine[] = [
  {
    id: 'after-prayer',
    title: 'Après la prière obligatoire',
    arabic: 'أَذْكَار بَعْد الصَّلَاة',
    description: 'La Sunnah authentique du Prophète ﷺ après chaque prière',
    icon: '🕌',
    color: 'from-emerald-500 to-emerald-700',
    steps: [
      {
        arabic: 'أَسْتَغْفِرُ اللَّه',
        transliteration: 'Astaghfiru-llāh',
        translation: 'Je demande pardon à Allah',
        target: 3,
        source: 'Muslim n°591',
      },
      {
        arabic: 'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَام',
        transliteration: 'Allāhumma anta as-salām wa minka as-salām, tabārakta yā dhā al-jalāli wa al-ikrām',
        translation: 'Ô Allah, Tu es la Paix et de Toi vient la Paix. Béni sois-Tu, ô Détenteur de la Majesté et de la Générosité.',
        target: 1,
        source: 'Muslim n°591',
      },
      {
        arabic: 'سُبْحَانَ اللَّه',
        transliteration: 'Subḥān-Allāh',
        translation: 'Gloire à Allah',
        target: 33,
        source: 'Muslim n°597',
      },
      {
        arabic: 'الْحَمْدُ لِلَّه',
        transliteration: 'Al-ḥamdu li-llāh',
        translation: 'Louange à Allah',
        target: 33,
        source: 'Muslim n°597',
      },
      {
        arabic: 'اللَّهُ أَكْبَر',
        transliteration: 'Allāhu akbar',
        translation: 'Allah est le plus Grand',
        target: 34,
        source: 'Muslim n°597',
      },
      {
        arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِير',
        transliteration: 'Lā ilāha illa-llāhu waḥdahu lā sharīka lah, lahu al-mulku wa lahu al-ḥamd wa huwa ʿalā kulli shayʾin qadīr',
        translation: 'Il n\'y a de divinité que Allah, Seul sans associé. À Lui la royauté, à Lui la louange, et Il est Omnipotent sur toute chose.',
        target: 1,
        source: 'Bukhari n°6403',
        benefit: 'Quiconque dit cela 100 fois par jour aura la récompense d\'avoir affranchi 10 esclaves, 100 bonnes actions inscrites et 100 mauvaises effacées.',
      },
    ],
  },
  {
    id: 'morning',
    title: 'Dhikr du matin',
    arabic: 'أَذْكَار الصَّبَاح',
    description: 'À réciter après la prière du Fajr — protection pour la journée',
    icon: '🌅',
    color: 'from-orange-400 to-orange-600',
    steps: [
      {
        arabic: 'اللَّهُ لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
        transliteration: 'Allāhu lā ilāha illā huwa al-ḥayyu al-qayyūm. Lā taʾkhudhuhu sinatun wa lā nawm. Lahu mā fī s-samāwāti wa mā fī al-arḍ. Man dhā alladhī yashfaʿu ʿindahu illā bi-idhnih ? Yaʿlamu mā bayna aydīhim wa mā khalfahum. Wa lā yuḥīṭūna bi-shayʾin min ʿilmihi illā bi-mā shāʾ. Wasiʿa kursiyyuhu s-samāwāti wa al-arḍ. Wa lā yaʾūduhu ḥifẓuhumā. Wa huwa al-ʿaliyyu al-ʿaẓīm.',
        translation: 'Allah ! Point de divinité à part Lui, le Vivant, Celui qui subsiste par Lui-même. Ni assoupissement ni sommeil ne Le saisissent. À Lui appartient tout ce qui est dans les cieux et sur la terre. Qui peut intercéder auprès de Lui sans Sa permission ? Il connaît leur passé et leur futur. Et de Sa science, ils n\'embrassent que ce qu\'Il veut. Son Trône déborde les cieux et la terre, dont la garde ne Lui coûte aucune peine. Et Il est le Très-Haut, le Très-Grand. (Coran 2:255 — Āyat al-Kursī)',
        target: 1,
        source: 'Coran 2:255 — Nasa\'i n°9928',
        benefit: 'Récité matin et soir : Allah protège le serviteur jusqu\'au soir/matin suivant.',
      },
      {
        arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيم',
        transliteration: 'Bismi-llāhi alladhī lā yaḍurru maʿa smihi shayʾun fi al-arḍ wa lā fī s-samāʾ wa huwa s-samīʿu al-ʿalīm',
        translation: 'Au nom d\'Allah, avec le nom duquel rien ne peut nuire sur terre ni au ciel, et Il est l\'Audient, l\'Omniscient.',
        target: 3,
        source: 'Abu Dawud n°5088, Tirmidhi n°3388',
        benefit: 'Rien ne pourra lui nuire jusqu\'au soir.',
      },
      {
        arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا',
        transliteration: 'Raḍītu bi-llāhi rabban, wa bi-l-islāmi dīnan, wa bi-Muḥammadin nabiyyan',
        translation: 'Je suis satisfait qu\'Allah soit mon Seigneur, l\'Islam ma religion et Muhammad ﷺ mon Prophète.',
        target: 3,
        source: 'Abu Dawud n°5072',
        benefit: 'Allah promet de le satisfaire au Jour du Jugement.',
      },
      {
        arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
        transliteration: 'Subḥān-Allāhi wa bi-ḥamdih',
        translation: 'Gloire à Allah et par Sa louange',
        target: 100,
        source: 'Bukhari n°6405',
        benefit: 'Qui dit cela 100 fois : ses péchés seront effacés fussent-ils comme l\'écume de la mer.',
      },
      {
        arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِير',
        transliteration: 'Lā ilāha illa-llāhu waḥdahu lā sharīka lah, lahu al-mulku wa lahu al-ḥamd wa huwa ʿalā kulli shayʾin qadīr',
        translation: 'Il n\'y a de divinité que Allah, Seul sans associé. À Lui la royauté, à Lui la louange, et Il est Omnipotent sur toute chose.',
        target: 10,
        source: 'Nasa\'i',
        benefit: 'Équivaut à affranchir 10 esclaves.',
      },
    ],
  },
  {
    id: 'evening',
    title: 'Dhikr du soir',
    arabic: 'أَذْكَار الْمَسَاء',
    description: 'À réciter après la prière de l\'Asr — protection pour la nuit',
    icon: '🌙',
    color: 'from-indigo-500 to-indigo-800',
    steps: [
      {
        arabic: 'اللَّهُ لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
        transliteration: 'Allāhu lā ilāha illā huwa al-ḥayyu al-qayyūm. Lā taʾkhudhuhu sinatun wa lā nawm. Lahu mā fī s-samāwāti wa mā fī al-arḍ. Man dhā alladhī yashfaʿu ʿindahu illā bi-idhnih ? Yaʿlamu mā bayna aydīhim wa mā khalfahum. Wa lā yuḥīṭūna bi-shayʾin min ʿilmihi illā bi-mā shāʾ. Wasiʿa kursiyyuhu s-samāwāti wa al-arḍ. Wa lā yaʾūduhu ḥifẓuhumā. Wa huwa al-ʿaliyyu al-ʿaẓīm.',
        translation: 'Allah ! Point de divinité à part Lui, le Vivant, Celui qui subsiste par Lui-même. Ni assoupissement ni sommeil ne Le saisissent. À Lui appartient tout ce qui est dans les cieux et sur la terre. Qui peut intercéder auprès de Lui sans Sa permission ? Il connaît leur passé et leur futur. Et de Sa science, ils n\'embrassent que ce qu\'Il veut. Son Trône déborde les cieux et la terre, dont la garde ne Lui coûte aucune peine. Et Il est le Très-Haut, le Très-Grand. (Coran 2:255 — Āyat al-Kursī)',
        target: 1,
        source: 'Coran 2:255',
        benefit: 'Récité matin et soir : Allah protège le serviteur.',
      },
      {
        arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِن شَرِّ مَا خَلَق',
        transliteration: 'Aʿūdhu bi-kalimāti-llāhi t-tāmmāti min sharri mā khalaq',
        translation: 'Je cherche refuge par les paroles parfaites d\'Allah contre le mal de ce qu\'Il a créé.',
        target: 3,
        source: 'Muslim n°2708',
        benefit: 'Rien ne pourra lui nuire cette nuit-là.',
      },
      {
        arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيم',
        transliteration: 'Bismi-llāhi alladhī lā yaḍurru...',
        translation: 'Au nom d\'Allah, avec le nom duquel rien ne peut nuire...',
        target: 3,
        source: 'Abu Dawud n°5088',
      },
      {
        arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
        transliteration: 'Subḥān-Allāhi wa bi-ḥamdih',
        translation: 'Gloire à Allah et par Sa louange',
        target: 100,
        source: 'Bukhari n°6405',
      },
    ],
  },
  {
    id: 'salawat',
    title: 'Prière sur le Prophète ﷺ',
    arabic: 'الصَّلَاة عَلَى النَّبِيّ',
    description: 'Une des invocations les plus récompensées',
    icon: '💚',
    color: 'from-teal-500 to-teal-700',
    steps: [
      {
        arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّد',
        transliteration: 'Allāhumma ṣalli ʿalā Muḥammad wa ʿalā āli Muḥammad',
        translation: 'Ô Allah, prie sur Muhammad et sur la famille de Muhammad.',
        target: 10,
        source: 'Muslim n°408',
        benefit: 'Qui prie sur moi 1 fois, Allah priera sur lui 10 fois.',
      },
      {
        arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّد، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيد',
        transliteration: 'Allāhumma ṣalli ʿalā Muḥammad wa ʿalā āli Muḥammad, kamā ṣallayta ʿalā Ibrāhīm wa ʿalā āli Ibrāhīm, innaka ḥamīdun majīd',
        translation: 'Ô Allah, prie sur Muhammad et sur la famille de Muhammad, comme Tu as prié sur Ibrahim et sur la famille d\'Ibrahim. Certes, Tu es Digne de louange et de gloire.',
        target: 3,
        source: 'Bukhari n°3370 — Salat Ibrāhīmiyyah',
      },
    ],
  },
  {
    id: 'istighfar',
    title: 'Istighfar (demande de pardon)',
    arabic: 'الِاسْتِغْفَار',
    description: 'Le Prophète ﷺ demandait pardon 100 fois par jour',
    icon: '🤲',
    color: 'from-gold-500 to-gold-700',
    steps: [
      {
        arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْه',
        transliteration: 'Astaghfiru-llāha al-ʿaẓīm alladhī lā ilāha illā huwa al-ḥayyu al-qayyūm wa atūbu ilayh',
        translation: 'Je demande pardon à Allah l\'Immense, il n\'y a de divinité que Lui, le Vivant, Celui qui subsiste par Lui-même, et je me repens auprès de Lui.',
        target: 100,
        source: 'Abu Dawud n°1517, Tirmidhi n°3577',
        benefit: 'Ses péchés seront pardonnés même s\'il a fui devant l\'ennemi.',
      },
    ],
  },
  {
    id: 'tahlil',
    title: 'Tahlīl (Lā ilāha illa Allah)',
    arabic: 'التَّهْلِيل',
    description: 'La meilleure parole après le Coran',
    icon: '☪️',
    color: 'from-primary-600 to-primary-900',
    steps: [
      {
        arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِير',
        transliteration: 'Lā ilāha illa-llāhu waḥdahu lā sharīka lah, lahu al-mulku wa lahu al-ḥamd wa huwa ʿalā kulli shayʾin qadīr',
        translation: 'Il n\'y a de divinité que Allah, Seul sans associé. À Lui la royauté, à Lui la louange, et Il est Omnipotent sur toute chose.',
        target: 100,
        source: 'Bukhari n°6403, Muslim n°2691',
        benefit: '100 fois par jour = récompense de 10 esclaves affranchis, 100 bonnes actions écrites, 100 péchés effacés, protection contre Shaytan pour la journée.',
      },
    ],
  },
]
