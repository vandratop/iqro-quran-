import { IqroSection, IqroItem } from '../types';
import { seededShuffle } from '../utils/clientIpSeed';
import { translateIqroTip } from '../utils/iqroTipTranslator';
import { PDF_EXAM_TRANSLATIONS } from './iqroExamPdfTranslations';

export interface ExamQuestion {
    id: string;
    source: 'pdf-bank' | 'page-generated';
    question: string;
    stimulusArabic?: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    arabicOptions?: boolean;
    preTranslated?: boolean;
}

interface PdfBankEntry {
    id: string;
    stimulusArabic?: string;
    questionEn: string;
    questionId: string;
    optionsEn: [string, string, string, string];
    optionsId: [string, string, string, string];
    correctIndex: 0 | 1 | 2 | 3;
    explanationEn: string;
    explanationId: string;
    arabicOptions?: boolean;
}

const PDF_EXAM_BANK: Record<number, PdfBankEntry[]> = {
    1: [
        {
            id: 'IQ1-01',
            stimulusArabic: 'بَ تَ ثَ',
            questionEn: 'How do you read the following standalone letters directly without spelling them out?',
            questionId: 'Bagaimana cara membaca rangkaian huruf tunggal berikut secara langsung tanpa mengeja?',
            optionsEn: ['ba ta tsa', 'ba na tsa', 'ta ba sya', 'na ta ba'],
            optionsId: ['ba ta tsa', 'ba na tsa', 'ta ba sya', 'na ta ba'],
            correctIndex: 0,
            explanationEn: '1 dot below = Ba, 2 dots above = Ta, 3 dots above = Tsa.',
            explanationId: 'Titik bawah 1 (ba), atas 2 (ta), atas 3 (tsa).',
        },
        {
            id: 'IQ1-02',
            questionEn: 'Which Hijaiyah letter with Fathah has no dots and is pronounced cleanly from the middle throat (ha)?',
            questionId: 'Manakah huruf Hijaiyah berharakat fathah yang tidak memiliki titik dan dibaca bersih dari tengah tenggorokan (ha)?',
            optionsEn: ['جَ', 'حَ', 'خَ', 'عَ'],
            optionsId: ['جَ', 'حَ', 'خَ', 'عَ'],
            correctIndex: 1,
            explanationEn: 'The letter Ha (حَ) has no dot and comes cleanly from the middle throat.',
            explanationId: 'Huruf Ha (حَ) tidak bertitik dan keluar bersih dari tengah tenggorokan.',
            arabicOptions: true,
        },
        {
            id: 'IQ1-03',
            stimulusArabic: 'دَ ذَ رَ زَ',
            questionEn: 'In what exact sequence is this group of letters pronounced?',
            questionId: 'Rangkaian huruf berikut dibaca dengan urutan bunyi yang tepat yaitu ...',
            optionsEn: ['da za ra dza', 'dza da za ra', 'da dza ra za', 'ra za da dza'],
            optionsId: ['da za ra dza', 'dza da za ra', 'da dza ra za', 'ra za da dza'],
            correctIndex: 2,
            explanationEn: 'Dal (no dot), Dzal (1 dot), Ra (no dot), Za (1 dot).',
            explanationId: 'Dal, Dzal (bertitik), Ra, Za (bertitik).',
        },
        {
            id: 'IQ1-04',
            questionEn: 'Which letter below belongs to the heavy (Isti‘la) group so its Fathah vowel sounds deep and round?',
            questionId: "Huruf manakah di bawah ini yang termasuk kelompok huruf tebal (Isti'la) sehingga vokal fathahnya terdengar bulat?",
            optionsEn: ['سَ', 'تَ', 'دَ', 'صَ'],
            optionsId: ['سَ', 'تَ', 'دَ', 'صَ'],
            correctIndex: 3,
            explanationEn: 'Shad (صَ) is an elevated heavy letter pronounced boldly (sha/sho).',
            explanationId: 'Shad (صَ) termasuk huruf Isti‘la yang dibaca tebal.',
            arabicOptions: true,
        },
        {
            id: 'IQ1-05',
            stimulusArabic: 'ضَ طَ ظَ',
            questionEn: 'What is the correct sequential Latin reading for these three letters?',
            questionId: 'Perhatikan tiga huruf berikut. Bacaan Latin yang benar secara berurutan adalah ...',
            optionsEn: ['dha tha zha', 'sha tha dza', 'tha zha dha', 'dha za tha'],
            optionsId: ['dha tha zha', 'sha tha dza', 'tha zha dha', 'dha za tha'],
            correctIndex: 0,
            explanationEn: 'From right to left: Dhad (ضَ), Tha (طَ), and Zha (ظَ).',
            explanationId: 'Dari kanan ke kiri: Dhad, Tha, dan Zha.',
        },
        {
            id: 'IQ1-06',
            stimulusArabic: 'عَ  —  اَ',
            questionEn: "What is the main difference between pronouncing 'Ain (عَ) and Alif (اَ) in Iqro Vol. 1?",
            questionId: 'Apa perbedaan utama cara melafalkan huruf عَ dengan huruf اَ pada Iqro Jilid 1?',
            optionsEn: [
                "'Ain is held for 2 beats",
                "'Ain is pressed clearly in the middle of the throat",
                "'Ain is nasalized through the nose",
                'Both have the exact same articulation',
            ],
            optionsId: [
                'عَ dibaca panjang 2 ketukan',
                'عَ ditekan jernih di tengah tenggorokan',
                'عَ dibaca mendengung di hidung',
                'Keduanya berbunyi sama persis',
            ],
            correctIndex: 1,
            explanationEn: "The makhraj of 'Ain is clearly articulated from the middle throat, unlike Alif.",
            explanationId: "Makhraj 'Ain berada di tengah tenggorokan.",
        },
        {
            id: 'IQ1-07',
            questionEn: 'Which pair shares the same base shape and is distinguished by 1 dot above (fa) vs 2 dots above (qa)?',
            questionId: 'Manakah pasangan huruf yang memiliki bentuk dasar serupa namun dibedakan oleh titik satu di atas (fa) dan titik dua di atas (qa)?',
            optionsEn: ['كَ لَ', 'عَ غَ', 'فَ قَ', 'بَ نَ'],
            optionsId: ['كَ لَ', 'عَ غَ', 'فَ قَ', 'بَ نَ'],
            correctIndex: 2,
            explanationEn: 'Fa (فَ) has 1 dot above, while Qaf (قَ) has 2 dots above.',
            explanationId: 'Fa bertitik 1 di atas, Qaf bertitik 2 di atas.',
            arabicOptions: true,
        },
        {
            id: 'IQ1-08',
            stimulusArabic: 'شَ صَ ضَ',
            questionEn: 'What is the accurate order of sounds for these three letters?',
            questionId: 'Rangkaian huruf berikut dibaca dengan urutan bunyi yang tepat yaitu ...',
            optionsEn: ['sa sha dha', 'sya sa dha', 'sha sya dha', 'sya sha dha'],
            optionsId: ['sa sha dha', 'sya sa dha', 'sha sya dha', 'sya sha dha'],
            correctIndex: 3,
            explanationEn: 'Syin (3 dots), Shad (heavy, no dot), Dhad (heavy, 1 dot).',
            explanationId: 'Syin (titik 3), Shad, dan Dhad.',
        },
        {
            id: 'IQ1-09',
            stimulusArabic: 'وَ نَ مَ هَـ',
            questionEn: 'From where does the makhraj of the letter Ha (هَـ) originate?',
            questionId: 'Huruf هَـ pada rangkaian وَ نَ مَ هَـ dibaca dengan makhraj yang keluar dari ...',
            optionsEn: [
                'Base of the throat (deep chest resonance)',
                'Tip of the tongue touching the upper teeth',
                'Closing both lips firmly',
                'Nasal cavity with humming resonance',
            ],
            optionsId: [
                'Pangkal tenggorokan (dada)',
                'Ujung lidah bertemu gigi',
                'Kedua bibir merapat',
                'Rongga hidung berdengung',
            ],
            correctIndex: 0,
            explanationEn: 'Big Ha (هَـ) originates from the deepest part/base of the throat.',
            explanationId: 'Ha besar keluar dari pangkal tenggorokan.',
        },
        {
            id: 'IQ1-10',
            questionEn: 'How many beats long should each single Fathah letter be read on all pages of Iqro Vol. 1?',
            questionId: 'Berapa ketukan durasi bacaan setiap huruf tunggal berharakat fathah pada seluruh halaman Iqro Jilid 1?',
            optionsEn: [
                '2 long beats',
                '1 short & crisp beat',
                '4 swinging beats',
                '6 full beats',
            ],
            optionsId: [
                '2 ketukan panjang',
                '1 ketukan singkat & tegas',
                '4 ketukan ayunan',
                '6 ketukan penuh',
            ],
            correctIndex: 1,
            explanationEn: 'All short Fathah letters in Iqro 1 must be read concisely in 1 beat.',
            explanationId: 'Semua huruf pendek di Iqro 1 dibaca 1 ketukan singkat dan tegas.',
        },
    ],
    2: [
        {
            id: 'IQ2-01',
            stimulusArabic: 'نَبَتَ',
            questionEn: 'What is the accurate reading for this three-letter joined word?',
            questionId: 'Bagaimana bacaan yang tepat untuk kata sambung tiga huruf berikut?',
            optionsEn: ['nabata', 'tabana', 'bayata', 'tsabata'],
            optionsId: ['nabata', 'tabana', 'bayata', 'tsabata'],
            correctIndex: 0,
            explanationEn: 'Nun (1 dot above), Ba (1 dot below), Ta (2 dots above) -> nabata.',
            explanationId: 'Nun (atas 1), Ba (bawah 1), Ta (atas 2) dibaca nabata.',
        },
        {
            id: 'IQ2-02',
            questionEn: 'Which group lists the 6 Hijaiyah letters that CANNOT connect leftward to the following letter?',
            questionId: 'Manakah kelompok huruf Hijaiyah yang tidak dapat disambung ke kiri (dengan huruf sesudahnya)?',
            optionsEn: ['ب ت ث ن ي', 'ا د ذ ر ز و', 'س ش ص ض ط', 'ف ق ك ل م'],
            optionsId: ['ب ت ث ن ي', 'ا د ذ ر ز و', 'س ش ص ض ط', 'ف ق ك ل م'],
            correctIndex: 1,
            explanationEn: 'Alif, Dal, Dzal, Ra, Za, and Wawu can attach from the right only and never connect leftward.',
            explanationId: '6 huruf pemutus sambungan kiri adalah ا د ذ ر ز و.',
            arabicOptions: true,
        },
        {
            id: 'IQ2-03',
            stimulusArabic: 'كَتَبَ',
            questionEn: 'Which three standalone letters make up the joined word كَتَبَ?',
            questionId: 'Kata sambung كَتَبَ terdiri dari rangkaian tiga huruf Hijaiyah yaitu ...',
            optionsEn: ['Lam - Ta - Ba', 'Kaf - Nun - Ta', 'Kaf - Ta - Ba', 'Qaf - Ta - Ba'],
            optionsId: ['Lam - Ta - Ba', 'Kaf - Nun - Ta', 'Kaf - Ta - Ba', 'Qaf - Ta - Ba'],
            correctIndex: 2,
            explanationEn: 'The initial shape كـ is Kaf, followed by Ta (ـتـ) and Ba (ـب).',
            explanationId: 'Bentuk awal huruf Kaf (كَـ) diikuti Ta dan Ba.',
        },
        {
            id: 'IQ2-04',
            stimulusArabic: 'قَالَ',
            questionEn: 'In the word قَالَ, which syllable is elongated for 2 beats (Mad Thabi‘i)?',
            questionId: "Pada kata قَالَ, suku kata manakah yang dibaca panjang 2 ketukan (Mad Thabi'i)?",
            optionsEn: [
                'Only the ending syllable (la)',
                'Both syllables are read short',
                'Both syllables are read long',
                'The opening syllable (qā)',
            ],
            optionsId: [
                'Suku kata la (akhir)',
                'Keduanya dibaca pendek',
                'Keduanya dibaca panjang',
                'Suku kata qā (awal)',
            ],
            correctIndex: 3,
            explanationEn: 'Silent Alif after Qaf with Fathah lengthens qā to 2 beats while la stays 1 beat.',
            explanationId: 'Alif mad memanjangkan suku kata qā menjadi 2 ketukan.',
        },
        {
            id: 'IQ2-05',
            stimulusArabic: 'هٰذَا  —  ذٰلِكَ',
            questionEn: 'For how many beats is the upright standing Fathah mark read on words like هٰذَا and ذٰلِكَ?',
            questionId: 'Tanda harakat fathah tegak (berdiri) pada kata هٰذَا dan ذٰلِكَ dibaca panjang selama ...',
            optionsEn: [
                '2 beats (equivalent to Mad Alif)',
                '1 short beat',
                '5 full beats',
                '6 full beats',
            ],
            optionsId: [
                '2 ketukan (sama dengan Mad Alif)',
                '1 ketukan singkat',
                '5 ketukan penuh',
                '6 ketukan penuh',
            ],
            correctIndex: 0,
            explanationEn: "An upright standing Fathah equals a 2-beat Mad Thabi'i elongation.",
            explanationId: "Fathah tegak berfungsi sama dengan Mad Thabi'i 2 ketukan.",
        },
        {
            id: 'IQ2-06',
            stimulusArabic: 'جَاهَدَ',
            questionEn: 'Which pronunciation correctly places the 2-beat stretch in جَاهَدَ?',
            questionId: 'Bagaimana pelafalan yang benar untuk kata جَاهَدَ?',
            optionsEn: [
                'jahadā (long at the end)',
                'jāhada (long at the start)',
                'jahāda (long in the middle)',
                'jāhādā (long at start and end)',
            ],
            optionsId: [
                'jahadā (panjang di akhir)',
                'jāhada (panjang di awal)',
                'jahāda (panjang di tengah)',
                'jāhādā (panjang awal & akhir)',
            ],
            correctIndex: 1,
            explanationEn: 'Jā (2 beats with Alif), ha (1 beat), da (1 beat).',
            explanationId: 'Jā (2 ketukan), ha (1 ketukan), da (1 ketukan).',
        },
        {
            id: 'IQ2-07',
            stimulusArabic: 'جَعَلَ',
            questionEn: 'What is the middle letter inside the joined word جَعَلَ?',
            questionId: 'Huruf tengah pada kata sambung جَعَلَ adalah huruf ...',
            optionsEn: ['Ha (ح)', 'Mim (م)', "'Ain (ع)", 'Ghain (غ)'],
            optionsId: ['Ha (ح)', 'Mim (م)', "'Ain (ع)", 'Ghain (غ)'],
            correctIndex: 2,
            explanationEn: "When connected in the middle, 'Ain becomes closed in a triangular loop (ـعـ).",
            explanationId: "Bentuk tengah huruf 'Ain (ـعـ) tertutup.",
        },
        {
            id: 'IQ2-08',
            stimulusArabic: 'رَزَقَ',
            questionEn: 'Why are the letters in رَزَقَ written separated rather than joined?',
            questionId: 'Kata رَزَقَ ditulis terpisah-pisah antar hurufnya karena huruf ر dan ز termasuk ...',
            optionsEn: [
                'Mad lengthening letters',
                'Qalqalah bouncing letters',
                'Idgham merging letters',
                'Non-left-connecting letters',
            ],
            optionsId: [
                'Huruf Mad',
                'Huruf Qalqalah',
                'Huruf Idgham',
                'Huruf pemutus sambungan kiri',
            ],
            correctIndex: 3,
            explanationEn: 'Both Ra and Za cannot connect to the letter following them on the left.',
            explanationId: 'Ra dan Za tidak dapat menyambung ke kiri.',
        },
        {
            id: 'IQ2-09',
            stimulusArabic: 'صَ  ا  حَ  بَ',
            questionEn: 'Which option shows the correct connected writing for these letters?',
            questionId: 'Manakah penulisan sambung yang benar untuk rangkaian huruf berikut?',
            optionsEn: ['صَاحَبَ', 'ضَاحَبَ', 'صَاجَبَ', 'طَاحَبَ'],
            optionsId: ['صَاحَبَ', 'ضَاحَبَ', 'صَاجَبَ', 'طَاحَبَ'],
            correctIndex: 0,
            explanationEn: 'Shad joins Alif, Alif breaks before Ha, and Ha joins Ba -> صَاحَبَ.',
            explanationId: 'Shad + Alif (putus kiri) + Ha + Ba menjadi صَاحَبَ.',
            arabicOptions: true,
        },
        {
            id: 'IQ2-10',
            stimulusArabic: 'كَانَ',
            questionEn: 'What common reading mistake must be avoided when pronouncing كَانَ?',
            questionId: 'Kesalahan yang harus dihindari saat membaca kata كَانَ adalah ...',
            optionsEn: [
                'Holding kā for 2 beats',
                'Accidentally lengthening the final na',
                'Reading na crisply in 1 beat',
                'Pronouncing kā with light articulation',
            ],
            optionsId: [
                'Membaca kā sepanjang 2 ketukan',
                'Ikut memanjangkan na di akhir kata',
                'Membaca na singkat 1 ketukan',
                'Mengucapkan kā dengan tipis',
            ],
            correctIndex: 1,
            explanationEn: 'Only kā has Alif Mad (2 beats); final na has short Fathah and stays 1 beat.',
            explanationId: 'Huruf akhir berharakat fathah tetap dibaca pendek 1 ketukan.',
        },
    ],
    3: [
        {
            id: 'IQ3-01',
            stimulusArabic: 'سَمِعَ',
            questionEn: 'What is the correct pronunciation of this word?',
            questionId: 'Bagaimana bacaan yang tepat untuk kata سَمِعَ?',
            optionsEn: ["sami'a", "samī'a", "sumi'a", "sama'a"],
            optionsId: ["sami'a", "samī'a", "sumi'a", "sama'a"],
            correctIndex: 0,
            explanationEn: 'All three syllables are short (1 beat each): sa-mi-‘a.',
            explanationId: "Seluruh huruf pendek 1 ketukan: sa-mi-'a.",
        },
        {
            id: 'IQ3-02',
            stimulusArabic: 'قِيلَ',
            questionEn: 'In قِيلَ, what role does the silent Ya (يْ) after Kasrah serve?',
            questionId: 'Pada kata قِيلَ, huruf Ya mati setelah harakat kasrah berfungsi sebagai ...',
            optionsEn: [
                'Mandatory pause marker (Waqaf)',
                'Elongates the "i" vowel to 2 beats (Mad)',
                'Triggers Qalqalah bounce',
                'Doubles the following consonant',
            ],
            optionsId: [
                'Tanda berhenti (waqaf)',
                'Pemanjang vokal ī (2 ketukan)',
                'Huruf Qalqalah memantul',
                'Penekan tasydid',
            ],
            correctIndex: 1,
            explanationEn: "Kasrah followed by silent Ya creates a 2-beat Mad Thabi'i ('ī').",
            explanationId: "Kasrah + Ya sukun = Mad Thabi'i 2 ketukan.",
        },
        {
            id: 'IQ3-03',
            stimulusArabic: 'رُزِقَ',
            questionEn: 'Which reading matches the sequence of Dhammah, Kasrah, and Fathah in رُزِقَ?',
            questionId: 'Kata رُزِقَ dibaca dengan urutan harakat yang benar yaitu ...',
            optionsEn: ['raziqa', 'rizuqa', 'ruziqa', 'rūziqa'],
            optionsId: ['raziqa', 'rizuqa', 'ruziqa', 'rūziqa'],
            correctIndex: 2,
            explanationEn: 'Dhammah (ru) - Kasrah (zi) - Fathah (qa).',
            explanationId: 'Dhammah (ru) - Kasrah (zi) - Fathah (qa).',
        },
        {
            id: 'IQ3-04',
            stimulusArabic: 'يَقُولُ',
            questionEn: 'In يَقُولُ, which syllable is held for 2 beats?',
            questionId: 'Pada kata يَقُولُ, bagian manakah yang dipanjangkan 2 ketukan?',
            optionsEn: ['ya', 'lu', 'All syllables', 'qū'],
            optionsId: ['Suku kata ya', 'Suku kata lu', 'Semua suku kata', 'Suku kata qū'],
            correctIndex: 3,
            explanationEn: 'Dhammah plus silent Wawu lengthens the syllable qū to 2 beats.',
            explanationId: 'Dhammah + Wawu sukun memanjangkan qū 2 ketukan.',
        },
        {
            id: 'IQ3-05',
            stimulusArabic: 'رَسُولُهٗ  —  عِبَادِهٖ',
            questionEn: 'For how long are inverted Dhammah (ـٗ) and standing Kasrah (ـٖ) elongated?',
            questionId: 'Tanda dhammah terbalik (ـٗ) pada رَسُولُهٗ dan kasrah berdiri (ـٖ) pada عِبَادِهٖ dibaca panjang ...',
            optionsEn: ['2 beats (Mad Shilah)', '1 short beat', '4 beats', '6 beats'],
            optionsId: ['2 ketukan (Mad Shilah)', '1 ketukan singkat', '4 ketukan', '6 ketukan'],
            correctIndex: 0,
            explanationEn: 'Inverted Dhammah and standing Kasrah indicate a 2-beat elongation.',
            explanationId: 'Harakat berdiri atau terbalik dibaca panjang 2 ketukan.',
        },
        {
            id: 'IQ3-06',
            stimulusArabic: 'كَفَرُوا  —  عَمِلُوا',
            questionEn: "What is the function of the trailing silent Alif after Wawu in plural verbs like كَفَرُوا and عَمِلُوا?",
            questionId: 'Apa fungsi huruf Alif di akhir kata كَفَرُوا dan عَمِلُوا?',
            optionsEn: [
                'Extends the vowel to 4 beats',
                "Plural spelling marker (Alif Far'iyah, silent)",
                'Pronounced as a short "a" at the end',
                'Marks nasal humming',
            ],
            optionsId: [
                'Menambah panjang jadi 4 ketukan',
                'Tanda penulisan jamak (tidak dibaca)',
                'Dibaca vokal a di akhir',
                'Tanda bacaan dengung',
            ],
            correctIndex: 1,
            explanationEn: "Alif Far'iyah is silent; rū and lū remain 2 beats.",
            explanationId: "Alif Far'iyah tidak dibaca; rū dan lū tetap 2 ketukan.",
        },
        {
            id: 'IQ3-07',
            stimulusArabic: 'نُوحِيهَا',
            questionEn: 'In نُوحِيهَا, what are the three consecutive 2-beat Mad letters in order?',
            questionId: 'Dalam kata نُوحِيهَا terdapat tiga bacaan panjang 2 ketukan secara berurutan, yaitu ...',
            optionsEn: ['Alif - Wawu - Ya', 'Ya - Alif - Wawu', 'Wawu - Ya - Alif', 'Wawu - Alif - Ya'],
            optionsId: ['Alif - Wawu - Ya', 'Ya - Alif - Wawu', 'Wawu - Ya - Alif', 'Wawu - Alif - Ya'],
            correctIndex: 2,
            explanationEn: 'Nū (Wawu) - hī (Ya) - hā (Alif).',
            explanationId: 'Nū (Wawu) - hī (Ya) - hā (Alif).',
        },
        {
            id: 'IQ3-08',
            questionEn: 'How must Kasrah ( ـِ ) and Dhammah ( ـُ ) vowels be pronounced?',
            questionId: 'Bagaimana cara mengucapkan vokal kasrah ( ـِ ) dan dhammah ( ـُ ) yang tepat?',
            optionsEn: [
                'Kasrah tilted to "e", Dhammah tilted to "o"',
                'Both softened inside the nose',
                'Kasrah always held 2 beats',
                'Pure crisp "i" for Kasrah and rounded "u" for Dhammah',
            ],
            optionsId: [
                'Kasrah miring ke e, dhammah ke o',
                'Keduanya dibaca samar di hidung',
                'Kasrah selalu 2 ketukan',
                'Kasrah jernih i, dhammah bulat u',
            ],
            correctIndex: 3,
            explanationEn: 'Keep Kasrah crisp "i" and Dhammah rounded "u" without sliding toward "e" or "o".',
            explanationId: 'Vokal harus murni, tidak boleh miring menjadi e atau o.',
        },
        {
            id: 'IQ3-09',
            stimulusArabic: 'يُجَادِلُونَ',
            questionEn: 'Which Latin transliteration accurately preserves the short and 2-beat syllables of يُجَادِلُونَ?',
            questionId: 'Bacaan Latin yang tepat untuk kata يُجَادِلُونَ adalah ...',
            optionsEn: ['yujādilūna', 'yajūdilūna', 'yujādalūna', 'yūjadilūna'],
            optionsId: ['yujādilūna', 'yajūdilūna', 'yujādalūna', 'yūjadilūna'],
            correctIndex: 0,
            explanationEn: 'Yu (1 beat), jā (2), di (1), lū (2), na (1).',
            explanationId: 'Yu (1), jā (2), di (1), lū (2), na (1).',
        },
        {
            id: 'IQ3-10',
            questionEn: 'Which word contains a 2-beat Mad Ya elongation?',
            questionId: 'Manakah kata di bawah ini yang mengandung bacaan Mad Ya (2 ketukan)?',
            optionsEn: ['حَفِظَ', 'عَظِيمٍ', 'شَهِدَ', 'كُتِبَ'],
            optionsId: ['حَفِظَ', 'عَظِيمٍ', 'شَهِدَ', 'كُتِبَ'],
            correctIndex: 1,
            explanationEn: "'Azhīmin has a silent Ya following a Kasrah on Zha.",
            explanationId: "'Azhīmin memiliki Ya mati setelah harakat kasrah.",
            arabicOptions: true,
        },
    ],
    4: [
        {
            id: 'IQ4-01',
            stimulusArabic: 'أَحَدًا — أَحَدٍ — أَحَدٌ',
            questionEn: 'What is the exact sequence of Tanwin sounds in these three forms?',
            questionId: 'Bagaimana bunyi urutan tanwin pada kata أَحَدًا — أَحَدٍ — أَحَدٌ?',
            optionsEn: [
                'ahadan — ahadin — ahadun',
                'ahadun — ahadin — ahadan',
                'ahadin — ahadan — ahadun',
                'ahadā — ahadī — ahadū',
            ],
            optionsId: [
                'ahadan — ahadin — ahadun',
                'ahadun — ahadin — ahadan',
                'ahadin — ahadan — ahadun',
                'ahadā — ahadī — ahadū',
            ],
            correctIndex: 0,
            explanationEn: 'Fathatain (-an), Kasratain (-in), Dhammatain (-un).',
            explanationId: 'Fathatain (an), Kasratain (in), Dhammatain (un).',
        },
        {
            id: 'IQ4-02',
            questionEn: 'Which group consists strictly of the five Qalqalah (bouncing) letters when carrying Sukun?',
            questionId: 'Manakah di bawah ini yang merupakan lima huruf Qalqalah (dibaca memantul saat sukun)?',
            optionsEn: ['ي ن م و ل', 'ق ط ب ج د', 'ء هـ ع ح غ', 'س ش ص ض ط'],
            optionsId: ['ي ن م و ل', 'ق ط ب ج د', 'ء هـ ع ح غ', 'س ش ص ض ط'],
            correctIndex: 1,
            explanationEn: 'The five Qalqalah letters are gathered in Quthbu Jadin (ق ط ب ج د).',
            explanationId: 'Terkumpul dalam lafaz Quthbu Jadin (ق ط ب ج د).',
            arabicOptions: true,
        },
        {
            id: 'IQ4-03',
            stimulusArabic: 'الْحَمْدُ  —  أَنْعَمْتَ',
            questionEn: 'How should the Sukun letters Lam, Mim, and Nun be pronounced in الْحَمْدُ and أَنْعَمْتَ?',
            questionId: 'Pada kata الْحَمْدُ dan أَنْعَمْتَ, huruf Lam, Mim, dan Nun sukun harus dibaca ...',
            optionsEn: [
                'With a Qalqalah bounce',
                'Held for 2 full beats',
                'Crisply stopped without any bounce',
                'Silently dropped',
            ],
            optionsId: [
                'Memantul seperti Qalqalah',
                'Panjang 2 ketukan',
                'Mati bersih tanpa pantulan',
                'Samar tidak terdengar',
            ],
            correctIndex: 2,
            explanationEn: 'Never bounce non-Qalqalah consonants such as Lam, Mim, or Nun when silent.',
            explanationId: 'Hindari memantulkan huruf non-Qalqalah.',
        },
        {
            id: 'IQ4-04',
            stimulusArabic: 'خَوْفٌ  —  بَيْتٌ',
            questionEn: 'Why do خَوْفٌ and بَيْتٌ produce a soft gliding sound (Harf Lin)?',
            questionId: 'Bacaan lunak (Harf Lin) terdapat pada kata خَوْفٌ dan بَيْتٌ karena ...',
            optionsEn: [
                'Wawu or Ya Sukun after Dhammah',
                'Doubled Wawu or Ya at the end',
                'Wawu or Ya Sukun after Kasrah',
                'Wawu or Ya Sukun after Fathah',
            ],
            optionsId: [
                'Wawu/Ya sukun setelah dhammah',
                'Wawu/Ya bertasydid di akhir',
                'Wawu/Ya sukun setelah kasrah',
                'Wawu/Ya sukun setelah fathah',
            ],
            correctIndex: 3,
            explanationEn: 'Fathah followed by silent Wawu or silent Ya glides softly (Lin).',
            explanationId: 'Fathah diikuti Wawu atau Ya mati menghasilkan bacaan lunak (Lin).',
        },
        {
            id: 'IQ4-05',
            stimulusArabic: 'يَقْطَعُونَ  —  يَدْخُلُونَ',
            questionEn: 'In يَقْطَعُونَ and يَدْخُلُونَ, which rule applies to Qaf and Dal Sukun in the middle of the word?',
            questionId: 'Pada kata يَقْطَعُونَ dan يَدْخُلُونَ, huruf Qaf dan Dal sukun di tengah kata dibaca dengan hukum ...',
            optionsEn: [
                'Qalqalah Sughra (light mid-word bounce)',
                'Izhar Halqi',
                'Idgham Bighunnah',
                "Mad Thabi'i",
            ],
            optionsId: [
                'Qalqalah Sughra (pantulan ringan)',
                'Izhar Halqi',
                'Idgham Bighunnah',
                "Mad Thabi'i",
            ],
            correctIndex: 0,
            explanationEn: 'A Qalqalah letter carrying Sukun in the middle of a word is Qalqalah Sughra.',
            explanationId: 'Huruf Qalqalah sukun di tengah kata dibaca Qalqalah Sughra.',
        },
        {
            id: 'IQ4-06',
            stimulusArabic: 'مَنْ آمَنَ  —  مِنْ عِلْمٍ',
            questionEn: 'Why is Nun Sukun read clearly without nasal humming (Izhar Halqi) here?',
            questionId: 'Mengapa Nun sukun pada مَنْ آمَنَ dan مِنْ عِلْمٍ dibaca jelas tanpa dengung (Izhar Halqi)?',
            optionsEn: [
                'It precedes a Qalqalah letter',
                'It meets throat letters (ء / ع)',
                'It stands at the end of a verse',
                'It carries Tasydid',
            ],
            optionsId: [
                'Bertemu huruf Qalqalah',
                'Bertemu huruf tenggorokan (ء ع)',
                'Berada di akhir ayat',
                'Bertemu huruf bertasydid',
            ],
            correctIndex: 1,
            explanationEn: 'The 6 throat letters of Izhar Halqi are ء هـ ع ح غ خ.',
            explanationId: 'Enam huruf Izhar Halqi yaitu ء هـ ع ح غ خ.',
        },
        {
            id: 'IQ4-07',
            questionEn: 'Which pair of phrases BOTH apply the clear Izhar Halqi rule?',
            questionId: 'Manakah pasangan kata berikut yang seluruhnya menerapkan hukum Izhar Halqi?',
            optionsEn: [
                'مِنْ قَبْلِ — كُنتُمْ',
                'مَنْ يَقُولُ — مِنْ مَالٍ',
                'سَمِيعٌ عَلِيمٌ — غَفُورٌ حَلِيمٌ',
                'مِنْ بَعْدِ — مِنْ رَبِّهِمْ',
            ],
            optionsId: [
                'مِنْ قَبْلِ — كُنتُمْ',
                'مَنْ يَقُولُ — مِنْ مَالٍ',
                'سَمِيعٌ عَلِيمٌ — غَفُورٌ حَلِيمٌ',
                'مِنْ بَعْدِ — مِنْ رَبِّهِمْ',
            ],
            correctIndex: 2,
            explanationEn: "Tanwin meeting throat letters 'Ain (ع) and Ha (ح) is pronounced clearly.",
            explanationId: "Tanwin bertemu 'Ain dan Ha dibaca jelas (Izhar Halqi).",
            arabicOptions: true,
        },
        {
            id: 'IQ4-08',
            stimulusArabic: 'مِنْ غَيْرِ سُوءٍ',
            questionEn: 'What is the accurate Latin reading for this phrase?',
            questionId: 'Bagaimana bacaan Latin yang tepat untuk potongan مِنْ غَيْرِ سُوءٍ?',
            optionsEn: ["ming-ghayri sū'in", "mig-ghayri sū'in", "min-'ayri sū'in", "min ghayri sū'in"],
            optionsId: ["ming-ghayri sū'in", "mig-ghayri sū'in", "min-'ayri sū'in", "min ghayri sū'in"],
            correctIndex: 3,
            explanationEn: 'Nun Sukun meets Ghain (throat letter), so "min" is pronounced clearly without nasalization.',
            explanationId: 'Nun sukun bertemu Ghain dibaca jelas tanpa dengung.',
        },
        {
            id: 'IQ4-09',
            stimulusArabic: 'مَسْجِدٌ',
            questionEn: 'Which letter carries Sukun in مَسْجِدٌ and must flow cleanly without a bounce?',
            questionId: 'Pada kata مَسْجِدٌ, huruf manakah yang berharakat sukun dan harus mengalir desis tipisnya?',
            optionsEn: ['Sin (سْ)', 'Jim (ج)', 'Mim (م)', 'Dal (دٌ)'],
            optionsId: ['Huruf Sin (سْ)', 'Huruf Jim (ج)', 'Huruf Mim (م)', 'Huruf Dal (دٌ)'],
            correctIndex: 0,
            explanationEn: 'Mas-jidun: let Sin flow softly with its clean sibilance without bouncing.',
            explanationId: 'Mas-jidun: Sin mati tipis mengalir tanpa pantulan.',
        },
        {
            id: 'IQ4-10',
            stimulusArabic: 'يَبْتَغُونَ',
            questionEn: 'After bouncing Ba Sukun lightly in يَبْتَغُونَ, which letter with one dot above follows Ta?',
            questionId: 'Ketika mengucapkan يَبْتَغُونَ, huruf Ba sukun dipantulkan ringan lalu diikuti huruf bertitik satu di atas yaitu ...',
            optionsEn: ["'Ain (ع)", 'Ghain (غ)', 'Fa (ف)', 'Kha (خ)'],
            optionsId: ["'Ain (ع)", 'Ghain (غ)', 'Fa (ف)', 'Kha (خ)'],
            correctIndex: 1,
            explanationEn: 'Yab-ta-ghū-na uses Ghain (غ), which carries 1 dot above.',
            explanationId: 'Yab-ta-ghū-na menggunakan huruf Ghain (غ).',
        },
    ],
    5: [
        {
            id: 'IQ5-01',
            stimulusArabic: 'عَلِيمًا حَكِيمًا',
            questionEn: "How is the verse ending حَكِيمًا pronounced when stopping (Waqaf)?",
            questionId: 'Bagaimana cara membaca akhir ayat عَلِيمًا حَكِيمًا ketika berhenti (waqaf)?',
            optionsEn: [
                "'alīman hakīmā (Mad 'Iwadh 2 beats)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm",
            ],
            optionsId: [
                "'alīman hakīmā (Mad 'Iwadh 2 ketukan)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm",
            ],
            correctIndex: 0,
            explanationEn: "Pausing on Fathatain changes '-an' into a 2-beat '-ā' sound (Mad 'Iwadh).",
            explanationId: "Fathatain diwaqafkan berubah menjadi bunyi ā 2 ketukan (Mad 'Iwadh).",
        },
        {
            id: 'IQ5-02',
            stimulusArabic: 'رَحْمَةً  —  جَنَّةً',
            questionEn: 'When pausing (Waqaf) at the end, how do رَحْمَةً and جَنَّةً sound?',
            questionId: 'Kata رَحْمَةً dan جَنَّةً apabila diwaqafkan di akhir bacaan berubah bunyi akhirnya menjadi ...',
            optionsEn: [
                'rahmatā and jannatā',
                'rahmah and jannah (breathy h)',
                'rahmat and jannat',
                'rahmatan and jannatan',
            ],
            optionsId: [
                'rahmatā dan jannatā',
                'rahmah dan jannah (bunyi h mati)',
                'rahmat dan jannat',
                'rahmatan dan jannatan',
            ],
            correctIndex: 1,
            explanationEn: 'Ta Marbuthah (ة) turns into a quiet Ha (ـهْ) whenever you stop on it.',
            explanationId: 'Ta Marbuthah apabila diwaqafkan dibaca menjadi Ha sukun.',
        },
        {
            id: 'IQ5-03',
            questionEn: 'Which two doubled letters require holding nasal Ghunnah for 2 full beats (Ghunnah Musyaddadah)?',
            questionId: 'Dua huruf bertasydid yang wajib ditahan dengungnya selama 2 ketukan penuh (Ghunnah Musyaddadah) adalah ...',
            optionsEn: ['بّ and دّ', 'لّ and رّ', 'نّ and مّ', 'سّ and شّ'],
            optionsId: ['بّ dan دّ', 'لّ dan رّ', 'نّ dan مّ', 'سّ dan شّ'],
            correctIndex: 2,
            explanationEn: 'Doubled Nun (نّ) and doubled Mim (مّ) always carry a 2-beat nasal hold (e.g. إِنَّ, ثُمَّ).',
            explanationId: 'Contoh: إِنَّ — ثُمَّ — عَمَّ.',
        },
        {
            id: 'IQ5-04',
            questionEn: 'Which word pair clearly demonstrates Alif Lam Qamariyah vs Alif Lam Syamsiyah?',
            questionId: 'Manakah pasangan kata yang menunjukkan perbedaan Alif Lam Qamariyah dan Alif Lam Syamsiyah?',
            optionsEn: [
                'الشَّمْسُ and الرَّحْمٰنُ',
                'الْقَمَرُ and الْكِتَابُ',
                'النَّاسُ and الضَّالِّينَ',
                'الْقَمَرُ and الشَّمْسُ',
            ],
            optionsId: [
                'الشَّمْسُ dan الرَّحْمٰنُ',
                'الْقَمَرُ dan الْكِتَابُ',
                'النَّاسُ dan الضَّالِّينَ',
                'الْقَمَرُ dan الشَّمْسُ',
            ],
            correctIndex: 3,
            explanationEn: 'Al-qamaru pronounces Lam clearly (Qamariyah), while Asy-syamsu merges Lam into Syin (Syamsiyah).',
            explanationId: 'Al-qamaru (Lam jelas) vs Asy-syamsu (Lam melebur).',
            arabicOptions: true,
        },
        {
            id: 'IQ5-05',
            stimulusArabic: 'مَنْ يَقُولُ  —  مِنْ وَلِيٍّ',
            questionEn: 'In these examples, Nun Sukun merges with a 2-beat nasal hum because of which rule?',
            questionId: 'Pada مَنْ يَقُولُ dan مِنْ وَلِيٍّ, Nun sukun melebur disertai dengung 2 ketukan karena menerapkan hukum ...',
            optionsEn: ['Idgham Bighunnah', 'Idgham Bilaghunnah', 'Izhar Halqi', 'Qalqalah Kubra'],
            optionsId: ['Idgham Bighunnah', 'Idgham Bilaghunnah', 'Izhar Halqi', 'Qalqalah Kubra'],
            correctIndex: 0,
            explanationEn: 'Nun Sukun/Tanwin meeting ي ن م و blends with 2-beat nasalization (Idgham Bighunnah).',
            explanationId: 'Bertemu huruf ي ن م و dibaca Idgham Bighunnah.',
        },
        {
            id: 'IQ5-06',
            stimulusArabic: 'مِنْ رَبِّهِمْ  —  هُدًى لِلْمُتَّقِينَ',
            questionEn: 'What is the accurate reading for these Idgham Bilaghunnah phrases?',
            questionId: 'Bagaimana bacaan yang tepat untuk مِنْ رَبِّهِمْ dan هُدًى لِلْمُتَّقِينَ (Idgham Bilaghunnah)?',
            optionsEn: [
                'Min-rabbihim & hudan-lilmuttaqīn',
                'Mir-rabbihim & hudal-lilmuttaqīn (no nasal)',
                'Mir-rabbihim with 2-beat nasal',
                'Ming-rabbihim & hudam-lilmuttaqīn',
            ],
            optionsId: [
                'Min-rabbihim & hudan-lilmuttaqīn',
                'Mir-rabbihim & hudal-lilmuttaqīn (tanpa dengung)',
                'Mir-rabbihim dengan dengung 2 ketukan',
                'Ming-rabbihim & hudam-lilmuttaqīn',
            ],
            correctIndex: 1,
            explanationEn: 'When Nun Sukun/Tanwin meets ل or ر, blend completely without nasalization.',
            explanationId: 'Bertemu ل atau ر melebur tanpa dengung.',
        },
        {
            id: 'IQ5-07',
            stimulusArabic: 'بِسْمِ اللّٰهِ  —  لِلّٰهِ',
            questionEn: 'The Lam in Lafaz Allah is read lightly (Tarqiq) here because the preceding vowel is ...',
            questionId: 'Lafaz Allah pada بِسْمِ اللّٰهِ dan لِلّٰهِ dibaca tipis (Tarqiq) karena huruf sebelumnya berharakat ...',
            optionsEn: ['Fathah', 'Dhammah', 'Kasrah', 'Sukun'],
            optionsId: ['Fathah', 'Dhammah', 'Kasrah', 'Sukun'],
            correctIndex: 2,
            explanationEn: 'A preceding Kasrah makes the Lam in Allah light/thin (Tarqiq).',
            explanationId: 'Didahului harakat kasrah membuat Lam lafaz Allah dibaca tipis.',
        },
        {
            id: 'IQ5-08',
            stimulusArabic: 'وَاللّٰهُ  —  رَسُولُ اللّٰهِ',
            questionEn: 'Conversely, Lafaz Allah is read heavily (Tafkhim) in these examples because it follows ...',
            questionId: 'Sebaliknya, lafaz Allah pada وَاللّٰهُ dan رَسُولُ اللّٰهِ dibaca tebal (Tafkhim) karena didahului harakat ...',
            optionsEn: ['Kasrah or Sukun', 'Kasratain', 'Tanwin only', 'Fathah or Dhammah'],
            optionsId: ['Kasrah atau Sukun', 'Kasratain', 'Tanwin', 'Fathah atau Dhammah'],
            correctIndex: 3,
            explanationEn: 'A preceding Fathah or Dhammah makes the Lam in Allah full and heavy (Tafkhim).',
            explanationId: 'Didahului Fathah atau Dhammah = Lam tebal penuh.',
        },
        {
            id: 'IQ5-09',
            stimulusArabic: 'وَلَا الضَّالِّينَ  —  الْحَاقَّةُ',
            questionEn: 'For how many beats is the vowel elongated before pressing the Tasydid consonant in Mad Lazim?',
            questionId: 'Berapa ketukan panjang bacaan pada وَلَا الضَّالِّينَ dan الْحَاقَّةُ sebelum menekan huruf bertasydid?',
            optionsEn: [
                '6 full beats (Mad Lazim)',
                '2 beats',
                '3 beats',
                '1 short beat',
            ],
            optionsId: [
                '6 ketukan penuh (Mad Lazim)',
                '2 ketukan',
                '3 ketukan',
                '1 ketukan singkat',
            ],
            correctIndex: 0,
            explanationEn: 'A Mad letter directly followed by Tasydid within one word is held for 6 beats.',
            explanationId: 'Mad bertemu tasydid dalam satu kata dibaca 6 ketukan penuh.',
        },
        {
            id: 'IQ5-10',
            questionEn: 'Which words are exceptions under Izhar Mutlaq (Nun Sukun + Ya/Wawu inside one word read clearly)?',
            questionId: 'Pengecualian hukum Izhar Mutlaq (Nun sukun bertemu Ya/Wawu dalam satu kata sehingga dibaca jelas) terjadi pada kata ...',
            optionsEn: ['مَنْ يَعْمَلْ', 'الدُّنْيَا — صِنْوَانٌ', 'مِنْ وَلِيٍّ', 'خَيْرًا يَرَهُ'],
            optionsId: ['مَنْ يَعْمَلْ', 'الدُّنْيَا — صِنْوَانٌ', 'مِنْ وَلِيٍّ', 'خَيْرًا يَرَهُ'],
            correctIndex: 1,
            explanationEn: 'The four Izhar Mutlaq words are Ad-dunyā, Bun-yān, Qin-wān, and Shin-wān.',
            explanationId: 'Empat kata Izhar Mutlaq: Ad-dunyā, bun-yān, qin-wān, shin-wān.',
            arabicOptions: true,
        },
    ],
    6: [
        {
            id: 'IQ6-01',
            stimulusArabic: 'مِنْ بَعْدِ  —  سَمِيعٌ بَصِيرٌ',
            questionEn: 'Changing Nun Sukun or Tanwin before Ba into a 2-beat nasal "m" sound is called ...',
            questionId: 'Pada ayat مِنْ بَعْدِ dan سَمِيعٌ بَصِيرٌ, Nun sukun/tanwin bertemu Ba berubah menjadi bunyi m berdengung 2 ketukan yang disebut ...',
            optionsEn: ['Iqlab', 'Izhar Halqi', 'Idgham Bilaghunnah', 'Qalqalah'],
            optionsId: ['Iqlab', 'Izhar Halqi', 'Idgham Bilaghunnah', 'Qalqalah'],
            correctIndex: 0,
            explanationEn: 'Iqlab converts Nun/Tanwin before Ba into a light Mim sound with 2 beats of Ghunnah.',
            explanationId: 'Iqlab ditandai huruf Mim kecil (م) dengan dengung 2 ketukan.',
        },
        {
            id: 'IQ6-02',
            stimulusArabic: 'عَلَيْهِمْ وَلَا الضَّالِّينَ  —  هُمْ فِيهَا',
            questionEn: 'How is Mim Sukun pronounced when followed by Wawu or Fa?',
            questionId: 'Pada عَلَيْهِمْ وَلَا الضَّالِّينَ dan هُمْ فِيهَا, Mim sukun bertemu Wawu dan Fa dibaca dengan hukum ...',
            optionsEn: [
                'Ikhfa Syafawi (nasalized)',
                'Izhar Syafawi (clearly on the lips)',
                'Idgham Mimi',
                'Iqlab',
            ],
            optionsId: [
                'Ikhfa Syafawi (berdengung)',
                'Izhar Syafawi (jelas di bibir)',
                'Idgham Mimi',
                'Iqlab',
            ],
            correctIndex: 1,
            explanationEn: 'Mim Sukun meeting Wawu or Fa must be articulated extra clearly on the lips without nasal delay.',
            explanationId: 'Mim sukun bertemu Wawu atau Fa dibaca sangat jelas di bibir (Izhar Syafawi).',
        },
        {
            id: 'IQ6-03',
            stimulusArabic: 'إِنَّهُ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
            questionEn: 'When pausing at the end of qadīr, how is the final letter Ra pronounced?',
            questionId: 'Ketika berhenti di akhir ayat إِنَّهُ عَلَى كُلِّ شَيْءٍ قَدِيرٌ, huruf Ra di akhir kata qadīr dibaca ...',
            optionsEn: [
                'Heavy (Tafkhim)',
                'Bouncing (Qalqalah)',
                'Thin (Tarqiq) because it follows silent Ya',
                'Held with 2 beats of nasal humming',
            ],
            optionsId: [
                'Tebal (Tafkhim)',
                'Memantul (Qalqalah)',
                'Tipis (Tarqiq) karena didahului Ya sukun',
                'Dengung 2 ketukan',
            ],
            correctIndex: 2,
            explanationEn: 'Pausing on Ra immediately preceded by silent Ya makes the Ra thin (Tarqiq).',
            explanationId: 'Waqaf Ra setelah Ya sukun dibaca tipis (Tarqiq).',
        },
        {
            id: 'IQ6-04',
            stimulusArabic: 'طه  —  يس',
            questionEn: 'With what beat durations are the Surah opening letters طه and يس recited?',
            questionId: 'Huruf pembuka surah طه dan يس dibaca secara berurutan dengan panjang ketukan ...',
            optionsEn: [
                'Thā (6), Hā (6) & Yā (6), Sīn (2)',
                'Thā (1), Hā (1) & Yā (1), Sīn (1)',
                'Thā (4), Hā (2) & Yā (4), Sīn (6)',
                'Thā (2), Hā (2) & Yā (2), Sīn (6)',
            ],
            optionsId: [
                'Thā (6), Hā (6) dan Yā (6), Sīn (2)',
                'Thā (1), Hā (1) dan Yā (1), Sīn (1)',
                'Thā (4), Hā (2) dan Yā (4), Sīn (6)',
                'Thā (2), Hā (2) dan Yā (2), Sīn (6)',
            ],
            correctIndex: 3,
            explanationEn: 'Letters in حي طهر take 2 beats (Thā, Hā, Yā = 2 beats each); Sīn (س) takes 6 beats.',
            explanationId: 'ط هـ ي = 2 ketukan; س = 6 ketukan.',
        },
        {
            id: 'IQ6-05',
            questionEn: 'What do the Mushaf pause marks قلى (Al-Waqfu Aula) and صلى (Al-Washlu Aula) mean?',
            questionId: "Apa makna tanda waqaf قلى (Al-Waqfu Aula) dan صلى (Al-Washlu Aula) dalam mushaf Al-Qur'an?",
            optionsEn: [
                'قلى = pausing preferred; صلى = continuing preferred',
                'قلى = forbidden to pause; صلى = must pause',
                'Both marks require a mandatory stop',
                'Both marks forbid stopping',
            ],
            optionsId: [
                'قلى utama berhenti; صلى utama terus',
                'قلى dilarang berhenti; صلى wajib berhenti',
                'Keduanya wajib berhenti',
                'Keduanya dilarang berhenti',
            ],
            correctIndex: 0,
            explanationEn: 'Qif / Al-Waqfu Aula prefers pausing; Shil / Al-Washlu Aula prefers continuing without stopping.',
            explanationId: 'قلى utama berhenti; صلى utama terus menyambung.',
        },
        {
            id: 'IQ6-06',
            stimulusArabic: 'ادْعُ  —  اهْدِنَا',
            questionEn: 'When beginning recitation (Ibtida’) from the verbs ادْعُ and اهْدِنَا, what opening vowels apply to Hamzah Washal?',
            questionId: "Ketika memulai bacaan (Ibtida') dari kata kerja ادْعُ dan اهْدِنَا, vokal awal Hamzah Washal yang benar adalah ...",
            optionsEn: ["Id'u & Uhdinā", "Ud'u & Ihdinā", "Ad'u & Ahdinā", "Ud'u & Uhdinā"],
            optionsId: ["Id'u dan Uhdinā", "Ud'u dan Ihdinā", "Ad'u dan Ahdinā", "Ud'u dan Uhdinā"],
            correctIndex: 1,
            explanationEn: 'Look at the 3rd letter of the verb: Dhammah starts with "U", while Kasrah/Fathah starts with "I".',
            explanationId: 'Huruf ke-3 dhammah dibaca U; kasrah atau fathah dibaca I.',
        },
        {
            id: 'IQ6-07',
            stimulusArabic: 'كَلَّا بَلْۜ رَانَ  —  عِوَجًاۜ قَيِّمًا',
            questionEn: 'How is a Saktah mark (سكته) read in the Qur’an?',
            questionId: 'Pada bacaan Saktah (كَلَّا بَلْۜ رَانَ atau عِوَجًاۜ قَيِّمًا), cara membacanya adalah ...',
            optionsEn: [
                'Stop completely and take a deep breath',
                'Merge Lam into Ra with nasal sound',
                'Pause silently for ~2 beats WITHOUT taking a breath',
                'Stretch the preceding vowel for 6 beats',
            ],
            optionsId: [
                'Berhenti dan menarik napas panjang',
                'Meleburkan Lam ke Ra dengan dengung',
                'Diam sejenak ± 2 ketukan tanpa bernapas',
                'Memanjangkan bacaan 6 ketukan',
            ],
            correctIndex: 2,
            explanationEn: 'Saktah is a crisp silent pause (~2 beats) without breaking breath before continuing.',
            explanationId: 'Saktah ialah jeda diam sejenak tanpa mengambil napas baru.',
        },
        {
            id: 'IQ6-08',
            questionEn: 'In the Hafs ‘an ‘Ashim transmission, which word exhibits Imalah Kubra (tilting rā to rē)?',
            questionId: 'Bacaan khusus Imalah Kubra (memiringkan bunyi rā menjadi rē) dalam riwayat Hafs terdapat pada kata ...',
            optionsEn: ['لَا تَأْمَنَّا', 'ءَا۬عْجَمِيٌّ', 'بِئْسَ الِاسْمُ', 'مَجْرٰىهَا'],
            optionsId: ['لَا تَأْمَنَّا', 'ءَا۬عْجَمِيٌّ', 'بِئْسَ الِاسْمُ', 'مَجْرٰىهَا'],
            correctIndex: 3,
            explanationEn: 'In QS. Hud: 41, مَجْرٰىهَا is read with Imalah as "majrēhā".',
            explanationId: 'Pada QS. Hud: 41 kata مَجْرٰىهَا dibaca majrēhā.',
            arabicOptions: true,
        },
        {
            id: 'IQ6-09',
            stimulusArabic: 'وَلَا أَنَا عَابِدٌ',
            questionEn: 'With the oval Shifr Mustathil above the Alif of أَنَا, how is it read when continuing (Washal)?',
            questionId: 'Kata وَلَا أَنَا عَابِدٌ (dengan tanda bulatan lonjong di atas Alif pada ana) dibaca saat bersambung (washal) sebagai ...',
            optionsEn: [
                "walā ana 'ābidun (short ana, 1 beat)",
                "walā anā 'ābidun (long anā, 2 beats)",
                "walā anā 'ābidun (long anā, 4 beats)",
                "walā an 'ābidun (silent nun)",
            ],
            optionsId: [
                "walā ana 'ābidun (ana pendek 1 ketukan)",
                "walā anā 'ābidun (anā panjang 2 ketukan)",
                "walā anā 'ābidun (anā panjang 4 ketukan)",
                "walā an 'ābidun (nun disukunkan)",
            ],
            correctIndex: 0,
            explanationEn: 'Shifr Mustathil drops the Alif length during continuous reading (washal), keeping ana 1 beat.',
            explanationId: 'Shifr Mustathil dibaca pendek saat disambung (washal).',
        },
        {
            id: 'IQ6-10',
            stimulusArabic: 'قُلْ هُوَ اللّٰهُ أَحَدٌ ۝ اللّٰهُ الصَّمَدُ ۝',
            questionEn: 'In Surah Al-Ikhlas, which rule applies to the final letter Dal when pausing at the end of both verses?',
            questionId: 'Pada Surah Al-Ikhlas di atas, huruf Dal di akhir kedua ayat dibaca dengan hukum ...',
            optionsEn: [
                'Idgham Bilaghunnah',
                'Qalqalah Kubra (strong ending bounce)',
                'Ikhfa Haqiqi',
                "Mad 'Iwadh",
            ],
            optionsId: [
                'Idgham Bilaghunnah',
                'Qalqalah Kubra (pantulan kuat)',
                'Ikhfa Haqiqi',
                "Mad 'Iwadh",
            ],
            correctIndex: 1,
            explanationEn: 'When a Qalqalah letter is paused on at the end of an ayah (made Sukun by Waqaf), it triggers Qalqalah Kubra.',
            explanationId: 'Huruf Qalqalah yang disukunkan karena waqaf dibaca Qalqalah Kubra.',
        },
    ],
};

