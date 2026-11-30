
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import LiveTvMurotal from '../components/LiveTvMurotal';
import { fetchAllSurahs, fetchSurah } from '../services/quranService';
import { LoadingSpinner, ErrorMessage } from '../components/ui/Feedback'; // Import ErrorMessage
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { Play, Pause, Loader2 } from 'lucide-react';
import MediaCarousel from '../components/ui/MediaCarousel';
import HadithCard from '../components/ui/HadithCard';
import PopupDisplay from '../components/ui/PopupDisplay';
import ReflectionOfTheDay from '../components/dashboard/ReflectionOfTheDay';
import LearningProgressWidget from '../components/dashboard/LearningProgressWidget';
import DailyQuranQuiz from '../components/dashboard/DailyQuranQuiz';
import ReadingStreakTracker from '../components/dashboard/ReadingStreakTracker';
import DailyGoalWidget from '../components/dashboard/DailyGoalWidget';
import DailyDuaWidget from '../components/dashboard/DailyDuaWidget';
import DailyDuaToast from '../components/dashboard/DailyDuaToast';
import SyncStatusWidget from '../components/dashboard/SyncStatusWidget';
import { Surah, Ayah } from '../types';
import {
  getQuranEditionForLanguage,
  needsDynamicMeaningTranslation,
  translateQuranMeaning,
} from '../utils/quranTranslations';

