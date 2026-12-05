

import React, { useState, useRef, useEffect } from 'react';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext'; // NEW: Import TranslationKeys
import { Play, Pause } from 'lucide-react';
import { safePlayMedia } from '../../utils/mediaPlayback';

const audioSources = {
    ar: 'https://github.com/klik2x/iqro-quran/raw/8379677b273ba7cef7ab86232d51af3b3effac4a/assets/Satu_Huruf_yang_Dibaca_dari_Al-Qur%E2%80%99an_Sudah_Diganjar_Pahala_AR.wav',
    id: 'https://github.com/klik2x/iqro-quran/raw/8379677b273ba7cef7ab86232d51af3b3effac4a/assets/Satu_Huruf_yang_Dibaca_dari_Al-Qur%E2%80%99an_Sudah_Diganjar_Pahala_ID.wav',
};

const HadithCard: React.FC = () => {
    const { t } = useTranslation();
    const [playing, setPlaying] = useState<'ar' | 'id' | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const handlePlay = (lang: 'ar' | 'id') => {
        if (playing === lang) {
            audioRef.current?.pause();
            setPlaying(null);
        } else {
            audioRef.current?.pause();
            const newAudio = new Audio(audioSources[lang]);
            audioRef.current = newAudio;
            setPlaying(lang);
            newAudio.onended = () => setPlaying(null);
            newAudio.onerror = () => setPlaying(null);
            void safePlayMedia(newAudio, () => setPlaying(null));
        }
    };
    
    // Cleanup audio on component unmount
    useEffect(() => {
        return () => {
            audioRef.current?.pause();
        };
    }, []);

    return (
        <div className="bg-white dark:bg-dark-blue-card p-6 rounded-2xl shadow-md relative">
            <button
                onClick={() => handlePlay('ar')}
                aria-label={t('playHadithArabicAudio' as TranslationKeys)}
                className="absolute top-4 right-4 p-2 bg-white/30 dark:bg-black/30 rounded-full hover:bg-white/50 dark:hover:bg-black/50 transition"
            >
                {playing === 'ar' ? <Pause size={20} /> : <Play size={20} />}
            </button>
            <button
                onClick={() => handlePlay('id')}
                aria-label={t('playHadithTranslationAudio' as TranslationKeys)}
                className="absolute bottom-4 left-4 p-2 bg-white/30 dark:bg-black/30 rounded-full hover:bg-white/50 dark:hover:bg-black/50 transition"
            >
                {playing === 'id' ? <Pause size={20} /> : <Play size={20} />}
            </button>
            
            <div className="space-y-4 text-gray-700 dark:text-gray-300">
                <h2 className="text-xl font-bold text-emerald-dark dark:text-white">{t('hadithInfo' as TranslationKeys)}</h2>
                <p className="text-center font-semibold">{t('hadithCardTitle' as TranslationKeys)}</p>
                <p className="font-arabic text-2xl text-right leading-loose" dir="rtl">
                    وَعَنِ ابْنِ مَسْعُوْدٍ رَضِيَ اللهُ عَنْهُ قَالَ : قَالَ رَسُوْلُ اللهِ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ “مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللهِ فَلَهُ حَسَنَةٌ وَالحَسَنَةُ بِعَشْرِ أَمْثَالِهَا , لاَ أَقُوْلُ الم حَرْفٌ وَلَكِنْ أَلِفٌ حَرْفٌ وَلاَ مٌ حَرْفٌ وَمِيْمٌ حَرْفٌ”
                </p>
                <p className="italic text-sm">
                    {t('hadithCardTranslation' as TranslationKeys)}
                </p>
                <p className="text-xs text-right text-gray-500 dark:text-gray-400">
                    {t('hadithCardSource' as TranslationKeys)}
                </p>
            </div>
        </div>
    );
};

export default HadithCard;