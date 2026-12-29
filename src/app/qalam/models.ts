// Each path is one pen stroke in a 320 × 200 writing space. The baseline is y=126.
const bowl = 'M230 89 Q239 123 213 125 Q160 132 108 125 Q77 120 90 91'
const jim = 'M115 73 Q126 52 152 66 Q176 80 207 76 C140 82 91 133 126 161 Q152 182 211 153'
const dal = 'M148 63 Q180 84 187 111 Q191 126 164 126 L129 126 Q116 125 118 115'
const ra = 'M185 85 Q208 143 119 166'
const sin = 'M248 87 Q256 125 236 125 Q222 125 221 101 Q221 125 204 125 Q188 125 187 102 Q182 130 159 123 C171 182 47 185 73 116'
const sad = 'M161 121 Q222 48 243 98 C262 135 167 130 152 111 C169 182 51 185 75 117'
const ta = 'M133 33 L139 111'
const ain = 'M181 59 C150 39 119 80 155 93 L190 84 C91 109 93 204 211 154'
const dot = (x: number, y: number) => `M${x} ${y}l1 1`
const pair = (x: number, y: number) => [dot(x + 10, y), dot(x - 10, y)]
const triple = (x: number, y: number) => [...pair(x, y), dot(x, y - 16)]
const loop = 'M118 126 Q173 66 201 88 Q247 129 118 126 L103 126'

export const strokes: Record<string, string[]> = {
  ا: ['M157 32 Q165 99 160 126'],
  ب: [bowl, dot(160, 150)], ت: [bowl, ...pair(160, 82)], ث: [bowl, ...triple(160, 82)],
  ج: [jim, dot(163, 125)], ح: [jim], خ: [jim, dot(155, 37)],
  د: [dal], ذ: [dal, dot(157, 39)], ر: [ra], ز: [ra, dot(176, 59)],
  س: [sin], ش: [sin, ...triple(208, 70)],
  ص: [sad], ض: [sad, dot(212, 57)],
  ط: [ta, loop], ظ: [ta, loop, dot(189, 59)],
  ع: [ain], غ: [ain, dot(160, 27)],
  ف: ['M225 90 C216 55 180 102 202 105 Q220 109 225 90 Q241 129 201 126 Q38 143 93 82', dot(210, 51)],
  ق: ['M211 95 C201 55 165 112 193 112 Q212 112 211 95 C240 162 77 206 105 113', ...pair(198, 55)],
  ك: ['M213 33 L218 109 Q225 130 141 126 Q83 128 104 90', 'M169 63 L144 82 Q183 90 141 102'],
  ل: ['M194 29 L201 124 C204 170 98 182 117 110'],
  م: ['M187 112 C203 57 121 121 186 120 Q192 89 141 117 Q123 126 140 176'],
  ن: ['M202 92 C234 176 86 188 118 103', dot(157, 90)],
  ه: ['M162 70 C225 106 167 140 138 119 Q116 105 162 70'],
  و: ['M188 104 C173 45 122 121 165 118 Q181 117 188 104 Q194 152 112 168'],
  ي: ['M214 74 C192 44 151 110 181 112 C285 117 63 226 107 112', ...pair(154, 182)],
}

export const phrases = [
  ['هَذَا بَيْتِي', 'Hâdhâ baytî', 'Voici ma maison.'],
  ['هَذَا كِتَابِي', 'Hâdhâ kitâbî', 'Voici mon livre.'],
  ['هَذِهِ مَدْرَسَتِي', 'Hâdhihi madrasatî', 'Voici mon école.'],
  ['أَنَا أَكْتُبُ بِالْقَلَمِ', 'Anâ aktubu bil-qalam', 'J’écris avec le stylo.'],
  ['أَنَا أَقْرَأُ كِتَابًا', 'Anâ aqra’u kitâban', 'Je lis un livre.'],
  ['أُحِبُّ اللُّغَةَ الْعَرَبِيَّةَ', 'Uḥibbu l-lughata l-‘arabiyya', 'J’aime la langue arabe.'],
  ['الْقَمَرُ جَمِيلٌ', 'Al-qamaru jamîl', 'La lune est belle.'],
  ['السَّلَامُ عَلَيْكُمْ', 'As-salâmu ‘alaykum', 'Que la paix soit sur vous.'],
  ['بِسْمِ اللَّهِ', 'Bismi Llâh', 'Au nom d’Allah.'],
  ['الْحَمْدُ لِلَّهِ', 'Al-ḥamdu li-Llâh', 'Louange à Allah.'],
]

export const unmarked = (text: string) => text.replace(/[ً-ْٰـ]/g, '')
