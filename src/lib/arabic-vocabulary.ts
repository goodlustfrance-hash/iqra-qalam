export interface Word {
  arabic: string
  translit: string
  meaning: string
  category?: string
}

export const COMMON_WORDS: Word[] = [
  // Salutations
  { arabic: 'سَلَام', translit: 'salām', meaning: 'paix', category: 'Salutations' },
  { arabic: 'شُكْرًا', translit: 'shukran', meaning: 'merci', category: 'Salutations' },
  { arabic: 'نَعَم', translit: "na'am", meaning: 'oui', category: 'Salutations' },
  { arabic: 'لَا', translit: 'lā', meaning: 'non', category: 'Salutations' },
  { arabic: 'مَرْحَبًا', translit: 'marḥaban', meaning: 'bienvenue', category: 'Salutations' },
  // Famille
  { arabic: 'أَب', translit: 'ab', meaning: 'père', category: 'Famille' },
  { arabic: 'أُمّ', translit: 'umm', meaning: 'mère', category: 'Famille' },
  { arabic: 'أَخ', translit: 'akh', meaning: 'frère', category: 'Famille' },
  { arabic: 'أُخْت', translit: 'ukht', meaning: 'sœur', category: 'Famille' },
  { arabic: 'ٱِبْن', translit: 'ibn', meaning: 'fils', category: 'Famille' },
  { arabic: 'بِنْت', translit: 'bint', meaning: 'fille', category: 'Famille' },
  // Nature
  { arabic: 'شَمْس', translit: 'shams', meaning: 'soleil', category: 'Nature' },
  { arabic: 'قَمَر', translit: 'qamar', meaning: 'lune', category: 'Nature' },
  { arabic: 'نَجْم', translit: 'najm', meaning: 'étoile', category: 'Nature' },
  { arabic: 'سَمَاء', translit: 'samāʾ', meaning: 'ciel', category: 'Nature' },
  { arabic: 'أَرْض', translit: 'arḍ', meaning: 'terre', category: 'Nature' },
  { arabic: 'بَحْر', translit: 'baḥr', meaning: 'mer', category: 'Nature' },
  { arabic: 'جَبَل', translit: 'jabal', meaning: 'montagne', category: 'Nature' },
  { arabic: 'شَجَرَة', translit: 'shajara', meaning: 'arbre', category: 'Nature' },
  // Vie quotidienne
  { arabic: 'بَيْت', translit: 'bayt', meaning: 'maison', category: 'Quotidien' },
  { arabic: 'بَاب', translit: 'bāb', meaning: 'porte', category: 'Quotidien' },
  { arabic: 'كِتَاب', translit: 'kitāb', meaning: 'livre', category: 'Quotidien' },
  { arabic: 'قَلَم', translit: 'qalam', meaning: 'plume/stylo', category: 'Quotidien' },
  { arabic: 'مَاء', translit: 'māʾ', meaning: 'eau', category: 'Quotidien' },
  { arabic: 'خُبْز', translit: 'khubz', meaning: 'pain', category: 'Quotidien' },
  { arabic: 'طَعَام', translit: 'ṭaʿām', meaning: 'nourriture', category: 'Quotidien' },
  // Concepts
  { arabic: 'حُبّ', translit: 'ḥubb', meaning: 'amour', category: 'Concepts' },
  { arabic: 'نُور', translit: 'nūr', meaning: 'lumière', category: 'Concepts' },
  { arabic: 'قَلْب', translit: 'qalb', meaning: 'cœur', category: 'Concepts' },
  { arabic: 'رَحْمَة', translit: 'raḥma', meaning: 'miséricorde', category: 'Concepts' },
  { arabic: 'صَبْر', translit: 'ṣabr', meaning: 'patience', category: 'Concepts' },
  { arabic: 'أَمَل', translit: 'amal', meaning: 'espoir', category: 'Concepts' },
]