const COLORS = ['#036666', '#D4AF37']; // Emerald and Gold

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();

  useEffect(() => {
    const getStats = async () => {
      try {
        setLoading(true);
        const surahs = await fetchAllSurahs();
        const makkiyah = surahs.filter(s => s.revelationType === 'Meccan').length;
        const madaniyah = surahs.filter(s => s.revelationType === 'Medinan').length;
        setStats([
          { name: t('makkiyah' as TranslationKeys), value: makkiyah },
          { name: t('madaniyah' as TranslationKeys), value: madaniyah },
        ]);
      } catch (error) {
        console.error("Failed to fetch surah stats", error);
        // Do not set global error here, as it's handled locally for AyahOfTheDay.
        // Dashboard stats error could be handled separately if needed for full page.
      } finally {
        setLoading(false);
      }
    };
    getStats();
  }, [t]);

  return (
    <div className="space-y-6 sm:space-y-8 w-full min-w-0 max-w-6xl mx-auto">
      <div className="text-center px-2">
        <p className="font-arabic text-2xl sm:text-3xl md:text-4xl text-emerald-dark dark:text-emerald-light leading-relaxed break-words">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>
      </div>

      <AyahOfTheDay />

      <SyncStatusWidget />

      <DailyGoalWidget />

      <ReflectionOfTheDay />

      <DailyDuaWidget />

      <LearningProgressWidget />

      <ReadingStreakTracker />

      <DailyQuranQuiz />

      <div className="bg-white dark:bg-dark-blue-card p-4 sm:p-6 rounded-2xl shadow-md overflow-hidden min-w-0">
        <h2 className="text-lg sm:text-xl font-bold mb-4 text-emerald-dark dark:text-white">{t('quranStats' as TranslationKeys)}</h2>
        {loading ? (
          <div className="h-56 sm:h-64 flex items-center justify-center"><LoadingSpinner /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center min-w-0">
            <div className="h-56 sm:h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {stats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip wrapperStyle={{ zIndex: 10 }}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="text-center md:text-left">
              <h3 className="text-lg font-semibold">{t('surahType' as TranslationKeys)}</h3>
              <p className="text-gray-600 dark:text-gray-300">{t('totalSurahs' as TranslationKeys)} 114 {t('surahSuffix' as TranslationKeys)}</p>
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-center md:justify-start space-x-2">
                  <div className="w-4 h-4 rounded-full bg-[#036666]"></div>
                  <span>{t('makkiyah' as TranslationKeys)}: {stats.find(s => s.name === t('makkiyah' as TranslationKeys))?.value} {t('surahSuffix' as TranslationKeys)}</span>
                </div>
                <div className="flex items-center justify-center md:justify-start space-x-2">
                  <div className="w-4 h-4 rounded-full bg-[#D4AF37]"></div>
                  <span>{t('madaniyah' as TranslationKeys)}: {stats.find(s => s.name === t('madaniyah' as TranslationKeys))?.value} {t('surahSuffix' as TranslationKeys)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <MediaCarousel />
      <HadithCard />
      <PopupDisplay />

      {/* NEW: Live TV Murotal Section */}
      <LiveTvMurotal t={t} />

      <DailyDuaToast />
    </div>
  );
};

interface DailyAyah {
    ayah: Ayah;
    surah: Surah;
}

const AyahOfTheDay: React.FC = () => {
    const { t, currentLanguage } = useTranslation();
    const [dailyAyah, setDailyAyah] = useState<DailyAyah | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null); // NEW: Error state
    const [audio, setAudio] = useState<HTMLAudioElement | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);

    useEffect(() => {
        let cancelled = false;
        const getDailyAyah = async () => {
            try {
                setLoading(true);
                setError(null); // Clear previous errors
                const date = new Date();
                const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
                
                const surahs = await fetchAllSurahs();
                const surahIndex = (dayOfYear + date.getFullYear()) % surahs.length;
                const selectedSurahInfo = surahs[surahIndex];
                
                const edition = getQuranEditionForLanguage(currentLanguage);
                const surahData = await fetchSurah(selectedSurahInfo.number, edition);
                const ayahIndex = (dayOfYear) % surahData.ayahs.length;
                const selectedAyah = { ...surahData.ayahs[ayahIndex] };

                if (needsDynamicMeaningTranslation(currentLanguage)) {
                    selectedAyah.translation = await translateQuranMeaning(
                        `daily_${selectedSurahInfo.number}_${selectedAyah.numberInSurah}`,
                        selectedAyah.translation,
                        currentLanguage
                    );
                }

                if (!cancelled) {
                    setDailyAyah({ ayah: selectedAyah, surah: surahData });
                }

            } catch (err: any) {
                console.error("Failed to fetch Ayah of the Day:", err);
                if (!cancelled) {
                    setError(err.message || t('failedToLoadDailyAyah' as TranslationKeys));
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void getDailyAyah();
        return () => {
            cancelled = true;
        };
    }, [currentLanguage, t]);

    const playAudio = () => {
        if (!dailyAyah) return;

        if (audio && isPlaying) {
            audio.pause();
        } else if (audio && !isPlaying) {
             audio.play().catch(console.error);
        } else {
            const newAudio = new Audio(dailyAyah.ayah.audio);
            setAudio(newAudio);
            newAudio.play().catch(console.error);
            newAudio.onplay = () => setIsPlaying(true);
            newAudio.onpause = () => setIsPlaying(false);
            newAudio.onended = () => setIsPlaying(false);
        }
    };
    
    useEffect(() => {
        return () => audio?.pause();
    }, [audio]);

    return (
        <div className="bg-gradient-to-br from-emerald-dark to-emerald-light dark:from-emerald-dark dark:to-gray-800 text-white p-4 sm:p-5 md:p-6 rounded-2xl shadow-lg relative min-h-[200px] overflow-hidden min-w-0">
            <div className="flex justify-between items-start gap-3">
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-bold mb-2">{t('ayahOfTheDay' as TranslationKeys)}</h2>
              </div>
              <button onClick={playAudio} className="p-2 rounded-full bg-white/20 hover:bg-white/40 transition min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center" disabled={!dailyAyah || loading || !!error}
              aria-label={isPlaying ? t('pause' as TranslationKeys) : t('play' as TranslationKeys)}>
                {isPlaying ? <Pause size={20} /> : <Play size={20} />}
              </button>
            </div>
            {loading ? (
                <div className="flex justify-center items-center h-32">
                    <Loader2 className="animate-spin" />
                </div>
            ) : dailyAyah ? (
                <>
                    <p className="font-arabic text-xl sm:text-2xl text-right my-3 sm:my-4 leading-[2.1] break-words">
                        {dailyAyah.ayah.text}
                    </p>
                    <p className="text-xs sm:text-sm leading-relaxed break-words">
                        "{dailyAyah.ayah.translation}"
                    </p>
                    <p className="text-xs text-emerald-light/80 dark:text-gray-400 mt-1.5">
                        (QS. {dailyAyah.surah.englishName}: {dailyAyah.ayah.numberInSurah})
                    </p>
                    <div className="mt-4 text-right">
                        <Link to={`/surah/${dailyAyah.surah.number}`} className="bg-white/30 hover:bg-white/50 text-white font-bold py-2 px-4 rounded-full transition text-xs sm:text-sm min-h-[40px] sm:min-h-[44px] inline-flex items-center">
                            {t('readSurah' as TranslationKeys)}
                        </Link>
                    </div>
                </>
            ) : error ? ( // NEW: Display error message
                <ErrorMessage message={`${t('failedToLoadDailyAyah' as TranslationKeys)}: ${error}`} />
            ) : ( 
                <p>{t('failedToLoadDailyAyah' as TranslationKeys)}</p>
            )}
        </div>
    );
}

export default Dashboard;
