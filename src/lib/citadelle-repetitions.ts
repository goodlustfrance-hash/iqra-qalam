// Le nombre porte sur le libellé de l’étape, jamais sur le commentaire du récit.
type Step = [label: string, target: number | null]
export type RecitationPlan = {
  steps: Step[]
  note?: string
  period?: 'both' | 'morning' | 'evening' | 'day'
  source?: [string, string]
}

const both = (count: number, note?: string): RecitationPlan =>
  ({ steps: [['Formule', count]], period: 'both', note })
const surahs = (n: number): Step[] => [['Al-Ikhlâs', n], ['Al-Falaq', n], ['An-Nâs', n]]
const praise = (n: number): Step[] => [['Subhân Allâh', 33], ['Al-hamdu lillâh', 33], ['Allâhu akbar', n]]
const dailyRepentance: RecitationPlan = {
  period: 'day', steps: [['Repentir et demande de pardon', 100]],
  note: 'Les fiches 96, 249 et 253 décrivent la même pratique quotidienne. Le nombre concerne le repentir, sans imposer une formulation unique.',
  source: ['Muslim n° 2702b', 'https://sunnah.com/muslim:2702b'],
}
const written = 'Les répétitions sont déjà écrites dans le texte.'
const disputed = 'Nombre retenu selon Al-Albânî. Les avis divergent.'
const ibnBaz = 'Selon la chaîne jugée bonne par Ibn Bâz. Les avis divergent.'
const plans: Partial<Record<number, RecitationPlan>> = {
  19: { steps: [['Lecture libre', null]], note: 'La version citée ne fixe pas trois lectures de cette invocation.' },
  31: {
    steps: [['Allâhu akbar kabîrâ', 3], ['Al-hamdu lillâhi kathîrâ', 3], ['Subhân Allâhi bukratan wa asîlâ', 3], ['Demande de protection', 1]],
    note: 'Version jugée bonne par corroboration par Al-Arna’ût et faible par Al-Albânî. Les deux premières séries sont déjà écrites.',
  },
  33: { steps: [['Glorification en inclinaison', 3]], note: disputed },
  41: { steps: [['Glorification en prosternation', 3]], note: disputed },
  48: { steps: [['Rabbi ghfir lî', 2]], note: written },
  66: { steps: [['Astaghfirullâh', 3], ['Allâhumma anta s-salâm…', 1]] },
  67: {
    steps: [['Lâ ilâha illa Llâh… jusqu’à « qadîr »', 3], ['Allâhumma lâ mâni‘a…', 1]],
    note: 'La variante du n° 6473 précise trois répétitions pour la première formule. Le n° 844 donne la suite.',
    source: ['Al-Bukhârî n° 6473', 'https://sunnah.com/bukhari:6473'],
  },
  69: { steps: [...praise(33), ['Lâ ilâha illa Llâh…', 1]], note: 'Après la prière, la dernière formule complète la centaine.' },
  70: { steps: surahs(1), note: 'Après chaque prière.' },
  71: { steps: [['Verset du Trône après la prière obligatoire', 1]] },
  72: { steps: [['Après le Fajr', 10], ['Après le Maghrib', 10]] },
  75: both(1),
  76: { steps: surahs(3), period: 'both' },
  77: both(1), 78: both(1), 79: both(1), 80: both(4, ibnBaz), 81: both(1, ibnBaz),
  82: { steps: [['Demande de santé', 3], ['Demande de protection', 3]], period: 'both' },
  83: { period: 'both', steps: [['Lecture libre', null]], note: 'Selon Ibn Bâz, les sept récitations matin et soir sont rapportées du compagnon Abû ad-Dardâ’.' },
  84: both(1), 85: both(1), 86: both(3),
  87: { ...both(3, ibnBaz), source: ['Ibn Bâz, Fatwas 26/28', 'https://dorar.net/h/YxwUoX1J'] },
  88: both(1), 89: both(1, ibnBaz), 90: both(1), 91: both(100),
  92: {
    ...both(10, 'Dix après le Fajr ou après le Maghrib selon Ahmad. Une seule récitation matin et soir est aussi rapportée par Abû Dâwûd n° 5077. Ces variantes ne se cumulent pas.'),
    source: ['Ahmad n° 23518', 'https://dorar.net/h/edSyBdq5'],
  },
  93: { period: 'day', steps: [['Lâ ilâha illa Llâh…', 100]], note: 'Le texte arabe de la Citadelle propose le matin. Muslim n° 2691 indique cent récitations sur la journée, matin et soir confondus.' },
  94: { period: 'morning', steps: [['Formule complète', 3]] },
  95: { period: 'morning', steps: [['Après le Fajr', 1]] },
  96: dailyRepentance,
  97: { period: 'evening', steps: [['Demande de protection', 3]] },
  98: both(10, 'Variante discutée. Al-Mundhirî et Al-Haythamî ont jugé la chaîne bonne. Al-Albânî a jugé le récit faible.'),
  99: { steps: [['Cycle complet avant de dormir', 3]], note: 'Chaque cycle comprend le souffle dans les mains, les trois sourates et le passage des mains sur le corps.' },
  104: { steps: [['Lecture libre', null]], note: 'Al-Albânî exclut la précision « trois fois » de son authentification.' },
  106: { steps: praise(34), note: 'Au coucher, la dernière série comprend 34 proclamations.' },
  114: { steps: [['Crachotement léger à gauche', 3], ['Demande de protection contre Satan', 3]] },
  119: { steps: [['Subhâna l-Maliki l-Quddûs', 3]], note: 'Prolonger la troisième glorification.' },
  130: { steps: [['Lecture libre', null]], note: 'Les trois récitations viennent du compagnon Ibn ‘Abbâs.' },
  138: { steps: [['Demande de protection', 1], ['Crachotement léger à gauche', 3]] },
  148: { steps: [['Demande de guérison', 7]] },
  170: { steps: [['Allâhumma aghithnâ', 3]], note: written },
  186: { steps: [['« Je jeûne »', 2]], note: written },
  195: { steps: [['Rabbi ghfir lî wa tub ‘alayya…', 100]], note: 'Seule la demande de pardon se répète au cours de la même assemblée.' },
  206: { steps: [['Ouverture et versets', 1], ['Al-hamdu lillâh', 3], ['Allâhu akbar', 3], ['Demande de pardon finale', 1]], note: written },
  207: { steps: [['Allâhu akbar', 3], ['Invocation du voyage', 1]], note: written },
  217: { steps: [['Allâhu akbar', 3], ['Suite de l’invocation', 1]], note: 'À chaque hauteur sur le chemin du retour.' },
  234: { steps: [['Takbîr à chaque passage devant la Pierre noire', 1]] },
  236: { steps: [['Proclamation de l’unicité d’Allah', 3]], note: 'À as-Safâ puis à al-Marwa, faire des invocations entre les récitations. Le verset introductif se lit au début.' },
  239: { steps: [['Takbîr par stèle', 7]], note: 'Un takbîr par caillou. Remettre le compteur à zéro pour la stèle suivante.' },
  243: { steps: [['Bismillâh', 3], ['A‘ûdhu billâhi wa qudratihi…', 7]] },
  248: { period: 'day', steps: [['Demande de pardon', null]], note: 'Plus de 70 fois par jour selon le récit, sans total exact.' },
  249: dailyRepentance, 253: dailyRepentance,
  254: { period: 'day', steps: [['Subhân Allâhi wa bihamdih', 100]] },
  255: { steps: [['Lâ ilâha illa Llâh…', 10]], note: 'Le récit ne précise pas de moment particulier.' },
  258: { period: 'day', steps: [['Subhân Allâh', 100]], note: 'Cent glorifications dans le récit sur les bonnes actions quotidiennes.' },
}

const unspecified: RecitationPlan = { steps: [['Nombre non précisé', null]] }
export function recitationPlan(id: number): RecitationPlan {
  return plans[id] ?? unspecified
}
