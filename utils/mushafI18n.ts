export interface MushafUIStrings {
  // Tabs & Navigation
  tabSurah: string;
  tabJuz: string;
  tabMushafFlip: string;
  tabMushafArabic: string;
  tabMushafTranslate: string;
  tabAyah: string;
  tabPage: string;
  tabTitle: string;
  tabThemeTopic: string;

  // Header bar
  pageLabel: string;
  juzLabel: string;
  fullscreenEnter: string;
  fullscreenExit: string;
  tajwidInfoTitle: string;
  playFullSurah: string;
  pauseFullSurah: string;
  aboutSurah: string;
  mushafSettings: string;
  modeListTooltip: string;
  modeFlipTooltip: string;
  modeArabicPagesTooltip: string;
  modeTranslatePagesTooltip: string;
  readModeLabel: string;

  // Surah Dropdown
  searchSurahPlaceholder: string;
  searchJuzPlaceholder: string;
  searchThemePlaceholder: string;
  surahNotFound: string;
  themeNotFound: string;
  selectAyahLabel: string;
  startsAt: string;
  openBtn: string;
  pageNumberPlaceholder: string;
  quickJumpPages: string;
  closeLabel: string;

  // Surah Info Modal
  placeOfRevelation: string;
  makkiyah: string;
  madaniyah: string;
  ayahCount: string;
  mushafOrder: string;
  revelationOrder: string;
  mushafPages: string;
  aboutSurahSection: string;
  loadingSurahHistory: string;
  mainTopics: string;
  sourceLabel: string;
  infoFooterNote: string;
  tafsirSnippetFallback: string;
  defaultTopic1Title: string;
  defaultTopic2Title: string;
  defaultTopic3Title: string;

  // Settings Modal Tabs & Sections
  settingsTabArabic: string;
  settingsTabTranslation: string;
  settingsTabWordByWord: string;
  settingsTabThemes: string;
  previewLabel: string;
  scriptUsmani: string;
  scriptTajwid: string;
  tajwidHint: string;
  fontStyle: string;
  fontSize: string;
  translationFontSize: string;
  selectedQori: string;
  selectQoriLabel: string;
  activeTranslationPrefix: string;
  tafsirSourceLabel: string;
  selectTafsirLabel: string;
  displayHeading: string;
  themeLabel: string;
  themeAuto: string;
  themeLight: string;
  themeDark: string;
  themeSepia: string;
  fullscreenReading: string;
  fullscreenReadingDesc: string;
  sideBySideTranslation: string;
  sideBySideTranslationDesc: string;
  pageFlipSound: string;
  startupBehavior: string;
  startupContinue: string;
  startupHome: string;
  wordByWordTitle: string;
  wordByWordDisclaimer: string;
  wordHoverHeading: string;
  wordHoverDesc: string;
  wordBelowHeading: string;
  translationLabel: string;
  transliterationLabel: string;

  // 5 Soft Themes Tab
  softThemesHeading: string;
  softThemesDesc: string;
  themeCreamName: string;
  themeGreenName: string;
  themePinkName: string;
  themePurpleName: string;
  themeBlueName: string;
  themeSampleLatin: string;
  activeThemeBadge: string;
  applyThemeLabel: string;

  // Tajwid Info Modal
  tajwidModalTitle: string;
  tajwidModalSubtitle: string;
  tajwidToggleLabel: string;
  tajwidOnLabel: string;
  tajwidOffLabel: string;
  tajwidGhunnahTitle: string;
  tajwidGhunnahDesc: string;
  tajwidMaddTitle: string;
  tajwidMaddDesc: string;
  tajwidQalqalahTitle: string;
  tajwidQalqalahDesc: string;
  tajwidIkhfaTitle: string;
  tajwidIkhfaDesc: string;
  tajwidNormalTitle: string;
  tajwidNormalDesc: string;
  tajwidNote: string;

  // Floating Player
  repeatLabel: string;
  changeQori: string;
  ayahPrefix: string;
  basmalahLabel: string;
  playerOptions: string;
  closePlayer: string;

  // Flipbook & Full Pages
  previousPage: string;
  nextPage: string;
  pageOfTotal: string;
  flipHintTouch: string;
  flipHintDesktop: string;
  loadingPage: string;
  retryBtn: string;
  arabicPagesModeHint: string;
  translatePagesModeHint: string;
  loadMorePages: string;
  pagesWord: string;

  // Ayah Detail & Share Modal
  loadingTranslation: string;
  playArabicAudio: string;
  pauseArabicAudio: string;
  playTranslationAudio: string;
  pauseTranslationAudio: string;
  bookmarkLabel: string;
  copyLabel: string;
  copiedLabel: string;
  shareLabel: string;
  noteLabel: string;
  highlightLabel: string;
  moreOptionsLabel: string;
  viewTafsir: string;
  personalNoteTitle: string;
  notePlaceholder: string;
  saveLabel: string;
  loadingTafsir: string;
  tafsirUnavailable: string;
  shareVerseTitle: string;
  shareImageTab: string;
  shareTextTab: string;
  shareBgHeading: string;
  shareAspectRatioHeading: string;
  includeTranslation: string;
  downloadLabel: string;
  shareImageBtn: string;
  copyTextBtn: string;
  shareDirectHeading: string;
  latinBtn: string;
  downloadTxtBtn: string;
  tafsirBtn: string;
  prevSurahLabel: string;
  nextSurahLabel: string;

  // Aspect ratios & Backgrounds
  arProfile: string;
  arSocial: string;
  arPoster: string;
  arCinematic: string;
  arWidescreen: string;
  arStory: string;
  arTv: string;
  arPrint: string;
}