function cleanItemListForDistractors(
    pageIndex: number,
    sections: IqroSection[]
): IqroItem[] {
    const activeItems = sections[pageIndex]?.items || [];
    const seenChars = new Set<string>();
    const combined: IqroItem[] = [];

    const pushIfNew = (it: IqroItem) => {
        const key = it.char.trim();
        if (!key || seenChars.has(key)) return;
        seenChars.add(key);
        combined.push(it);
    };

    activeItems.forEach(pushIfNew);
    for (let offset = 1; combined.length < 16 && offset < sections.length; offset++) {
        const nextIdx = (pageIndex + offset) % sections.length;
        const prevIdx = (pageIndex - offset + sections.length) % sections.length;
        sections[nextIdx]?.items.forEach(pushIfNew);
        sections[prevIdx]?.items.forEach(pushIfNew);
    }

    return combined;
}

function buildUniqueFourOptions(
    correctValue: string,
    candidatePool: string[],
    seed: string
): { options: string[]; correctIndex: number } {
    const seen = new Set<string>([correctValue]);
    const distractors: string[] = [];

    for (const candidate of seededShuffle(candidatePool, seed)) {
        if (candidate && !seen.has(candidate)) {
            seen.add(candidate);
            distractors.push(candidate);
            if (distractors.length === 3) break;
        }
    }

    let padCounter = 1;
    while (distractors.length < 3) {
        const fallback = `${correctValue} (${padCounter++})`;
        if (!seen.has(fallback)) {
            seen.add(fallback);
            distractors.push(fallback);
        }
    }

    const combined = [correctValue, ...distractors];
    return {
        options: combined,
        correctIndex: 0,
    };
}

