export interface QoriOption {
  id: string;
  name: string;
  alquranEdition: string;
  everyayahFolder: string;
  mp3quranServer?: string;
  mp3quranV4Query?: string;
  mp3quranV4Code?: string;
  style?: string;
}

export const QORI_LIST: QoriOption[] = [
  {
    id: 'alafasy',
    name: 'Mishary Rasyid Alafasy',
    alquranEdition: 'ar.alafasy',
    everyayahFolder: 'Alafasy_128kbps',
    mp3quranServer: 'https://server8.mp3quran.net/afs',
    mp3quranV4Query: 'Alafasy',
    style: 'Murattal',
  },
  {
    id: 'yasser',
    name: 'Yasser Ad-Dussary',
    alquranEdition: 'ar.alafasy',
    everyayahFolder: 'Yasser_Ad-Dussary_128kbps',
    mp3quranServer: 'https://server11.mp3quran.net/yasser',
    mp3quranV4Query: 'Dussary',
    style: 'Murattal',
  },
  {
    id: 'husary',
    name: 'Mahmoud Khalil Al-Husary',
    alquranEdition: 'ar.husary',
    everyayahFolder: 'Husary_128kbps',
    mp3quranServer: 'https://server13.mp3quran.net/husr',
    mp3quranV4Query: 'Husary',
    mp3quranV4Code: 'mahmoud-husary/r1',
    style: 'Murattal',
  },
  {
    id: 'sudais',
    name: 'Abdurrahman As-Sudais',
    alquranEdition: 'ar.abdurrahmaansudais',
    everyayahFolder: 'Abdurrahmaan_As-Sudais_192kbps',
    mp3quranServer: 'https://server11.mp3quran.net/sds',
    mp3quranV4Query: 'Sudais',
    style: 'Murattal',
  },
  {
    id: 'shuraim',
    name: 'Saud bin Ibrahim Al-Shuraim',
    alquranEdition: 'ar.saoodshuraym',
    everyayahFolder: 'Saood_ash-Shuraym_128kbps',
    mp3quranServer: 'https://server7.mp3quran.net/shur',
    mp3quranV4Query: 'Shuraim',
    style: 'Murattal',
  },
  {
    id: 'maher',
    name: "Mahir al-Mu'aiqly",
    alquranEdition: 'ar.mahermuaiqly',
    everyayahFolder: 'MaherAlMuaiqly128kbps',
    mp3quranServer: 'https://server12.mp3quran.net/maher',
    mp3quranV4Query: 'Muaiqly',
    style: 'Murattal',
  },
  {
    id: 'bukhatir',
    name: 'Salah Abdul Rahman Bukhatir',
    alquranEdition: 'ar.alafasy',
    everyayahFolder: 'Salaah_AbdulRahman_Bukhatir_128kbps',
    mp3quranServer: 'https://server8.mp3quran.net/bu_khtr',
    mp3quranV4Query: 'Bukhatir',
    style: 'Murattal',
  },
  {
    id: 'hudhaify',
    name: 'Ali bin Abdurrahman Al-Hudhaify',
    alquranEdition: 'ar.hudhaify',
    everyayahFolder: 'Hudhaify_128kbps',
    mp3quranServer: 'https://server9.mp3quran.net/hthfi',
    mp3quranV4Query: 'Hudhaify',
    style: 'Murattal',
  },
  {
    id: 'shatri',
    name: 'Abu Bakr Ash-Shatri',
    alquranEdition: 'ar.shaatree',
    everyayahFolder: 'Abu_Bakr_Ash-Shaatree_128kbps',
    mp3quranServer: 'https://server11.mp3quran.net/shatri',
    mp3quranV4Query: 'Shatri',
    style: 'Murattal',
  },
];

export function getQoriById(id: string): QoriOption {
  return QORI_LIST.find((q) => q.id === id) || QORI_LIST[0];
}

export interface MushafFontOption {
  id: 'kfgqpc' | 'amiri_quran' | 'scheherazade' | 'lateef' | 'noto_naskh';
  label: string;
  cssClass: string;
  fontFamily: string;
}

export const MUSHAF_FONT_OPTIONS: MushafFontOption[] = [
  {
    id: 'kfgqpc',
    label: 'Mushaf Madinah (KFGQPC)',
    cssClass: 'font-mushaf-kfgqpc',
    fontFamily: "'KFGQPC Uthman Taha Naskh', 'Amiri Quran', 'Scheherazade New', serif",
  },
  {
    id: 'amiri_quran',
    label: 'Amiri Quran (Utsmani Klasik)',
    cssClass: 'font-mushaf-amiri',
    fontFamily: "'Amiri Quran', 'Amiri', serif",
  },
  {
    id: 'scheherazade',
    label: 'Scheherazade New (Naskh Jelas)',
    cssClass: 'font-mushaf-scheherazade',
    fontFamily: "'Scheherazade New', 'Amiri Quran', serif",
  },
  {
    id: 'lateef',
    label: 'Lateef (Nasta‘liq Ringan)',
    cssClass: 'font-mushaf-lateef',
    fontFamily: "'Lateef', 'Amiri Quran', serif",
  },
  {
    id: 'noto_naskh',
    label: 'Noto Naskh Arabic (Modern)',
    cssClass: 'font-mushaf-noto',
    fontFamily: "'Noto Naskh Arabic', 'Amiri', serif",
  },
];