const EN_UI: MushafUIStrings = {
  tabSurah: 'Surah',
  tabJuz: 'Juz',
  tabMushafFlip: 'Mushaf Flip',
  tabMushafArabic: 'Mushaf Arabic',
  tabMushafTranslate: 'Mushaf Translate',
  tabAyah: 'Ayah',
  tabPage: 'Page',
  tabTitle: 'Title',
  tabThemeTopic: 'Topic',

  pageLabel: 'Page',
  juzLabel: 'Juz',
  fullscreenEnter: 'Fullscreen reading mode',
  fullscreenExit: 'Exit fullscreen',
  tajwidInfoTitle: 'Color-coded Tajwid Guide',
  playFullSurah: 'Play full Surah recitation',
  pauseFullSurah: 'Pause recitation',
  aboutSurah: 'About this surah',
  mushafSettings: 'Mushaf Settings',
  modeListTooltip: 'Ayah list view (full Surah)',
  modeFlipTooltip: 'Mushaf Flip (Arabic only, RTL page turn)',
  modeArabicPagesTooltip: 'Mushaf Arabic (scroll all pages)',
  modeTranslatePagesTooltip: 'Mushaf Translate (scroll translated pages)',
  readModeLabel: 'Mushaf reading mode',

  searchSurahPlaceholder: 'Search surah name or number...',
  searchJuzPlaceholder: 'Search juz number (1–30)...',
  searchThemePlaceholder: 'Search topic or verse theme...',
  surahNotFound: 'Surah not found.',
  themeNotFound: 'Topic not found.',
  selectAyahLabel: 'Select Ayah',
  startsAt: 'Starts at',
  openBtn: 'Open',
  pageNumberPlaceholder: 'Page number (1–604)',
  quickJumpPages: 'Quick Jump Mushaf Pages (1–604)',
  closeLabel: 'Close',

  placeOfRevelation: 'Place of revelation',
  makkiyah: 'Meccan (Makkiyah)',
  madaniyah: 'Medinan (Madaniyah)',
  ayahCount: 'Verses',
  mushafOrder: 'Mushaf order',
  revelationOrder: 'Revelation order',
  mushafPages: 'Mushaf pages',
  aboutSurahSection: 'About the surah',
  loadingSurahHistory: 'Loading surah history & tafsir...',
  mainTopics: 'Main Topics:',
  sourceLabel: 'Source',
  infoFooterNote: 'Third-party references provided to support Qur’anic reflection and study.',
  tafsirSnippetFallback: 'Open Tafsir on any verse to read detailed commentary from your selected source in Mushaf Settings.',
  defaultTopic1Title: '1. Faith & Tawhid',
  defaultTopic2Title: '2. Lessons & Wisdom',
  defaultTopic3Title: '3. Selected Tafsir',

  settingsTabArabic: 'Arabic',
  settingsTabTranslation: 'Translation',
  settingsTabWordByWord: 'Word by word',
  settingsTabThemes: 'Themes',
  previewLabel: 'Preview:',
  scriptUsmani: 'Uthmani',
  scriptTajwid: 'Tajwid',
  tajwidHint: 'Color-coded Tajwid markers (Ghunnah green, Madd crimson, Qalqalah blue, Ikhfa/Tanwin amber).',
  fontStyle: 'Font style',
  fontSize: 'Font size',
  translationFontSize: 'Translation font size',
  selectedQori: 'Selected reciter',
  selectQoriLabel: 'Choose Murottal Reciter',
  activeTranslationPrefix: 'Active translation',
  tafsirSourceLabel: 'Tafsir source (used in Ayah detail pop-up)',
  selectTafsirLabel: 'Choose Tafsir Source',
  displayHeading: 'Display',
  themeLabel: 'Appearance',
  themeAuto: 'Auto',
  themeLight: 'Light',
  themeDark: 'Dark',
  themeSepia: 'Mushaf Paper',
  fullscreenReading: 'Fullscreen while reading Mushaf',
  fullscreenReadingDesc: 'Tap or swipe from the top to reveal controls',
  sideBySideTranslation: 'Side-by-side translation',
  sideBySideTranslationDesc: 'Mushaf · phone, tablet & desktop',
  pageFlipSound: 'Page turn sound',
  startupBehavior: 'On startup',
  startupContinue: 'Continue',
  startupHome: 'Home',
  wordByWordTitle: 'Word by word',
  wordByWordDisclaimer: 'Word meaning & transliteration source: Quran.com. Reading aid only — not full Tafsir translation.',
  wordHoverHeading: 'On hover / tap:',
  wordHoverDesc: 'Show word meaning above the Arabic word.',
  wordBelowHeading: 'Under each verse:',
  translationLabel: 'Translation',
  transliterationLabel: 'Transliteration',

  softThemesHeading: 'Mushaf Page Color Themes',
  softThemesDesc: 'Soft, low-glare backgrounds designed to keep Arabic verses and Latin text comfortable to read.',
  themeCreamName: 'Cream',
  themeGreenName: 'Green',
  themePinkName: 'Pink',
  themePurpleName: 'Purple',
  themeBlueName: 'Blue',
  themeSampleLatin: 'In the name of Allah, the Entirely Merciful, the Especially Merciful.',
  activeThemeBadge: 'Active',
  applyThemeLabel: 'Preview & tap to apply',

  tajwidModalTitle: 'Color-Coded Tajwid Guide',
  tajwidModalSubtitle: 'Reference for the colored Arabic letters shown inside Mushaf reading modes.',
  tajwidToggleLabel: 'Colored Tajwid Highlighting',
  tajwidOnLabel: 'Active',
  tajwidOffLabel: 'Off',
  tajwidGhunnahTitle: 'Ghunnah (Nasalization)',
  tajwidGhunnahDesc: 'Nun (نّ) or Mim (مّ) with shaddah — hold the nasal resonance gently for 2 counts.',
  tajwidMaddTitle: 'Madd (Elongation)',
  tajwidMaddDesc: 'Letters carrying long vowel signs (ٓ / ٰ / ۤ) — elongate recitation for 4–6 counts.',
  tajwidQalqalahTitle: 'Qalqalah (Echo / Bounce)',
  tajwidQalqalahDesc: 'Letters ق ط ب ج د with sukun — pronounce with a crisp slight bounce.',
  tajwidIkhfaTitle: 'Ikhfa / Idgham / Tanwin',
  tajwidIkhfaDesc: 'Nun sakinah (نْ) or tanwin (ـً ـٍ ـٌ) — blend or soften the nasal sound smoothly.',
  tajwidNormalTitle: 'Standard Arabic Letters',
  tajwidNormalDesc: 'Default dark ink — pronounce naturally according to each letter’s Makhraj.',
  tajwidNote: 'Tip: Toggle the round icon in the header bar or switch between Uthmani and Tajwid in Mushaf Settings.',

  repeatLabel: 'Repeat',
  changeQori: 'Change Qori',
  ayahPrefix: 'Ayah',
  basmalahLabel: 'Basmalah',
  playerOptions: 'Player options',
  closePlayer: 'Close player',

  previousPage: 'Previous',
  nextPage: 'Next',
  pageOfTotal: 'Page {page} of 604',
  flipHintTouch: 'Swipe right for next page · swipe left for previous (RTL Mushaf)',
  flipHintDesktop: 'Click left edge for next page · right edge for previous (RTL)',
  loadingPage: 'Loading page {page}...',
  retryBtn: 'Try Again',
  arabicPagesModeHint: 'Full Pages · Arabic verses only',
  translatePagesModeHint: 'Full Pages',
  loadMorePages: 'Load More Pages',
  pagesWord: 'pages',

  loadingTranslation: 'Loading translation...',
  playArabicAudio: 'Play Arabic Audio',
  pauseArabicAudio: 'Pause Arabic',
  playTranslationAudio: 'Translation Audio',
  pauseTranslationAudio: 'Pause Translation',
  bookmarkLabel: 'Bookmark',
  copyLabel: 'Copy',
  copiedLabel: 'Copied',
  shareLabel: 'Share',
  noteLabel: 'Note',
  highlightLabel: 'Highlight',
  moreOptionsLabel: 'More options',
  viewTafsir: 'View Tafsir',
  personalNoteTitle: 'Personal Note',
  notePlaceholder: 'Write a reflection or reminder for this verse...',
  saveLabel: 'Save',
  loadingTafsir: 'Loading tafsir...',
  tafsirUnavailable: 'Tafsir for this verse is not currently available from the selected source.',
  shareVerseTitle: 'Share Verse',
  shareImageTab: 'Share Image',
  shareTextTab: 'Share Text',
  shareBgHeading: 'IQRO QURAN Background Color',
  shareAspectRatioHeading: 'Aspect Ratio (AR)',
  includeTranslation: 'Include translation',
  downloadLabel: 'Download',
  shareImageBtn: 'Share Image',
  copyTextBtn: 'Copy Text',
  shareDirectHeading: 'Share directly to platform',
  latinBtn: 'Latin',
  downloadTxtBtn: 'Download',
  tafsirBtn: 'Tafsir',
  prevSurahLabel: 'Previous Surah',
  nextSurahLabel: 'Next Surah',

  arProfile: 'Profile',
  arSocial: 'Social',
  arPoster: 'Poster',
  arCinematic: 'Cinematic',
  arWidescreen: 'Widescreen',
  arStory: 'Story',
  arTv: 'TV',
  arPrint: 'Print',
};

