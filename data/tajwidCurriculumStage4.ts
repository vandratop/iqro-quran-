import type { TajwidChapter } from './tajwidCurriculumTypes';

export const TAJWID_CHAPTERS_STAGE_4: TajwidChapter[] = [
  {
    number: 28,
    id: 'ch-28-mushaf-markings',
    stageId: 'stage4',
    menuLabel: { en: '28. Mushaf Script & Marks', id: '28. Tanda Baca Mushaf' },
    title: { en: 'History of Script & Mushaf Markings', id: 'Sejarah Penulisan dan Tanda Baca Mushaf' },
    arabicTitle: 'ضَبْطُ الْمُصْحَفِ',
    summary: {
      en: 'Learn how Qur’anic orthography evolved, how Rasm ‘Uthmānī differs from modern spelling, and what every small Medina mushaf symbol means.',
      id: 'Pelajari perkembangan penulisan mushaf, perbedaan Rasm Utsmani dari ejaan biasa, serta arti tanda baca kecil Mushaf Madinah.',
    },
    sections: [
      {
        id: '28.1',
        code: '28.1',
        title: { en: 'Phases of Mushaf Compilation & Marks', id: 'Fase-Fase Penulisan dan Pemberian Tanda Mushaf' },
        summary: { en: 'Revealed and memorized orally, compiled under Abu Bakr, standardized under ‘Uthmān, then dotted (Abul Aswad) and marked (Al-Khalīl) for global readers.', id: 'Diturunkan dan dihafalkan, dihimpun era Abu Bakar, distandarkan era Utsman, lalu diberi titik dan harakat demi memudahkan umat.' },
        keyPoints: [{ en: 'Dotting and vowel marks protect exact pronunciation without changing the original consonantal skeleton.', id: 'Titik dan harakat menjaga ketepatan bacaan tanpa mengubah rangka asli huruf.' }],
        examples: [{ arabic: 'الرَّسْمُ الْعُثْمَانِيُّ', latin: 'Ar-rasmul-‘Uthmānī', meaning: { en: 'Standardized Qur’anic script skeleton', id: 'Standar penulisan rangka mushaf Utsmani' }, focusLetterId: 'tsa' }],
      },
      {
        id: '28.2',
        code: '28.2',
        title: { en: 'Rasm ‘Uthmānī vs Standard Spelling', id: 'Rasm ‘Utsmani dan Ejaan Biasa' },
        summary: { en: 'Some Qur’anic words use omitted or extra letters compared to everyday Arabic (e.g., الصَّلَوٰةَ vs الصلاة). Always read following the vowel marks.', id: 'Beberapa kata memakai ejaan khusus dibanding bahasa Arab harian (mis. الصَّلَوٰةَ). Selalu baca mengikuti tanda harakat.' },
        keyPoints: [{ en: 'Dagger alif above Wāw (وٰ) or Yā’ (ىٰ) means read "ā", ignoring the silent base chair.', id: 'Alif kecil di atas Wau (وٰ) atau Ya (ىٰ) berarti dibaca panjang "ā".' }],
        examples: [{ arabic: 'الصَّلَوٰةَ · الزَّكَوٰةَ · مَٰلِكِ', latin: 'Aṣ-ṣalāta · Az-zakāta · Māliki', meaning: { en: 'Base Wāw is silent; dagger alif gives "ā"', id: 'Wau dasar diam; alif kecil memberi bunyi "ā"' }, focusLetterId: 'mad_alif' }],
      },
      {
        id: '28.3',
        code: '28.3',
        title: { en: 'Common Medina Mushaf Symbols', id: 'Tanda-Tanda Baca Umum Mushaf Madinah' },
        summary: { en: 'Learn the core reading cues printed right on the page: sukūn (ـْ), wave mad (ـٓ), tiny mīm (مۢ), and parallel vs staggered tanwīn.', id: 'Kenali petunjuk baca langsung di halaman mushaf: sukun (ـْ), tanda gelombang mad (ـٓ), mim kecil (مۢ), serta tanwin sejajar vs renggang.' },
        keyPoints: [
          { en: 'Wave mark (~) = lengthen beyond 2 counts (4, 5, or 6).', id: 'Gelombang (~) = panjang lebih dari 2 harakat (4, 5, atau 6).' },
          { en: 'Parallel tanwīn = clear reading (iẓhār). Staggered tanwīn = merge/conceal (idghām/ikhfā’).', id: 'Tanwin sejajar = jelas (izhar). Tanwin renggang = lebur/samar (idgham/ikhfa).' },
        ],
        examples: [{ arabic: 'سَمِيعٌ عَلِيمٌ · مِنۢ بَعْدِ', latin: 'Clear Tanwīn · Tiny Mīm (Iqlāb)', meaning: { en: 'Visual clues guide your Tajwid in real time', id: 'Petunjuk visual membantu tajwid saat membaca' }, focusLetterId: 'mim' }],
      },
      {
        id: '28.4',
        code: '28.4',
        title: { en: 'Round Zero & Special Symbols', id: 'Tanda Bulat dan Tanda Khusus' },
        summary: { en: 'Distinguish round zero (always silent), oval zero (silent when joining, 2 counts when stopping), and the sajadah/saktah icons.', id: 'Bedakan bulat kecil (selalu diam), bulat lonjong (diam saat lanjut, panjang saat waqaf), serta tanda sajdah dan saktah.' },
        keyPoints: [{ en: 'Small diamond (◊) under Majrēhā marks imālah; filled dot (●) above A‘jamiyyun marks tashīl.', id: 'Belah ketupat (◊) menandai imalah; titik tebal (●) menandai tashil.' }],
        examples: [{ arabic: 'أُوْلَٰٓئِكَ (o) · أَنَا۠ (oval)', latin: 'Ṣifr Mustadīr vs Mustaṭīl', meaning: { en: 'Round zero = always silent; oval = stop 2 counts', id: 'Bulat = selalu diam; lonjong = 2 harakat saat waqaf' }, focusLetterId: 'mad_alif' }],
        table: {
          headers: [
            { en: 'Symbol', id: 'Tanda' },
            { en: 'Name', id: 'Nama' },
            { en: 'Action', id: 'Cara Baca' },
          ],
          rows: [
            { label: 'ْ', col1: { en: 'Ṣifr Mustadīr (round)', id: 'Shifr Mustadir (bulat)' }, col2: { en: 'Silent when joining AND stopping', id: 'Tidak dibaca baik washal maupun waqaf' } },
            { label: '۠', col1: { en: 'Ṣifr Mustaṭīl (oval)', id: 'Shifr Mustathil (lonjong)' }, col2: { en: 'Silent joining; 2 counts when stopping', id: 'Pendek saat washal; 2 harakat saat waqaf' } },
            { label: 'ۜ', col1: { en: 'Tiny Sīn (Saktah)', id: 'Sin Kecil (Saktah)' }, col2: { en: 'Brief silent pause without inhaling', id: 'Jeda diam singkat tanpa mengambil napas' } },
          ],
        },
      },
    ],
  },
  {
    number: 29,
    id: 'ch-29-waqaf-ibtida',
    stageId: 'stage4',
    menuLabel: { en: '29. Waqaf & Ibtidā’', id: '29. Waqaf dan Ibtida' },
    title: { en: 'Stopping and Starting (Waqaf & Ibtidā’)', id: 'Waqaf dan Ibtida‘' },
    arabicTitle: 'الْوَقْفُ · الِابْتِدَاءُ',
    summary: {
      en: 'Stop cleanly with breath to preserve Qur’anic meaning, learn how word endings transform on pause, and choose sound restarting points.',
      id: 'Berhenti dengan tepat untuk menjaga makna ayat, pelajari perubahan akhir kata saat waqaf, serta pilih awal mulai bacaan yang baik.',
    },
    sections: [
      { id: '29.1', code: '29.1', title: { en: 'Definition of Waqaf', id: 'Pengertian Waqaf' }, summary: { en: 'Stopping briefly with a breath intending to continue reciting—unlike qaṭ‘ (ending recitation) or saktah (pausing without breath).', id: 'Berhenti sejenak sambil mengambil napas dengan niat melanjutkan—berbeda dari qath‘ (mengakhiri) atau saktah (tanpa napas).' }, keyPoints: [{ en: 'Choose stops that respect meaning so verses never distort message.', id: 'Pilih titik berhenti yang menjaga keutuhan makna ayat.' }], examples: [{ arabic: 'وَقْف · سَكْتَة · قَطْع', latin: 'Waqaf · Saktah · Qaṭ‘', meaning: { en: 'Stop+breath · Pause no breath · End reading', id: 'Berhenti+napas · Jeda tanpa napas · Selesai' }, focusLetterId: 'qaf' }] },
      { id: '29.2', code: '29.2', title: { en: 'Ending Words When Stopping', id: 'Cara Mengucapkan Akhir Kata Ketika Waqaf' }, summary: { en: 'Generally replace the final short vowel with sukūn; change fatḥatain into 2-count "ā"; turn Tā’ Marbūṭah (ة) into soft silent Hā’ (هْ).', id: 'Umumnya matikan harakat akhir; ubah fathatain menjadi panjang 2 harakat (mad ‘iwadh); ubah Ta Marbuthah (ة) menjadi Ha sukun (هْ).' }, keyPoints: [{ en: 'Apply qalqalah cleanly when stopping on ق ط ب ج د.', id: 'Terapkan pantulan qalqalah saat berhenti pada huruf ق ط ب ج د.' }], examples: [{ arabic: 'الْقَارِعَةُ → الْقَارِعَهْ', latin: 'Al-qāri‘atu → Al-qāri‘ah', meaning: { en: 'Tā’ Marbūṭah softens into Hā’ on pause', id: 'Ta Marbuthah berubah menjadi Ha saat waqaf' }, focusLetterId: 'ha_big' }] },
      { id: '29.3', code: '29.3', title: { en: 'Waqaf ‘alal Marsūm', id: 'Waqaf ‘alal Marsum (Berhenti Mengikuti Tulisan Mushaf)' }, summary: { en: 'Stop faithfully on the written shape: open Tā’ (ت) stays Tā’ (رَحْمَتْ), while tied ة becomes Hā’ (رَحْمَهْ).', id: 'Berhenti mengikuti bentuk tertulis mushaf: Ta terbuka (ت) tetap Ta, Ta terikat (ة) menjadi Ha.' }, keyPoints: [{ en: 'Notice words written separated or joined (like أَيُّهَ in some spots).', id: 'Perhatikan kata yang tertulis khusus dalam Rasm Utsmani.' }], examples: [{ arabic: 'رَحْمَتُ اللَّهِ · رَحْمَةٌ', latin: 'Raḥmat (stop) · Raḥmah (stop)', meaning: { en: 'Open Tā’ vs tied Tā’ Marbūṭah', id: 'Ta terbuka vs Ta marbuthah' }, focusLetterId: 'ta' }] },
      { id: '29.4', code: '29.4', title: { en: 'Types of Waqaf', id: 'Jenis-Jenis Waqaf' }, summary: { en: 'Four categories: Ikhtiyārī (intentional), Iḍṭirārī (emergency/breath), Ikhtibārī (teacher test), and Intiẓārī (qirā’āt study).', id: 'Empat jenis: Ikhtiyari (pilihan), Idhthirari (terpaksa kehabisan napas), Ikhtibari (ujian guru), dan Intizhari (pelajaran qira’at).' }, keyPoints: [{ en: 'If breath runs out (iḍṭirārī), simply back up 1–2 words to restart smoothly.', id: 'Jika napas habis di tengah ayat, ulangi 1–2 kata sebelumnya agar makna utuh.' }], examples: [{ arabic: 'اخْتِيَارِيّ · اضْطِرَارِيّ', latin: 'Ikhtiyārī · Iḍṭirārī', meaning: { en: 'Intentional pause vs breath-limit pause', id: 'Berhenti pilihan vs karena napas habis' }, focusLetterId: 'dhad' }] },
      { id: '29.5', code: '29.5', title: { en: 'Grades of Waqaf', id: 'Derajat Waqaf' }, summary: { en: 'Tāmm (complete meaning), Kāfī (grammatically complete, related topic), Ḥasan (acceptable pause, must restart earlier if mid-verse), and Qabīḥ (repugnant/meaning-breaking—avoid).', id: 'Tamm (sempurna), Kafi (cukup), Hasan (baik, lanjutkan ulang bila di tengah ayat), dan Qabih (merusak makna—hindari).' }, keyPoints: [{ en: 'Never stop intentionally on a word that reverses or corrupts the verse message.', id: 'Jangan berhenti sengaja pada bagian yang membalikkan makna ayat.' }], examples: [{ arabic: 'تَامّ · كَافٍ · حَسَن · قَبِيح', latin: 'Tāmm · Kāfī · Ḥasan · Qabīḥ', meaning: { en: 'Four meaning-based ranks of pausing', id: 'Empat tingkatan kualitas titik berhenti' }, focusLetterId: 'ha_small' }] },
      { id: '29.6', code: '29.6', title: { en: 'Medina Waqaf Symbols', id: 'Tanda-Tanda Waqaf Mushaf Madinah' }, summary: { en: 'Six printed signs help readers pause wisely: مـ (must stop), ۖ (continue preferred), ۚ (equal), ۗ (stop preferred), ۛ ۛ (stop at one only), and لا (do not stop).', id: 'Enam tanda praktis: مـ (wajib berhenti), ۖ (lebih baik lanjut), ۚ (sama boleh), ۗ (lebih baik berhenti), ۛ ۛ (berhenti di salah satu), dan لا (jangan berhenti).' }, keyPoints: [{ en: 'Treat لا at the end of a full verse as a valid verse-end pause in standard Sunnah practice.', id: 'Tanda لا di akhir ayat tetap boleh dipakai berhenti mengikuti sunnah waqaf akhir ayat.' }], examples: [{ arabic: 'ذَٰلِكَ الْكِتَٰبُ لَا رَيْبَ ۛ فِيهِ ۛ هُدًى', latin: 'Mu‘ānaqah (Al-Baqarah 2:2)', meaning: { en: 'Stop at either pair of three dots—never both', id: 'Berhenti pada salah satu titik tiga—jangan keduanya' }, focusLetterId: 'lam' }], table: { headers: [{ en: 'Sign', id: 'Tanda' }, { en: 'Meaning', id: 'Makna' }, { en: 'Guidance', id: 'Anjuran' }], rows: [{ label: 'مـ', col1: { en: 'Waqaf Lāzim', id: 'Waqaf Lazim' }, col2: { en: 'Must stop here', id: 'Harus berhenti' } }, { label: 'ۗ', col1: { en: 'Al-Waqfu Awlā', id: 'Al-Waqfu Aula' }, col2: { en: 'Stopping is preferred', id: 'Lebih utama berhenti' } }, { label: 'ۖ', col1: { en: 'Al-Waṣlu Awlā', id: 'Al-Washlu Aula' }, col2: { en: 'Continuing is preferred', id: 'Lebih utama lanjut' } }, { label: 'ۚ', col1: { en: 'Waqaf Jā’iz', id: 'Waqaf Jaiz' }, col2: { en: 'Both stop & continue ok', id: 'Boleh berhenti atau lanjut' } }, { label: 'ۛ ۛ', col1: { en: 'Mu‘ānaqah', id: 'Mu‘anaqah' }, col2: { en: 'Stop at one mark only', id: 'Berhenti di salah satu saja' } }, { label: 'لا', col1: { en: 'Mamnu‘ / Do not stop', id: 'Dilarang berhenti' }, col2: { en: 'Continue to preserve meaning', id: 'Lanjutkan demi menjaga makna' } }] } },
      { id: '29.7', code: '29.7', title: { en: 'Stopping Where Unmarked', id: 'Berhenti di Tempat yang Tidak Bertanda' }, summary: { en: 'Pause naturally at complete phrases (before new subjects or relative clauses) rather than splitting noun-adjective or verb-object pairs.', id: 'Berhenti pada akhir frasa utuh—hindari memutus antara kata kerja dan objek atau sifat dan benda yang disifati.' }, keyPoints: [{ en: 'Learn basic recurring Arabic connectors (وَ، ثُمَّ، فَ، إِنَّ، الَّذِينَ) to spot safe stops.', id: 'Kenali kata penghubung dasar (وَ، ثُمَّ، فَ، إِنَّ، الَّذِينَ) untuk memilih jeda aman.' }], examples: [{ arabic: 'رَبِّ الْعَالَمِينَ', latin: 'Rabbil-‘ālamīn', meaning: { en: 'Keep possessive phrases intact', id: 'Jangan memutus frasa kepemilikan (mudhaf-mudhaf ilaih)' }, focusLetterId: 'ain' }] },
      { id: '29.8', code: '29.8', title: { en: 'Ibtidā’ (Restarting Properly)', id: 'Ibtida‘ (Memulai Bacaan)' }, summary: { en: 'Always restart from a phrase that stands meaningfully on its own—never begin on a misleading negative fragment.', id: 'Selalu mulai kembali dari frasa yang bermakna utuh dan tidak menimbulkan salah paham.' }, keyPoints: [{ en: 'If you paused at a non-complete point, backtrack to the nearest logical start of the clause.', id: 'Jika berhenti di tengah makna, mundurlah ke awal kalimat terdekat yang utuh.' }], examples: [{ arabic: 'بِسْمِ اللَّهِ — الْحَمْدُ لِلَّهِ', latin: 'Start cleanly with full meaning', meaning: { en: 'Check Hamzatul Waṣl vowel whenever restarting', id: 'Perhatikan harakat awal Hamzah washal saat mulai ulang' }, focusLetterId: 'hamzah' }] },
    ],
  },
];