export type MushafSoftThemeId = 'cream' | 'green' | 'pink' | 'purple' | 'blue';

export interface MushafSoftThemePreset {
  id: MushafSoftThemeId;
  bg: string;
  surface: string;
  border: string;
  ink: string;
  muted: string;
  accent: string;
  swatch: string;
  cssClass: string;
}

export const MUSHAF_SOFT_THEMES: MushafSoftThemePreset[] = [
  {
    id: 'cream',
    bg: '#FAF4E6',
    surface: '#FCF8EE',
    border: '#E5D8BC',
    ink: '#261E14',
    muted: '#6E5E48',
    accent: '#146C43',
    swatch: '#F3E7CC',
    cssClass: 'mushaf-theme-cream',
  },
  {
    id: 'green',
    bg: '#EEF6F0',
    surface: '#F4FAF6',
    border: '#CDE2D3',
    ink: '#15291D',
    muted: '#486855',
    accent: '#146C43',
    swatch: '#D4EBDC',
    cssClass: 'mushaf-theme-green',
  },
  {
    id: 'pink',
    bg: '#FDF1F4',
    surface: '#FEF6F8',
    border: '#F0D0D9',
    ink: '#2E1821',
    muted: '#784F5E',
    accent: '#9D2F57',
    swatch: '#F7DAE3',
    cssClass: 'mushaf-theme-pink',
  },
  {
    id: 'purple',
    bg: '#F4F1FB',
    surface: '#F8F6FD',
    border: '#DCD2F0',
    ink: '#201833',
    muted: '#5D527A',
    accent: '#5B3E96',
    swatch: '#E3DAF7',
    cssClass: 'mushaf-theme-purple',
  },
  {
    id: 'blue',
    bg: '#EEF5FC',
    surface: '#F4F9FE',
    border: '#CBE0F2',
    ink: '#132436',
    muted: '#46617C',
    accent: '#1E5B8A',
    swatch: '#D3E6F8',
    cssClass: 'mushaf-theme-blue',
  },
];

export function getSoftThemePreset(id?: string): MushafSoftThemePreset {
  return MUSHAF_SOFT_THEMES.find((t) => t.id === id) || MUSHAF_SOFT_THEMES[0];
}

export interface TafsirOption {
  id: 'jalalayn' | 'saadi' | 'mokhtasar';
  label: string;
  arabicName: string;
  subtitle: string;
  author: string;
  languageCountLabel: string;
  quranComTafsirId: number;
}

export const MUSHAF_TAFSIR_OPTIONS: TafsirOption[] = [
  {
    id: 'jalalayn',
    label: 'Tafsir Al-Jalalayn',
    arabicName: 'تفسير الجلالين',
    subtitle: 'Classic concise Qur’anic exegesis integrated with automatic language translation.',
    author: 'Jalal al-Din al-Mahalli & Jalal al-Din al-Suyuti',
    languageCountLabel: '25 languages',
    quranComTafsirId: 169,
  },
  {
    id: 'saadi',
    label: 'Tafsir Al-Saadi',
    arabicName: 'تفسير السعدي',
    subtitle: 'Taysir al-Karim al-Rahman fi Tafsir Kalam al-Mannan',
    author: 'Abdul-Rahman ibn Nasir al-Saadi',
    languageCountLabel: '8 languages',
    quranComTafsirId: 16,
  },
  {
    id: 'mokhtasar',
    label: 'Tafsir Al-Mukhtasar',
    arabicName: 'المختصر في تفسير القرآن الكريم',
    subtitle: 'Interpreting the Noble Quran. A concise explanation of the meanings of the Noble Quran.',
    author: 'Tafsir Center for Quranic Studies',
    languageCountLabel: '29 languages',
    quranComTafsirId: 169,
  },
];

export interface SurahPageMeta {
  number: number;
  startPage: number;
  endPage: number;
  revelationOrder: number;
  juzStart: number;
  juzEnd: number;
  arabicName: string;
  latinName: string;
  meaningId: string;
}

