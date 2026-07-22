export interface Dhikr {
  arabic: string
  phonetic: string
  translation: string
  count?: number
  source?: string
  when?: string
  why?: string
}

export interface DhikrCategory {
  id: string
  titleKey: string
  icon: string
  items: Dhikr[]
}

export const DHIKR_CATEGORIES: DhikrCategory[] = [
  {
    id: 'morning',
    titleKey: 'dhikr.categoryMorning',
    icon: '🌅',
    items: [
      {
        arabic: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ',
        phonetic: "A'udhu billahi mina sh-shaytani r-rajim",
        translation: 'Je cherche refuge en Allah contre Satan le lapidé.',
        when: 'Au réveil, avant tout dhikr ou récitation du Coran.',
        why: "Se placer sous la protection divine avant d'entamer la journée et repousser les insinuations de Satan.",
      },
      {
        arabic: 'اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ',
        phonetic: 'Allahumma bika asbahna wa bika amsayna wa bika nahya wa bika namutu wa ilayka n-nushur',
        translation: "Ô Allah, par Toi nous entrons dans le matin, par Toi dans le soir, par Toi nous vivons, par Toi nous mourons, et vers Toi est le retour.",
        source: 'Tirmidhi',
        when: 'Chaque matin après Fajr.',
        why: "Reconnaître qu'Allah est à l'origine de chaque instant de notre vie et se rappeler du retour vers Lui.",
      },
      {
        arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
        phonetic: "Bismillahi alladhi la yadurru ma'a smihi shay'un fi l-ardi wa la fi s-sama'i wa Huwa s-Sami'u l-'Alim",
        translation: "Au nom d'Allah avec le nom duquel rien ne peut nuire sur la terre ni au ciel, et Il est l'Audient, l'Omniscient.",
        source: 'Abu Dawud, Tirmidhi',
        count: 3,
        when: 'Matin et soir, 3 fois.',
        why: "Le Prophète ﷺ a dit : celui qui le récite 3 fois ne subira aucun préjudice soudain jusqu'au soir/matin.",
      },
      {
        arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
        phonetic: 'Subhan Allahi wa bihamdihi',
        translation: 'Gloire et louange à Allah.',
        source: 'Boukhari, Muslim',
        count: 100,
        when: 'Le matin, à répéter 100 fois.',
        why: "Le Prophète ﷺ a dit : celui qui le récite 100 fois voit ses péchés effacés, même s'ils étaient aussi nombreux que l'écume de la mer.",
      },
      {
        arabic: 'رَضِيتُ بِاللَّهِ رَبًّا وَبِالْإِسْلَامِ دِينًا وَبِمُحَمَّدٍ ﷺ نَبِيًّا',
        phonetic: "Raditu billahi rabban wa bil-islami dinan wa bi-Muhammadin sallallahu 'alayhi wa sallama nabiyya",
        translation: "Je suis satisfait d'Allah comme Seigneur, de l'Islam comme religion, et de Muhammad ﷺ comme Prophète.",
        source: 'Abu Dawud, Tirmidhi',
        count: 3,
        when: 'Matin et soir, 3 fois.',
        why: "Allah promet Sa satisfaction (Ridwan) à celui qui le récite le matin ou le soir.",
      },
      {
        arabic: 'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
        phonetic: "Hasbiya Allahu la ilaha illa Huwa 'alayhi tawakkaltu wa Huwa rabbu l-'arshi l-'azim",
        translation: "Allah me suffit. Il n'y a de divinité que Lui. À Lui je me confie, et Il est le Seigneur du Trône immense.",
        source: 'Abu Dawud',
        count: 7,
        when: 'Matin et soir, 7 fois.',
        why: "Allah suffit à qui le récite en ce qui l'inquiète de la vie ici-bas et de l'Au-delà.",
      },
    ],
  },
  {
    id: 'evening',
    titleKey: 'dhikr.categoryEvening',
    icon: '🌙',
    items: [
      {
        arabic: 'اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ',
        phonetic: "Allahumma bika amsayna wa bika asbahna wa bika nahya wa bika namutu wa ilayka l-masir",
        translation: "Ô Allah, par Toi nous entrons dans le soir, par Toi dans le matin, par Toi nous vivons, par Toi nous mourons, et vers Toi est le devenir.",
        source: 'Tirmidhi',
        when: 'Chaque soir après Maghrib.',
        why: "Marquer la clôture de la journée par la reconnaissance de la souveraineté divine.",
      },
      {
        arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
        phonetic: "Amsayna wa amsa l-mulku lillah wa l-hamdu lillah, la ilaha illa Allah wahdahu la sharika lah",
        translation: "Nous entrons dans le soir et la royauté appartient à Allah, la louange est à Allah. Il n'y a de divinité qu'Allah, Unique, sans associé.",
        source: 'Muslim',
        when: 'Le soir.',
        why: "Affirmer le monothéisme (tawhid) et la royauté exclusive d'Allah.",
      },
      {
        arabic: 'اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ',
        phonetic: "Allahumma ma amsa bi min ni'matin aw bi ahadin min khalqika fa minka wahdaka la sharika lak, fa lakal-hamdu wa lakash-shukr",
        translation: "Ô Allah, tout bienfait qui m'a atteint ce soir ou qui a atteint une de Tes créatures vient de Toi Seul. À Toi la louange et la gratitude.",
        source: 'Abu Dawud',
        when: 'Le soir, une fois.',
        why: "Reconnaître que tout bien provient d'Allah. Celui qui le dit s'acquitte de la reconnaissance du jour.",
      },
      {
        arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
        phonetic: "A'udhu bi-kalimati llahi t-tammati min sharri ma khalaq",
        translation: "Je cherche refuge dans les paroles parfaites d'Allah contre le mal de ce qu'Il a créé.",
        source: 'Muslim',
        count: 3,
        when: "Le soir, 3 fois. Aussi en cas d'installation dans un endroit.",
        why: "Protection contre le mal de toutes les créatures. Rien ne nuit à celui qui le récite jusqu'au matin.",
      },
    ],
  },
  {
    id: 'afterPrayer',
    titleKey: 'dhikr.categoryAfterPrayer',
    icon: '🕌',
    items: [
      {
        arabic: 'أَسْتَغْفِرُ اللَّهَ',
        phonetic: 'Astaghfirullah',
        translation: "Je demande pardon à Allah.",
        source: 'Muslim',
        count: 3,
        when: 'Immédiatement après le salam de la prière obligatoire.',
        why: "Le Prophète ﷺ commençait toujours ses dhikr post-prière par cette demande de pardon, en cas de négligence pendant la prière.",
      },
      {
        arabic: 'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
        phonetic: "Allahumma anta s-salamu wa minka s-salam, tabarakta ya dha l-jalali wa l-ikram",
        translation: "Ô Allah, Tu es la Paix et la Paix vient de Toi. Sois béni, ô Détenteur de la Majesté et de la Générosité.",
        source: 'Muslim',
        when: "Après les 3 Astaghfirullah, une fois.",
        why: "Reconnaître qu'Allah est la source de la paix et Le célébrer par Ses noms sublimes.",
      },
      {
        arabic: 'سُبْحَانَ اللَّهِ',
        phonetic: 'Subhan Allah',
        translation: "Gloire à Allah.",
        count: 33,
        when: 'Après chaque prière obligatoire, 33 fois.',
        why: "Ces 3 dhikr (Subhan Allah × 33, Alhamdulillah × 33, Allahu Akbar × 34) sont recommandés pour effacer les péchés et élever les degrés au Paradis.",
      },
      {
        arabic: 'الْحَمْدُ لِلَّهِ',
        phonetic: 'Al-hamdulillah',
        translation: "Louange à Allah.",
        count: 33,
        when: 'Après Subhan Allah, 33 fois.',
        why: "Exprimer la gratitude infinie envers Allah pour tous Ses bienfaits.",
      },
      {
        arabic: 'اللَّهُ أَكْبَرُ',
        phonetic: 'Allahu Akbar',
        translation: "Allah est le Plus Grand.",
        count: 34,
        when: 'Après Alhamdulillah, 34 fois (total = 100 avec le suivant).',
        why: "Affirmer la grandeur absolue d'Allah au-dessus de toute chose.",
      },
      {
        arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
        phonetic: "La ilaha illa Allah wahdahu la sharika lah, lahu l-mulku wa lahu l-hamd, wa Huwa 'ala kulli shay'in qadir",
        translation: "Il n'y a de divinité qu'Allah, Unique, sans associé. À Lui la royauté et la louange, et Il est capable de toute chose.",
        source: 'Boukhari, Muslim',
        when: 'Une fois pour compléter les 100 dhikr post-prière.',
        why: "Le Prophète ﷺ a dit : celui qui le récite après avoir dit les 99 dhikr précédents voit ses péchés effacés, même s'ils étaient aussi nombreux que l'écume de la mer.",
      },
    ],
  },
  {
    id: 'daily',
    titleKey: 'dhikr.categoryDaily',
    icon: '☀️',
    items: [
      {
        arabic: 'بِسْمِ اللَّهِ',
        phonetic: 'Bismillah',
        translation: "Au nom d'Allah.",
        when: "Avant de manger, boire, entrer dans un lieu, faire n'importe quelle action licite.",
        why: "Placer chaque action sous la bénédiction et la protection d'Allah.",
      },
      {
        arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ',
        phonetic: "Al-hamdulillahi alladhi at'amana wa saqana wa ja'alana muslimin",
        translation: "Louange à Allah qui nous a nourris, abreuvés, et fait de nous des musulmans.",
        source: 'Abu Dawud',
        when: 'Immédiatement après le repas.',
        why: "Remercier Allah pour la subsistance quotidienne et pour le bienfait de l'Islam.",
      },
      {
        arabic: 'اللَّهُمَّ بِاسْمِكَ أَمُوتُ وَأَحْيَا',
        phonetic: 'Allahumma bismika amutu wa ahya',
        translation: "Ô Allah, en Ton nom je meurs et je vis.",
        source: 'Boukhari',
        when: 'Juste avant de dormir, allongé sur le côté droit.',
        why: "Remettre son sommeil (qui est une petite mort) à Allah, avec la certitude du réveil.",
      },
      {
        arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
        phonetic: "Al-hamdulillahi alladhi ahyana ba'da ma amatana wa ilayhi n-nushur",
        translation: "Louange à Allah qui nous a fait revivre après nous avoir fait mourir, et vers Lui est le retour.",
        source: 'Boukhari',
        when: 'Au réveil, avant même de se lever.',
        why: "Remercier Allah pour le don d'une nouvelle journée et se rappeler de la Résurrection.",
      },
      {
        arabic: 'بِسْمِ اللَّهِ وَلَجْنَا وَبِسْمِ اللَّهِ خَرَجْنَا وَعَلَى اللَّهِ رَبِّنَا تَوَكَّلْنَا',
        phonetic: "Bismillahi walajna wa bismillahi kharajna wa 'ala Allahi rabbina tawakkalna",
        translation: "Au nom d'Allah nous entrons, au nom d'Allah nous sortons, et sur Allah notre Seigneur nous nous en remettons.",
        source: 'Abu Dawud',
        when: 'En entrant chez soi.',
        why: "Faire de son foyer un lieu béni sous la protection d'Allah, et saluer les habitants.",
      },
      {
        arabic: 'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
        phonetic: "Bismillahi tawakkaltu 'ala Allahi wa la hawla wa la quwwata illa billah",
        translation: "Au nom d'Allah, je m'en remets à Allah. Il n'y a de puissance ni de force qu'en Allah.",
        source: 'Abu Dawud, Tirmidhi',
        when: 'En sortant de chez soi.',
        why: "Le Prophète ﷺ a dit : celui qui le récite en sortant s'entend dire « Tu es guidé, protégé, et suffi », et le diable s'écarte de lui.",
      },
      {
        arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ',
        phonetic: "Allahumma inni a'udhu bika mina l-khubuthi wa l-khaba'ith",
        translation: "Ô Allah, je cherche refuge auprès de Toi contre les diables mâles et femelles.",
        source: 'Boukhari, Muslim',
        when: "Avant d'entrer aux toilettes.",
        why: "Se protéger de la présence des diables dans un lieu impur.",
      },
      {
        arabic: 'غُفْرَانَكَ',
        phonetic: 'Ghufranak',
        translation: "Je Te demande pardon.",
        source: 'Tirmidhi',
        when: 'En sortant des toilettes.',
        why: "Demander pardon pour toute négligence pendant qu'on ne pouvait invoquer Allah librement dans ce lieu.",
      },
      {
        arabic: 'رَبِّ زِدْنِي عِلْمًا',
        phonetic: 'Rabbi zidni ilma',
        translation: "Seigneur, augmente-moi en science.",
        source: 'Coran 20:114',
        when: "Avant d'étudier, de lire, ou d'apprendre quoi que ce soit.",
        why: "Demander à Allah d'accroître notre savoir bénéfique. Le savoir vient d'Allah avant tout effort personnel.",
      },
    ],
  },
]