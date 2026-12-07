import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Award,
    BookOpen,
    Play,
    ClipboardCheck,
    CheckCircle2,
    Trophy,
    Download,
} from 'lucide-react';
import { IqroLevelData } from '../../types';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { useIqroProgress } from '../../hooks/useIqroProgress';
import { useIqroScores } from '../../hooks/useIqroScores';

interface ScoringViewProps {
    levelData: IqroLevelData;
    onGoToStudyPage: (pageIndex: number) => void;
    onGoToPracticePage: (pageIndex: number) => void;
    onGoToExamPage: (pageIndex: number) => void;
}

const ScoringView: React.FC<ScoringViewProps> = ({
    levelData,
    onGoToStudyPage,
    onGoToPracticePage,
    onGoToExamPage,
}) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { progress } = useIqroProgress();
    const { getPageScore, getLevelSummary } = useIqroScores();

    const totalPages = levelData.sections.length;
    const summary = getLevelSummary(levelData.level, totalPages);

    const studyPagesDone = levelData.sections.filter((sec, pIdx) => {
        if (!sec.items.length) return false;
        const read = sec.items.filter((_, iIdx) =>
            Boolean(progress[`${levelData.level}-${pIdx}-${iIdx}`])
        ).length;
        return read >= sec.items.length;
    }).length;

    const certificateScore =
        summary.totalScoring > 0
            ? summary.totalScoring
            : totalPages > 0
              ? Math.round((studyPagesDone / totalPages) * 100)
              : 0;

    return (
        <div className="flex flex-col space-y-6 w-full max-w-4xl mx-auto min-w-0">
            {/* 1. Volume Summary Cards */}
            <div className="space-y-2">
                <h3 className="font-bold text-lg sm:text-xl text-emerald-dark dark:text-white flex items-center gap-2">
                    <Trophy size={20} className="text-amber-500 shrink-0" />
                    <span>
                        {t('scoringHeading' as TranslationKeys, { level: levelData.level })}
                    </span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {t('scoringSubtitle' as TranslationKeys)}
                </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {t('scoringStudyMetric' as TranslationKeys)}
                    </p>
                    <p className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                        {studyPagesDone} / {totalPages}
                    </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {t('scoringPracticeAvgMetric' as TranslationKeys)}
                    </p>
                    <p className="text-2xl font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
                        {summary.avgPracticeScore}%
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {summary.practicePagesScored}/{totalPages} {t('pageLabel')}
                    </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {t('scoringExamAvgMetric' as TranslationKeys)}
                    </p>
                    <p className="text-2xl font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
                        {summary.avgExamScore}%
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {summary.examPagesScored}/{totalPages} {t('pageLabel')}
                    </p>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border-2 border-emerald-400 dark:border-emerald-600 space-y-1">
                    <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                        {t('scoringTotalLabel' as TranslationKeys)}
                    </p>
                    <p className="text-3xl font-black text-emerald-900 dark:text-white tabular-nums">
                        {summary.totalScoring}%
                    </p>
                    <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        {summary.badge ? summary.badge.toUpperCase() : t('scoringInProgressTag' as TranslationKeys)}
                    </p>
                </div>
            </div>

            {/* 2. Per-Page Breakdown Table */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-white dark:bg-dark-blue-card">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                                <th className="py-3 px-3 sm:px-4 font-bold">{t('pageLabel')}</th>
                                <th className="py-3 px-3 sm:px-4 font-bold">{t('study')}</th>
                                <th className="py-3 px-3 sm:px-4 font-bold">{t('scoringPracticeCol' as TranslationKeys)}</th>
                                <th className="py-3 px-3 sm:px-4 font-bold">{t('scoringExamCol' as TranslationKeys)}</th>
                                <th className="py-3 px-3 sm:px-4 font-bold text-right">{t('scoringActionsCol' as TranslationKeys)}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {levelData.sections.map((sec, pIdx) => {
                                const secTotal = sec.items.length;
                                const secRead = sec.items.filter((_, iIdx) =>
                                    Boolean(progress[`${levelData.level}-${pIdx}-${iIdx}`])
                                ).length;
                                const secStudyDone = secTotal > 0 && secRead >= secTotal;
                                const pScore = getPageScore(levelData.level, pIdx);

                                return (
                                    <tr key={sec.title} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                                        <td className="py-2.5 px-3 sm:px-4 font-semibold text-slate-800 dark:text-slate-200">
                                            <span className="tabular-nums font-bold text-emerald-700 dark:text-emerald-300 mr-1.5">
                                                #{pIdx + 1}
                                            </span>
                                            <span>{t(sec.title as TranslationKeys)}</span>
                                        </td>
                                        <td className="py-2.5 px-3 sm:px-4 tabular-nums">
                                            <span
                                                className={`inline-flex items-center gap-1 font-bold ${
                                                    secStudyDone
                                                        ? 'text-emerald-600 dark:text-emerald-400'
                                                        : 'text-slate-600 dark:text-slate-400'
                                                }`}
                                            >
                                                {secStudyDone && <CheckCircle2 size={14} />}
                                                {secRead}/{secTotal}
                                            </span>
                                        </td>
                                        <td className="py-2.5 px-3 sm:px-4 tabular-nums font-bold text-slate-800 dark:text-slate-200">
                                            {typeof pScore?.practiceScore === 'number'
                                                ? `${pScore.practiceScore}%`
                                                : '—'}
                                        </td>
                                        <td className="py-2.5 px-3 sm:px-4 tabular-nums font-bold text-slate-800 dark:text-slate-200">
                                            {typeof pScore?.examScore === 'number'
                                                ? `${pScore.examScore}%`
                                                : '—'}
                                        </td>
                                        <td className="py-2.5 px-3 sm:px-4">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => onGoToStudyPage(pIdx)}
                                                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-slate-700 dark:text-slate-200 min-h-[34px] min-w-[34px] flex items-center justify-center"
                                                    title={t('study')}
                                                    aria-label={`${t('study')} ${t('pageLabel')} ${pIdx + 1}`}
                                                >
                                                    <BookOpen size={14} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => onGoToPracticePage(pIdx)}
                                                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-slate-700 dark:text-slate-200 min-h-[34px] min-w-[34px] flex items-center justify-center"
                                                    title={t('practice')}
                                                    aria-label={`${t('practice')} ${t('pageLabel')} ${pIdx + 1}`}
                                                >
                                                    <Play size={14} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => onGoToExamPage(pIdx)}
                                                    className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 hover:bg-emerald-200 dark:hover:bg-emerald-800 text-emerald-800 dark:text-emerald-200 min-h-[34px] min-w-[34px] flex items-center justify-center"
                                                    title={t('examTabLabel' as TranslationKeys)}
                                                    aria-label={`${t('examTabLabel' as TranslationKeys)} ${t('pageLabel')} ${pIdx + 1}`}
                                                >
                                                    <ClipboardCheck size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* 3. End-of-Volume Total Scoring & IQRO QURAN Certificate Download (Gated by All Volume Exams) */}
            {(() => {
                const allExamsDone = totalPages > 0 && summary.examPagesScored >= totalPages;
                return (
                    <div
                        className={`rounded-2xl border-2 p-5 sm:p-6 space-y-4 ${
                            allExamsDone
                                ? 'border-amber-300 dark:border-amber-700 bg-amber-50/80 dark:bg-amber-950/30'
                                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60'
                        }`}
                    >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-xs uppercase tracking-wide">
                                    <Award size={16} />
                                    <span>
                                        {t('scoringTotalLabel' as TranslationKeys)} · Iqro{' '}
                                        {levelData.level}
                                    </span>
                                </div>
                                <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tabular-nums">
                                    {certificateScore}%
                                </p>
                                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                                    {t('scoringCertDesc' as TranslationKeys)}
                                </p>
                            </div>

                            <button
                                type="button"
                                disabled={!allExamsDone}
                                onClick={() => {
                                    if (!allExamsDone) return;
                                    navigate(`/iqro/${levelData.level}/certificate/${certificateScore}`);
                                }}
                                className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-black shadow-md transition min-h-[44px] shrink-0 ${
                                    allExamsDone
                                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                        : 'bg-slate-300 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                                }`}
                            >
                                <Download size={18} />
                                <span>{t('downloadCertificate')}</span>
                            </button>
                        </div>

                        {!allExamsDone && (
                            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200 text-xs sm:text-sm font-bold space-y-1">
                                <p>{t('examCertGateBlocked' as TranslationKeys)}</p>
                                <p className="text-xs font-semibold opacity-90 tabular-nums">
                                    {t('examCertProgressSummary' as TranslationKeys, {
                                        done: summary.examPagesScored,
                                        total: totalPages,
                                    })}
                                </p>
                            </div>
                        )}
                    </div>
                );
            })()}
        </div>
    );
};

export default ScoringView;