// Standard Madinah Mushaf (604 pages) start/end pages & revelation order for all 114 Surahs
const RAW_SURAH_META: Array<[number, number, number, number, number, number, string, string, string]> = [
  [1, 1, 1, 5, 1, 1, 'سُورَةُ ٱلْفَاتِحَةِ', 'Al-Fātihah', 'Pembukaan'],
  [2, 2, 49, 87, 1, 3, 'سُورَةُ الْبَقَرَةِ', 'Al-Baqarah', 'Sapi Betina'],
  [3, 50, 76, 89, 3, 4, 'سُورَةُ آلِ عِمْرَانَ', "Āli 'Imrān", "Keluarga 'Imran"],
  [4, 77, 106, 92, 4, 6, 'سُورَةُ النِّسَاءِ', "An-Nisā'", 'Wanita'],
  [5, 106, 127, 112, 6, 7, 'سُورَةُ الْمَائِدَةِ', "Al-Mā'idah", 'Hidangan'],
  [6, 128, 150, 55, 7, 8, 'سُورَةُ الْأَنْعَامِ', "Al-An'ām", 'Binatang Ternak'],
  [7, 151, 176, 39, 8, 9, 'سُورَةُ الْأَعْرَافِ', "Al-A'rāf", 'Tempat Tertinggi'],
  [8, 177, 186, 88, 9, 10, 'سُورَةُ الْأَنْفَالِ', 'Al-Anfāl', 'Rampasan Perang'],
  [9, 187, 207, 113, 10, 11, 'سُورَةُ التَّوْبَةِ', 'At-Taubah', 'Pengampunan'],
  [10, 208, 221, 51, 11, 11, 'سُورَةُ يُونُسَ', 'Yūnus', 'Nabi Yunus'],
  [11, 221, 235, 52, 11, 12, 'سُورَةُ هُودٍ', 'Hūd', 'Nabi Hud'],
  [12, 235, 248, 53, 12, 13, 'سُورَةُ يُوسُفَ', 'Yūsuf', 'Nabi Yusuf'],
  [13, 249, 255, 96, 13, 13, 'سُورَةُ الرَّعْدِ', "Ar-Ra'd", 'Guruh'],
  [14, 255, 261, 72, 13, 13, 'سُورَةُ إِبْرَاهِيمَ', 'Ibrāhīm', 'Nabi Ibrahim'],
  [15, 262, 267, 54, 14, 14, 'سُورَةُ الْحِجْرِ', 'Al-Ḥijr', 'Bukit Al-Hijr'],
  [16, 267, 281, 70, 14, 14, 'سُورَةُ النَّحْلِ', 'An-Naḥl', 'Lebah'],
  [17, 282, 293, 50, 15, 15, 'سُورَةُ الْإِسْرَاءِ', "Al-Isrā'", 'Perjalanan Malam'],
  [18, 293, 304, 69, 15, 16, 'سُورَةُ الْكَهْفِ', 'Al-Kahf', 'Penghuni Gua'],
  [19, 305, 312, 44, 16, 16, 'سُورَةُ مَرْيَمَ', 'Maryam', 'Maryam'],
  [20, 312, 321, 45, 16, 16, 'سُورَةُ طَهَ', 'Ṭāhā', 'Taha'],
  [21, 322, 331, 73, 17, 17, 'سُورَةُ الْأَنْبِيَاءِ', "Al-Anbiyā'", 'Para Nabi'],
  [22, 332, 341, 103, 17, 17, 'سُورَةُ الْحَجِّ', 'Al-Ḥajj', 'Haji'],
  [23, 342, 349, 74, 18, 18, 'سُورَةُ الْمُؤْمِنُونَ', "Al-Mu'minūn", 'Orang-Orang Mukmin'],
  [24, 350, 359, 102, 18, 18, 'سُورَةُ النُّورِ', 'An-Nūr', 'Cahaya'],
  [25, 359, 366, 42, 18, 19, 'سُورَةُ الْفُرْقَانِ', 'Al-Furqān', 'Pembeda'],
  [26, 367, 376, 47, 19, 19, 'سُورَةُ الشُّعَرَاءِ', "Asy-Syu'arā'", 'Para Penyair'],
  [27, 377, 385, 48, 19, 20, 'سُورَةُ النَّمْلِ', 'An-Naml', 'Semut'],
  [28, 385, 396, 49, 20, 20, 'سُورَةُ الْقَصَصِ', 'Al-Qaṣaṣ', 'Kisah-Kisah'],
  [29, 396, 404, 85, 20, 21, 'سُورَةُ الْعَنْكَبُوتِ', "Al-'Ankabūt", 'Laba-Laba'],
  [30, 404, 410, 84, 21, 21, 'سُورَةُ الرُّومِ', 'Ar-Rūm', 'Bangsa Romawi'],
  [31, 411, 414, 57, 21, 21, 'سُورَةُ لُقْمَانَ', 'Luqmān', 'Luqman'],
  [32, 415, 417, 75, 21, 21, 'سُورَةُ السَّجْدَةِ', 'As-Sajdah', 'Sujud'],
  [33, 418, 427, 90, 21, 22, 'سُورَةُ الْأَحْزَابِ', 'Al-Aḥzāb', 'Golongan yang Bersekutu'],
  [34, 428, 434, 58, 22, 22, 'سُورَةُ سَبَأٍ', "Saba'", 'Kaum Saba'],
  [35, 434, 440, 43, 22, 22, 'سُورَةُ فَاطِرٍ', 'Fāṭir', 'Pencipta'],
  [36, 440, 445, 41, 22, 23, 'سُورَةُ يسٓ', 'Yāsīn', 'Yasin'],
  [37, 446, 452, 56, 23, 23, 'سُورَةُ الصَّافَّاتِ', 'Aṣ-Ṣāffāt', 'Yang Bersaf-Saf'],
  [38, 453, 458, 38, 23, 23, 'سُورَةُ صٓ', 'Ṣād', 'Shad'],
  [39, 458, 467, 59, 23, 24, 'سُورَةُ الزُّمَرِ', 'Az-Zumar', 'Rombongan'],
  [40, 467, 476, 60, 24, 24, 'سُورَةُ غَافِرٍ', 'Gāfir', 'Maha Pengampun'],
  [41, 477, 482, 61, 24, 25, 'سُورَةُ فُصِّلَتْ', 'Fuṣṣilat', 'Yang Dijelaskan'],
  [42, 483, 489, 62, 25, 25, 'سُورَةُ الشُّورَىٰ', 'Asy-Syūrā', 'Musyawarah'],
  [43, 489, 495, 63, 25, 25, 'سُورَةُ الزُّخْرُفِ', 'Az-Zukhruf', 'Perhiasan'],
  [44, 496, 498, 64, 25, 25, 'سُورَةُ الدُّخَانِ', 'Ad-Dukhān', 'Kabut'],
  [45, 499, 502, 65, 25, 26, 'سُورَةُ الْجَاثِيَةِ', 'Al-Jāṡiyah', 'Yang Berlutut'],
  [46, 502, 506, 66, 26, 26, 'سُورَةُ الْأَحْقَافِ', 'Al-Aḥqāf', 'Bukit-Bukit Pasir'],
  [47, 507, 510, 95, 26, 26, 'سُورَةُ مُحَمَّدٍ', 'Muḥammad', 'Nabi Muhammad'],
  [48, 511, 515, 111, 26, 26, 'سُورَةُ الْفَتْحِ', 'Al-Fatḥ', 'Kemenangan'],
  [49, 515, 517, 106, 26, 26, 'سُورَةُ الْحُجُرَاتِ', 'Al-Ḥujurāt', 'Kamar-Kamar'],
  [50, 518, 520, 34, 26, 26, 'سُورَةُ قٓ', 'Qāf', 'Qaf'],
  [51, 520, 523, 67, 26, 27, 'سُورَةُ الذَّارِيَاتِ', 'Aż-Żāriyāt', 'Angin yang Menerbangkan'],
  [52, 523, 525, 76, 27, 27, 'سُورَةُ الطُّورِ', 'Aṭ-Ṭūr', 'Bukit Thur'],
  [53, 526, 528, 23, 27, 27, 'سُورَةُ النَّجْمِ', 'An-Najm', 'Bintang'],
  [54, 528, 531, 37, 27, 27, 'سُورَةُ الْقَمَرِ', 'Al-Qamar', 'Bulan'],
  [55, 531, 534, 97, 27, 27, 'سُورَةُ الرَّحْمَٰنِ', 'Ar-Raḥmān', 'Maha Pengasih'],
  [56, 534, 537, 46, 27, 27, 'سُورَةُ الْوَاقِعَةِ', "Al-Wāqi'ah", 'Hari Kiamat'],
  [57, 537, 541, 94, 27, 27, 'سُورَةُ الْحَدِيدِ', 'Al-Ḥadīd', 'Besi'],
  [58, 542, 545, 105, 28, 28, 'سُورَةُ الْمُجَادِلَةِ', 'Al-Mujādalah', 'Wanita yang Mengajukan Gugatan'],
  [59, 545, 548, 101, 28, 28, 'سُورَةُ الْحَشْرِ', 'Al-Ḥasyr', 'Pengusiran'],
  [60, 549, 551, 91, 28, 28, 'سُورَةُ الْمُمْتَحَنَةِ', 'Al-Mumtaḥanah', 'Wanita yang Diuji'],
  [61, 551, 552, 109, 28, 28, 'سُورَةُ الصَّفِّ', 'Aṣ-Ṣaff', 'Barisan'],
  [62, 553, 554, 110, 28, 28, 'سُورَةُ الْجُمُعَةِ', "Al-Jumu'ah", "Jum'at"],
  [63, 554, 555, 104, 28, 28, 'سُورَةُ الْمُنَافِقُونَ', 'Al-Munāfiqūn', 'Orang-Orang Munafik'],
  [64, 556, 557, 108, 28, 28, 'سُورَةُ التَّغَابُنِ', 'At-Tagābun', 'Hari Dinampakkan Kesalahan'],
  [65, 558, 559, 99, 28, 28, 'سُورَةُ الطَّلَاقِ', 'Aṭ-Ṭalāq', 'Talak'],
  [66, 560, 561, 107, 28, 28, 'سُورَةُ التَّحْرِيمِ', 'At-Taḥrīm', 'Mengharamkan'],
  [67, 562, 564, 77, 29, 29, 'سُورَةُ الْمُلْكِ', 'Al-Mulk', 'Kerajaan'],
  [68, 564, 566, 2, 29, 29, 'سُورَةُ الْقَلَمِ', 'Al-Qalam', 'Pena'],
  [69, 566, 568, 78, 29, 29, 'سُورَةُ الْحَاقَّةِ', 'Al-Ḥāqqah', 'Hari Kiamat'],
  [70, 568, 570, 79, 29, 29, 'سُورَةُ الْمَعَارِجِ', "Al-Ma'ārij", 'Tempat-Tempat Naik'],
  [71, 570, 571, 71, 29, 29, 'سُورَةُ نُوحٍ', 'Nūḥ', 'Nabi Nuh'],
  [72, 572, 573, 40, 29, 29, 'سُورَةُ الْجِنِّ', 'Al-Jinn', 'Jin'],
  [73, 574, 575, 3, 29, 29, 'سُورَةُ الْمُزَّمِّلِ', 'Al-Muzzammil', 'Orang yang Berselimut'],
  [74, 575, 577, 4, 29, 29, 'سُورَةُ الْمُدَّثِّرِ', 'Al-Muddaṡṡir', 'Orang yang Berkemul'],
  [75, 577, 578, 31, 29, 29, 'سُورَةُ الْقِيَامَةِ', 'Al-Qiyāmah', 'Hari Kiamat'],
  [76, 578, 580, 98, 29, 29, 'سُورَةُ الْإِنْسَانِ', 'Al-Insān', 'Manusia'],
  [77, 580, 581, 33, 29, 29, 'سُورَةُ الْمُرْسَلَاتِ', 'Al-Mursalāt', 'Malaikat yang Diutus'],
  [78, 582, 583, 80, 30, 30, 'سُورَةُ النَّبَأِ', "An-Naba'", 'Berita Besar'],
  [79, 583, 584, 81, 30, 30, 'سُورَةُ النَّازِعَاتِ', "An-Nāzi'āt", 'Malaikat yang Mencabut'],
  [80, 585, 585, 24, 30, 30, 'سُورَةُ عَبَسَ', "'Abasa", 'Ia Bermuka Masam'],
  [81, 586, 586, 7, 30, 30, 'سُورَةُ التَّكْوِيرِ', 'At-Takwīr', 'Menggulung'],
  [82, 587, 587, 82, 30, 30, 'سُورَةُ الْإِنْفِطَارِ', 'Al-Infiṭār', 'Terbelah'],
  [83, 587, 589, 86, 30, 30, 'سُورَةُ الْمُطَفِّفِينَ', 'Al-Muṭaffifīn', 'Orang yang Curang'],
  [84, 589, 589, 83, 30, 30, 'سُورَةُ الْإِنْشِقَاقِ', 'Al-Insyiqāq', 'Terbelah'],
  [85, 590, 590, 27, 30, 30, 'سُورَةُ الْبُرُوجِ', 'Al-Burūj', 'Gugusan Bintang'],
  [86, 591, 591, 36, 30, 30, 'سُورَةُ الطَّارِقِ', 'Aṭ-Ṭāriq', 'Yang Datang di Malam Hari'],
  [87, 591, 592, 8, 30, 30, 'سُورَةُ الْأَعْلَىٰ', "Al-A'lā", 'Yang Paling Tinggi'],
  [88, 592, 592, 68, 30, 30, 'سُورَةُ الْغَاشِيَةِ', 'Al-Gāsyiyah', 'Hari Pembalasan'],
  [89, 593, 594, 10, 30, 30, 'سُورَةُ الْفَجْرِ', 'Al-Fajr', 'Fajar'],
  [90, 594, 594, 35, 30, 30, 'سُورَةُ الْبَلَدِ', 'Al-Balad', 'Negeri'],
  [91, 595, 595, 26, 30, 30, 'سُورَةُ الشَّمْسِ', 'Asy-Syams', 'Matahari'],
  [92, 595, 596, 9, 30, 30, 'سُورَةُ اللَّيْلِ', 'Al-Lail', 'Malam'],
  [93, 596, 596, 11, 30, 30, 'سُورَةُ الضُّحَىٰ', 'Aḍ-Ḍuḥā', 'Waktu Duha'],
  [94, 596, 596, 12, 30, 30, 'سُورَةُ الشَّرْحِ', 'Asy-Syarḥ', 'Melapangkan'],
  [95, 597, 597, 28, 30, 30, 'سُورَةُ التِّينِ', 'At-Tīn', 'Buah Tin'],
  [96, 597, 597, 1, 30, 30, 'سُورَةُ الْعَلَقِ', "Al-'Alaq", 'Segumpal Darah'],
  [97, 598, 598, 25, 30, 30, 'سُورَةُ الْقَدْرِ', 'Al-Qadr', 'Kemuliaan'],
  [98, 598, 599, 100, 30, 30, 'سُورَةُ الْبَيِّنَةِ', 'Al-Bayyinah', 'Bukti yang Nyata'],
  [99, 599, 599, 93, 30, 30, 'سُورَةُ الزَّلْزَلَةِ', 'Az-Zalzalah', 'Kegoncangan'],
  [100, 599, 600, 14, 30, 30, 'سُورَةُ الْعَادِيَاتِ', "Al-'Ādiyāt", 'Kuda Perang'],
  [101, 600, 600, 30, 30, 30, 'سُورَةُ الْقَارِعَةِ', "Al-Qāri'ah", 'Hari Kiamat'],
  [102, 600, 600, 16, 30, 30, 'سُورَةُ التَّكَاثُرِ', 'At-Takāṡur', 'Bermegah-Megahan'],
  [103, 601, 601, 13, 30, 30, 'سُورَةُ الْعَصْرِ', "Al-'Aṣr", 'Masa'],
  [104, 601, 601, 32, 30, 30, 'سُورَةُ الْهُمَزَةِ', 'Al-Humazah', 'Pengumpat'],
  [105, 601, 601, 19, 30, 30, 'سُورَةُ الْفِيلِ', 'Al-Fīl', 'Gajah'],
  [106, 602, 602, 29, 30, 30, 'سُورَةُ قُرَيْشٍ', 'Quraisy', 'Suku Quraisy'],
  [107, 602, 602, 17, 30, 30, 'سُورَةُ الْمَاعُونِ', "Al-Mā'ūn", 'Barang yang Berguna'],
  [108, 602, 602, 15, 30, 30, 'سُورَةُ الْكَوْثَرِ', 'Al-Kauṡar', 'Nikmat yang Banyak'],
  [109, 603, 603, 18, 30, 30, 'سُورَةُ الْكَافِرُونَ', 'Al-Kāfirūn', 'Orang-Orang Kafir'],
  [110, 603, 603, 114, 30, 30, 'سُورَةُ النَّصْرِ', 'An-Naṣr', 'Pertolongan'],
  [111, 603, 603, 6, 30, 30, 'سُورَةُ الْمَسَدِ', 'Al-Lahab', 'Gejolak Api'],
  [112, 604, 604, 22, 30, 30, 'سُورَةُ الْإِخْلَاصِ', 'Al-Ikhlāṣ', 'Ikhlas'],
  [113, 604, 604, 20, 30, 30, 'سُورَةُ الْفَلَقِ', 'Al-Falaq', 'Waktu Subuh'],
  [114, 604, 604, 21, 30, 30, 'سُورَةُ النَّاسِ', 'An-Nās', 'Manusia'],
];

