import type { TajwidChapter } from './tajwidCurriculumTypes';

export const TAJWID_CHAPTERS_STAGE_1: TajwidChapter[] = [
  {
    number: 1,
    id: 'ch-1-hijaiyah-harakat',
    stageId: 'stage1',
    menuLabel: { en: '1. Hijaiyah & Harakat', id: '1. Huruf Hijaiyah dan Harakat' },
    title: { en: 'Hijaiyah Letters and Harakat', id: 'Huruf Hijaiyah dan Harakat' },
    arabicTitle: 'الْحُرُوفُ الْهِجَائِيَّةُ · الْحَرَكَةُ',
    summary: {
      en: 'Recognize the core Arabic letter shapes and names, read the three basic vowels (fatḥah, kasrah, ḍammah), and spot similar-sounding pairs early.',
      id: 'Mengenal bentuk dan nama dasar huruf Arab, membaca tiga harakat utama (fathah, kasrah, dhammah), serta membedakan bunyi huruf yang berdekatan.',
    },
    sections: [
      {
        id: '1.1',
        code: '1.1',
        title: { en: 'Letter Shapes and Names', id: 'Bentuk dan Nama Huruf' },
        summary: {
          en: 'The Arabic alphabet has 28 consonant letters (29 when counting Alif and Hamzah separately). Dots distinguish letters sharing the same base body.',
          id: 'Huruf hijaiyah berjumlah 28 (atau 29 jika Alif dan Hamzah dipisah). Jumlah dan letak titik membedakan huruf yang bentuk dasarnya serupa.',
        },
        keyPoints: [
          {
            en: 'Group similar bodies visually: (ب ت ث), (ج ح خ), (د ذ), (ر ز), (س ش), (ص ض), (ط ظ), (ع غ), (ف ق).',
            id: 'Kelompokkan huruf yang serupa bentuknya: (ب ت ث), (ج ح خ), (د ذ), (ر ز), (س ش), (ص ض), (ط ظ), (ع غ), (ف ق).',
          },
          {
            en: 'Learn each letter’s full name first before shortening it with vowels.',
            id: 'Kenali nama lengkap tiap huruf terlebih dahulu sebelum membacanya dengan harakat.',
          },
        ],
        examples: [
          { arabic: 'ب · ت · ث', latin: 'Bā’ · Tā’ · Tsā’', meaning: { en: 'Same boat shape: 1 below, 2 above, 3 above', id: 'Bentuk serupa: 1 titik bawah, 2 atas, 3 atas' }, focusLetterId: 'ba' },
          { arabic: 'ج · ح · خ', latin: 'Jīm · Ḥā’ · Khā’', meaning: { en: '1 inside, none, 1 above', id: '1 di dalam, tanpa titik, 1 di atas' }, focusLetterId: 'jim' },
          { arabic: 'ص · ض · ط · ظ', latin: 'Ṣād · Ḍād · Ṭā’ · Ẓā’', meaning: { en: 'Emphatic (heavy) pairs with/without a dot', id: 'Pasangan huruf tebal bertitik dan tanpa titik' }, focusLetterId: 'shad' },
        ],
        linkedLetterIds: ['ba', 'ta', 'tsa', 'jim', 'ha_small', 'kha', 'qaf', 'kaf'],
      },
      {
        id: '1.2',
        code: '1.2',
        title: { en: 'Harakat: Fatḥah, Kasrah, Ḍammah', id: 'Harakat: Fathah, Kasrah, Dhammah' },
        summary: {
          en: 'Harakat marks tell you which short vowel accompanies a consonant. Every short vowel lasts exactly one rhythmic beat.',
          id: 'Harakat menunjukkan vokal pendek pada suatu huruf. Setiap harakat pendek dibaca tepat satu ketukan rata.',
        },
        keyPoints: [
          {
            en: 'Fatḥah (ـَ): short "a" mark above the letter; open the mouth naturally vertically.',
            id: 'Fathah (ـَ): garis di atas huruf berbunyi "a"; buka mulut secara vertikal wajar.',
          },
          {
            en: 'Kasrah (ـِ): short "i" mark below the letter; lower the jaw slightly.',
            id: 'Kasrah (ـِ): garis di bawah huruf berbunyi "i"; turunkan rahang bawah sedikit.',
          },
          {
            en: 'Ḍammah (ـُ): short "u" mark above the letter; round both lips cleanly forward.',
            id: 'Dhammah (ـُ): tanda seperti wau kecil di atas huruf berbunyi "u"; bulatkan kedua bibir.',
          },
        ],
        examples: [
          { arabic: 'بَ · بِ · بُ', latin: 'Ba · Bi · Bu', meaning: { en: 'Short vowels on Ba', id: 'Harakat pendek pada huruf Ba' }, focusLetterId: 'ba' },
          { arabic: 'تَ · تِ · تُ', latin: 'Ta · Ti · Tu', meaning: { en: 'Short vowels on Ta', id: 'Harakat pendek pada huruf Ta' }, focusLetterId: 'ta' },
          { arabic: 'قَ · قِ · قُ', latin: 'Qa · Qi · Qu', meaning: { en: 'Heavy letter Qaf with three vowels', id: 'Huruf tebal Qaf dengan tiga harakat' }, focusLetterId: 'qaf' },
        ],
        linkedLetterIds: ['ba', 'ta', 'qaf'],
      },
      {
        id: '1.3',
        code: '1.3',
        title: { en: 'Reading Voweled Letters Practice', id: 'Latihan Membaca Huruf Berharakat' },
        summary: {
          en: 'Drill sequences of short voweled letters without dragging any syllable longer than one beat.',
          id: 'Latih rangkaian huruf berharakat pendek dengan tempo rata tanpa memanjangkan salah satu suku kata.',
        },
        keyPoints: [
          {
            en: 'Keep each syllable crisp and clipped; do not turn fatḥah into "aa".',
            id: 'Jaga tiap suku kata singkat dan jelas; jangan menyeret fathah menjadi panjang.',
          },
          {
            en: 'Read from right to left while letting your eyes preview the next dot.',
            id: 'Baca dari kanan ke kiri sambil mata bersiap membaca titik huruf berikutnya.',
          },
        ],
        examples: [
          { arabic: 'كَتَبَ', latin: 'Kataba', meaning: { en: 'He wrote (three equal fatḥah beats)', id: 'Dia menulis (tiga ketukan fathah rata)' }, focusLetterId: 'kaf' },
          { arabic: 'عَمِلَ', latin: '‘Amila', meaning: { en: 'He worked (mixed fatḥah-kasrah-fatḥah)', id: 'Dia beramal (campuran fathah-kasrah-fathah)' }, focusLetterId: 'ain' },
          { arabic: 'خُلِقَ', latin: 'Khuliqa', meaning: { en: 'Was created (ḍammah-kasrah-fatḥah)', id: 'Diciptakan (dhammah-kasrah-fathah)' }, focusLetterId: 'kha' },
        ],
        linkedLetterIds: ['kaf', 'ain', 'kha'],
      },
      {
        id: '1.4',
        code: '1.4',
        title: { en: 'Overview: Similar-Sounding Letters', id: 'Sekilas: Huruf-Huruf yang Bunyinya Berdekatan' },
        summary: {
          en: 'Begin separating Arabic letters that sound alike to non-native ears so meaning never shifts.',
          id: 'Mulai bedakan huruf Arab yang terdengar mirip agar makna kata tidak berubah.',
        },
        keyPoints: [
          {
            en: 'Separate thin vs heavy pairs early: (ت / ط), (س / ص), (ذ / ظ), (ك / ق).',
            id: 'Bedakan sejak awal pasangan tipis dan tebal: (ت / ط), (س / ص), (ذ / ظ), (ك / ق).',
          },
          {
            en: 'Notice three distinct throat sounds: ه (deep), ح (middle clean), خ (upper heavy).',
            id: 'Kenali tiga bunyi tenggorokan: ه (pangkal), ح (tengah bersih), خ (ujung atas tebal).',
          },
        ],
        examples: [
          { arabic: 'سَ · صَ · ثَ', latin: 'Sa · Ṣa · Tsa', meaning: { en: 'Lower teeth thin, lower teeth heavy, upper teeth soft', id: 'Desis tipis, desis tebal, ujung gigi atas lembut' }, focusLetterId: 'shad' },
          { arabic: 'هَ · حَ · خَ', latin: 'Ha · Ḥa · Kha', meaning: { en: 'Three throat levels', id: 'Tiga tingkat tenggorokan' }, focusLetterId: 'ha_small' },
          { arabic: 'قَ · كَ', latin: 'Qa · Ka', meaning: { en: 'Deep soft palate vs forward palate', id: 'Pangkal lidah dalam vs agak depan' }, focusLetterId: 'qaf' },
        ],
        linkedLetterIds: ['sin', 'shad', 'tsa', 'ha_big', 'ha_small', 'kha', 'qaf', 'kaf'],
      },
    ],
  },
  {
    number: 2,
    id: 'ch-2-connected-forms',
    stageId: 'stage1',
    menuLabel: { en: '2. Connected Letter Forms', id: '2. Bentuk Huruf Bersambung' },
    title: { en: 'Connected Arabic Letter Forms', id: 'Bentuk Huruf Bersambung' },
    arabicTitle: 'أَشْكَالُ الْحُرُوفِ الْمُتَّصِلَةِ',
    summary: {
      en: 'See how letters change shape at the start, middle, and end of a word, master the six non-connecting letters, and recognize Hamzah seats.',
      id: 'Pahami perubahan bentuk huruf di awal, tengah, dan akhir kata, enam huruf yang tidak menyambung ke kiri, serta kursi huruf Hamzah.',
    },
    sections: [
      {
        id: '2.1',
        code: '2.1',
        title: { en: 'Initial, Medial, and Final Forms', id: 'Bentuk Huruf di Awal, Tengah, dan Akhir Kata' },
        summary: {
          en: 'Most Arabic letters connect on both sides. Six letters connect only from the right and never join the letter after them: ا د ذ ر ز و.',
          id: 'Sebagian besar huruf menyambung ke kanan dan kiri. Enam huruf hanya menyambung dari kanan dan tidak menyambung ke kiri: ا د ذ ر ز و.',
        },
        keyPoints: [
          {
            en: 'Track dots first—tails shorten in initial/medial positions and reappear at the end of a word.',
            id: 'Perhatikan titik terlebih dahulu—ekor huruf memendek di awal/tengah lalu kembali utuh di akhir kata.',
          },
          {
            en: 'Non-connecting letters after themselves: Alif (ا), Dal (د), Dzal (ذ), Ra (ر), Zai (ز), Waw (و).',
            id: 'Enam huruf pemutus sambungan ke kiri: Alif (ا), Dal (د), Dzal (ذ), Ra (ر), Zai (ز), Waw (و).',
          },
        ],
        examples: [
          { arabic: 'بـ · ـبـ · ـب', latin: 'Ba- · -ba- · -ba', meaning: { en: 'Ba keeps 1 dot below in all 3 positions', id: 'Ba tetap memiliki 1 titik bawah di 3 posisi' }, focusLetterId: 'ba' },
          { arabic: 'عـ · ـعـ · ـع', latin: '‘A- · -‘a- · -‘a', meaning: { en: '‘Ain closes into a triangular loop in the middle', id: '‘Ain berbentuk segitiga di tengah kata' }, focusLetterId: 'ain' },
          { arabic: 'هـ · ـهـ · ـه', latin: 'Ha- · -ha- · -ha', meaning: { en: 'Ha transforms cleanly between positions', id: 'Ha berubah bentuk di awal, tengah, dan akhir' }, focusLetterId: 'ha_big' },
        ],
        table: {
          headers: [
            { en: 'Group', id: 'Kelompok' },
            { en: 'Connection Rule', id: 'Aturan Sambung' },
            { en: 'Letters / Example', id: 'Huruf / Contoh' },
          ],
          rows: [
            { label: 'Two-sided', arabic: 'بـ ـبـ ـب', col1: { en: 'Connects right and left', id: 'Menyambung kanan dan kiri' }, col2: { en: '22 letters (e.g., كَتَبَ)', id: '22 huruf (contoh: كَتَبَ)' }, focusLetterId: 'ba' },
            { label: 'Right-only', arabic: 'ا د ذ ر ز و', col1: { en: 'Connects right only; leaves a gap to the left', id: 'Hanya menyambung kanan; terputus ke kiri' }, col2: { en: '6 letters (e.g., رَزَقَ)', id: '6 huruf (contoh: رَزَقَ)' }, focusLetterId: 'ra' },
          ],
        },
        linkedLetterIds: ['ba', 'ain', 'ha_big', 'ra'],
      },
      {
        id: '2.2',
        code: '2.2',
        title: { en: 'Forms of Hamzah', id: 'Bentuk-Bentuk Hamzah' },
        summary: {
          en: 'Hamzah (ء) always represents a crisp glottal stop even when seated on Alif (أ إ), Waw (ؤ), Ya without dots (ئ), or standing alone (ء).',
          id: 'Hamzah (ء) selalu dibaca sebagai bunyi hentak tenggorokan dalam, baik bertumpu pada Alif (أ إ), Waw (ؤ), Ya tanpa titik (ئ), maupun berdiri sendiri (ء).',
        },
        keyPoints: [
          {
            en: 'The seat (Alif, Waw, or Ya) is merely a visual chair—never pronounce it as a long vowel.',
            id: 'Huruf tumpuan (Alif, Waw, atau Ya) hanyalah kursi—jangan dibaca sebagai bunyi panjang.',
          },
          {
            en: 'The seat usually follows the strongest nearby vowel: kasrah (ئ) > ḍammah (ؤ) > fatḥah (أ).',
            id: 'Kursi Hamzah umumnya mengikuti harakat terkuat di sekitarnya: kasrah (ئ) > dhammah (ؤ) > fathah (أ).',
          },
        ],
        examples: [
          { arabic: 'سَأَلَ', latin: 'Sa’ala', meaning: { en: 'Hamzah seated on Alif', id: 'Hamzah di atas Alif' }, focusLetterId: 'hamzah' },
          { arabic: 'مُؤْمِن', latin: 'Mu’min', meaning: { en: 'Hamzah seated on Waw', id: 'Hamzah di atas Waw' }, focusLetterId: 'hamzah' },
          { arabic: 'سُئِلَ', latin: 'Su’ila', meaning: { en: 'Hamzah seated on dotless Ya', id: 'Hamzah di atas Ya tanpa titik' }, focusLetterId: 'hamzah' },
        ],
        linkedLetterIds: ['hamzah'],
      },
      {
        id: '2.3',
        code: '2.3',
        title: { en: 'Connected Reading Practice', id: 'Latihan Membaca Huruf Sambung' },
        summary: {
          en: 'Read complete short words fluidly by recognizing letter bodies and counting dots before voicing each syllable.',
          id: 'Baca kata pendek secara mengalir dengan mengenali rangka huruf dan titiknya sebelum melafalkan.',
        },
        keyPoints: [
          {
            en: 'Do not pause awkwardly between connected letters; keep the word intact in one breath.',
            id: 'Jangan memutus jeda di antara huruf dalam satu kata; baca utuh dalam satu tarikan.',
          },
          {
            en: 'Distinguish Ta Marbūṭah (ة / ـة) at the end of a word from regular Ha (ه / ـه).',
            id: 'Bedakan Ta Marbuthah bertitik dua (ة) di akhir kata dari huruf Ha (ه).',
          },
        ],
        examples: [
          { arabic: 'فَهِمَ', latin: 'Fahima', meaning: { en: 'He understood', id: 'Dia memahami' }, focusLetterId: 'fa' },
          { arabic: 'سَمِعَ', latin: 'Sami‘a', meaning: { en: 'He heard', id: 'Dia mendengar' }, focusLetterId: 'sin' },
          { arabic: 'نَظَرَ', latin: 'Naẓara', meaning: { en: 'He looked', id: 'Dia melihat' }, focusLetterId: 'zha' },
        ],
        linkedLetterIds: ['fa', 'sin', 'zha'],
      },
    ],
  },
  {
    number: 3,
    id: 'ch-3-sukun',
    stageId: 'stage1',
    menuLabel: { en: '3. Sukūn', id: '3. Sukun' },
    title: { en: 'Sukūn (Silent Consonant Mark)', id: 'Sukun' },
    arabicTitle: 'السُّكُونُ',
    summary: {
      en: 'Learn to stop airflow or sound cleanly on an unvoweled consonant marked with sukūn (ـْ).',
      id: 'Pelajari cara mematikan bunyi konsonan secara bersih pada huruf bertanda sukun (ـْ).',
    },
    sections: [
      {
        id: '3.1',
        code: '3.1',
        title: { en: 'Introduction to Sukūn', id: 'Pengenalan Sukun' },
        summary: {
          en: 'A sukūn (written as a small open circle or miniature ḥā’ head in Medina mushafs) joins a consonant directly to the preceding vowel.',
          id: 'Sukun (ditulis menyerupai kepala ha kecil di Mushaf Madinah) menyatukan huruf mati dengan vokal huruf sebelumnya.',
        },
        keyPoints: [
          {
            en: 'Hold the exact makhraj without adding an extra accidental vowel (no "a/i/u" echo on non-qalqalah letters).',
            id: 'Tahan tepat di titik makhraj tanpa menambah vokal tambahan pada huruf non-qalqalah.',
          },
          {
            en: 'Sukūn is the standard tool for testing every letter’s true makhraj (e.g., أَبْ، أَتْ، أَقْ).',
            id: 'Sukun dipakai untuk menguji titik makhraj asli setiap huruf (contoh: أَبْ، أَتْ، أَقْ).',
          },
        ],
        examples: [
          { arabic: 'مِنْ', latin: 'Min', meaning: { en: 'From (clean sukūn on Nūn)', id: 'Dari (sukun jelas pada Nun)' }, focusLetterId: 'nun' },
          { arabic: 'هَلْ', latin: 'Hal', meaning: { en: 'Is/does (soft flowing sukūn on Lām)', id: 'Apakah (sukun lembut pada Lam)' }, focusLetterId: 'lam' },
          { arabic: 'أَعْ', latin: 'A‘', meaning: { en: 'Test sound of ‘Ain with sukūn', id: 'Uji bunyi ‘Ain bersukun' }, focusLetterId: 'ain' },
        ],
        linkedLetterIds: ['nun', 'lam', 'ain'],
      },
      {
        id: '3.2',
        code: '3.2',
        title: { en: 'Reading Sukūn Words Practice', id: 'Latihan Membaca Huruf Bersukun' },
        summary: {
          en: 'Practice closed syllables in short Qur’anic words, distinguishing bouncing qalqalah letters (ق ط ب ج د) from smooth held letters.',
          id: 'Latih suku kata tertutup pada kata Al-Qur’an pendek, membedakan huruf qalqalah yang memantul (ق ط ب ج د) dari huruf lain.',
        },
        keyPoints: [
          {
            en: 'Only the five qalqalah letters (ق ط ب ج د) bounce slightly when marked with sukūn.',
            id: 'Hanya lima huruf qalqalah (ق ط ب ج د) yang memantul ringan saat bersukun.',
          },
          {
            en: 'Letters like م، ن، ل، ر، ع flow moderately (tawassuṭ) without popping.',
            id: 'Huruf seperti م، ن، ل، ر، ع mengalir sedang (tawassuth) tanpa memantul.',
          },
        ],
        examples: [
          { arabic: 'الْحَمْدُ', latin: 'Al-ḥamdu', meaning: { en: 'All praise (clear sukūn on Lām and Mīm)', id: 'Segala puji (sukun jelas pada Lam dan Mim)' }, focusLetterId: 'mim' },
          { arabic: 'يَعْلَمُ', latin: 'Ya‘lamu', meaning: { en: 'He knows (middle-throat ‘Ain sukūn)', id: 'Dia mengetahui (sukun ‘Ain di tengah tenggorokan)' }, focusLetterId: 'ain' },
          { arabic: 'أَبْتَرُ', latin: 'Abtaru', meaning: { en: 'Cut off (qalqalah bounce on Bā’)', id: 'Terputus (pantulan qalqalah pada Ba)' }, focusLetterId: 'ba' },
        ],
        linkedLetterIds: ['mim', 'ain', 'ba'],
      },
    ],
  },
  {
    number: 4,
    id: 'ch-4-tanwin',
    stageId: 'stage1',
    menuLabel: { en: '4. Tanwīn', id: '4. Tanwin' },
    title: { en: 'Tanwīn (Double Vowel Marks)', id: 'Tanwin' },
    arabicTitle: 'التَّنْوِينُ',
    summary: {
      en: 'Tanwīn adds a hidden spoken Nūn sākinah ("-n") at the end of a noun using doubled vowel marks.',
      id: 'Tanwin menambahkan bunyi Nun sukun ("-n") tersembunyi di akhir kata benda melalui tanda harakat rangkap.',
    },
    sections: [
      {
        id: '4.1',
        code: '4.1',
        title: { en: 'Fatḥatain, Kasratain, Ḍammatain', id: 'Fathatain, Kasratain, Dhammatain' },
        summary: {
          en: 'Learn the three doubled markings and notice how parallel marks in Medina mushafs signal clear reading while staggered marks signal assimilation or concealment.',
          id: 'Kenali tiga tanda tanwin dan perhatikan bahwa tanda sejajar pada Mushaf Madinah menandakan bacaan jelas, sedangkan tanda renggang menandakan lebur atau samar.',
        },
        keyPoints: [
          {
            en: 'Fatḥatain (ـً): sounds "-an", usually accompanied by a trailing Alif (except on ة or final ء after ا).',
            id: 'Fathatain (ـً): berbunyi "-an", umumnya diikuti Alif (kecuali pada ة atau ء setelah ا).',
          },
          {
            en: 'Kasratain (ـٍ): sounds "-in". Ḍammatain (ـٌ): sounds "-un".',
            id: 'Kasratain (ـٍ): berbunyi "-in". Dhammatain (ـٌ): berbunyi "-un".',
          },
        ],
        examples: [
          { arabic: 'كِتَابًا', latin: 'Kitāban', meaning: { en: 'A book (fatḥatain "-an")', id: 'Sebuah kitab (fathatain "-an")' }, focusLetterId: 'nun' },
          { arabic: 'عَلِيمٍ', latin: '‘Alīmin', meaning: { en: 'All-Knowing (kasratain "-in")', id: 'Maha Mengetahui (kasratain "-in")' }, focusLetterId: 'nun' },
          { arabic: 'غَفُورٌ', latin: 'Ghafūrun', meaning: { en: 'All-Forgiving (ḍammatain "-un")', id: 'Maha Pengampun (dhammatain "-un")' }, focusLetterId: 'ghain' },
        ],
        linkedLetterIds: ['nun', 'ghain'],
      },
      {
        id: '4.2',
        code: '4.2',
        title: { en: 'Reading Tanwīn Practice', id: 'Latihan Membaca Tanwin' },
        summary: {
          en: 'Practice pronouncing tanwīn endings evenly without elongating the vowel before the final "-n".',
          id: 'Latih pelafalan akhiran tanwin secara seimbang tanpa memanjangkan vokal sebelum bunyi "-n".',
        },
        keyPoints: [
          {
            en: 'Pronounce "-an", "-in", "-un" clearly as a single short beat plus gentle Nūn.',
            id: 'Ucapkan "-an", "-in", "-un" ringkas dalam satu ketukan pendek disertai Nun lembut.',
          },
          {
            en: 'When stopping on fatḥatain (e.g., كِتَابًا), replace the "-n" with a 2-count "ā" (mad ‘iwaḍ).',
            id: 'Ketika waqaf pada fathatain (mis. كِتَابًا), ganti bunyi "-n" menjadi panjang 2 harakat (mad ‘iwadh).',
          },
        ],
        examples: [
          { arabic: 'أَحَدٌ', latin: 'Aḥadun', meaning: { en: 'One (stop: Aḥad)', id: 'Satu (waqaf: Aḥad)' }, focusLetterId: 'dal' },
          { arabic: 'عَزِيزًا', latin: '‘Azīzan', meaning: { en: 'Mighty (stop: ‘Azīzā)', id: 'Maha Perkasa (waqaf: ‘Azīzā)' }, focusLetterId: 'zai' },
          { arabic: 'قُرْآنٍ', latin: 'Qur’ānin', meaning: { en: 'Of a Qur’an', id: 'Dari Al-Qur’an' }, focusLetterId: 'qaf' },
        ],
        linkedLetterIds: ['dal', 'zai', 'qaf'],
      },
    ],
  },
  {
    number: 5,
    id: 'ch-5-mad-asli',
    stageId: 'stage1',
    menuLabel: { en: '5. Basic Long Vowels (Mad Aṣlī)', id: '5. Mad Asli' },
    title: { en: 'Basic Length (Mad Aṣlī)', id: 'Panjang-Pendek Dasar (Mad Asli)' },
    arabicTitle: 'الْمَدُّ الْأَصْلِيُّ',
    summary: {
      en: 'Master the three elongation letters (ا و ي) held for two steady counts and recognize miniature elongation marks in Medina mushafs.',
      id: 'Kuasai tiga huruf pemanjang (ا و ي) sepanjang dua harakat stabil serta tanda panjang kecil pada Mushaf Madinah.',
    },
    sections: [
      {
        id: '5.1',
        code: '5.1',
        title: { en: 'Mad Letters: Alif, Wāw, Yā’', id: 'Huruf Mad: Alif, Wau, Ya' },
        summary: {
          en: 'All three natural mad letters exit cleanly from Al-Jauf (the empty throat and mouth space) for two equal counts.',
          id: 'Ketiga huruf mad asli keluar murni dari Al-Jauf (rongga tenggorokan dan mulut) sepanjang dua ketukan sama rata.',
        },
        keyPoints: [
          {
            en: 'Fatḥah + bare Alif (ـَا) = "ā" (2 counts).',
            id: 'Fathah + Alif tanpa tanda (ـَا) = "ā" (2 harakat).',
          },
          {
            en: 'Ḍammah + bare Wāw (ـُو) = "ū" (2 counts). Kasrah + bare Yā’ (ـِي) = "ī" (2 counts).',
            id: 'Dhammah + Wau sukun/kosong (ـُو) = "ū" (2 harakat). Kasrah + Ya kosong (ـِي) = "ī" (2 harakat).',
          },
        ],
        examples: [
          { arabic: 'نُوحِيهَا', latin: 'Nūḥīhā', meaning: { en: 'Combines all three mad letters in one word', id: 'Menggabungkan ketiga huruf mad dalam satu kata' }, focusLetterId: 'mad_alif' },
          { arabic: 'قَالَ', latin: 'Qāla', meaning: { en: 'He said (Alif mad)', id: 'Dia berkata (mad Alif)' }, focusLetterId: 'mad_alif' },
          { arabic: 'يَقُولُ', latin: 'Yaqūlu', meaning: { en: 'He says (Wāw mad)', id: 'Dia mengatakan (mad Wau)' }, focusLetterId: 'mad_alif' },
        ],
        linkedLetterIds: ['mad_alif'],
      },
      {
        id: '5.2',
        code: '5.2',
        title: { en: 'Long Harakat & Small Medina Marks', id: 'Harakat Panjang dan Tanda Kecil pada Mushaf Madinah' },
        summary: {
          en: 'In Uthmani script, two-count elongations often appear as tiny vertical strokes (dagger alif), miniature wāw, or backward yā’.',
          id: 'Dalam Rasm Utsmani, bacaan panjang dua harakat sering ditandai alif kecil berdiri, wau kecil, atau ya terbalik kecil.',
        },
        keyPoints: [
          {
            en: 'Dagger alif (ـٰ): hold 2 counts just like a full Alif (e.g., هَٰذَا، ذَٰلِكَ).',
            id: 'Alif kecil berdiri (ـٰ): baca panjang 2 harakat seperti Alif penuh (mis. هَٰذَا، ذَٰلِكَ).',
          },
          {
            en: 'Small wāw (ـۥ) and small yā’ (ـۦ) after Ha ḍamīr also indicate 2 counts when joining.',
            id: 'Wau kecil (ـۥ) dan ya kecil (ـۦ) setelah Ha dhamir juga dibaca panjang 2 harakat saat washal.',
          },
        ],
        examples: [
          { arabic: 'مَٰلِكِ', latin: 'Māliki', meaning: { en: 'Master (dagger alif = 2 counts)', id: 'Pemilik (alif kecil = 2 harakat)' }, focusLetterId: 'mad_alif' },
          { arabic: 'لَهُۥ', latin: 'Lahū', meaning: { en: 'To him (small wāw = 2 counts)', id: 'Baginya (wau kecil = 2 harakat)' }, focusLetterId: 'mad_alif' },
          { arabic: 'بِهِۦ', latin: 'Bihī', meaning: { en: 'With it (small yā’ = 2 counts)', id: 'Dengannya (ya kecil = 2 harakat)' }, focusLetterId: 'mad_alif' },
        ],
        linkedLetterIds: ['mad_alif'],
      },
      {
        id: '5.3',
        code: '5.3',
        title: { en: 'Long vs Short Contrast Practice', id: 'Latihan Membedakan Panjang dan Pendek' },
        summary: {
          en: 'Changing vowel length alters Arabic meaning immediately, so drill short-long pairs side by side.',
          id: 'Perbedaan panjang-pendek langsung mengubah arti bahasa Arab, sehingga latih pasangan pendek-panjang berdampingan.',
        },
        keyPoints: [
          {
            en: 'Short = 1 beat; Natural long = 2 crisp beats (keep your tempo steady).',
            id: 'Pendek = 1 ketukan; Panjang asli = 2 ketukan rata.',
          },
        ],
        examples: [
          { arabic: 'مَلِك · مَالِك', latin: 'Malik · Mālik', meaning: { en: 'King vs Owner/Master', id: 'Raja vs Pemilik' }, focusLetterId: 'mad_alif' },
          { arabic: 'خَلَقَ · خَالِق', latin: 'Khalaqa · Khāliq', meaning: { en: 'Created vs Creator', id: 'Menciptakan vs Pencipta' }, focusLetterId: 'kha' },
          { arabic: 'فِي · فِ', latin: 'Fī · Fi', meaning: { en: '2-beat "in" vs 1-beat short syllable', id: 'Panjang 2 ketukan vs pendek 1 ketukan' }, focusLetterId: 'mad_alif' },
        ],
        linkedLetterIds: ['mad_alif', 'kha'],
      },
      {
        id: '5.4',
        code: '5.4',
        title: { en: 'Reading Hurūf Muqaṭṭa‘ah by Name', id: 'Membaca Huruf Muqaththa‘ah dengan Menyebut Nama Hurufnya' },
        summary: {
          en: 'Disjointed opening letters at the start of 29 surahs are read by their individual Arabic letter names—not as connected words.',
          id: 'Huruf pembuka surah (muqaththa‘ah) dibaca satu per satu sesuai nama huruf Arabnya, bukan dirangkai menjadi satu kata.',
        },
        keyPoints: [
          {
            en: 'Alif (ا) has no mad (short); ح ي ط ه ر last 2 counts (mad ṭabī‘ī).',
            id: 'Alif (ا) dibaca pendek; huruf ح ي ط ه ر dibaca panjang 2 harakat.',
          },
          {
            en: 'Letters ن ق ص ع س ل ك م stretch 6 counts (mad lāzim ḥarfī).',
            id: 'Huruf ن ق ص ع س ل ك م dibaca panjang 6 harakat (mad lazim harfi).',
          },
        ],
        examples: [
          { arabic: 'الم', latin: 'Alif · Lām · Mīm', meaning: { en: 'Alif short, Lām 6 (merge into Mīm), Mīm 6', id: 'Alif pendek, Lam 6 (lebur ke Mim), Mim 6' }, focusLetterId: 'lam' },
          { arabic: 'يس', latin: 'Yā · Sīn', meaning: { en: 'Yā 2 counts, Sīn 6 counts', id: 'Ya 2 harakat, Sin 6 harakat' }, focusLetterId: 'sin' },
          { arabic: 'طه', latin: 'Ṭā · Hā', meaning: { en: 'Both held cleanly for 2 counts', id: 'Keduanya dibaca panjang 2 harakat' }, focusLetterId: 'tha' },
        ],
        linkedLetterIds: ['lam', 'sin', 'tha'],
      },
    ],
  },
  {
    number: 6,
    id: 'ch-6-tasydid',
    stageId: 'stage1',
    menuLabel: { en: '6. Tashdīd', id: '6. Tasydid' },
    title: { en: 'Tashdīd (Doubled Consonant)', id: 'Tasydid' },
    arabicTitle: 'التَّشْدِيدُ',
    summary: {
      en: 'Tashdīd (ـّ) merges two identical letters into one pressed hold: the first carries sukūn, and the second carries the visible vowel.',
      id: 'Tasydid (ـّ) menggabungkan dua huruf sama menjadi satu bunyi yang ditekan: huruf pertama mati (sukun), huruf kedua berharakat.',
    },
    sections: [
      {
        id: '6.1',
        code: '6.1',
        title: { en: 'Introduction to Tashdīd', id: 'Pengenalan Tasydid' },
        summary: {
          en: 'Press briefly on the makhraj before releasing the vowel. Never skim past a tashdīd as a single light consonant.',
          id: 'Tekan sejenak pada titik makhraj sebelum melepas harakat berikutnya; jangan membaca huruf bertasydid seperti huruf tunggal.',
        },
        keyPoints: [
          {
            en: 'For نّ and مّ specifically, hold nasal resonance (ghunnah) for 2 full counts.',
            id: 'Khusus pada نّ dan مّ, tahan dengung hidung (ghunnah) selama 2 harakat penuh.',
          },
          {
            en: 'Tashdīd + kasrah can sit beneath the shaddah mark or underneath the letter in older prints.',
            id: 'Tanda tasydid berharakat kasrah biasanya berada di bawah tanda tasydid pada Mushaf Madinah.',
          },
        ],
        examples: [
          { arabic: 'رَبَّ', latin: 'Rabba', meaning: { en: 'Pronounced like rab + ba', id: 'Dibaca seperti rab + ba' }, focusLetterId: 'ba' },
          { arabic: 'إِنَّ', latin: 'Inna', meaning: { en: 'Doubled Nūn with 2-count ghunnah', id: 'Nun bertasydid dengan dengung 2 harakat' }, focusLetterId: 'ghunnah' },
          { arabic: 'ثُمَّ', latin: 'Tsumma', meaning: { en: 'Doubled Mīm with 2-count ghunnah', id: 'Mim bertasydid dengan dengung 2 harakat' }, focusLetterId: 'mim' },
        ],
        linkedLetterIds: ['ba', 'ghunnah', 'mim'],
      },
      {
        id: '6.2',
        code: '6.2',
        title: { en: 'Reading Tashdīd Practice', id: 'Latihan Membaca Huruf Bertasydid' },
        summary: {
          en: 'Drill doubled consonants inside common Qur’anic words to build balanced pressure and clean release.',
          id: 'Latih huruf bertasydid pada kata Al-Qur’an agar tekanan dan pelepasannya seimbang.',
        },
        keyPoints: [
          {
            en: 'Do not bounce doubled qalqalah letters mid-word; hold firm then release directly into the vowel.',
            id: 'Jangan memantulkan qalqalah di tengah huruf bertasydid; tahan mantap lalu lepas ke vokal.',
          },
        ],
        examples: [
          { arabic: 'إِيَّاكَ', latin: 'Iyyāka', meaning: { en: 'You alone (firm press on Yā’ without squeezing into air)', id: 'Hanya kepada-Mu (tekan mantap pada Ya)' }, focusLetterId: 'ya' },
          { arabic: 'تَبَّتْ', latin: 'Tabbat', meaning: { en: 'Perish (firm doubled Bā’)', id: 'Binasalah (Ba bertasydid mantap)' }, focusLetterId: 'ba' },
          { arabic: 'الضَّالِّينَ', latin: 'Aḍ-ḍāllīn', meaning: { en: 'Those astray (press Ḍād and Lām cleanly)', id: 'Yang sesat (tekan Dhad dan Lam jelas)' }, focusLetterId: 'dhad' },
        ],
        linkedLetterIds: ['ya', 'ba', 'dhad'],
      },
    ],
  },
  {
    number: 7,
    id: 'ch-7-silent-letters',
    stageId: 'stage1',
    menuLabel: { en: '7. Silent Written Letters', id: '7. Tidak Dibaca' },
    title: { en: 'Letters Written but Not Pronounced', id: 'Huruf yang Tertulis tetapi Tidak Dibaca' },
    arabicTitle: 'الْحُرُوفُ الَّتِي تُكْتَبُ وَلَا تُنْطَقُ',
    summary: {
      en: 'Identify silent orthographic letters in Uthmani script—marked by a small round zero (ṣifr mustadīr) or bypassed when joining words.',
      id: 'Kenali huruf yang tertulis dalam Rasm Utsmani tetapi tidak diucapkan—umumnya ditandai bulat kecil (shifr mustadir) atau dilewati saat bersambung.',
    },
    sections: [
      {
        id: '7.1',
        code: '7.1',
        title: { en: 'Silent Alif After Plural Wāw', id: 'Alif Sesudah Wau Jamak' },
        summary: {
          en: 'Plural verbs ending in Wāw jamā‘ah (ـُوا) carry a silent protective Alif (alif fāriqah) with a small round circle above it.',
          id: 'Kata kerja jamak berakhiran Wau jama‘ah (ـُوا) disertai Alif penanda (alif fariqah) bertanda bulat kecil yang tidak dibaca.',
        },
        keyPoints: [
          {
            en: 'Stop cleanly on the 2-count "ū" sound—never add an extra "a" after Wāw.',
            id: 'Berhenti pada bunyi panjang "ū" dua harakat—jangan menambahkan bunyi "a".',
          },
        ],
        examples: [
          { arabic: 'آمَنُواْ', latin: 'Āmanū', meaning: { en: 'They believed (trailing Alif is silent)', id: 'Mereka beriman (Alif akhir tidak dibaca)' }, focusLetterId: 'mad_alif' },
          { arabic: 'عَمِلُواْ', latin: '‘Amilū', meaning: { en: 'They did good deeds (stop at ū)', id: 'Mereka beramal (berhenti pada ū)' }, focusLetterId: 'mad_alif' },
        ],
        linkedLetterIds: ['mad_alif'],
      },
      {
        id: '7.2',
        code: '7.2',
        title: { en: 'Other Extra (Zā’idah) Silent Letters', id: 'Huruf Zaidah Lainnya' },
        summary: {
          en: 'A small round circle (ṣifr mustadīr) tells you a written letter is completely silent both when continuing and when stopping.',
          id: 'Tanda bulat kecil (shifr mustadir) menandakan huruf tersebut tidak dibaca baik saat lanjut (washal) maupun berhenti (waqaf).',
        },
        keyPoints: [
          {
            en: 'Watch for silent Wāw in أُوْلَٰٓئِكَ and silent Alif in مِائَةٍ.',
            id: 'Waspadai Wau diam pada أُوْلَٰٓئِكَ dan Alif diam pada مِائَةٍ.',
          },
        ],
        examples: [
          { arabic: 'أُوْلَٰٓئِكَ', latin: 'Ulā’ika', meaning: { en: 'Those (Wāw is silent; read short u)', id: 'Mereka itu (Wau tidak dibaca; baca u pendek)' }, focusLetterId: 'hamzah' },
          { arabic: 'مِائَةٍ', latin: 'Mi’atin', meaning: { en: 'A hundred (Alif is silent)', id: 'Seratus (Alif tidak dibaca)' }, focusLetterId: 'mim' },
          { arabic: 'سَأُوْرِيكُمْ', latin: 'Sa’urīkum', meaning: { en: 'I will show you (silent Wāw)', id: 'Aku akan perlihatkan kepadamu (Wau diam)' }, focusLetterId: 'ra' },
        ],
        linkedLetterIds: ['hamzah', 'mim', 'ra'],
      },
      {
        id: '7.3',
        code: '7.3',
        title: { en: 'Letters Silent When Joining Words', id: 'Huruf yang Tidak Dibaca Ketika Bersambung' },
        summary: {
          en: 'When connecting words continuously, Hamzatul Waṣl (ٱ), solar Lām (الـ before sun letters), and mad letters before a sukūn are bypassed.',
          id: 'Saat menyambung bacaan, Hamzah washal (ٱ), Lam syamsiyyah, serta huruf mad yang bertemu sukun tidak dibaca.',
        },
        keyPoints: [
          {
            en: 'Bridge smoothly from the vowel before ٱ straight into the first sounded consonant.',
            id: 'Lompati tanda ٱ langsung dari harakat sebelumnya menuju huruf mati berikutnya.',
          },
        ],
        examples: [
          { arabic: 'وَالْشَّمْسِ → وَالشَّمْسِ', latin: 'Wash-shamsi', meaning: { en: 'Both ٱ and solar Lām are silent when joining', id: 'Hamzah washal dan Lam syamsiyyah dilewati saat washal' }, focusLetterId: 'syin' },
          { arabic: 'فِي الْأَرْضِ', latin: 'Fil-arḍi', meaning: { en: 'Mad Yā’ drops before sukūn Lām', id: 'Ya mad gugur karena bertemu Lam sukun' }, focusLetterId: 'lam' },
        ],
        linkedLetterIds: ['syin', 'lam'],
      },
    ],
  },
];