const ID_UI: MushafUIStrings = {
  tabSurah: 'Surah',
  tabJuz: 'Juz',
  tabMushafFlip: 'Mushaf Flip',
  tabMushafArabic: 'Mushaf Arabic',
  tabMushafTranslate: 'Mushaf Translate',
  tabAyah: 'Ayat',
  tabPage: 'Hlm.',
  tabTitle: 'Judul',
  tabThemeTopic: 'Tema',

  pageLabel: 'Halaman',
  juzLabel: 'Juz',
  fullscreenEnter: 'Mode baca layar penuh',
  fullscreenExit: 'Keluar layar penuh',
  tajwidInfoTitle: 'Panduan Warna Tajwid',
  playFullSurah: 'Putar murottal full surah',
  pauseFullSurah: 'Jeda murottal',
  aboutSurah: 'Tentang surah ini',
  mushafSettings: 'Pengaturan Mushaf',
  modeListTooltip: 'Mode Ayat (1 halaman penuh surah)',
  modeFlipTooltip: 'Mushaf Flip (Teks Arab, buka kanan ke kiri)',
  modeArabicPagesTooltip: 'Mushaf Arabic (scroll semua halaman Arab)',
  modeTranslatePagesTooltip: 'Mushaf Translate (scroll semua halaman terjemahan)',
  readModeLabel: 'Mode baca Mushaf',

  searchSurahPlaceholder: 'Cari nama atau nomor surah...',
  searchJuzPlaceholder: 'Cari nomor juz (1–30)...',
  searchThemePlaceholder: 'Cari tema atau topik ayat...',
  surahNotFound: 'Surah tidak ditemukan.',
  themeNotFound: 'Tema tidak ditemukan.',
  selectAyahLabel: 'Pilih Ayat',
  startsAt: 'Mulai',
  openBtn: 'Buka',
  pageNumberPlaceholder: 'Nomor halaman (1–604)',
  quickJumpPages: 'Lompat Cepat Halaman Mushaf (1–604)',
  closeLabel: 'Tutup',

  placeOfRevelation: 'Tempat turun',
  makkiyah: 'Makkiyah',
  madaniyah: 'Madaniyah',
  ayahCount: 'Jumlah ayat',
  mushafOrder: 'Urutan mushaf',
  revelationOrder: 'Urutan turun',
  mushafPages: 'Halaman mushaf',
  aboutSurahSection: 'Tentang surah',
  loadingSurahHistory: 'Memuat sejarah & tafsir surah...',
  mainTopics: 'Pokok-Pokok Isi:',
  sourceLabel: 'Sumber',
  infoFooterNote: 'Rujukan pihak ketiga untuk membantu tadabbur Al-Qur’an.',
  tafsirSnippetFallback: 'Buka tombol Tafsir pada tiap ayat untuk penjelasan lebih mendalam sesuai sumber pilihan di Pengaturan Mushaf.',
  defaultTopic1Title: '1. Keimanan & Tauhid',
  defaultTopic2Title: '2. Pelajaran & Hikmah',
  defaultTopic3Title: '3. Tafsir Ayat Pilihan',

  settingsTabArabic: 'Arab',
  settingsTabTranslation: 'Terjemahan',
  settingsTabWordByWord: 'Kata per kata',
  settingsTabThemes: 'Themes',
  previewLabel: 'Pratinjau:',
  scriptUsmani: 'Usmani',
  scriptTajwid: 'Tajwid',
  tajwidHint: 'Warna tajwid Mushaf (Ghunnah hijau, Mad merah, Qalqalah biru, Ikhfa/Tanwin amber).',
  fontStyle: 'Gaya huruf',
  fontSize: 'Ukuran huruf',
  translationFontSize: 'Ukuran huruf terjemahan',
  selectedQori: 'Qori yang dipilih',
  selectQoriLabel: 'Pilih Qori Murottal',
  activeTranslationPrefix: 'Terjemahan aktif',
  tafsirSourceLabel: 'Sumber tafsir (untuk info Pop-up per ayat)',
  selectTafsirLabel: 'Pilih Sumber Tafsir',
  displayHeading: 'Tampilan',
  themeLabel: 'Tema',
  themeAuto: 'Otomatis',
  themeLight: 'Terang',
  themeDark: 'Gelap',
  themeSepia: 'Kertas Mushaf',
  fullscreenReading: 'Layar penuh saat membaca Mushaf',
  fullscreenReadingDesc: 'Menu muncul saat layar diketuk atau ditarik dari atas',
  sideBySideTranslation: 'Terjemahan di samping halaman',
  sideBySideTranslationDesc: 'Mushaf · ponsel, tablet & layar lebar',
  pageFlipSound: 'Suara balik halaman',
  startupBehavior: 'Saat membuka aplikasi',
  startupContinue: 'Lanjutkan',
  startupHome: 'Beranda',
  wordByWordTitle: 'Kata per kata',
  wordByWordDisclaimer: 'Sumber makna & transliterasi kata: Quran.com. Bantu baca — bukan Tarjamah Tafsiriyah.',
  wordHoverHeading: 'Saat diarahkan kursor / ditekan:',
  wordHoverDesc: 'Makna muncul di atas kata Arab ayat.',
  wordBelowHeading: 'Kata di bawah ayat:',
  translationLabel: 'Terjemahan',
  transliterationLabel: 'Transliterasi',

  softThemesHeading: 'Tema Warna Halaman Mushaf',
  softThemesDesc: 'Warna lembut dan nyaman di mata tanpa mengurangi kejelasan huruf Arab maupun teks Latin.',
  themeCreamName: 'Cream',
  themeGreenName: 'Hijau',
  themePinkName: 'Pink',
  themePurpleName: 'Purple',
  themeBlueName: 'Biru',
  themeSampleLatin: 'Dengan nama Allah Yang Maha Pengasih, Maha Penyayang.',
  activeThemeBadge: 'Aktif',
  applyThemeLabel: 'Pratinjau & ketuk untuk menerapkan',

  tajwidModalTitle: 'Panduan Tajwid Huruf Berwarna',
  tajwidModalSubtitle: 'Keterangan arti warna huruf tajwid pada tampilan bacaan Mushaf Al-Qur’an.',
  tajwidToggleLabel: 'Sorotan Warna Tajwid',
  tajwidOnLabel: 'Aktif',
  tajwidOffLabel: 'Nonaktif',
  tajwidGhunnahTitle: 'Ghunnah (Dengung)',
  tajwidGhunnahDesc: 'Huruf Nun (نّ) atau Mim (مّ) bertasydid — dibaca berdengung lembut sekitar 2 harakat.',
  tajwidMaddTitle: 'Madd (Bacaan Panjang)',
  tajwidMaddDesc: 'Huruf dengan tanda panjang (ٓ / ٰ / ۤ) — dipanjangkan 4–6 harakat sesuai hukum mad.',
  tajwidQalqalahTitle: 'Qalqalah (Memantul)',
  tajwidQalqalahDesc: 'Huruf ق ط ب ج د berharakat sukun — dibaca dengan pantulan suara yang jelas.',
  tajwidIkhfaTitle: 'Ikhfa / Idgham / Tanwin',
  tajwidIkhfaDesc: 'Nun sukun (نْ) atau tanwin (ـً ـٍ ـٌ) — dibaca samar, melebur, atau berdengung halus.',
  tajwidNormalTitle: 'Huruf Asli (Normal)',
  tajwidNormalDesc: 'Tinta gelap standar — dibaca sesuai makhraj dan harakat normal huruf tersebut.',
  tajwidNote: 'Tips: Ketuk tombol bulat ini di header atau ubah Usmani / Tajwid di menu Pengaturan Mushaf.',

  repeatLabel: 'Ulang',
  changeQori: 'Ganti Qori',
  ayahPrefix: 'Ayat',
  basmalahLabel: 'Basmalah',
  playerOptions: 'Opsi pemutar',
  closePlayer: 'Tutup pemutar',

  previousPage: 'Sebelumnya',
  nextPage: 'Berikutnya',
  pageOfTotal: 'Halaman {page} dari 604',
  flipHintTouch: 'Geser ke kanan untuk halaman berikutnya · ke kiri untuk sebelumnya (RTL)',
  flipHintDesktop: 'Klik tepi kiri untuk berikutnya · tepi kanan untuk sebelumnya (RTL)',
  loadingPage: 'Memuat halaman {page}...',
  retryBtn: 'Coba Lagi',
  arabicPagesModeHint: 'Mode Halaman Penuh · Teks Arab saja',
  translatePagesModeHint: 'Mode Halaman Penuh',
  loadMorePages: 'Muat Halaman Berikutnya',
  pagesWord: 'halaman',

  loadingTranslation: 'Memuat terjemahan...',
  playArabicAudio: 'Putar Audio Arab',
  pauseArabicAudio: 'Jeda Arab',
  playTranslationAudio: 'Audio Terjemahan',
  pauseTranslationAudio: 'Jeda Terjemahan',
  bookmarkLabel: 'Simpan bookmark',
  copyLabel: 'Salin',
  copiedLabel: 'Tersalin',
  shareLabel: 'Bagikan',
  noteLabel: 'Catatan',
  highlightLabel: 'Sorot',
  moreOptionsLabel: 'Opsi lainnya',
  viewTafsir: 'Lihat Tafsir',
  personalNoteTitle: 'Catatan Pribadi',
  notePlaceholder: 'Tulis tadabbur atau pengingat untuk ayat ini...',
  saveLabel: 'Simpan',
  loadingTafsir: 'Memuat tafsir...',
  tafsirUnavailable: 'Tafsir untuk ayat ini belum tersedia dari sumber yang dipilih.',
  shareVerseTitle: 'Bagikan Ayat',
  shareImageTab: 'Bagikan Gambar',
  shareTextTab: 'Bagikan Teks',
  shareBgHeading: 'Warna Latar IQRO QURAN',
  shareAspectRatioHeading: 'Rasio Aspek (AR)',
  includeTranslation: 'Sertakan terjemahan',
  downloadLabel: 'Unduh',
  shareImageBtn: 'Bagikan Gambar',
  copyTextBtn: 'Salin Teks',
  shareDirectHeading: 'Kirim langsung ke platform',
  latinBtn: 'Latin',
  downloadTxtBtn: 'Unduh',
  tafsirBtn: 'Tafsir',
  prevSurahLabel: 'Surah Sebelumnya',
  nextSurahLabel: 'Surah Berikutnya',

  arProfile: 'Profil',
  arSocial: 'Medsos',
  arPoster: 'Poster',
  arCinematic: 'Cinematic',
  arWidescreen: 'Layar Lebar',
  arStory: 'Story',
  arTv: 'TV',
  arPrint: 'Cetak',
};

