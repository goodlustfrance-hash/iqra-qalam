import { DegreeBadge } from '@/components/citadelle/DegreeBadge'
import type { Lang } from '@/lib/i18n/translations'

function tr(fr: string, en: string, es: string, id: string, zh: string) {
  return { fr, en, es, id, zh }
}
const degree = {
  sahih: tr('Authentique', 'Authentic', 'Auténtico', 'Sahih', '健全'),
  hasan: tr('Bon', 'Good', 'Bueno', 'Hasan', '良好'),
  chain: tr('Chaîne bonne', 'Good chain', 'Cadena buena', 'Sanad hasan', '传述系统良好'),
  supported: tr('Bon par corroboration', 'Good by corroboration', 'Bueno por corroboración', 'Hasan karena penguat', '因佐证而良好'),
  weak: tr('Faible', 'Weak', 'Débil', 'Daif', '羸弱'),
  fabricated: tr('Récit jugé fabriqué', 'Report graded fabricated', 'Relato considerado inventado', 'Riwayat dinilai palsu', '传述被评为伪造'),
  addition: tr('Ajout jugé irrégulier', 'Addition graded irregular', 'Añadido considerado irregular', 'Tambahan dinilai syaz', '增文被判为反常'),
}
const tone = { sahih: 'green', hasan: 'blue', chain: 'blue', supported: 'blue', weak: 'red', fabricated: 'red', addition: 'red' } as const
const title = tr('Degré du récit', 'Report grading', 'Grado del relato', 'Derajat riwayat', '传述等级')
const scope = tr('Récit sur la récitation', 'Report on recitation', 'Relato sobre la recitación', 'Riwayat tentang bacaan', '有关诵读的传述')
const quranOnly = tr('Passage du Coran. Les degrés des hadiths ne s’appliquent pas aux versets.', 'Quranic passage. Hadith grades do not apply to verses.', 'Pasaje del Corán. Los grados del hadiz no se aplican a las aleyas.', 'Ayat Al-Qur’an tidak dinilai dengan derajat hadis.', '这是《古兰经》经文，不适用圣训等级。')
const other = tr('Autre avis', 'Another assessment', 'Otra valoración', 'Pendapat lain', '其他意见')
const related = tr('Récit distinct', 'Separate report', 'Relato distinto', 'Riwayat lain', '另一传述')

type Grade = keyof typeof degree
type Opinion = { grade: Grade; author: string; url: string; separate?: boolean }
type Review = { opinions: Opinion[]; note?: ReturnType<typeof tr> }
const albani = 'Al-Albânî'
const arnaut = 'Chu‘ayb al-Arna’ût'
const zai = 'Zubair Ali Zai'
const dorar = (id: string) => 'https://dorar.net/h/' + id + '?osoul=1'
const sunnah = (id: string) => 'https://sunnah.com/' + id
const sourceLabel = tr('Lire le récit', 'Read the report', 'Leer el relato', 'Baca riwayat', '阅读原文')
function opinion(grade: Grade, author: string, url: string, separate = false): Opinion {
  return { grade, author, url, separate }
}
function hadith(grade: Grade, author: string, id: string): Opinion {
  return opinion(grade, author, sunnah(id))
}
const protect: Review = {
  opinions: [hadith('hasan', albani + ' · Ahmad Châkir', 'tirmidhi:3575'), hadith('chain', zai, 'tirmidhi:3575')],
  note: tr('Trois lectures de chacune des sourates 112, 113 et 114, matin et soir.', 'Recite each of chapters 112, 113 and 114 three times morning and evening.', 'Tres lecturas de cada una de las suras 112, 113 y 114 por la mañana y por la tarde.', 'Baca surah 112, 113 dan 114 masing-masing tiga kali pagi dan petang.', '早晚各诵读第112、113、114章三遍。'),
}
const health: Review = {
  opinions: [hadith('chain', albani, 'abudawud:5090'), hadith('weak', zai, 'abudawud:5090')],
  note: tr('Le récit réunit les passages 20 et 21 et mentionne trois répétitions matin et soir.', 'The report combines passages 20 and 21 and mentions three repetitions morning and evening.', 'El relato reúne los pasajes 20 y 21 y menciona tres repeticiones por la mañana y por la tarde.', 'Riwayat ini memuat bagian 20 dan 21 serta menyebut tiga kali pagi dan petang.', '该传述包括第20和21段，提到早晚各三遍。'),
}
const blessing = tr('Le récit porte sur la prière pour le Prophète ﷺ. La formule développée du recueil ne lui est pas attribuée ici.', 'The report concerns blessings on the Prophet ﷺ. It does not establish the full wording in this collection.', 'El relato trata de las bendiciones sobre el Profeta ﷺ y no acredita la fórmula completa del libro.', 'Hadis ini tentang selawat kepada Nabi ﷺ. Redaksi lengkap dalam kitab ini tidak dinisbatkan kepada beliau.', '这段圣训谈及为先知 ﷺ 祝福，并非此选集完整祷词的出处。')