export const SURAH_META_MAP: Record<number, SurahPageMeta> = RAW_SURAH_META.reduce(
  (acc, row) => {
    const [number, startPage, endPage, revelationOrder, juzStart, juzEnd, arabicName, latinName, meaningId] = row;
    acc[number] = {
      number,
      startPage,
      endPage,
      revelationOrder,
      juzStart,
      juzEnd,
      arabicName,
      latinName,
      meaningId,
    };
    return acc;
  },
  {} as Record<number, SurahPageMeta>
);

export const ALL_SURAH_META: SurahPageMeta[] = RAW_SURAH_META.map((row) => SURAH_META_MAP[row[0]]);

export function getSurahPages(surahNumber: number): number[] {
  const meta = SURAH_META_MAP[surahNumber];
  if (!meta) return [1];
  const pages: number[] = [];
  for (let p = meta.startPage; p <= meta.endPage; p++) {
    pages.push(p);
  }
  return pages;
}

export const JUZ_PAGE_RANGES: Array<{ juz: number; startPage: number; endPage: number; startSurah: string }> = [
  { juz: 1, startPage: 1, endPage: 21, startSurah: 'Al-Fātihah 1' },
  { juz: 2, startPage: 22, endPage: 41, startSurah: 'Al-Baqarah 142' },
  { juz: 3, startPage: 42, endPage: 61, startSurah: 'Al-Baqarah 253' },
  { juz: 4, startPage: 62, endPage: 81, startSurah: "Āli 'Imrān 93" },
  { juz: 5, startPage: 82, endPage: 101, startSurah: "An-Nisā' 24" },
  { juz: 6, startPage: 102, endPage: 121, startSurah: "An-Nisā' 148" },
  { juz: 7, startPage: 122, endPage: 141, startSurah: "Al-Mā'idah 82" },
  { juz: 8, startPage: 142, endPage: 161, startSurah: "Al-An'ām 111" },
  { juz: 9, startPage: 162, endPage: 181, startSurah: "Al-A'rāf 88" },
  { juz: 10, startPage: 182, endPage: 201, startSurah: 'Al-Anfāl 41' },
  { juz: 11, startPage: 202, endPage: 221, startSurah: 'At-Taubah 93' },
  { juz: 12, startPage: 222, endPage: 241, startSurah: 'Hūd 6' },
  { juz: 13, startPage: 242, endPage: 261, startSurah: 'Yūsuf 53' },
  { juz: 14, startPage: 262, endPage: 281, startSurah: 'Al-Ḥijr 1' },
  { juz: 15, startPage: 282, endPage: 301, startSurah: "Al-Isrā' 1" },
  { juz: 16, startPage: 302, endPage: 321, startSurah: 'Al-Kahf 75' },
  { juz: 17, startPage: 322, endPage: 341, startSurah: "Al-Anbiyā' 1" },
  { juz: 18, startPage: 342, endPage: 361, startSurah: "Al-Mu'minūn 1" },
  { juz: 19, startPage: 362, endPage: 381, startSurah: 'Al-Furqān 21' },
  { juz: 20, startPage: 382, endPage: 401, startSurah: 'An-Naml 56' },
  { juz: 21, startPage: 402, endPage: 421, startSurah: "Al-'Ankabūt 46" },
  { juz: 22, startPage: 422, endPage: 441, startSurah: 'Al-Aḥzāb 31' },
  { juz: 23, startPage: 442, endPage: 461, startSurah: 'Yāsīn 28' },
  { juz: 24, startPage: 462, endPage: 481, startSurah: 'Az-Zumar 32' },
  { juz: 25, startPage: 482, endPage: 501, startSurah: 'Fuṣṣilat 47' },
  { juz: 26, startPage: 502, endPage: 521, startSurah: 'Al-Aḥqāf 1' },
  { juz: 27, startPage: 522, endPage: 541, startSurah: 'Aż-Żāriyāt 31' },
  { juz: 28, startPage: 542, endPage: 561, startSurah: 'Al-Mujādalah 1' },
  { juz: 29, startPage: 562, endPage: 581, startSurah: 'Al-Mulk 1' },
  { juz: 30, startPage: 582, endPage: 604, startSurah: "An-Naba' 1" },
];

