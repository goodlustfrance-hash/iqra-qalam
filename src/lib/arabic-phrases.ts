export interface Phrase {
  arabic: string
  translit: string
  meaning: string
  category: string
}

export const PHRASES: Phrase[] = [
  // Salutations
  { arabic: 'السَّلَامُ عَلَيْكُم', translit: 'as-salāmu ʿalaykum', meaning: 'Que la paix soit sur vous', category: 'Salutations' },
  { arabic: 'وَعَلَيْكُمُ السَّلَام', translit: 'wa ʿalaykumu s-salām', meaning: 'Et sur vous la paix (réponse)', category: 'Salutations' },
  { arabic: 'صَبَاحُ الخَيْر', translit: 'ṣabāḥu l-khayr', meaning: 'Bonjour (le matin)', category: 'Salutations' },
  { arabic: 'مَسَاءُ الخَيْر', translit: 'masāʾu l-khayr', meaning: 'Bonsoir', category: 'Salutations' },
  { arabic: 'مَعَ السَّلَامَة', translit: 'maʿa s-salāma', meaning: 'Au revoir', category: 'Salutations' },
  { arabic: 'إِلَى اللِّقَاء', translit: 'ilā l-liqāʾ', meaning: 'À bientôt', category: 'Salutations' },
  { arabic: 'أَهْلًا وَسَهْلًا', translit: 'ahlan wa sahlan', meaning: 'Bienvenue', category: 'Salutations' },

  // Politesse
  { arabic: 'مِنْ فَضْلِك', translit: 'min faḍlik', meaning: "S'il te/vous plaît", category: 'Politesse' },
  { arabic: 'شُكْرًا', translit: 'shukran', meaning: 'Merci', category: 'Politesse' },
  { arabic: 'شُكْرًا جَزِيلًا', translit: 'shukran jazīlan', meaning: 'Merci beaucoup', category: 'Politesse' },
  { arabic: 'عَفْوًا', translit: 'ʿafwan', meaning: 'De rien / Pardon', category: 'Politesse' },
  { arabic: 'آسِف', translit: 'āsif', meaning: 'Désolé', category: 'Politesse' },
  { arabic: 'لَا بَأْس', translit: 'lā baʾs', meaning: 'Pas de problème', category: 'Politesse' },

  // Se présenter
  { arabic: 'مَا اسْمُك؟', translit: 'mā smuk', meaning: "Comment tu t'appelles ?", category: 'Se présenter' },
  { arabic: 'اسْمِي...', translit: 'ismī...', meaning: "Je m'appelle...", category: 'Se présenter' },
  { arabic: 'مِنْ أَيْنَ أَنْتَ؟', translit: 'min ayna anta', meaning: "D'où viens-tu ?", category: 'Se présenter' },
  { arabic: 'أَنَا مِنْ فَرَنْسَا', translit: 'anā min faransā', meaning: 'Je viens de France', category: 'Se présenter' },
  { arabic: 'تَشَرَّفْنَا', translit: 'tasharrafnā', meaning: 'Enchanté', category: 'Se présenter' },

  // Questions
  { arabic: 'كَيْفَ الحَال؟', translit: 'kayfa l-ḥāl', meaning: 'Comment ça va ?', category: 'Questions' },
  { arabic: 'بِخَيْر الحَمْدُ لِلَّه', translit: 'bi-khayr al-ḥamdu li-llāh', meaning: 'Bien, louange à Allah', category: 'Questions' },
  { arabic: 'مَاذَا؟', translit: 'mādhā', meaning: 'Quoi ?', category: 'Questions' },
  { arabic: 'أَيْنَ؟', translit: 'ayna', meaning: 'Où ?', category: 'Questions' },
  { arabic: 'مَتَى؟', translit: 'matā', meaning: 'Quand ?', category: 'Questions' },
  { arabic: 'كَمْ؟', translit: 'kam', meaning: 'Combien ?', category: 'Questions' },
  { arabic: 'لِمَاذَا؟', translit: 'li-mādhā', meaning: 'Pourquoi ?', category: 'Questions' },
  { arabic: 'كَيْفَ؟', translit: 'kayfa', meaning: 'Comment ?', category: 'Questions' },

  // Nombres 1-10
  { arabic: 'وَاحِد', translit: 'wāḥid', meaning: 'Un (1)', category: 'Nombres' },
  { arabic: 'اِثْنَان', translit: 'ithnān', meaning: 'Deux (2)', category: 'Nombres' },
  { arabic: 'ثَلَاثَة', translit: 'thalātha', meaning: 'Trois (3)', category: 'Nombres' },
  { arabic: 'أَرْبَعَة', translit: 'arbaʿa', meaning: 'Quatre (4)', category: 'Nombres' },
  { arabic: 'خَمْسَة', translit: 'khamsa', meaning: 'Cinq (5)', category: 'Nombres' },
  { arabic: 'سِتَّة', translit: 'sitta', meaning: 'Six (6)', category: 'Nombres' },
  { arabic: 'سَبْعَة', translit: 'sabʿa', meaning: 'Sept (7)', category: 'Nombres' },
  { arabic: 'ثَمَانِيَة', translit: 'thamāniya', meaning: 'Huit (8)', category: 'Nombres' },
  { arabic: 'تِسْعَة', translit: 'tisʿa', meaning: 'Neuf (9)', category: 'Nombres' },
  { arabic: 'عَشَرَة', translit: 'ʿashara', meaning: 'Dix (10)', category: 'Nombres' },

  // Temps
  { arabic: 'اليَوْم', translit: 'al-yawm', meaning: "Aujourd'hui", category: 'Temps' },
  { arabic: 'غَدًا', translit: 'ghadan', meaning: 'Demain', category: 'Temps' },
  { arabic: 'أَمْس', translit: 'ams', meaning: 'Hier', category: 'Temps' },
  { arabic: 'الآن', translit: 'al-ān', meaning: 'Maintenant', category: 'Temps' },
  { arabic: 'كَمِ السَّاعَة؟', translit: 'kami s-sāʿa', meaning: "Quelle heure est-il ?", category: 'Temps' },

  // Quotidien
  { arabic: 'أَنَا جَائِع', translit: 'anā jāʾiʿ', meaning: "J'ai faim", category: 'Quotidien' },
  { arabic: 'أَنَا عَطْشَان', translit: 'anā ʿaṭshān', meaning: "J'ai soif", category: 'Quotidien' },
  { arabic: 'أُرِيدُ مَاء', translit: 'urīdu māʾan', meaning: "Je veux de l'eau", category: 'Quotidien' },
  { arabic: 'أَيْنَ الحَمَّام؟', translit: 'ayna l-ḥammām', meaning: 'Où sont les toilettes ?', category: 'Quotidien' },
  { arabic: 'كَمِ الثَّمَن؟', translit: 'kami th-thaman', meaning: 'Combien ça coûte ?', category: 'Quotidien' },
  { arabic: 'أُرِيدُ هَذَا', translit: 'urīdu hādhā', meaning: 'Je veux ceci', category: 'Quotidien' },
  { arabic: 'لَا أَفْهَم', translit: 'lā afham', meaning: 'Je ne comprends pas', category: 'Quotidien' },
  { arabic: 'هَل تَتَكَلَّم الفَرَنْسِيَّة؟', translit: 'hal tatakallamu l-faransiyya', meaning: 'Parles-tu français ?', category: 'Quotidien' },
]