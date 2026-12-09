import React, { useState, useMemo } from 'react';
import {
    BookOpen,
    Play,
    Award,
    ClipboardCheck,
    BarChart3,
    Lock,
} from 'lucide-react';
import StudyView from './iqro/StudyView';
import PracticeView from './iqro/PracticeView';
import ExamView from './iqro/ExamView';
import ScoringView from './iqro/ScoringView';
import TajwidView from './iqro/TajwidView';
import { IqroLevelData } from '../types';
import { useIqroProgress } from '../hooks/useIqroProgress';
import { useIqroScores } from '../hooks/useIqroScores';

type ViewMode = 'study' | 'practice' | 'exam' | 'scoring' | 'tajwid';

interface IqroModuleProps {
    t: any;
    levelData: IqroLevelData;
}

const IqroModule: React.FC<IqroModuleProps> = ({ t, levelData }) => {
    const [viewMode, setViewMode] = useState<ViewMode>('study');
    const [requestedStudyPage, setRequestedStudyPage] = useState<{
        pageIndex: number;
        nonce: number;
    } | null>(null);
    const [requestedPracticePage, setRequestedPracticePage] = useState<{
        pageIndex: number;
        nonce: number;
    } | null>(null);
    const [requestedExamPage, setRequestedExamPage] = useState(0);

    const { progress } = useIqroProgress();
    const { getPageScore } = useIqroScores();

    const hasAnyUnlockedExam = useMemo(() => {
        if (!levelData?.sections) return false;
        return levelData.sections.some((sec, pIdx) => {
            const total = sec.items.length;
            if (total === 0) return false;
            const pScore = getPageScore(levelData.level, pIdx);
            if (pScore?.examLocked || typeof pScore?.examScore === 'number') {
                return true;
            }
            const readCount = sec.items.filter((_, iIdx) =>
                Boolean(progress[`${levelData.level}-${pIdx}-${iIdx}`])
            ).length;
            const studyDone = readCount >= total;
            const practiceDone = (pScore?.practicePracticedCount ?? 0) >= total;
            return studyDone && practiceDone;
        });
    }, [levelData, progress, getPageScore]);

    if (!levelData) {
        return <div>{t('loading')}</div>;
    }

    const handleGoToStudyPage = (pageIndex: number) => {
        setRequestedStudyPage({ pageIndex, nonce: Date.now() });
        setViewMode('study');
    };

    const handleGoToPracticePage = (pageIndex: number) => {
        setRequestedPracticePage({ pageIndex, nonce: Date.now() });
        setViewMode('practice');
    };

    const handleGoToExamPage = (pageIndex: number) => {
        setRequestedExamPage(pageIndex);
        setViewMode('exam');
    };

    return (
        <div className="w-full min-w-0 bg-white dark:bg-dark-blue-card p-3.5 sm:p-6 rounded-2xl shadow-md">
            {/* Mode Tabs: Study | Practice | Exam | Scoring | Tajwid (Bookmarks embedded in Tajwid) */}
            <div className="grid grid-cols-2 sm:flex sm:justify-center sm:flex-wrap gap-2 mb-5 sm:mb-6">
                <button
                    type="button"
                    onClick={() => setViewMode('study')}
                    className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 min-h-[44px] whitespace-nowrap transition-colors ${
                        viewMode === 'study'
                            ? 'bg-emerald-dark text-white'
                            : 'bg-gray-100 dark:bg-dark-blue text-slate-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-800'
                    }`}
                >
                    <BookOpen size={16} className="shrink-0" />
                    <span className="truncate">{t('study')}</span>
                </button>

                <button
                    type="button"
                    onClick={() => setViewMode('practice')}
                    className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 min-h-[44px] whitespace-nowrap transition-colors ${
                        viewMode === 'practice'
                            ? 'bg-emerald-dark text-white'
                            : 'bg-gray-100 dark:bg-dark-blue text-slate-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-800'
                    }`}
                >
                    <Play size={16} className="shrink-0" />
                    <span className="truncate">{t('practice')}</span>
                </button>

                <button
                    type="button"
                    onClick={() => setViewMode('exam')}
                    className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 min-h-[44px] whitespace-nowrap transition-colors ${
                        viewMode === 'exam'
                            ? 'bg-emerald-dark text-white'
                            : 'bg-gray-100 dark:bg-dark-blue text-slate-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-800'
                    }`}
                >
                    {!hasAnyUnlockedExam ? (
                        <Lock size={15} className="shrink-0 text-amber-500" />
                    ) : (
                        <ClipboardCheck size={16} className="shrink-0" />
                    )}
                    <span className="truncate">{t('examTabLabel')}</span>
                </button>

                <button
                    type="button"
                    onClick={() => setViewMode('scoring')}
                    className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 min-h-[44px] whitespace-nowrap transition-colors ${
                        viewMode === 'scoring'
                            ? 'bg-emerald-dark text-white'
                            : 'bg-gray-100 dark:bg-dark-blue text-slate-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-800'
                    }`}
                >
                    <BarChart3 size={16} className="shrink-0" />
                    <span className="truncate">{t('scoringTabLabel')}</span>
                </button>

                <button
                    type="button"
                    onClick={() => setViewMode('tajwid')}
                    className={`col-span-2 sm:col-span-1 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 min-h-[44px] whitespace-nowrap transition-colors ${
                        viewMode === 'tajwid'
                            ? 'bg-emerald-dark text-white'
                            : 'bg-gray-100 dark:bg-dark-blue text-slate-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-800'
                    }`}
                >
                    <Award size={16} className="shrink-0" />
                    <span className="truncate">{t('tajwid')}</span>
                </button>
            </div>

            {viewMode === 'study' && (
                <StudyView levelData={levelData} requestedPage={requestedStudyPage} />
            )}
            {viewMode === 'practice' && (
                <PracticeView
                    levelData={levelData}
                    requestedPage={requestedPracticePage}
                    onGoToStudyPage={handleGoToStudyPage}
                    onGoToExamPage={handleGoToExamPage}
                />
            )}
            {viewMode === 'exam' && (
                <ExamView
                    levelData={levelData}
                    initialPageIndex={requestedExamPage}
                    onGoToScoring={() => setViewMode('scoring')}
                    onGoToStudyPage={handleGoToStudyPage}
                    onGoToPracticePage={handleGoToPracticePage}
                />
            )}
            {viewMode === 'scoring' && (
                <ScoringView
                    levelData={levelData}
                    onGoToStudyPage={handleGoToStudyPage}
                    onGoToPracticePage={handleGoToPracticePage}
                    onGoToExamPage={handleGoToExamPage}
                />
            )}
            {viewMode === 'tajwid' && (
                <TajwidView onNavigateToStudy={() => setViewMode('study')} />
            )}
        </div>
    );
};

export default IqroModule;