const MS_UI: MushafUIStrings = {
  ...ID_UI,
  tabPage: 'Hlm.',
  aboutSurah: 'Tentang surah ini',
  mushafSettings: 'Tetapan Mushaf',
  settingsTabTranslation: 'Terjemahan',
  settingsTabWordByWord: 'Perkataan',
  settingsTabThemes: 'Themes',
  previewLabel: 'Pratonton:',
  displayHeading: 'Paparan',
  themeLabel: 'Tema',
  themeCreamName: 'Cream',
  themeGreenName: 'Hijau',
  themePinkName: 'Pink',
  themePurpleName: 'Purple',
  themeBlueName: 'Biru',
  saveLabel: 'Simpan',
  shareVerseTitle: 'Kongsi Ayat',
  shareImageTab: 'Kongsi Imej',
  shareTextTab: 'Kongsi Teks',
  shareImageBtn: 'Kongsi Imej',
  copyTextBtn: 'Salin Teks',
  downloadLabel: 'Muat Turun',
};

const AR_UI: MushafUIStrings = {
  ...EN_UI,
  tabSurah: 'السورة',
  tabJuz: 'الجزء',
  tabMushafFlip: 'مصحف تقليب',
  tabMushafArabic: 'مصحف عربي',
  tabMushafTranslate: 'مصحف ترجمة',
  tabAyah: 'الآية',
  tabPage: 'صفحة',
  tabTitle: 'العنوان',
  tabThemeTopic: 'الموضوع',
  pageLabel: 'صفحة',
  juzLabel: 'جزء',
  aboutSurah: 'عن هذه السورة',
  mushafSettings: 'إعدادات المصحف',
  settingsTabArabic: 'عربي',
  settingsTabTranslation: 'ترجمة',
  settingsTabWordByWord: 'كلمة بكلمة',
  settingsTabThemes: 'الثيمات',
  previewLabel: 'معاينة:',
  previousPage: 'السابقة',
  nextPage: 'التالية',
  saveLabel: 'حفظ',
  closeLabel: 'إغلاق',
  shareVerseTitle: 'مشاركة الآية',
  shareImageTab: 'مشاركة صورة',
  shareTextTab: 'مشاركة نص',
  tajwidModalTitle: 'دليل ألوان التجويد',
  tajwidOnLabel: 'مفعّل',
  tajwidOffLabel: 'إيقاف',
};

const MUSHAF_UI_MAP: Record<string, MushafUIStrings> = {
  en: EN_UI,
  id: ID_UI,
  ms: MS_UI,
  ar: AR_UI,
};

/**
 * Returns localized UI chrome strings for all Mushaf sub-pages & modals.
 * Defaults to English ('en') whenever a target country language has no dedicated pack.
 * NOTE: Never translates Arabic Quran verses or Latin Arabic transliteration.
 */
export function getMushafUI(langCode?: string): MushafUIStrings {
  if (!langCode) return EN_UI;
  const code = langCode.toLowerCase().split('-')[0];
  return MUSHAF_UI_MAP[code] || EN_UI;
}

export function getShareAspectLabel(id: string, ui: MushafUIStrings): string {
  switch (id) {
    case 'profile':
      return ui.arProfile;
    case 'social':
      return ui.arSocial;
    case 'poster':
      return ui.arPoster;
    case 'cinematic':
      return ui.arCinematic;
    case 'widescreen':
      return ui.arWidescreen;
    case 'story':
      return ui.arStory;
    case 'tv':
      return ui.arTv;
    case 'print':
      return ui.arPrint;
    default:
      return id;
  }
}
