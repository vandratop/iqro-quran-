import type { TajwidChapter } from './tajwidCurriculumTypes';

export const TAJWID_CHAPTERS_STAGE_2: TajwidChapter[] = [
  {
    number: 8,
    id: 'ch-8-makharijul-huruf',
    stageId: 'stage2',
    menuLabel: { en: '8. Makhārijul Ḥurūf', id: '8. Makharijul Huruf' },
    title: { en: 'Makhārijul Ḥurūf: Articulation Points', id: 'Makharijul Huruf: Tempat Keluarnya Huruf' },
    arabicTitle: 'مَخَارِجُ الْحُرُوفِ',
    summary: {
      en: 'Five major zones and 17 exact points of articulation where Arabic sounds originate, integrated directly with the 3D head lab.',
      id: 'Lima kelompok utama dan 17 titik keluarnya huruf Hijaiyah yang terhubung langsung dengan model anatomi 3D.',
    },
    specialView: 'makhraj_lab',
    sections: [
      {
        id: '8.1',
        code: '8.1',
        title: { en: 'Definition, Count, and Testing Method', id: 'Pengertian Makhraj, Jumlahnya, dan Cara Mengujinya' },
        summary: {
          en: 'Makhraj is the exact point where a letter’s sound stops or originates. Most scholars follow the 5-zone, 17-point framework.',
          id: 'Makhraj adalah titik tempat keluar atau berhentinya bunyi huruf. Mayoritas ulama memakai pembagian 5 kelompok utama dan 17 titik khusus.',
        },
        keyPoints: [
          {
            en: 'Place a voweled Hamzah before the letter with sukūn or tashdīd (e.g., أَقْ، أَبْ، أَتْ) to feel the exact stop.',
            id: 'Tambahkan Hamzah berharakat sebelum huruf bersukun atau bertasydid (mis. أَقْ، أَبْ، أَتْ) untuk merasakan titik berhentinya suara.',
          },
          {
            en: 'For long mad letters, place them after their matching vowel (آ، أُو، إِي).',
            id: 'Untuk huruf mad, uji dengan harakat pasangannya (آ، أُو، إِي).',
          },
        ],
        examples: [
          { arabic: 'أَقْ · أَكْ', latin: 'Aq · Ak', meaning: { en: 'Deep soft palate vs slightly forward palate', id: 'Pangkal lidah dalam vs agak depan' }, focusLetterId: 'qaf' },
          { arabic: 'أَبْ · أَمْ', latin: 'Ab · Am', meaning: { en: 'Bilabial stop vs nasalized lips', id: 'Dua bibir rapat vs disertai dengung hidung' }, focusLetterId: 'ba' },
        ],
        linkedLetterIds: ['qaf', 'kaf', 'ba', 'mim'],
      },
      {
        id: '8.2',
        code: '8.2',
        title: { en: 'Al-Jauf: Oral & Throat Cavity', id: 'Al-Jauf: Rongga Mulut dan Tenggorokan' },
        summary: {
          en: 'The empty open space spanning throat and mouth; produces the three pure long vowels (Alif, Wāw, Yā’ mad).',
          id: 'Rongga kosong tenggorokan dan mulut yang menghasilkan tiga huruf mad murni (Alif, Wau, Ya mad).',
        },
        keyPoints: [
          { en: 'Airflow flows smoothly without closing any throat or lip obstacle.', id: 'Udara mengalir bebas tanpa penutupan organ di tenggorokan atau bibir.' },
          { en: 'Avoid letting mad vowels leak into the nasal cavity (khaisyum).', id: 'Hindari membiarkan bunyi mad bocor ke rongga hidung (khaisyum).' },
        ],
        examples: [
          { arabic: 'نُوحِيهَا', latin: 'Nūḥīhā', meaning: { en: 'Wāw, Yā’, and Alif mad in sequence', id: 'Mad Wau, Ya, dan Alif berurutan' }, focusLetterId: 'mad_alif' },
        ],
        linkedLetterIds: ['mad_alif'],
      },
      {
        id: '8.3',
        code: '8.3',
        title: { en: 'Al-Ḥalq: The Throat', id: 'Al-Halq: Tenggorokan' },
        summary: {
          en: 'Six letters divided evenly across three throat zones: deep (ء ه), middle (ع ح), and upper (غ خ).',
          id: 'Enam huruf yang terbagi merata pada tiga tingkat tenggorokan: pangkal (ء ه), tengah (ع ح), dan ujung atas (غ خ).',
        },
        keyPoints: [
          { en: 'Aqṣal Ḥalq (deep vocal folds): Hamzah (ء) and Ha (ه).', id: 'Aqshal Halq (pangkal): Hamzah (ء) dan Ha besar (ه).' },
          { en: 'Wasaṭul Ḥalq (epiglottis/middle): ‘Ain (ع) and Ḥa (ح).', id: 'Wasathul Halq (tengah): ‘Ain (ع) dan Ha kecil (ح).' },
          { en: 'Adnal Ḥalq (upper throat/root): Ghain (غ) and Kha (خ).', id: 'Adnal Halq (ujung atas): Ghain (غ) dan Kha (خ).' },
        ],
        examples: [
          { arabic: 'أَهْ · أَحْ · أَخْ', latin: 'Ah · Aḥ · Akh', meaning: { en: 'Climb up the three levels of the throat', id: 'Naiki tiga tingkat tenggorokan secara berurutan' }, focusLetterId: 'ha_small' },
        ],
        linkedLetterIds: ['hamzah', 'ha_big', 'ain', 'ha_small', 'ghain', 'kha'],
      },
      {
        id: '8.4',
        code: '8.4',
        title: { en: 'Al-Lisān: The Tongue', id: 'Al-Lisan: Lidah' },
        summary: {
          en: 'The largest articulation group containing 18 letters across 10 precise points: root, middle, side edges, and tip.',
          id: 'Kelompok terbesar yang mencakup 18 huruf pada 10 titik: pangkal, tengah, tepi samping, dan ujung lidah.',
        },
        keyPoints: [
          { en: 'Root: ق، ك. Middle: ج، ش، ي. Side edge: ض، ل. Tip: ن، ر، ط/د/ت، ص/ز/س، ظ/ذ/ث.', id: 'Pangkal: ق، ك. Tengah: ج، ش، ي. Tepi: ض، ل. Ujung: ن، ر، ط/د/ت، ص/ز/س، ظ/ذ/ث.' },
        ],
        examples: [
          { arabic: 'ضَالِّينَ', latin: 'Ḍāllīn', meaning: { en: 'Side edge of tongue against upper molars', id: 'Tepi samping lidah menekan geraham atas' }, focusLetterId: 'dhad' },
          { arabic: 'الصَّمَدُ', latin: 'Aṣ-ṣamad', meaning: { en: 'Tip near lower incisors with raised root', id: 'Ujung lidah dekat gigi bawah, pangkal naik' }, focusLetterId: 'shad' },
        ],
        linkedLetterIds: ['qaf', 'kaf', 'jim', 'dhad', 'lam', 'nun', 'ra', 'tha', 'shad', 'dzal'],
      },
      {
        id: '8.5',
        code: '8.5',
        title: { en: 'Ash-Shafatān: The Two Lips', id: 'Asy-Syafatan: Dua Bibir' },
        summary: {
          en: 'Four letters across two points: inner lower lip + upper teeth (ف) and both lips together (ب م و).',
          id: 'Empat huruf pada dua titik: bagian dalam bibir bawah + gigi seri atas (ف) serta kedua bibir (ب م و).',
        },
        keyPoints: [
          { en: 'Ba closes firmly; Mim closes lightly with nasal hum; Waw (non-mad) rounds forward leaving an opening.', id: 'Ba tertutup kuat; Mim tertutup lembut disertai dengung; Wau non-mad membulat dengan celah.' },
        ],
        examples: [
          { arabic: 'فَمَ · بَوَ', latin: 'Fama · Bawa', meaning: { en: 'Compare labiodental Fa with bilabial Bā’, Mīm, Wāw', id: 'Bandingkan Fa dengan Ba, Mim, dan Wau' }, focusLetterId: 'fa' },
        ],
        linkedLetterIds: ['fa', 'ba', 'mim', 'waw'],
      },
      {
        id: '8.6',
        code: '8.6',
        title: { en: 'Al-Khaisyum: The Nasal Cavity', id: 'Al-Khaisyum: Rongga Hidung' },
        summary: {
          en: 'Produces ghunnah—the characteristic nasal resonance accompanying Nūn and Mīm in all their rules.',
          id: 'Menghasilkan ghunnah, yaitu dengung khas rongga hidung yang menyertai huruf Nun dan Mim.',
        },
        keyPoints: [
          { en: 'Pinch the nose gently while sounding إِنَّ to confirm true nasal airflow stops immediately.', id: 'Tutup hidung ringan saat melafalkan إِنَّ untuk membuktikan dengung keluar dari rongga hidung.' },
        ],
        examples: [
          { arabic: 'إِنَّ · عَمَّ', latin: 'Inna · ‘Amma', meaning: { en: 'Strongest 2-count ghunnah', id: 'Ghunnah paling kuat 2 harakat' }, focusLetterId: 'ghunnah' },
        ],
        linkedLetterIds: ['ghunnah', 'nun', 'mim'],
      },
    ],
  },
  {
    number: 9,
    id: 'ch-9-sifat-huruf',
    stageId: 'stage2',
    menuLabel: { en: '9. Ṣifātul Ḥurūf', id: '9. Sifat Huruf' },
    title: { en: 'Characteristics of Letters (Ṣifāt)', id: 'Sifat Huruf' },
    arabicTitle: 'الصِّفَاتُ',
    summary: {
      en: 'Learn the permanent paired and unpaired traits that separate letters sharing the exact same makhraj.',
      id: 'Pelajari sifat berpasangan dan tidak berpasangan yang membedakan huruf yang memiliki makhraj serupa.',
    },
    specialView: 'sifat_overview',
    sections: [
      {
        id: '9.1',
        code: '9.1',
        title: { en: 'Definition & Classification of Ṣifāt', id: 'Pengertian Sifat Huruf dan Pembagiannya' },
        summary: {
          en: 'Ṣifāt are the qualities carried by a sound as it exits its makhraj—divided into inherent paired traits and unpaired single traits.',
          id: 'Sifat huruf adalah karakteristik bunyi saat keluar dari makhrajnya—terbagi menjadi sifat berpasangan dan tidak berpasangan.',
        },
        keyPoints: [
          { en: 'Without ṣifāt, letters like ت، د، ط (same makhraj) would sound identical.', id: 'Tanpa sifat, huruf semakhraj seperti ت، د، ط akan terdengar serupa.' },
        ],
        examples: [
          { arabic: 'طَ · دَ · تَ', latin: 'Ṭa · Da · Ta', meaning: { en: 'Same makhraj, separated by ṣifāt', id: 'Satu makhraj, dibedakan oleh sifatnya' }, focusLetterId: 'tha' },
        ],
        linkedLetterIds: ['tha', 'dal', 'ta'],
      },
      {
        id: '9.2',
        code: '9.2',
        title: { en: 'Hams and Jahr (Breath Flow)', id: 'Hams dan Jahr' },
        summary: {
          en: 'Hams lets breath flow freely (unvoiced); Jahr retains breath with vibrating vocal cords (voiced).',
          id: 'Hams mengalirkan napas (tak bersuara); Jahr menahan aliran napas disertai getar pita suara.',
        },
        keyPoints: [
          { en: 'Hams letters (10): فَحَثَّهُ شَخْصٌ سَكَتَ. Remaining 19 letters are Jahr.', id: 'Huruf Hams (10): فَحَثَّهُ شَخْصٌ سَكَتَ. Sisa 19 huruf bersifat Jahr.' },
        ],
        examples: [
          { arabic: 'أَتْ · أَدْ', latin: 'At (Hams) · Ad (Jahr)', meaning: { en: 'Puff of air vs voiced stop', id: 'Hembusan udara vs bunyi tertahan bersuara' }, focusLetterId: 'ta' },
        ],
        linkedLetterIds: ['ta', 'dal'],
      },
      {
        id: '9.3',
        code: '9.3',
        title: { en: 'Shiddah, Tawassuṭ, and Rakhāwah', id: 'Syiddah, Tawassuth, dan Rakhawah' },
        summary: {
          en: 'Describes how sound behaves at the makhraj: completely stopped (shiddah), balanced flow (tawassuṭ), or freely flowing (rakhāwah).',
          id: 'Menggambarkan aliran suara di titik makhraj: tertahan kuat (syiddah), mengalir sedang (tawassuth), atau mengalir bebas (rakhawah).',
        },
        keyPoints: [
          { en: 'Shiddah (8): أَجِدْ قَطٍ بَكَتْ. Tawassuṭ (5): لِنْ عُمَرُ. Rest are Rakhāwah.', id: 'Syiddah (8): أَجِدْ قَطٍ بَكَتْ. Tawassuth (5): لِنْ عُمَرُ. Sisanya Rakhawah.' },
        ],
        examples: [
          { arabic: 'أَقْ · أَلْ · أَسْ', latin: 'Aq · Al · As', meaning: { en: 'Stopped · Moderate · Flowing', id: 'Tertahan · Sedang · Mengalir' }, focusLetterId: 'lam' },
        ],
        linkedLetterIds: ['qaf', 'lam', 'sin'],
      },
      {
        id: '9.4',
        code: '9.4',
        title: { en: 'Isti‘lā’ and Istifāl (Tongue Height)', id: 'Isti‘la dan Istifal' },
        summary: {
          en: 'Isti‘lā’ raises the back of the tongue producing heavy (tafkhīm) resonance; Istifāl keeps the tongue relaxed and thin (tarqīq).',
          id: 'Isti‘la mengangkat pangkal lidah sehingga bunyi tebal (tafkhim); Istifal merendahkan pangkal lidah sehingga tipis (tarqiq).',
        },
        keyPoints: [
          { en: 'Isti‘lā’ letters (7): خُصَّ ضَغْطٍ قِظْ (always heavy).', id: 'Huruf Isti‘la (7): خُصَّ ضَغْطٍ قِظْ (selalu tebal).' },
        ],
        examples: [
          { arabic: 'صَ · سَ', latin: 'Ṣa · Sa', meaning: { en: 'Raised tongue root vs flat tongue root', id: 'Pangkal lidah naik vs datar' }, focusLetterId: 'shad' },
        ],
        linkedLetterIds: ['shad', 'sin', 'qaf'],
      },
      {
        id: '9.5',
        code: '9.5',
        title: { en: 'Iṭbāq and Infitāḥ (Enclosure)', id: 'Ithbaq dan Infitah' },
        summary: {
          en: 'Iṭbāq presses a broad portion of the tongue near the palate enclosing sound (the heaviest 4 letters: ص ض ط ظ).',
          id: 'Ithbaq menempelkan/melingkupkan lidah ke langit-langit sehingga suara terkumpul paling tebal (4 huruf: ص ض ط ظ).',
        },
        keyPoints: [
          { en: 'All 4 Iṭbāq letters (ص ض ط ظ) are also Isti‘lā’, making them the strongest emphatic letters.', id: 'Keempat huruf Ithbaq (ص ض ط ظ) sekaligus bersifat Isti‘la sehingga paling tebal.' },
        ],
        examples: [
          { arabic: 'ظَلَمَ · ذَلَّ', latin: 'Ẓalama · Dzalla', meaning: { en: 'Iṭbāq enclosed vs Infitāḥ open', id: 'Ithbaq tebal melingkup vs Infitah terbuka tipis' }, focusLetterId: 'zha' },
        ],
        linkedLetterIds: ['zha', 'dzal', 'dhad'],
      },
      {
        id: '9.6',
        code: '9.6',
        title: { en: 'Idhlāq and Iṣmāt (Fluency)', id: 'Idzlaq dan Ishmat' },
        summary: {
          en: 'A classical linguistic trait describing tongue-tip/lip agility (فِرَّ مِنْ لُبٍّ) versus heavier articulation (iṣmāt).',
          id: 'Sifat kebahasaan klasik mengenai kelancaran ujung lidah/bibir (فِرَّ مِنْ لُبٍّ) dibanding huruf ishmat.',
        },
        keyPoints: [
          { en: 'Does not change pronunciation strength directly, yet helps classify Arabic root structures.', id: 'Tidak mengubah tebal-tipis bunyi secara langsung, tetapi penting dalam klasifikasi akar kata Arab.' },
        ],
        examples: [
          { arabic: 'فِرَّ مِنْ لُبٍّ', latin: 'Firra min lubb', meaning: { en: 'Mnemonic containing all 6 Idhlāq letters', id: 'Ungkapan pengingat 6 huruf Idzlaq' }, focusLetterId: 'ra' },
        ],
        linkedLetterIds: ['fa', 'ra', 'mim', 'nun', 'lam', 'ba'],
      },
      {
        id: '9.7',
        code: '9.7',
        title: { en: 'Unpaired Traits', id: 'Sifat yang Tidak Berpasangan' },
        summary: {
          en: 'Seven distinctive single traits give specific letters their signature sound: Ṣafīr, Qalqalah, Līn, Inḥirāf, Takrīr, Tafashshī, and Istiṭālah.',
          id: 'Tujuh sifat tunggal memberi ciri khas pada huruf tertentu: Shafir, Qalqalah, Lin, Inhiraf, Takrir, Tafasyi, dan Istithalah.',
        },
        keyPoints: [
          { en: 'Ṣafīr (ص ز س), Qalqalah (ق ط ب ج د), Līn (وْ يْ after fatḥah), Inḥirāf (ل ر), Takrīr (ر once only), Tafashshī (ش), Istiṭālah (ض).', id: 'Shafir (ص ز س), Qalqalah (ق ط ب ج د), Lin (وْ يْ setelah fathah), Inhiraf (ل ر), Takrir (ر terkendali), Tafasyi (ش), Istithalah (ض).' },
        ],
        examples: [
          { arabic: 'الشَّمْسِ · الْأَرْضِ', latin: 'Ash-shamsi · Al-arḍi', meaning: { en: 'Diffused air on Shīn (tafashshī) & stretched Ḍād (istiṭālah)', id: 'Udara menyebar pada Syin & memanjang pada Dhad' }, focusLetterId: 'syin' },
        ],
        linkedLetterIds: ['syin', 'dhad', 'ra', 'shad'],
      },
      {
        id: '9.8',
        code: '9.8',
        title: { en: 'Trait Reference Table', id: 'Tabel Sifat Setiap Huruf' },
        summary: {
          en: 'Compare representative letters across their core paired and unpaired traits.',
          id: 'Bandingkan huruf-huruf representatif berdasarkan sifat berpasangan dan tunggal utamanya.',
        },
        keyPoints: [
          { en: 'Focus on traits that actually change sound: Hams/Jahr, Shiddah/Rakhāwah, Isti‘lā’/Istifāl, Iṭbāq, and Qalqalah/Ṣafīr.', id: 'Fokus pada sifat yang langsung membedakan bunyi: Hams/Jahr, Syiddah/Rakhawah, Isti‘la/Istifal, Ithbaq, serta Qalqalah/Shafir.' },
        ],
        examples: [
          { arabic: 'ق · ط · ض · ش', latin: 'Qāf · Ṭā’ · Ḍād · Shīn', meaning: { en: 'Tap any letter button below to inspect its 3D point', id: 'Pilih huruf di bawah untuk melihat titik 3D-nya' }, focusLetterId: 'qaf' },
        ],
        table: {
          headers: [
            { en: 'Letter', id: 'Huruf' },
            { en: 'Paired Traits', id: 'Sifat Berpasangan' },
            { en: 'Unpaired Trait', id: 'Sifat Tunggal' },
          ],
          rows: [
            { label: 'Qāf', arabic: 'ق', col1: { en: 'Jahr, Shiddah, Isti‘lā’, Infitāḥ', id: 'Jahr, Syiddah, Isti‘la, Infitah' }, col2: { en: 'Qalqalah', id: 'Qalqalah' }, focusLetterId: 'qaf' },
            { label: 'Ṣād', arabic: 'ص', col1: { en: 'Hams, Rakhāwah, Isti‘lā’, Iṭbāq', id: 'Hams, Rakhawah, Isti‘la, Ithbaq' }, col2: { en: 'Ṣafīr', id: 'Shafir' }, focusLetterId: 'shad' },
            { label: 'Ḍād', arabic: 'ض', col1: { en: 'Jahr, Rakhāwah, Isti‘lā’, Iṭbāq', id: 'Jahr, Rakhawah, Isti‘la, Ithbaq' }, col2: { en: 'Istiṭālah', id: 'Istithalah' }, focusLetterId: 'dhad' },
            { label: 'Shīn', arabic: 'ش', col1: { en: 'Hams, Rakhāwah, Istifāl, Infitāḥ', id: 'Hams, Rakhawah, Istifal, Infitah' }, col2: { en: 'Tafashshī', id: 'Tafasyi' }, focusLetterId: 'syin' },
          ],
        },
        linkedLetterIds: ['qaf', 'shad', 'dhad', 'syin'],
      },
      {
        id: '9.9',
        code: '9.9',
        title: { en: 'Practice: Traits in Surah Ash-Sharḥ', id: 'Latihan: Mengenali Sifat pada Surah asy-Syarh' },
        summary: {
          en: 'Spot ṣifāt in action across the opening verses of Surah Ash-Sharḥ (Al-Inshirāḥ, 94).',
          id: 'Kenali penerapan sifat huruf pada ayat-ayat pembuka Surah asy-Syarh (Al-Insyirah, 94).',
        },
        keyPoints: [
          { en: 'In نَشْرَحْ: let Shīn diffuse air (tafashshī) and keep Ḥā’ clean from the mid-throat.', id: 'Pada نَشْرَحْ: sebarkan udara pada Syin (tafasyi) dan jaga Ha tetap bersih di tengah tenggorokan.' },
          { en: 'In وَوَضَعْنَا: maintain heavy Ḍād without bouncing and hold mid-throat ‘Ain gently.', id: 'Pada وَوَضَعْنَا: jaga Dhad tebal tanpa memantul dan tahan ‘Ain di tengah tenggorokan.' },
        ],
        examples: [
          { arabic: 'أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ', latin: 'Alam nashraḥ laka ṣadrak', meaning: { en: 'Spot Tafashshī (ش), mid-throat (ح), thick Ṣafīr (ص), and Qalqalah (د)', id: 'Temukan Tafasyi (ش), tengah tenggorokan (ح), Shafir tebal (ص), dan Qalqalah (د)' }, focusLetterId: 'syin' },
        ],
        linkedLetterIds: ['syin', 'ha_small', 'shad', 'dal'],
      },
    ],
  },
  {
    number: 10,
    id: 'ch-10-pronunciation-accuracy',
    stageId: 'stage2',
    menuLabel: { en: '10. Pronunciation Accuracy', id: '10. Ketepatan Pengucapan' },
    title: { en: 'Pronunciation Accuracy & Confused Letters', id: 'Ketepatan Pengucapan dan Huruf yang Sering Tertukar' },
    summary: {
      en: 'Diagnose common errors (laḥn), contrast similar pairs, and apply practical mouth/tongue corrections.',
      id: 'Kenali kesalahan bacaan (lahn), bandingkan pasangan huruf mirip, dan praktikkan cara membetulkannya.',
    },
    specialView: 'confused_letters',
    sections: [
      {
        id: '10.1',
        code: '10.1',
        title: { en: 'Recitation Errors (Laḥn) & Causes', id: 'Kesalahan Bacaan (Lahn) dan Penyebabnya' },
        summary: {
          en: 'Errors typically arise from rushing, transferring native-language consonants, or guessing shapes without checking dots.',
          id: 'Kesalahan lazim muncul karena terburu-buru, membawa bunyi bahasa ibu, atau kurang teliti melihat letak titik.',
        },
        keyPoints: [
          { en: 'Slow down first: accuracy at slow tempo builds clean muscle memory.', id: 'Perlambat tempo lebih dulu: ketepatan saat pelan membangun memori otot yang benar.' },
        ],
        examples: [
          { arabic: 'قَلْب · كَلْب', latin: 'Qalb · Kalb', meaning: { en: 'Swapping Qaf & Kaf changes "heart" into "dog"', id: 'Menukar Qaf dan Kaf mengubah arti "hati" menjadi "anjing"' }, focusLetterId: 'qaf' },
        ],
        linkedLetterIds: ['qaf', 'kaf'],
      },
      {
        id: '10.2',
        code: '10.2',
        title: { en: 'Most Confused Letter Groups', id: 'Kelompok Huruf yang Paling Sering Tertukar' },
        summary: {
          en: 'Use the interactive Confused Letters panel below to drill (ث س ص), (ذ ز ظ), (ض د), (ط ت), (ق ك), and (ه ح خ).',
          id: 'Gunakan panel Huruf Sering Tertukar di bawah untuk melatih (ث س ص), (ذ ز ظ), (ض د), (ط ت), (ق ك), dan (ه ح خ).',
        },
        keyPoints: [
          { en: 'Check tongue-tip placement (upper teeth vs lower teeth) before checking thickness.', id: 'Pastikan posisi ujung lidah (gigi atas vs gigi bawah) sebelum mengatur tebal-tipis.' },
        ],
        examples: [
          { arabic: 'أَثْ · أَسْ · أَصْ', latin: 'Ats · As · Aṣ', meaning: { en: 'Contrast soft interdental vs thin whistle vs thick whistle', id: 'Bandingkan ujung gigi lembut vs desis tipis vs desis tebal' }, focusLetterId: 'shad' },
        ],
        linkedLetterIds: ['tsa', 'sin', 'shad', 'dzal', 'zai', 'zha'],
      },
      {
        id: '10.3',
        code: '10.3',
        title: { en: 'Common Mistakes per Letter', id: 'Kesalahan yang Lazim pada Tiap Huruf' },
        summary: {
          en: 'Avoid rounding lips on emphatic letters during fatḥah, or dropping air on Hams letters.',
          id: 'Hindari memonyongkan bibir saat huruf tebal berharakat fathah, atau menghilangkan hembusan pada huruf Hams.',
        },
        keyPoints: [
          { en: 'Thickness comes from raising the back tongue—never from puckering the lips.', id: 'Tebal berasal dari naiknya pangkal lidah—bukan dari memonyongkan bibir.' },
        ],
        examples: [
          { arabic: 'ضَ · طَ · صَ', latin: 'Ḍa · Ṭa · Ṣa', meaning: { en: 'Keep lips unrounded on fatḥah', id: 'Jaga bibir tidak monyong saat fathah' }, focusLetterId: 'dhad' },
        ],
        linkedLetterIds: ['dhad', 'tha', 'shad'],
      },
      {
        id: '10.4',
        code: '10.4',
        title: { en: 'How to Correct Them', id: 'Cara Membetulkannya' },
        summary: {
          en: 'Combine mirror observation, slow Hamzah+sukūn drills, and live feedback from a qualified teacher.',
          id: 'Padukan latihan di depan cermin, uji Hamzah+sukun perlahan, dan koreksi langsung bersama guru.',
        },
        keyPoints: [
          { en: 'Record one word locally, compare against slow Arabic audio, then verify tricky pairs with a teacher.', id: 'Rekam satu kata di perangkat, bandingkan dengan audio Arab pelan, lalu koreksikan ke guru.' },
        ],
        examples: [
          { arabic: 'أَذْ · أَزْ · أَظْ', latin: 'Adz · Az · Aẓ', meaning: { en: 'Watch your tongue tip in a mirror on Dzal & Ẓā’', id: 'Amati ujung lidah di cermin pada Dzal dan Zha' }, focusLetterId: 'dzal' },
        ],
        linkedLetterIds: ['dzal', 'zai', 'zha'],
      },
    ],
  },
  {
    number: 11,
    id: 'ch-11-harakat-perfection',
    stageId: 'stage2',
    menuLabel: { en: '11. Harakat Perfection', id: '11. Penyempurnaan Harakat' },
    title: { en: 'Completing Harakat (Itmāmul Ḥarakāt)', id: 'Penyempurnaan Harakat' },
    arabicTitle: 'الْحَرَكَةُ',
    summary: {
      en: 'Achieve crisp, unambiguous Arabic vowels by aligning mouth opening, jaw lowering, and lip rounding.',
      id: 'Wujudkan vokal Arab yang jernih dengan menyempurnakan bukaan mulut, turunan rahang, dan bulatan bibir.',
    },
    specialView: 'harakat_guide',
    sections: [
      {
        id: '11.1',
        code: '11.1',
        title: { en: 'Completing Fatḥah, Ḍammah, Kasrah & Sukūn', id: 'Cara Mengucapkan Fathah, Dhammah, Kasrah, dan Sukun dengan Sempurna' },
        summary: {
          en: 'Each vowel has a precise physical gesture: open vertically (fatḥah), round forward (ḍammah), lower jaw (kasrah), return neutral (sukūn).',
          id: 'Setiap harakat memiliki gerak fisik tepat: buka vertikal (fathah), bulatkan bibir (dhammah), turunkan rahang (kasrah), kembali netral (sukun).',
        },
        keyPoints: [
          { en: 'Return lips immediately to neutral after a ḍammah when the next letter has sukūn or fatḥah.', id: 'Kembalikan bibir ke posisi netral segera setelah dhammah ketika masuk ke sukun atau fathah.' },
        ],
        examples: [
          { arabic: 'كُتُبٌ', latin: 'Kutubun', meaning: { en: 'Keep lips rounded cleanly across consecutive ḍammahs', id: 'Jaga bulatan bibir rapi pada dhammah beruntun' }, focusLetterId: 'waw' },
        ],
        linkedLetterIds: ['waw', 'mad_alif'],
      },
      {
        id: '11.2',
        code: '11.2',
        title: { en: 'Common Harakat Mistakes', id: 'Kesalahan Umum ketika Mengucapkan Harakat' },
        summary: {
          en: 'Avoid imālah (bending fatḥah toward "e"), lazy half-rounded ḍammah ("o"), or flat "e"-like kasrah.',
          id: 'Hindari memiringkan fathah menjadi "e", dhammah kurang bulat menjadi "o", atau kasrah kurang jernih.',
        },
        keyPoints: [
          { en: 'Keep vowels steady without gliding or cutting them off before the letter finishes.', id: 'Jaga vokal tetap stabil tanpa tergelincir atau terputus sebelum huruf selesai.' },
        ],
        examples: [
          { arabic: 'بِسْمِ اللَّهِ', latin: 'Bismillāh', meaning: { en: 'Crisp pure kasrahs on Bā’ and Mīm', id: 'Kasrah jernih dan murni pada Ba dan Mim' }, focusLetterId: 'ba' },
        ],
        linkedLetterIds: ['ba', 'mim'],
      },
    ],
  },
];
