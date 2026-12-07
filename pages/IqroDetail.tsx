import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import IqroModule from '../components/IqroModule';
import { iqroData } from '../data/iqroData';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { ArrowLeft, Award, Hourglass } from 'lucide-react';
import { useIqroProgress } from '../hooks/useIqroProgress';
import { useIqroScores } from '../hooks/useIqroScores';
import { IqroLevelData } from '../types';

const IqroDetail: React.FC = () => {
    const { levelNumber } = useParams<{ levelNumber: string }>();
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { calculateLevelCompletion } = useIqroProgress();
    const { getLevelSummary } = useIqroScores();

    const levelId = parseInt(levelNumber || '1');
    const levelData: IqroLevelData | undefined = iqroData.find(l => l.level === levelId) as IqroLevelData;

    if (!levelData) {
        return (
            <div className="text-center p-8">
                <h2 className="text-2xl font-bold text-red-500">{t('iqroLevelNotFound' as TranslationKeys)}</h2>
                <button onClick={() => navigate('/iqro')} className="mt-4 px-4 py-2 bg-emerald-dark text-white rounded-lg">
                  {t('backToIqroMenu' as TranslationKeys)}
                </button>
            </div>
        );
    }

    const levelCompletion = calculateLevelCompletion(levelData.level, levelData.sections);
    const isLevelCompleted = levelCompletion.percentage === 100;
    const scoreSummary = getLevelSummary(levelData.level, levelData.sections.length);
    const certScore =
        scoreSummary.totalScoring > 0
            ? scoreSummary.totalScoring
            : Math.round(levelCompletion.percentage);

    if (levelData.sections.length === 0) {
      return (
        <div className="w-full min-w-0 max-w-5xl mx-auto flex flex-col items-center justify-center min-h-[60vh] p-5 sm:p-8 text-center bg-white dark:bg-dark-blue-card rounded-2xl shadow-md border border-gray-200 dark:border-gray-700">
          <Hourglass size={56} className="text-amber-500 mb-5 sm:mb-6 animate-pulse" />
          <h2 className="text-2xl sm:text-3xl font-bold text-amber-dark dark:text-amber-light mb-3 break-words">
            {t(`iqro${levelData.level}Title` as TranslationKeys)}
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 mb-6 leading-relaxed max-w-md break-words">
            {t(`iqro${levelData.level}Description` as TranslationKeys)}
          </p>
          <button 
            onClick={() => navigate('/iqro')} 
            className="flex items-center gap-2 px-5 sm:px-6 py-3 bg-emerald-dark text-white rounded-xl font-bold shadow-md hover:bg-opacity-90 transition transform hover:scale-105 active:scale-95 min-h-[44px]"
            aria-label={t('backToIqroMenu' as TranslationKeys)}
          >
            <ArrowLeft size={20} /> {t('backToIqroMenu' as TranslationKeys)}
          </button>
        </div>
      );
    }

    return (
        <div className="w-full min-w-0 max-w-5xl mx-auto space-y-4">
            <button onClick={() => navigate('/iqro')} className="flex items-center gap-2 mb-3 sm:mb-4 font-semibold text-emerald-dark dark:text-emerald-light hover:underline min-h-[44px]">
                <ArrowLeft size={20} /> {t('backToIqroMenu' as TranslationKeys)}
            </button>
            <IqroModule t={t} levelData={levelData} />

            {(() => {
                const totalPages = levelData.sections.length;
                const allExamsDone = totalPages > 0 && scoreSummary.examPagesScored >= totalPages;
                return (
                    <div className="mt-6 p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-center space-y-3">
                        {isLevelCompleted && (
                            <p className="text-base sm:text-lg font-bold text-emerald-dark dark:text-white">
                                {t('levelCompletedMessage' as TranslationKeys)}
                            </p>
                        )}
                        <div className="flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                            <span>{t('scoringTotalLabel' as TranslationKeys)}: {certScore}%</span>
                            <span aria-hidden="true">·</span>
                            <span>{t('scoringPracticeCol' as TranslationKeys)}: {scoreSummary.avgPracticeScore}%</span>
                            <span aria-hidden="true">·</span>
                            <span>{t('scoringExamCol' as TranslationKeys)}: {scoreSummary.avgExamScore}%</span>
                        </div>
                        {!allExamsDone && (
                            <div className="max-w-xl mx-auto p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-300 dark:border-red-700 text-xs sm:text-sm font-bold text-red-800 dark:text-red-200 space-y-1">
                                <p>{t('examCertGateBlocked' as TranslationKeys)}</p>
                                <p className="text-xs font-semibold tabular-nums">
                                    {t('examCertProgressSummary' as TranslationKeys, {
                                        done: scoreSummary.examPagesScored,
                                        total: totalPages,
                                    })}
                                </p>
                            </div>
                        )}
                        <button
                            type="button"
                            disabled={!allExamsDone}
                            onClick={() => {
                                if (!allExamsDone) return;
                                navigate(`/iqro/${levelData.level}/certificate/${certScore}`);
                            }}
                            className={`px-6 py-3 rounded-xl font-bold inline-flex items-center justify-center gap-2.5 mx-auto transition min-h-[44px] ${
                                allExamsDone
                                    ? 'bg-gold-dark text-white hover:bg-gold-light'
                                    : 'bg-slate-300 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                            }`}
                            aria-label={t('viewCertificate' as TranslationKeys)}
                        >
                            <Award size={20} /> {t('viewCertificate' as TranslationKeys)}
                        </button>
                    </div>
                );
            })()}
        </div>
    );
};

export default IqroDetail;