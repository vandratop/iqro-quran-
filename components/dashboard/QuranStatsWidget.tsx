import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { fetchAllSurahs } from '../../services/quranService';
import { LoadingSpinner } from '../ui/Feedback';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';

const COLORS = ['#036666', '#D4AF37'];

const QuranStatsWidget: React.FC = () => {
  const [stats, setStats] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();

  useEffect(() => {
    let active = true;
    const getStats = async () => {
      try {
        setLoading(true);
        const surahs = await fetchAllSurahs();
        if (!active) return;
        const makkiyah = surahs.filter((s) => s.revelationType === 'Meccan').length;
        const madaniyah = surahs.filter((s) => s.revelationType === 'Medinan').length;
        setStats([
          { name: t('makkiyah' as TranslationKeys), value: makkiyah },
          { name: t('madaniyah' as TranslationKeys), value: madaniyah },
        ]);
      } catch (error) {
        console.error('Failed to fetch surah stats', error);
      } finally {
        if (active) setLoading(false);
      }
    };
    void getStats();
    return () => {
      active = false;
    };
  }, [t]);

  return (
    <section className="bg-white dark:bg-dark-blue-card p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 min-w-0">
      <h2 className="text-lg sm:text-xl font-bold mb-4 text-emerald-dark dark:text-white">
        {t('quranStats' as TranslationKeys)}
      </h2>
      {loading ? (
        <div className="h-56 sm:h-64 flex items-center justify-center">
          <LoadingSpinner />
        </div>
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
                  {stats.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip wrapperStyle={{ zIndex: 10 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="text-center md:text-start">
            <h3 className="text-lg font-semibold">{t('surahType' as TranslationKeys)}</h3>
            <p className="text-gray-600 dark:text-gray-300">
              {t('totalSurahs' as TranslationKeys)} 114 {t('surahSuffix' as TranslationKeys)}
            </p>
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <div className="w-4 h-4 rounded-full bg-[#036666]" />
                <span>
                  {t('makkiyah' as TranslationKeys)}:{' '}
                  {stats.find((s) => s.name === t('makkiyah' as TranslationKeys))?.value}{' '}
                  {t('surahSuffix' as TranslationKeys)}
                </span>
              </div>
              <div className="flex items-center justify-center md:justify-start gap-2">
                <div className="w-4 h-4 rounded-full bg-[#D4AF37]" />
                <span>
                  {t('madaniyah' as TranslationKeys)}:{' '}
                  {stats.find((s) => s.name === t('madaniyah' as TranslationKeys))?.value}{' '}
                  {t('surahSuffix' as TranslationKeys)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default QuranStatsWidget;