export function getJuzPages(juzNumber: number): number[] {
  const meta = JUZ_PAGE_RANGES.find((j) => j.juz === juzNumber);
  if (!meta) return [1];
  const pages: number[] = [];
  for (let p = meta.startPage; p <= meta.endPage; p++) {
    pages.push(p);
  }
  return pages;
}

export interface QuranThemeItem {
  id: string;
  title: string;
  description: string;
  surah: number;
  ayah: number;
  category: 'Keimanan' | 'Ibadah' | 'Akhlak' | 'Kisah' | 'Hukum' | 'Doa';
}

export const QURAN_THEMES: QuranThemeItem[] = [
  { id: 't1', title: 'Ciri-Ciri Orang Mukmin', description: 'Al-Baqarah 2:1–5', surah: 2, ayah: 1, category: 'Keimanan' },
  { id: 't2', title: 'Ayat Kursi (Keagungan Allah)', description: 'Al-Baqarah 2:255', surah: 2, ayah: 255, category: 'Keimanan' },
  { id: 't3', title: 'Kewajiban Puasa Ramadan', description: 'Al-Baqarah 2:183', surah: 2, ayah: 183, category: 'Ibadah' },
  { id: 't4', title: 'Doa Sapu Jagat', description: 'Al-Baqarah 2:201', surah: 2, ayah: 201, category: 'Doa' },
  { id: 't5', title: 'Allah Tidak Membebani Di Luar Kemampuan', description: 'Al-Baqarah 2:286', surah: 2, ayah: 286, category: 'Keimanan' },
  { id: 't6', title: 'Perintah Berbakti kepada Orang Tua', description: "Al-Isrā' 17:23–24", surah: 17, ayah: 23, category: 'Akhlak' },
  { id: 't7', title: 'Kisah Ashabul Kahfi', description: 'Al-Kahf 18:9–26', surah: 18, ayah: 9, category: 'Kisah' },
  { id: 't8', title: 'Nasihat Luqman kepada Anaknya', description: 'Luqmān 31:13–19', surah: 31, ayah: 13, category: 'Akhlak' },
  { id: 't9', title: 'Bersama Kesulitan Ada Kemudahan', description: 'Asy-Syarḥ 94:5–6', surah: 94, ayah: 5, category: 'Keimanan' },
  { id: 't10', title: 'Malam Kemuliaan (Lailatul Qadr)', description: 'Al-Qadr 97:1–5', surah: 97, ayah: 1, category: 'Ibadah' },
  { id: 't11', title: 'Nilai Waktu & Kerugian Manusia', description: "Al-'Aṣr 103:1–3", surah: 103, ayah: 1, category: 'Akhlak' },
  { id: 't12', title: 'Tauhid Murni (Al-Ikhlas)', description: 'Al-Ikhlāṣ 112:1–4', surah: 112, ayah: 1, category: 'Keimanan' },
];

