export interface Letter {
  char: string
  arabicName: string
  latinName: string
  sound: string
  frenchHint: string
  connectsAfter: boolean
  example: {
    arabic: string
    translit: string
    meaning: string
  }
}

export const ARABIC_ALPHABET: Letter[] = [
  { char: 'ا', arabicName: 'أَلِف', latinName: 'Alif', sound: 'a / long', frenchHint: 'comme "a" dans "papa"', connectsAfter: false, example: { arabic: 'أَب', translit: 'ab', meaning: 'père' } },
  { char: 'ب', arabicName: 'بَاء', latinName: 'Bāʾ', sound: 'b', frenchHint: 'comme "b" dans "ballon"', connectsAfter: true, example: { arabic: 'بَاب', translit: 'bāb', meaning: 'porte' } },
  { char: 'ت', arabicName: 'تَاء', latinName: 'Tāʾ', sound: 't', frenchHint: 'comme "t" dans "table"', connectsAfter: true, example: { arabic: 'تَاج', translit: 'tāj', meaning: 'couronne' } },
  { char: 'ث', arabicName: 'ثَاء', latinName: 'Thāʾ', sound: 'th', frenchHint: 'comme "th" anglais dans "think"', connectsAfter: true, example: { arabic: 'ثَلَاث', translit: 'thalāth', meaning: 'trois' } },
  { char: 'ج', arabicName: 'جِيم', latinName: 'Jīm', sound: 'j / dj', frenchHint: 'comme "dj" dans "adjoint"', connectsAfter: true, example: { arabic: 'جَبَل', translit: 'jabal', meaning: 'montagne' } },
  { char: 'ح', arabicName: 'حَاء', latinName: 'Ḥāʾ', sound: 'h fort', frenchHint: 'h soufflé, guttural', connectsAfter: true, example: { arabic: 'حَجّ', translit: 'ḥajj', meaning: 'pèlerinage' } },
  { char: 'خ', arabicName: 'خَاء', latinName: 'Khāʾ', sound: 'kh', frenchHint: 'comme la jota espagnole', connectsAfter: true, example: { arabic: 'خُبْز', translit: 'khubz', meaning: 'pain' } },
  { char: 'د', arabicName: 'دَال', latinName: 'Dāl', sound: 'd', frenchHint: 'comme "d" dans "dent"', connectsAfter: false, example: { arabic: 'دَار', translit: 'dār', meaning: 'maison' } },
  { char: 'ذ', arabicName: 'ذَال', latinName: 'Dhāl', sound: 'dh', frenchHint: 'comme "th" anglais dans "this"', connectsAfter: false, example: { arabic: 'ذَهَب', translit: 'dhahab', meaning: 'or' } },
  { char: 'ر', arabicName: 'رَاء', latinName: 'Rāʾ', sound: 'r roulé', frenchHint: 'r roulé, comme l\'italien', connectsAfter: false, example: { arabic: 'رَجُل', translit: 'rajul', meaning: 'homme' } },
  { char: 'ز', arabicName: 'زَاي', latinName: 'Zāy', sound: 'z', frenchHint: 'comme "z" dans "zèbre"', connectsAfter: false, example: { arabic: 'زَيْت', translit: 'zayt', meaning: 'huile' } },
  { char: 'س', arabicName: 'سِين', latinName: 'Sīn', sound: 's', frenchHint: 'comme "s" dans "soleil"', connectsAfter: true, example: { arabic: 'سَلَام', translit: 'salām', meaning: 'paix' } },
  { char: 'ش', arabicName: 'شِين', latinName: 'Shīn', sound: 'ch', frenchHint: 'comme "ch" dans "chat"', connectsAfter: true, example: { arabic: 'شَمْس', translit: 'shams', meaning: 'soleil' } },
  { char: 'ص', arabicName: 'صَاد', latinName: 'Ṣād', sound: 's emphatique', frenchHint: 'S prononcé bouche plus ouverte', connectsAfter: true, example: { arabic: 'صَبْر', translit: 'ṣabr', meaning: 'patience' } },
  { char: 'ض', arabicName: 'ضَاد', latinName: 'Ḍād', sound: 'd emphatique', frenchHint: 'D prononcé bouche plus ouverte', connectsAfter: true, example: { arabic: 'ضَوْء', translit: 'ḍawʾ', meaning: 'lumière' } },
  { char: 'ط', arabicName: 'طَاء', latinName: 'Ṭāʾ', sound: 't emphatique', frenchHint: 'T prononcé bouche plus ouverte', connectsAfter: true, example: { arabic: 'طَيْر', translit: 'ṭayr', meaning: 'oiseau' } },
  { char: 'ظ', arabicName: 'ظَاء', latinName: 'Ẓāʾ', sound: 'dh emphatique', frenchHint: 'DH prononcé bouche plus ouverte', connectsAfter: true, example: { arabic: 'ظُهْر', translit: 'ẓuhr', meaning: 'midi' } },
  { char: 'ع', arabicName: 'عَيْن', latinName: 'ʿAyn', sound: 'ʿ (gutturale)', frenchHint: 'son profond de la gorge', connectsAfter: true, example: { arabic: 'عَيْن', translit: 'ʿayn', meaning: 'œil / source' } },
  { char: 'غ', arabicName: 'غَيْن', latinName: 'Ghayn', sound: 'gh', frenchHint: 'comme le "r" parisien grasseyé', connectsAfter: true, example: { arabic: 'غَيْم', translit: 'ghaym', meaning: 'nuage' } },
  { char: 'ف', arabicName: 'فَاء', latinName: 'Fāʾ', sound: 'f', frenchHint: 'comme "f" dans "fleur"', connectsAfter: true, example: { arabic: 'فَجْر', translit: 'fajr', meaning: 'aube' } },
  { char: 'ق', arabicName: 'قَاف', latinName: 'Qāf', sound: 'q', frenchHint: 'k prononcé au fond de la gorge', connectsAfter: true, example: { arabic: 'قَمَر', translit: 'qamar', meaning: 'lune' } },
  { char: 'ك', arabicName: 'كَاف', latinName: 'Kāf', sound: 'k', frenchHint: 'comme "k" dans "kaki"', connectsAfter: true, example: { arabic: 'كِتَاب', translit: 'kitāb', meaning: 'livre' } },
  { char: 'ل', arabicName: 'لَام', latinName: 'Lām', sound: 'l', frenchHint: 'comme "l" dans "lune"', connectsAfter: true, example: { arabic: 'لَيْل', translit: 'layl', meaning: 'nuit' } },
  { char: 'م', arabicName: 'مِيم', latinName: 'Mīm', sound: 'm', frenchHint: 'comme "m" dans "maman"', connectsAfter: true, example: { arabic: 'مَاء', translit: 'māʾ', meaning: 'eau' } },
  { char: 'ن', arabicName: 'نُون', latinName: 'Nūn', sound: 'n', frenchHint: 'comme "n" dans "nuit"', connectsAfter: true, example: { arabic: 'نَجْم', translit: 'najm', meaning: 'étoile' } },
  { char: 'ه', arabicName: 'هَاء', latinName: 'Hāʾ', sound: 'h', frenchHint: 'comme "h" aspiré anglais', connectsAfter: true, example: { arabic: 'هَوَاء', translit: 'hawāʾ', meaning: 'air' } },
  { char: 'و', arabicName: 'وَاو', latinName: 'Wāw', sound: 'w / ū', frenchHint: 'comme "w" ou "ou" long', connectsAfter: false, example: { arabic: 'وَرْد', translit: 'ward', meaning: 'rose' } },
  { char: 'ي', arabicName: 'يَاء', latinName: 'Yāʾ', sound: 'y / ī', frenchHint: 'comme "y" ou "i" long', connectsAfter: true, example: { arabic: 'يَد', translit: 'yad', meaning: 'main' } },
]