// Le lecteur transmet la piste de base, y compris pour les quatre variantes du soir.
const reviews: Record<string, Review> = {
  'fatiha.mp3': {
    opinions: [hadith('sahih', albani, 'abudawud:775'), hadith('chain', zai, 'abudawud:775')],
    note: tr('Seule la demande de protection avant Al-Fâtiha est visée ici.', 'Only the prayer for refuge before Al-Fatiha is assessed here.', 'Solo se valora la petición de protección anterior a Al-Fátiha.', 'Penilaian ini hanya untuk bacaan perlindungan sebelum Al-Fatihah.', '评级仅针对开端章前的求护词。'),
  },
  'ayat-al-kursi.mp3': {
    opinions: [opinion('sahih', 'Al-Hâkim · Al-Mustadrak 1/562', sunnah('hisn:75')), opinion('addition', 'Al-Albânî · As-Silsila as-sahîha 7/743', 'https://dorar.net/h/UA2ZPwXk/osoul')],
    note: tr('La réserve concerne la précision « matin et soir » dans une version du récit.', 'The reservation concerns the morning and evening detail in one version.', 'La reserva afecta a la mención de la mañana y la tarde en una versión.', 'Catatan ini menyangkut tambahan pagi dan petang dalam satu versi.', '争议针对其中一个版本中关于早晚诵读的增文。'),
  },
  'baqara-285-286.mp3': {
    opinions: [opinion('sahih', 'Al-Bukhârî 5009', sunnah('bukhari:5009'))],
    note: tr('Le mérite rapporté concerne la lecture de nuit.', 'The reported merit concerns recitation at night.', 'El mérito se refiere a la lectura nocturna.', 'Keutamaan ini untuk bacaan malam hari.', '所述功德针对夜间诵读。'),
  },
  'tawba-129.mp3': {
    opinions: [opinion('chain', 'Ibn Bâz · 26/65', dorar('kpq6MnwM')), opinion('weak', 'Al-Albânî · Da‘îf at-Targhîb 382', 'https://dorar.net/h/kTKL4yed/osoul')],
    note: tr('Ibn Bâz rapporte les sept répétitions matin et soir du compagnon Abû ad-Dardâ’. Elles restent facultatives dans ce parcours.', 'Ibn Baz traces seven repetitions morning and evening to the Companion Abu ad-Darda. They are optional here.', 'Ibn Baz atribuye las siete repeticiones por la mañana y por la tarde al compañero Abu ad-Dardá. Aquí son opcionales.', 'Ibnu Baz menisbatkan tujuh bacaan pagi dan petang kepada sahabat Abu Darda. Di sini sifatnya opsional.', '伊本·巴兹将早晚各诵七遍的做法追溯至圣门弟子艾布·达尔达，此处为自选。'),
  },
  'al-ikhlas.mp3': protect,
  'al-falaq.mp3': protect,
  'an-nas.mp3': protect,
  'asbahna-matin.mp3': { opinions: [opinion('chain', 'Al-Haythamî · Majma‘ az-zawâ’id 10/117', dorar('13QVLQ7P'))] },
  'fitrat-islam-matin.mp3': { opinions: [opinion('sahih', 'Al-Albânî · Sahîh al-Jâmi‘ 4674', dorar('GLuDBTFW'))] },
  'inni-asbahtu-matin.mp3': {
    opinions: [opinion('weak', arnaut + ' · Zâd al-ma‘âd 2/342', 'https://dorar.net/h/N8OyZfIv/osoul'), opinion('fabricated', 'Al-Albânî · As-Silsila ad-da‘îfa 6070', dorar('h85SNXA3'))],
    note: tr('Ces jugements portent sur le récit qui promet un bienfait après trois répétitions.', 'These grades concern the report promising a benefit after three repetitions.', 'Se valora el relato que promete un beneficio tras tres repeticiones.', 'Penilaian ini terkait riwayat yang menjanjikan keutamaan setelah tiga bacaan.', '评级针对诵读三次后获得恩惠的传述。'),
  },
  'ma-asbaha-matin.mp3': {
    opinions: [hadith('weak', albani + ' · ' + arnaut, 'abudawud:5073'), opinion('chain', 'Ibn Bâz · Hisn al-Muslim 81', sunnah('hisn:81'))],
    note: tr('Le compteur suit l’avis d’Ibn Bâz pour le matin et le soir.', 'The morning and evening counter follows Ibn Baz’s assessment.', 'El contador de mañana y tarde sigue la valoración de Ibn Baz.', 'Penghitung pagi dan petang mengikuti penilaian Ibnu Baz.', '早晚计数依据伊本·巴兹的评定。'),
  },
  'ya-rabbi-laka-l-hamd.mp3': {
    opinions: [hadith('weak', albani + ' · ' + arnaut, 'ibnmajah:3801'), hadith('chain', zai, 'ibnmajah:3801')],
  },
  'raditou-billahi.mp3': {
    opinions: [opinion('chain', 'Ibn Bâz · 26/28', 'https://dorar.net/h/YxwUoX1J'), hadith('weak', albani, 'abudawud:5072'), hadith('chain', zai, 'abudawud:5072')],
    note: tr('Les trois répétitions matin et soir suivent la version jugée bonne par Ibn Bâz. Elle se termine par « comme prophète ». Le recueil ajoute « et messager ».', 'Three repetitions morning and evening follow the version accepted by Ibn Baz. It ends with “as Prophet”. The collection adds “and Messenger”.', 'Las tres repeticiones por la mañana y por la tarde siguen la versión aceptada por Ibn Baz. Termina en «como profeta». El libro añade «y mensajero».', 'Tiga kali pagi dan petang mengikuti versi yang diterima Ibnu Baz. Riwayat berakhir dengan “sebagai nabi”. Kitab menambahkan “dan rasul”.', '早晚各三遍依据伊本·巴兹认可的版本。该版本以“为先知”结尾，本书另加“和使者”。'),
  },
  'subhana-llahi-wa-bihamdihi.mp3': {
    opinions: [opinion('sahih', 'Muslim 2726a', sunnah('muslim:2726a'))],
    note: tr('Le récit de Juwayriya situe les trois répétitions le matin, après la prière de l’aube.', 'Juwayriya’s report places the three repetitions in the morning after dawn prayer.', 'El relato de Juwayriya sitúa las tres repeticiones por la mañana tras la oración del alba.', 'Riwayat Juwairiyah menyebut tiga kali pada pagi hari setelah salat Subuh.', '朱韦丽叶的传述提到晨礼后诵读三遍。'),
  },
  'bismillahi-lladhi.mp3': {
    opinions: [hadith('sahih', albani + ' · ' + zai, 'abudawud:5088')],
    note: tr('Le récit mentionne trois répétitions matin et soir.', 'The report mentions three repetitions morning and evening.', 'El relato menciona tres repeticiones por la mañana y por la tarde.', 'Riwayat menyebut tiga kali pagi dan petang.', '传述提到早晚各三遍。'),
  },
  'allahumma-inna-naoudhou.mp3': {
    opinions: [opinion('supported', 'Al-Albânî · Sahîh at-Targhîb 36', dorar('mPHTtyAI')), opinion('weak', arnaut + ' · Ahmad 19606', 'https://dorar.net/h/VU0BQ8ew/osoul')],
    note: tr('Al-Arna’ût évalue une chaîne précise. Al-Albânî tient compte d’autres transmissions.', 'Al-Arna’ut assesses one chain. Al-Albani considers supporting reports.', 'Al-Arna’ut evalúa una cadena. Al-Albani considera otros testimonios.', 'Al-Arna’ut menilai satu sanad. Al-Albani memperhitungkan riwayat penguat.', '阿尔瑙特评定单一传述系统，艾勒巴尼也考虑其他佐证。'),
  },
  'aoudhou-bikalimati-llahi.mp3': {
    opinions: [opinion('sahih', 'Muslim 2709a', sunnah('muslim:2709a')), opinion('sahih', 'Al-Albânî · At-Tirmidhî 3604', dorar('sUT2BhMg'), true)],
    note: tr('Muslim mentionne le soir. La version d’At-Tirmidhî précise trois répétitions le soir.', 'Muslim mentions the evening. At-Tirmidhi specifies three repetitions in the evening.', 'Muslim menciona la tarde. At-Tirmidhi precisa tres repeticiones por la tarde.', 'Muslim menyebut waktu petang. At-Tirmidzi menyebut tiga kali pada petang hari.', '穆斯林提到傍晚，提尔密济的版本提到傍晚诵读三遍。'),
  },
  'al-hamm-wal-hazan.mp3': {
    opinions: [opinion('sahih', 'Al-Bukhârî 6369', sunnah('bukhari:6369')), opinion('weak', albani + ' · Abû Dâwûd 1555', sunnah('abudawud:1555'), true)],
    note: tr('Al-Bukhârî rapporte une formule proche. Le récit qui précise le matin et le soir est distinct.', 'Al-Bukhari reports similar wording. A separate report specifies morning and evening.', 'Al-Bujari recoge una fórmula similar. Otro relato especifica la mañana y la tarde.', 'Al-Bukhari meriwayatkan redaksi serupa. Riwayat lain menyebut pagi dan petang.', '布哈里记载了相近的祷词，另一传述提到早晚。'),
  },
  'afini-fi-badani.mp3': health,
  'al-kufr-wal-faqr.mp3': health,
  'sayyid-al-istighfar.mp3': { opinions: [opinion('sahih', 'Al-Bukhârî 6306', sunnah('bukhari:6306'))] },
  'astaghfiru-llah-al-qayyum.mp3': {
    opinions: [hadith('sahih', albani, 'abudawud:1517'), hadith('hasan', zai, 'abudawud:1517')],
  },
  'la-ilaha-illa-llah-wahdahu-10.mp3': {
    opinions: [opinion('sahih', 'Muslim 2693', sunnah('muslim:2693')), opinion('sahih', arnaut + ' · Ahmad 23518', 'https://dorar.net/hadith/sharh/147760', true)],
    note: tr('Le récit d’Ahmad précise dix répétitions après le Fajr et dix après le Maghrib.', 'Ahmad’s report specifies ten repetitions after Fajr and ten after Maghrib.', 'El relato de Ahmad indica diez repeticiones tras el Fajr y diez tras el Maghrib.', 'Riwayat Ahmad menyebut sepuluh kali setelah Subuh dan sepuluh kali setelah Magrib.', '艾哈迈德的传述提到晨礼后和昏礼后各诵十遍。'),
  },
  'subhanaka-llahumma-wa-bihamdika.mp3': {
    opinions: [hadith('sahih', albani + ' · ' + zai, 'tirmidhi:3433')],
    note: tr('Ce récit concerne la fin d’une assemblée.', 'This report concerns the end of a gathering.', 'El relato trata del final de una reunión.', 'Riwayat ini tentang penutup majelis.', '传述讲的是聚会结束时的祷词。'),
  },
  'salat-ala-sayyidina-muhammad.mp3': {
    opinions: [opinion('sahih', 'Al-Bukhârî 4797', sunnah('bukhari:4797'))],
    note: blessing,
  },
}

export function Grading({ recording, lang, verse }: { recording: string; lang: Lang; verse: boolean }) {
  const review = reviews[recording]
  return (
    <section lang={lang} className="mt-4 rounded-xl bg-parchment-100/80 p-3 text-sm leading-relaxed dark:bg-primary-950/60">
      {!review ? <p>{quranOnly[lang]}</p> : <>
        <h3 className="font-semibold">{verse && recording !== 'fatiha.mp3' ? scope[lang] : title[lang]}</h3>
        {review.note && <p className="mt-1">{review.note[lang]}</p>}
        {review.opinions.map(({ grade, author, url, separate }, i) => (
          <div key={author} className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
            {i > 0 && <strong>{separate ? related[lang] : other[lang]}</strong>}
            <DegreeBadge tone={tone[grade]}>{degree[grade][lang]}</DegreeBadge>
            <span>{author}</span>
            {!url.includes('sunnah.com/hisn:') && review.opinions.findIndex(item => item.url === url) === i &&
              <a className="text-xs underline underline-offset-2" href={url}>{sourceLabel[lang]}</a>}
          </div>
        ))}
      </>}
    </section>
  )
}