export const QURANENC_AUDIO_KEY_BY_LANG: Record<string, string> = {
  id: 'indonesian_complex',
  en: 'english_rwwad',
  fr: 'french_montada',
  es: 'spanish_montada_eu',
  ru: 'russian_kuliev',
  tr: 'turkish_shaban',
  ur: 'urdu_junagarhi',
  hi: 'hindi_omari',
  bn: 'bengali_zakaria',
  fa: 'persian_ih',
  ms: 'indonesian_complex',
  zh: 'chinese_makin',
  ja: 'japanese_saeedsato',
  de: 'german_bubenheim',
  it: 'italian_rwwad',
  pt: 'portuguese_nasr',
  vi: 'vietnamese_rwwad',
  fil: 'tagalog_rwwad',
  th: 'thai_complex',
  uz: 'uzbek_rwwad',
  ku: 'kurdish_bamoki',
};

export interface ShareAspectRatioPreset {
  id: string;
  label: string;
  ratioText: string;
  width: number;
  height: number;
}

export const SHARE_ASPECT_RATIOS: ShareAspectRatioPreset[] = [
  { id: 'profile', label: 'Profil', ratioText: '1:1', width: 1080, height: 1080 },
  { id: 'social', label: 'Medsos', ratioText: '4:5', width: 1080, height: 1350 },
  { id: 'poster', label: 'Poster', ratioText: '2:3', width: 1000, height: 1500 },
  { id: 'cinematic', label: 'Cinematic', ratioText: '21:9', width: 1680, height: 720 },
  { id: 'widescreen', label: 'Layar Lebar', ratioText: '16:9', width: 1600, height: 900 },
  { id: 'story', label: 'Story', ratioText: '9:16', width: 1080, height: 1920 },
  { id: 'tv', label: 'TV', ratioText: '4:3', width: 1440, height: 1080 },
  { id: 'print', label: 'Cetak', ratioText: '5:4', width: 1350, height: 1080 },
];

