
export interface Doa {
  id: number;
  title: string;
  arabic: string;
  latin: string;
  translation: string;
  source?: string;
}

export const doaData: Doa[] = [
  {
    id: 1,
    title: "Doa Sebelum Makan",
    arabic: "اللَّهُمَّ بَارِكْ لَنَا فِيمَا رَزَقْتَنَا وَقِنَا عَذَابَ النَّارِ",
    latin: "Allahumma baarik lanaa fiimaa razaqtanaa wa qinaa 'adzaaban naar",
    translation: "Ya Allah, berkahilah kami dalam rezeki yang telah Engkau berikan kepada kami dan peliharalah kami dari siksa api neraka.",
    source: "HR. Ibnu Sunni"
  },
  {
    id: 2,
    title: "Doa Sesudah Makan",
    arabic: "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ",
    latin: "Alhamdu lillaahil ladzii ath'amanaa wa saqaanaa wa ja'alanaa muslimiin",
    translation: "Segala puji bagi Allah yang telah memberi makan kami dan memberi minum kami, serta menjadikan kami orang-orang muslim.",
    source: "HR. Abu Daud"
  },
  {
    id: 3,
    title: "Doa Sebelum Tidur",
    arabic: "بِاسْمِكَ اللَّهُمَّ أَحْيَا وَأَمُوتُ",
    latin: "Bismika Allahumma ahyaa wa amuutu",
    translation: "Dengan nama-Mu ya Allah aku hidup dan aku mati.",
    source: "HR. Bukhari & Muslim"
  },
  {
    id: 4,
    title: "Doa Bangun Tidur",
    arabic: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",
    latin: "Alhamdu lillaahil ladzii ahyaanaa ba'da maa amaatanaa wa ilaihin nusyuur",
    translation: "Segala puji bagi Allah yang telah menghidupkan kami sesudah mati (tidur) kami dan kepada-Nya kami kembali.",
    source: "HR. Bukhari"
  },
  {
    id: 5,
    title: "Doa Masuk Kamar Mandi",
    arabic: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ",
    latin: "Allahumma innii a'uudzu bika minal khubutsi wal khabaa-its",
    translation: "Ya Allah, sesungguhnya aku berlindung kepada-Mu dari godaan syetan laki-laki dan syetan perempuan.",
    source: "HR. Bukhari & Muslim"
  },
  {
    id: 6,
    title: "Doa Keluar Kamar Mandi",
    arabic: "غُفْرَانَكَ الْحَمْدُ لِلَّهِ الَّذِي أَذْهَبَ عَنِّي الْأَذَى وَعَافَانِي",
    latin: "Ghufraanaka. Alhamdu lillaahil ladzii adz-haba 'annil adzaa wa 'aafaanii",
    translation: "Aku memohon ampunan-Mu. Segala puji bagi Allah yang telah menghilangkan penyakit dari tubuhku dan menjaga kesehatanku.",
    source: "HR. Abu Daud"
  },
  {
    id: 7,
    title: "Doa Untuk Kedua Orang Tua",
    arabic: "رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا",
    latin: "Rabbighfir lii wa liwaalidayya warhamhumaa kamaa rabbayaanii shaghiiraa",
    translation: "Ya Tuhanku, ampunilah dosaku dan dosa kedua orang tuaku, dan sayangilah mereka sebagaimana mereka menyayangiku di waktu kecil.",
    source: "QS. Al-Isra: 24"
  },
  {
    id: 8,
    title: "Doa Sapu Jagad (Kebaikan Dunia Akhirat)",
    arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
    latin: "Rabbanaa aatinaa fid dunyaa hasanatan wa fil aakhirati hasanatan wa qinaa 'adzaaban naar",
    translation: "Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat dan peliharalah kami dari siksa neraka.",
    source: "QS. Al-Baqarah: 201"
  }
];