export const QURANIC_WORDS: Word[] = [
  { arabic: 'ٱللَّه', translit: 'Allāh', meaning: 'Allah' },
  { arabic: 'رَبّ', translit: 'rabb', meaning: 'Seigneur' },
  { arabic: 'إِلَٰه', translit: 'ilāh', meaning: 'divinité' },
  { arabic: 'قَالَ', translit: 'qāla', meaning: 'il a dit' },
  { arabic: 'كَانَ', translit: 'kāna', meaning: 'il était / il fut' },
  { arabic: 'إِنَّ', translit: 'inna', meaning: 'certes / en vérité' },
  { arabic: 'يَوْم', translit: 'yawm', meaning: 'jour' },
  { arabic: 'لَيْل', translit: 'layl', meaning: 'nuit' },
  { arabic: 'عَلَىٰ', translit: 'ʿalā', meaning: 'sur' },
  { arabic: 'مِن', translit: 'min', meaning: 'de / provenant de' },
  { arabic: 'إِلَىٰ', translit: 'ilā', meaning: 'vers' },
  { arabic: 'فِي', translit: 'fī', meaning: 'dans' },
  { arabic: 'عَبْد', translit: 'ʿabd', meaning: 'serviteur' },
  { arabic: 'كِتَاب', translit: 'kitāb', meaning: 'livre (Écriture)' },
  { arabic: 'آيَة', translit: 'āya', meaning: 'signe / verset' },
  { arabic: 'نَاس', translit: 'nās', meaning: 'gens / humanité' },
  { arabic: 'قَلْب', translit: 'qalb', meaning: 'cœur' },
  { arabic: 'نَفْس', translit: 'nafs', meaning: 'âme' },
  { arabic: 'رُوح', translit: 'rūḥ', meaning: 'esprit / souffle' },
  { arabic: 'حَقّ', translit: 'ḥaqq', meaning: 'vérité / droit' },
  { arabic: 'عَمَل', translit: 'ʿamal', meaning: 'œuvre / action' },
  { arabic: 'صَلَاة', translit: 'ṣalāt', meaning: 'prière' },
  { arabic: 'زَكَاة', translit: 'zakāt', meaning: 'aumône légale' },
  { arabic: 'صَوْم', translit: 'ṣawm', meaning: 'jeûne' },
  { arabic: 'حَجّ', translit: 'ḥajj', meaning: 'pèlerinage' },
  { arabic: 'جَنَّة', translit: 'janna', meaning: 'paradis / jardin' },
  { arabic: 'نَار', translit: 'nār', meaning: 'feu' },
  { arabic: 'خَيْر', translit: 'khayr', meaning: 'bien' },
  { arabic: 'شَرّ', translit: 'sharr', meaning: 'mal' },
  { arabic: 'كَبِير', translit: 'kabīr', meaning: 'grand' },
  { arabic: 'عَظِيم', translit: 'ʿaẓīm', meaning: 'immense' },
  { arabic: 'رَحْمَٰن', translit: 'raḥmān', meaning: 'Tout-Miséricordieux' },
  { arabic: 'رَحِيم', translit: 'raḥīm', meaning: 'Très Miséricordieux' },
  { arabic: 'حَكِيم', translit: 'ḥakīm', meaning: 'Sage' },
  { arabic: 'عَلِيم', translit: 'ʿalīm', meaning: 'Omniscient' },
  { arabic: 'قَدِير', translit: 'qadīr', meaning: 'Tout-Puissant' },
  { arabic: 'مَلِك', translit: 'malik', meaning: 'Roi / Souverain' },
  { arabic: 'رَسُول', translit: 'rasūl', meaning: 'messager' },
  { arabic: 'نَبِيّ', translit: 'nabī', meaning: 'prophète' },
  { arabic: 'مُؤْمِن', translit: 'muʾmin', meaning: 'croyant' },
  { arabic: 'مُسْلِم', translit: 'muslim', meaning: 'soumis (à Allah)' },
  { arabic: 'كَافِر', translit: 'kāfir', meaning: 'mécréant' },
  { arabic: 'دِين', translit: 'dīn', meaning: 'religion / voie' },
  { arabic: 'إِيمَان', translit: 'īmān', meaning: 'foi' },
  { arabic: 'تَقْوَىٰ', translit: 'taqwā', meaning: 'piété / crainte pieuse' },
  { arabic: 'صِرَاط', translit: 'ṣirāṭ', meaning: 'chemin / voie' },
  { arabic: 'هُدَىٰ', translit: 'hudā', meaning: 'guidance' },
  { arabic: 'رَحْمَة', translit: 'raḥma', meaning: 'miséricorde' },
  { arabic: 'مَغْفِرَة', translit: 'maghfira', meaning: 'pardon' },
  { arabic: 'تَوْبَة', translit: 'tawba', meaning: 'repentir' },
]

export interface Root {
  root: string
  meaning: string
  words: Array<{ arabic: string; translit: string; meaning: string }>
}