export function getLetterForms(letter: Letter) {
  const c = letter.char
  const k = 'ـ'
  if (!letter.connectsAfter) {
    return { isolated: c, initial: c, medial: k + c, final: k + c }
  }
  return { isolated: c, initial: c + k, medial: k + c + k, final: k + c }
}

export const HARAKAT = [
  { symbol: 'َ', name: 'Fatha', frenchName: 'Fatḥa', arabic: 'الفَتْحَة', sound: 'a court', example: { char: 'بَ', translit: 'ba' }, description: 'Petit trait oblique au-dessus de la lettre. Donne le son voyelle court "a".' },
  { symbol: 'ِ', name: 'Kasra', frenchName: 'Kasra', arabic: 'الكَسْرَة', sound: 'i court', example: { char: 'بِ', translit: 'bi' }, description: 'Petit trait oblique en-dessous de la lettre. Donne le son voyelle court "i".' },
  { symbol: 'ُ', name: 'Damma', frenchName: 'Ḍamma', arabic: 'الضَّمَّة', sound: 'ou court', example: { char: 'بُ', translit: 'bu' }, description: 'Petite boucle au-dessus de la lettre. Donne le son voyelle court "ou".' },
  { symbol: 'ْ', name: 'Sukun', frenchName: 'Sukūn', arabic: 'السُّكُون', sound: 'sans voyelle', example: { char: 'بْ', translit: 'b' }, description: 'Petit rond au-dessus de la lettre. Indique l\'absence de voyelle : la lettre est muette.' },
  { symbol: 'ّ', name: 'Shadda', frenchName: 'Shadda', arabic: 'الشَّدَّة', sound: 'lettre doublée', example: { char: 'بَّ', translit: 'bba' }, description: 'Petit "w" au-dessus. Double la lettre : on prononce la consonne deux fois plus fort.' },
  { symbol: 'ً', name: 'Tanwin fath', frenchName: 'Tanwīn fatḥ', arabic: 'التَّنْوِين', sound: 'an', example: { char: 'بًا', translit: 'ban' }, description: 'Double fatha. Ajoute un "n" à la fin : "an". Marque l\'indéfini.' },
]