export interface ShareBackgroundPreset {
  id: string;
  label: string;
  topColor: string;
  bottomColor: string;
  textColor: string;
  accentColor: string;
  mutedColor: string;
  borderColor: string;
}

export const SHARE_BACKGROUNDS: ShareBackgroundPreset[] = [
  {
    id: 'iqro_emerald',
    label: 'Zamrud IQRO',
    topColor: '#064e3b',
    bottomColor: '#036666',
    textColor: '#ffffff',
    accentColor: '#f5d061',
    mutedColor: '#d1fae5',
    borderColor: 'rgba(245, 208, 97, 0.45)',
  },
  {
    id: 'madinah_cream',
    label: 'Kertas Mushaf',
    topColor: '#fbf8f1',
    bottomColor: '#f1eadb',
    textColor: '#1e293b',
    accentColor: '#146c43',
    mutedColor: '#64748b',
    borderColor: 'rgba(20, 108, 67, 0.3)',
  },
  {
    id: 'midnight_gold',
    label: 'Malam Emas',
    topColor: '#0b1120',
    bottomColor: '#1e293b',
    textColor: '#f8fafc',
    accentColor: '#d4af37',
    mutedColor: '#94a3b8',
    borderColor: 'rgba(212, 175, 55, 0.42)',
  },
  {
    id: 'oasis_sage',
    label: 'Hijau Lembut',
    topColor: '#eef6f1',
    bottomColor: '#dfeee5',
    textColor: '#0f2f24',
    accentColor: '#146c43',
    mutedColor: '#476b5c',
    borderColor: 'rgba(20, 108, 67, 0.25)',
  },
  {
    id: 'royal_teal',
    label: 'Teal Samudra',
    topColor: '#0f4c5c',
    bottomColor: '#16697a',
    textColor: '#ffffff',
    accentColor: '#99d5c9',
    mutedColor: '#e0f2fe',
    borderColor: 'rgba(153, 213, 201, 0.45)',
  },
  {
    id: 'warm_sand',
    label: 'Pasir Madinah',
    topColor: '#3f2e21',
    bottomColor: '#261a12',
    textColor: '#fdf8f3',
    accentColor: '#e6b87a',
    mutedColor: '#d6c3b1',
    borderColor: 'rgba(230, 184, 122, 0.4)',
  },
];