export function buildPageExamPool(params: {
    level: number;
    pageIndex: number;
    sections: IqroSection[];
    lang: string;
    t: (key: any, replacements?: Record<string, string | number>) => string;
}): ExamQuestion[] {
    const { level, pageIndex, sections, lang, t } = params;
    const section = sections[pageIndex];
    if (!section) return [];

    const useIndonesian = lang === 'id';
    const langTranslations =
        lang !== 'en' && lang !== 'id' ? PDF_EXAM_TRANSLATIONS[lang] : undefined;
    const levelBank = PDF_EXAM_BANK[level] || [];
    const pagePool: ExamQuestion[] = [];

    // Include 3 rotated curated PDF MCQs per page so all 10 bank items are distributed across the volume
    if (levelBank.length > 0) {
        const startIdx = (pageIndex * 3) % levelBank.length;
        for (let k = 0; k < Math.min(3, levelBank.length); k++) {
            const pdfItem = levelBank[(startIdx + k) % levelBank.length];
            const pdfTranslation = langTranslations?.[pdfItem.id];
            pagePool.push({
                id: `${pdfItem.id}-p${pageIndex + 1}`,
                source: 'pdf-bank',
                question: useIndonesian
                    ? pdfItem.questionId
                    : pdfTranslation?.q || pdfItem.questionEn,
                stimulusArabic: pdfItem.stimulusArabic,
                options: [
                    ...(useIndonesian
                        ? pdfItem.optionsId
                        : pdfTranslation?.opts || pdfItem.optionsEn),
                ],
                correctIndex: pdfItem.correctIndex,
                explanation: useIndonesian
                    ? pdfItem.explanationId
                    : pdfTranslation?.exp || pdfItem.explanationEn,
                arabicOptions: pdfItem.arabicOptions,
                preTranslated: useIndonesian || lang === 'en' || Boolean(pdfTranslation),
            });
        }
    }

    const allDistractors = cleanItemListForDistractors(pageIndex, sections);
    const allLatins = Array.from(
        new Set(allDistractors.map((it) => it.latin.trim()).filter(Boolean))
    );
    const allChars = Array.from(
        new Set(allDistractors.map((it) => it.char.trim()).filter(Boolean))
    );

    const orderedPageItems = seededShuffle(
        section.items,
        `pool-gen-v${level}-p${pageIndex}`
    );

    // Fill up to 10 total questions in the page pool using actual page items
    let idx = 0;
    while (pagePool.length < 10 && idx < orderedPageItems.length * 3) {
        const item = orderedPageItems[idx % orderedPageItems.length];
        const mode = idx % 3;
        idx++;

        if (mode === 0 && item.latin) {
            const { options } = buildUniqueFourOptions(
                item.latin.trim(),
                allLatins.filter((l) => l.toLowerCase() !== item.latin.trim().toLowerCase()),
                `opt-lat-${level}-${pageIndex}-${idx}`
            );
            const tipNote = item.keterangan
                ? translateIqroTip(item.keterangan, lang)
                : item.latin;
            pagePool.push({
                id: `pg-${level}-${pageIndex}-read-${idx}`,
                source: 'page-generated',
                question: t('examPromptReadArabic'),
                stimulusArabic: item.char,
                options,
                correctIndex: 0,
                explanation: `${item.char} (${item.latin}) — ${tipNote}`,
            });
        } else if (mode === 1 && item.latin) {
            const { options } = buildUniqueFourOptions(
                item.char.trim(),
                allChars.filter((c) => c !== item.char.trim()),
                `opt-ar-${level}-${pageIndex}-${idx}`
            );
            pagePool.push({
                id: `pg-${level}-${pageIndex}-match-${idx}`,
                source: 'page-generated',
                question: t('examPromptMatchArabic', { latin: item.latin }),
                options,
                correctIndex: 0,
                explanation: `"${item.latin}" → ${item.char}`,
                arabicOptions: true,
            });
        } else if (item.keterangan) {
            const localizedGuide = translateIqroTip(item.keterangan, lang);
            const { options } = buildUniqueFourOptions(
                item.char.trim(),
                allChars.filter((c) => c !== item.char.trim()),
                `opt-tip-${level}-${pageIndex}-${idx}`
            );
            pagePool.push({
                id: `pg-${level}-${pageIndex}-tip-${idx}`,
                source: 'page-generated',
                question: t('examPromptIdentifyByGuide', { guide: localizedGuide }),
                options,
                correctIndex: 0,
                explanation: `${item.char} (${item.latin}) — ${localizedGuide}`,
                arabicOptions: true,
            });
        }
    }

    // Backfill up to 10 from remaining PDF bank if a page had very few items
    if (pagePool.length < 10 && levelBank.length > 0) {
        const usedIds = new Set(pagePool.map((q) => q.id));
        for (const pdfItem of levelBank) {
            if (pagePool.length >= 10) break;
            const candidateId = `${pdfItem.id}-extra-${pageIndex + 1}`;
            if (
                !usedIds.has(candidateId) &&
                !pagePool.some((q) => q.id.startsWith(`${pdfItem.id}-`))
            ) {
                usedIds.add(candidateId);
                const pdfTranslation = langTranslations?.[pdfItem.id];
                pagePool.push({
                    id: candidateId,
                    source: 'pdf-bank',
                    question: useIndonesian
                        ? pdfItem.questionId
                        : pdfTranslation?.q || pdfItem.questionEn,
                    stimulusArabic: pdfItem.stimulusArabic,
                    options: [
                        ...(useIndonesian
                            ? pdfItem.optionsId
                            : pdfTranslation?.opts || pdfItem.optionsEn),
                    ],
                    correctIndex: pdfItem.correctIndex,
                    explanation: useIndonesian
                        ? pdfItem.explanationId
                        : pdfTranslation?.exp || pdfItem.explanationEn,
                    arabicOptions: pdfItem.arabicOptions,
                    preTranslated: useIndonesian || lang === 'en' || Boolean(pdfTranslation),
                });
            }
        }
    }

    return pagePool.slice(0, 10);
}

