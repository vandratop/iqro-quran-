import React from 'react';
import { useLocation } from 'react-router-dom';
import PageSEO, { type PageSEOProps } from './PageSEO';

const DEFAULT_SEO: PageSEOProps = {
  title: "IQRO QURAN – Belajar Iqro, Mushaf Al-Qur'an Digital & Tajwid",
  description:
    "Belajar membaca Iqro Jilid 1–6, baca Mushaf Al-Qur'an Digital 114 surah, simak murottal, pelajari makhraj 3D & tajwid gratis di IQRO QURAN.",
  keywords:
    'iqro quran, belajar iqro, iqro 1-6, mushaf digital, alquran digital, tajwid, makharijul huruf, guru ngaji, doa harian, murottal',
  path: '/',
};

function resolveRouteSeo(pathname: string): PageSEOProps {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/') {
    return DEFAULT_SEO;
  }
  if (clean === '/mushaf') {
    return {
      title: "Mushaf Al-Qur'an Digital & Terjemahan - IQRO QURAN",
      description:
        "Baca Mushaf Al-Qur'an Digital lengkap 114 surah & 30 juz dengan 4 mode baca, terjemahan multi-bahasa, tajwid, dan audio murottal.",
      keywords:
        'mushaf digital, alquran digital, baca alquran online, terjemahan alquran, 30 juz, 114 surah, tajwid, iqro quran',
      path: '/mushaf',
    };
  }
  if (clean.startsWith('/surah/')) {
    const num = clean.split('/')[2] || '';
    return {
      title: `Baca Surah ${num} Al-Qur'an Digital & Audio - IQRO QURAN`,
      description: `Baca Surah ${num} Al-Qur'an lengkap dengan teks Arab Utsmani, transliterasi, terjemahan, bookmark, dan audio murottal per ayat.`,
      keywords: `surah ${num}, baca alquran, terjemahan surah, audio murottal, mushaf digital, iqro quran`,
      path: clean,
    };
  }
  if (clean.startsWith('/juz/')) {
    const num = clean.split('/')[2] || '';
    return {
      title: `Baca Juz ${num} Al-Qur'an Digital - IQRO QURAN`,
      description: `Baca Al-Qur'an Juz ${num} lengkap dengan teks Utsmani, terjemahan multi-bahasa, audio tilawah, dan penanda ayat otomatis.`,
      keywords: `juz ${num}, alquran juz ${num}, mushaf digital, baca quran online, iqro quran`,
      path: clean,
    };
  }
  if (clean === '/iqro') {
    return {
      title: 'Belajar Iqro Jilid 1–6 Online & Interaktif - IQRO QURAN',
      description:
        'Belajar membaca Al-Qur’an dari dasar lewat buku Iqro Jilid 1 sampai 6 interaktif lengkap dengan audio pelafalan dan progres belajar.',
      keywords:
        'belajar iqro, iqro 1-6, belajar ngaji pemula, huruf hijaiyah, iqro online, iqro quran',
      path: '/iqro',
    };
  }
  if (clean === '/iqro/hijaiyah') {
    return {
      title: 'Huruf Hijaiyah & Pelafalan Audio Interaktif - IQRO QURAN',
      description:
        'Kenali 29 huruf Hijaiyah lengkap dengan harakat, cara pengucapan audio, serta latihan membaca dasar untuk pemula dan anak-anak.',
      keywords:
        'huruf hijaiyah, belajar hijaiyah, pelafalan hijaiyah, harakat, belajar ngaji anak, iqro quran',
      path: '/iqro/hijaiyah',
    };
  }
  if (clean === '/makhraj-3d' || clean === '/iqro/makhraj-3d') {
    return {
      title: 'Visual 3D Makharijul Huruf & Tajwid - IQRO QURAN',
      description:
        'Pelajari makharijul huruf (tempat keluarnya huruf Arab) secara interaktif melalui visualisasi anatomi 3D, sifat huruf, dan kuis latihan.',
      keywords:
        'makharijul huruf, makhraj 3d, tajwid interaktif, sifat huruf, belajar ngaji, huruf hijaiyah, iqro quran',
      path: '/makhraj-3d',
    };
  }
  if (/^\/iqro\/\d+\/certificate/.test(clean)) {
    const level = clean.split('/')[2] || '1';
    return {
      title: `Sertifikat Iqro Jilid ${level} - IQRO QURAN`,
      description: `Lihat dan unduh sertifikat kelulusan belajar Iqro Jilid ${level} Anda di platform pembelajaran Islam IQRO QURAN.`,
      keywords: 'sertifikat iqro, lulus iqro, belajar iqro, iqro quran',
      path: clean,
      noindex: true,
    };
  }
  if (/^\/iqro\/\d+/.test(clean)) {
    const level = clean.split('/')[2] || '1';
    return {
      title: `Belajar Iqro Jilid ${level} Lengkap dengan Audio - IQRO QURAN`,
      description: `Latihan membaca halaman demi halaman buku Iqro Jilid ${level} dengan panduan audio pelafalan dan pencatatan skor otomatis.`,
      keywords: `iqro jilid ${level}, belajar iqro ${level}, belajar ngaji, iqro quran`,
      path: clean,
    };
  }
  if (clean === '/guru-ngaji') {
    return {
      title: 'Cari Guru Ngaji Online & Privat - IQRO QURAN',
      description:
        'Temukan guru ngaji & ustadz/ustadzah tepercaya untuk bimbingan Iqro & Al-Qur’an online maupun privat dengan ruang kelas terintegrasi.',
      keywords:
        'guru ngaji, cari guru ngaji online, guru ngaji privat, ustadz ustadzah, setoran hafalan, iqro quran',
      path: '/guru-ngaji',
    };
  }
  if (clean === '/doa') {
    return {
      title: 'Kumpulan Doa Harian Arab, Latin & Terjemahan - IQRO QURAN',
      description:
        'Kumpulan doa harian mustajab, doa perlindungan, dan dzikir lengkap dengan teks Arab, transliterasi Latin, terjemahan, serta audio.',
      keywords:
        'doa harian, kumpulan doa islam, doa sehari hari, dzikir, doa arab latin, iqro quran',
      path: '/doa',
    };
  }
  if (clean === '/doa-keluarga') {
    return {
      title: 'Doa Keluarga & Pengingat Kebaikan Harian - IQRO QURAN',
      description:
        'Simpan nama anggota keluarga tercinta untuk pengingat doa bersama harian yang praktis dan penuh keberkahan di IQRO QURAN.',
      keywords: 'doa keluarga, pengingat doa, doa islam, iqro quran',
      path: '/doa-keluarga',
    };
  }
  if (clean === '/murotal') {
    return {
      title: "Murottal Al-Qur'an 30 Juz Audio & Video - IQRO QURAN",
      description:
        "Dengarkan murottal Al-Qur'an 30 juz merdu dari Qari ternama dunia secara streaming maupun offline, lengkap dengan tayangan live TV Islam.",
      keywords:
        'murottal alquran, audio quran mp3, qari dunia, tilawah quran, live tv mekah madinah, iqro quran',
      path: '/murotal',
    };
  }
  if (clean === '/tafsir') {
    return {
      title: "Tafsir Al-Qur'an Lengkap Multi-Sumber - IQRO QURAN",
      description:
        "Pahami makna ayat suci Al-Qur'an lebih mendalam melalui tafsir terpercaya dari berbagai sumber dan bahasa yang mudah dipahami.",
      keywords:
        'tafsir alquran, tafsir ibnu katsir, tafsir jalalayn, makna ayat quran, iqro quran',
      path: '/tafsir',
    };
  }
  if (clean === '/setoran-berhadiah') {
    return {
      title: 'Setoran Bacaan Al-Qur’an & Rekap Evaluasi - IQRO QURAN',
      description:
        'Rekam setoran hafalan dan bacaan Al-Qur’an Anda, pantau perkembangan tajwid, lalu bagikan rekap evaluasi belajar dengan mudah.',
      keywords:
        'setoran alquran, rekam ngaji, evaluasi bacaan quran, hafalan quran, iqro quran',
      path: '/setoran-berhadiah',
    };
  }
  if (clean === '/progres-belajar') {
    return {
      title: 'Progres Belajar Iqro & Al-Qur’an - IQRO QURAN',
      description:
        'Pantau pencapaian harian, streak mengaji, surah yang telah dibaca, dan kemajuan jilid Iqro Anda secara sinkron di semua perangkat.',
      keywords: 'progres belajar quran, tracker mengaji, evaluasi iqro, iqro quran',
      path: '/progres-belajar',
    };
  }
  if (clean === '/rekam') {
    return {
      title: 'Rekam Bacaan Al-Qur’an & Latihan Tilawah - IQRO QURAN',
      description:
        'Rekam suara bacaan Iqro dan Al-Qur’an langsung dari browser untuk latihan mandiri atau dikirimkan kepada guru ngaji pembimbing.',
      keywords: 'rekam bacaan quran, latihan tilawah, koreksi bacaan, iqro quran',
      path: '/rekam',
    };
  }
  if (clean === '/ai-lab') {
    return {
      title: 'Tanya IQD & Laboratorium Belajar Al-Qur’an - IQRO QURAN',
      description:
        'Ajukan pertanyaan seputar tajwid, makhraj, dan kosakata Al-Qur’an serta latih kelancaran membaca dengan panduan belajar interaktif.',
      keywords: 'tanya tajwid, belajar quran interaktif, laboratorium quran, iqro quran',
      path: '/ai-lab',
    };
  }
  if (clean === '/bookmarks') {
    return {
      title: 'Penanda Ayat & Surah Tersimpan - IQRO QURAN',
      description:
        'Akses cepat seluruh ayat favorit, surah terakhir dibaca, dan catatan tilawah yang tersimpan aman serta tersinkronisasi ke akun Anda.',
      keywords: 'bookmark alquran, penanda ayat, surah favorit, iqro quran',
      path: '/bookmarks',
    };
  }
  if (clean === '/profil') {
    return {
      title: 'Profil Saya & Pengaturan Guru/Santri - IQRO QURAN',
      description:
        'Kelola profil akun, foto, lokasi, pilihan guru ngaji pembimbing, kualifikasi mengajar, dan jadwal bimbingan di IQRO QURAN.',
      keywords: 'profil iqro quran, akun santri, profil guru ngaji, pengaturan akun',
      path: '/profil',
      noindex: true,
    };
  }
  if (clean === '/login') {
    return {
      title: 'Masuk & Daftar Akun - IQRO QURAN',
      description:
        'Masuk dengan Google, Facebook, atau akun terdaftar untuk menyinkronkan progres belajar Iqro, bookmark Al-Qur’an, dan kelas Guru Ngaji.',
      keywords: 'login iqro quran, daftar akun iqro, masuk google, masuk facebook',
      path: '/login',
    };
  }
  if (clean === '/faq') {
    return {
      title: 'Bantuan & Pertanyaan Umum (FAQ) - IQRO QURAN',
      description:
        'Temukan jawaban atas pertanyaan umum mengenai penggunaan aplikasi IQRO QURAN, mode offline, Guru Ngaji, serta sinkronisasi perangkat.',
      keywords: 'bantuan iqro quran, faq iqro quran, panduan belajar ngaji, cara pakai iqro',
      path: '/faq',
    };
  }
  if (clean === '/privacy') {
    return {
      title: 'Kebijakan Privasi - IQRO QURAN',
      description:
        'Pelajari bagaimana IQRO QURAN melindungi data akun, progres belajar, serta privasi pengguna secara transparan dan aman.',
      keywords: 'kebijakan privasi, privacy policy iqro quran, keamanan data',
      path: '/privacy',
    };
  }
  if (clean === '/terms') {
    return {
      title: 'Syarat & Ketentuan Layanan - IQRO QURAN',
      description:
        'Baca syarat dan ketentuan penggunaan layanan pembelajaran Al-Qur’an dan Iqro gratis di platform IQRO QURAN.',
      keywords: 'syarat ketentuan, terms of service iqro quran',
      path: '/terms',
    };
  }
  if (clean === '/donation' || clean === '/donation/socialbuzz') {
    return {
      title: 'Dukung Pengembangan Aplikasi - IQRO QURAN',
      description:
        'Dukung operasional dan pengembangan gratis aplikasi edukasi Al-Qur’an & Iqro digital IQRO QURAN untuk umat di seluruh dunia.',
      keywords: 'donasi iqro quran, dukung aplikasi islam, sedekah jariyah pendidikan quran',
      path: clean,
    };
  }
  if (clean === '/review') {
    return {
      title: 'Ulasan & Masukan Pengguna - IQRO QURAN',
      description:
        'Bagikan pengalaman belajar, saran fitur, serta ulasan Anda untuk membantu menyempurnakan IQRO QURAN bagi lebih banyak pembaca.',
      keywords: 'ulasan iqro quran, kritik saran, testimoni belajar iqro',
      path: '/review',
    };
  }
  if (
    clean.startsWith('/admin') ||
    clean === '/iqro-admin-users' ||
    clean === '/iqro-sign-in'
  ) {
    return {
      title: 'Administrator - IQRO QURAN',
      description: 'Panel manajemen internal administrator IQRO QURAN.',
      path: clean,
      noindex: true,
    };
  }

  return DEFAULT_SEO;
}

/**
 * Route-aware SEO updater mounted once inside BrowserRouter to guarantee every
 * page and sub-route always carries unique, accurate metadata and canonical URL.
 */
const RouteSEO: React.FC = () => {
  const { pathname } = useLocation();
  const seo = resolveRouteSeo(pathname);
  return <PageSEO {...seo} />;
};

export default RouteSEO;