export const CURATED_SURAH_INTRO_ID: Record<number, { summary: string; points: Array<{ title: string; body: string }> }> = {
  1: {
    summary:
      'Surah Al-Fatihah diturunkan di Makkah dan terdiri atas 7 ayat. Disebut Ummul Qur’an (Induk Al-Qur’an) karena memuat inti ajaran tauhid, ibadah, dan doa memohon petunjuk ke jalan yang lurus.',
    points: [
      { title: '1. Keimanan', body: 'Menegaskan keesaan Allah, sifat Rahman dan Rahim, serta penguasaan-Nya atas hari pembalasan.' },
      { title: '2. Ibadah & Tawakal', body: 'Hanya kepada Allah manusia menyembah dan memohon pertolongan.' },
      { title: '3. Doa Petunjuk', body: 'Permohonan hidayah menuju jalan orang-orang yang diberi nikmat, bukan jalan yang dimurkai atau sesat.' },
    ],
  },
  2: {
    summary:
      'Surah Al-Baqarah terdiri atas 286 ayat dan merupakan surah terpanjang dalam Al-Qur’an. Sebagian besar diturunkan di Madinah pada permulaan hijrah dan dinamai Al-Baqarah karena memuat kisah penyembelihan sapi betina yang diperintahkan kepada Bani Israil.',
    points: [
      { title: '1. Keimanan', body: 'Penjelasan ciri-ciri orang mukmin, kafir, dan munafik, serta keesaan Allah melalui Ayat Kursi (ayat 255).' },
      { title: '2. Hukum-hukum', body: 'Kewajiban salat, zakat, puasa Ramadan, haji, hukum jual beli, larangan riba, dan pencatatan utang-piutang (ayat 282).' },
      { title: '3. Kisah-kisah', body: 'Kisah Nabi Adam, Bani Israil, penyembelihan sapi betina, serta Nabi Ibrahim membangun Ka‘bah.' },
      { title: '4. Lain-lain', body: 'Prinsip tidak ada paksaan dalam beragama serta penutup surah berisi doa perlindungan bagi orang beriman.' },
    ],
  },
};