export function selectPageExamQuestions(params: {
    level: number;
    pageIndex: number;
    sections: IqroSection[];
    ipSeed: string;
    attempt?: number;
    lang: string;
    t: (key: any, replacements?: Record<string, string | number>) => string;
}): { poolCount: number; questions: ExamQuestion[] } {
    const pool = buildPageExamPool({
        level: params.level,
        pageIndex: params.pageIndex,
        sections: params.sections,
        lang: params.lang,
        t: params.t,
    });

    const attempt = params.attempt ?? 0;
    const baseSeed = `${params.ipSeed}:iqro-${params.level}:page-${params.pageIndex}:attempt-${attempt}`;
    const selected = seededShuffle(pool, `${baseSeed}:pick5`).slice(0, 5);

    const shuffledQuestions = selected.map((q, qIdx) => {
        const tagged = q.options.map((text, origIdx) => ({
            text,
            isCorrect: origIdx === q.correctIndex,
        }));
        const mixed = seededShuffle(tagged, `${baseSeed}:q-${q.id}-${qIdx}`);
        return {
            ...q,
            options: mixed.map((item) => item.text),
            correctIndex: mixed.findIndex((item) => item.isCorrect),
        };
    });

    return {
        poolCount: pool.length,
        questions: shuffledQuestions,
    };
}
