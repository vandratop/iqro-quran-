import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { iqroData } from '../data/iqroData';
import { useIqroProgress } from '../hooks/useIqroProgress';
import Introduction from '../components/iqro/Introduction';
import HowToGuide from '../components/iqro/HowToGuide';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { Trash2, AlertTriangle, X, ArrowRight, BookOpen, Box } from 'lucide-react';

const Iqro: React.FC = () => {
    const { calculateLevelCompletion, resetProgress } = useIqroProgress();
    const { t } = useTranslation();
    const [showResetModal, setShowResetModal] = useState(false);

    const handleConfirmReset = () => {
        resetProgress();
        setShowResetModal(false);
    };

    return (
        <div className="w-full min-w-0 max-w-5xl mx-auto space-y-5 sm:space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-bold text-emerald-dark dark:text-white min-w-0 break-words">
                    {t('iqroDigitalTitle' as TranslationKeys)}
                </h1>
                <button
                    type="button"
                    onClick={() => setShowResetModal(true)}
                    className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-red-600 bg-red-100 dark:bg-red-900/30 px-3 py-2 rounded-lg hover:bg-red-200 dark:hover:bg-red-900 transition min-h-[44px] shrink-0"
                    aria-label={t('resetProgress' as TranslationKeys)}
                >
                    <Trash2 size={16} />
                    <span>{t('reset' as TranslationKeys)}</span>
                </button>
            </div>

            <Introduction />

            <HowToGuide />

            <Link
                to="/iqro/hijaiyah"
                className="group flex items-center justify-between gap-4 p-4 sm:p-5 bg-gradient-to-r from-emerald-dark to-[#0d9488] text-white rounded-2xl shadow-md border border-emerald-500/40 hover:shadow-lg transition-all sm:hover:scale-[1.01] min-w-0"
            >
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                        <span dir="rtl" lang="ar" className="font-arabic text-2xl sm:text-3xl font-bold text-amber-200">
                            ا ب
                        </span>
                    </div>
                    <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                            <BookOpen size={15} className="text-amber-300 shrink-0" />
                            <h2 className="font-extrabold text-base sm:text-lg text-white truncate">
                                {t('hijaiyahCardTitle' as TranslationKeys)}
                            </h2>
                        </div>
                        <p className="text-xs sm:text-sm text-emerald-50/90 leading-snug line-clamp-2">
                            {t('hijaiyahCardDesc' as TranslationKeys)}
                        </p>
                    </div>
                </div>
                <div className="w-9 h-9 rounded-full bg-white/15 group-hover:bg-white/25 flex items-center justify-center shrink-0 transition">
                    <ArrowRight size={18} className="text-white" />
                </div>
            </Link>

            <Link
                to="/iqro/makhraj-3d"
                className="group flex items-center justify-between gap-4 p-4 sm:p-5 bg-gradient-to-r from-slate-900 to-emerald-950 text-white rounded-2xl shadow-md border border-emerald-500/40 hover:shadow-lg transition-all sm:hover:scale-[1.01] min-w-0"
            >
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center shrink-0">
                        <Box size={26} className="text-emerald-300" />
                    </div>
                    <div className="min-w-0 space-y-1">
                        <h2 className="font-extrabold text-base sm:text-lg text-white truncate">
                            {t('makhrajModTitle' as TranslationKeys)}
                        </h2>
                        <p className="text-xs sm:text-sm text-emerald-50/85 leading-snug line-clamp-2">
                            {t('dashboardMenuMakhraj3dDesc' as TranslationKeys)}
                        </p>
                    </div>
                </div>
                <div className="w-9 h-9 rounded-full bg-white/15 group-hover:bg-white/25 flex items-center justify-center shrink-0 transition">
                    <ArrowRight size={18} className="text-white" />
                </div>
            </Link>

            <div className="space-y-3">
                {iqroData.map(level => {
                    const completion = calculateLevelCompletion(level.level, level.sections);
                    const levelTitle = t(`iqro${level.level}Title` as TranslationKeys) || level.title;
                    const levelDescription = t(`iqro${level.level}Description` as TranslationKeys) || level.description;
                    return (
                        <Link
                            to={`/iqro/${level.level}`}
                            key={level.level}
                            className="flex items-center gap-3 sm:gap-4 p-3.5 sm:p-4 bg-white dark:bg-dark-blue-card rounded-xl shadow-md border border-gray-200 dark:border-gray-700 hover:border-emerald-dark dark:hover:border-emerald-light transition-all sm:hover:scale-[1.01] min-h-[92px] sm:min-h-[100px] min-w-0 overflow-hidden"
                        >
                            <img src={level.cover} alt={levelTitle} className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg object-cover shrink-0" />
                            <div className="flex-1 min-w-0">
                                <h2 className="font-bold text-base sm:text-lg text-emerald-dark dark:text-white truncate">{levelTitle}</h2>
                                <p className="text-xs text-gray-500 dark:text-gray-400 clamp-2 break-words">{levelDescription}</p>
                                <div className="flex items-center gap-2 mt-2">
                                    <div className="flex-1 min-w-0 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                                        <div
                                            className="bg-emerald-dark dark:bg-emerald-light h-1.5 rounded-full"
                                            style={{ width: `${completion.percentage}%` }}
                                        ></div>
                                    </div>
                                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 shrink-0 tabular-nums">
                                        {completion.completedItems}/{completion.totalItems}
                                    </span>
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>

            {showResetModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65"
                    onClick={() => setShowResetModal(false)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="iqro-reset-modal-title"
                        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border-2 border-red-200 dark:border-red-800 p-5 sm:p-6 space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <div className="p-2 rounded-xl bg-red-100 dark:bg-red-950/70 text-red-600 dark:text-red-400">
                                    <AlertTriangle size={22} />
                                </div>
                                <h4 id="iqro-reset-modal-title" className="font-black text-base sm:text-lg text-slate-900 dark:text-white">
                                    {t('resetProgress' as TranslationKeys)}
                                </h4>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowResetModal(false)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                                aria-label={t('close')}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-700 text-red-700 dark:text-red-300">
                            <AlertTriangle size={18} className="shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
                            <p className="text-xs sm:text-sm font-bold leading-snug">
                                {t('iqroResetWarningMessage' as TranslationKeys)}
                            </p>
                        </div>

                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {t('areYouSureReset' as TranslationKeys)}
                        </p>

                        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-1">
                            <button
                                type="button"
                                onClick={() => setShowResetModal(false)}
                                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition min-h-[44px]"
                            >
                                {t('iqroResetModalCancel' as TranslationKeys)}
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmReset}
                                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black bg-red-600 hover:bg-red-700 text-white shadow-md transition min-h-[44px]"
                            >
                                <Trash2 size={15} />
                                <span>{t('iqroResetModalConfirm' as TranslationKeys)}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Iqro;