export const ROOTS: Root[] = [
  {
    root: 'ك ت ب',
    meaning: 'écrire',
    words: [
      { arabic: 'كَتَبَ', translit: 'kataba', meaning: 'il a écrit' },
      { arabic: 'كِتَاب', translit: 'kitāb', meaning: 'livre' },
      { arabic: 'كَاتِب', translit: 'kātib', meaning: 'scribe / écrivain' },
      { arabic: 'مَكْتَبَة', translit: 'maktaba', meaning: 'bibliothèque' },
      { arabic: 'مَكْتَب', translit: 'maktab', meaning: 'bureau' },
      { arabic: 'مَكْتُوب', translit: 'maktūb', meaning: 'écrit (destin)' },
    ],
  },
  {
    root: 'ع ل م',
    meaning: 'savoir / connaître',
    words: [
      { arabic: 'عَلِمَ', translit: 'ʿalima', meaning: 'il a su' },
      { arabic: 'عِلْم', translit: 'ʿilm', meaning: 'science / savoir' },
      { arabic: 'عَالِم', translit: 'ʿālim', meaning: 'savant' },
      { arabic: 'عَلِيم', translit: 'ʿalīm', meaning: 'Omniscient' },
      { arabic: 'مُعَلِّم', translit: 'muʿallim', meaning: 'enseignant' },
      { arabic: 'تَعْلِيم', translit: 'taʿlīm', meaning: 'enseignement' },
    ],
  },
  {
    root: 'س ل م',
    meaning: 'paix / soumission',
    words: [
      { arabic: 'سَلَام', translit: 'salām', meaning: 'paix' },
      { arabic: 'سَلِمَ', translit: 'salima', meaning: 'être sain / sauf' },
      { arabic: 'إِسْلَام', translit: 'islām', meaning: 'soumission (à Allah)' },
      { arabic: 'مُسْلِم', translit: 'muslim', meaning: 'soumis / musulman' },
      { arabic: 'سَالِم', translit: 'sālim', meaning: 'sain / intact' },
    ],
  },
  {
    root: 'ر ح م',
    meaning: 'miséricorde',
    words: [
      { arabic: 'رَحِمَ', translit: 'raḥima', meaning: 'avoir pitié' },
      { arabic: 'رَحْمَة', translit: 'raḥma', meaning: 'miséricorde' },
      { arabic: 'رَحْمَٰن', translit: 'raḥmān', meaning: 'Tout-Miséricordieux' },
      { arabic: 'رَحِيم', translit: 'raḥīm', meaning: 'Très Miséricordieux' },
      { arabic: 'رَحِم', translit: 'raḥim', meaning: 'utérus / lien de parenté' },
    ],
  },
  {
    root: 'ح م د',
    meaning: 'louange',
    words: [
      { arabic: 'حَمِدَ', translit: 'ḥamida', meaning: 'louer' },
      { arabic: 'حَمْد', translit: 'ḥamd', meaning: 'louange' },
      { arabic: 'مَحْمُود', translit: 'maḥmūd', meaning: 'loué / digne de louange' },
      { arabic: 'أَحْمَد', translit: 'aḥmad', meaning: 'le plus loué (nom du Prophète ﷺ)' },
      { arabic: 'مُحَمَّد', translit: 'muḥammad', meaning: 'le grandement loué (nom du Prophète ﷺ)' },
    ],
  },
  {
    root: 'ق و ل',
    meaning: 'dire',
    words: [
      { arabic: 'قَالَ', translit: 'qāla', meaning: 'il a dit' },
      { arabic: 'قَوْل', translit: 'qawl', meaning: 'parole' },
      { arabic: 'قَائِل', translit: 'qāʾil', meaning: 'celui qui dit' },
      { arabic: 'مَقَال', translit: 'maqāl', meaning: 'article / propos' },
    ],
  },
]

export const SOLAR_LETTERS = ['ت', 'ث', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ل', 'ن']
export const LUNAR_LETTERS = ['ا', 'ب', 'ج', 'ح', 'خ', 'ع', 'غ', 'ف', 'ق', 'ك', 'م', 'ه', 'و', 'ي']

export interface SolarLunarExample {
  arabic: string
  translit: string
  meaning: string
  letter: string
  type: 'solar' | 'lunar'
}

export const SOLAR_LUNAR_EXAMPLES: SolarLunarExample[] = [
  { arabic: 'ٱلشَّمْس', translit: 'ash-shams', meaning: 'le soleil', letter: 'ش', type: 'solar' },
  { arabic: 'ٱلْقَمَر', translit: 'al-qamar', meaning: 'la lune', letter: 'ق', type: 'lunar' },
  { arabic: 'ٱلرَّحْمَٰن', translit: 'ar-raḥmān', meaning: 'le Miséricordieux', letter: 'ر', type: 'solar' },
  { arabic: 'ٱلْبَيْت', translit: 'al-bayt', meaning: 'la maison', letter: 'ب', type: 'lunar' },
  { arabic: 'ٱلنَّاس', translit: 'an-nās', meaning: 'les gens', letter: 'ن', type: 'solar' },
  { arabic: 'ٱلْكِتَاب', translit: 'al-kitāb', meaning: 'le livre', letter: 'ك', type: 'lunar' },
  { arabic: 'ٱلدِّين', translit: 'ad-dīn', meaning: 'la religion', letter: 'د', type: 'solar' },
  { arabic: 'ٱلْحَمْد', translit: 'al-ḥamd', meaning: 'la louange', letter: 'ح', type: 'lunar' },
]