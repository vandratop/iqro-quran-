import React from 'react';
import DoaModule from '../components/DoaModule';
import PageSEO from '../components/PageSEO';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext'; // NEW: Import TranslationKeys

const DoaPage: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 px-4">
      <PageSEO
        title="Kumpulan Doa Harian Arab, Latin & Terjemahan - IQRO QURAN"
        description="Kumpulan doa harian mustajab, doa perlindungan, dan dzikir lengkap dengan teks Arab, transliterasi Latin, terjemahan, serta audio."
        keywords="doa harian, kumpulan doa islam, doa sehari hari, dzikir, doa arab latin, iqro quran"
        path="/doa"
      />
      <DoaModule />
    </div>
  );
};

export default DoaPage;