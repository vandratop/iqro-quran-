import React, { useState } from 'react';
import {
    ChevronDown,
    HelpCircle,
    BookOpen,
    Info,
    Bookmark,
    Mic,
    ClipboardCheck,
    Award,
    Volume2,
    HardDrive,
    Lock,
} from 'lucide-react';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';

const HowToGuide: React.FC = () => {
    const { t } = useTranslation();
    const [sampleTipOpen, setSampleTipOpen] = useState(true);

    return (
        <details className="group bg-white dark:bg-dark-blue-card rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300 min-w-0">
            <summary className="font-bold text-base sm:text-lg cursor-pointer list-none flex justify-between items-center gap-2 text-emerald-dark dark:text-white p-4 sm:p-5 hover:bg-gray-50 dark:hover:bg-dark-blue transition-colors min-w-0">
                <span className="flex items-center gap-2.5 sm:gap-3 min-w-0 break-words">
                    <HelpCircle className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span className="min-w-0 break-words">{t('howToTitle' as TranslationKeys)}</span>
                </span>
                <ChevronDown className="text-gray-400 group-open:rotate-180 transition-transform shrink-0" />
            </summary>

            <div className="px-4 sm:px-6 pb-6 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-6 text-slate-700 dark:text-slate-200">
                <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                    {t('howToSubtitle' as TranslationKeys)}
                </p>

                {/* Step 1 & Step 2 Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Study Sub-page Guide */}
                    <section className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
                        <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300">
                                <BookOpen size={18} />
                            </div>
                            <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                                {t('howToStudyHeading' as TranslationKeys)}
                            </h3>
                        </div>
                        <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                            <li className="flex items-start gap-2">
                                <Volume2 size={15} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                                <span>{t('howToStudyStep1' as TranslationKeys)}</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <Info size={15} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                                <span>{t('howToStudyStep2' as TranslationKeys)}</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <Bookmark size={15} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                                <span>{t('howToStudyStep3' as TranslationKeys)}</span>
                            </li>
                        </ul>
                    </section>

                    {/* Practice & My Recitation (AI) Guide */}
                    <section className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
                        <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300">
                                <Mic size={18} />
                            </div>
                            <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                                {t('howToPracticeHeading' as TranslationKeys)}
                            </h3>
                        </div>
                        <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                            <li className="flex items-start gap-2">
                                <Lock size={15} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                                <span>{t('howToPracticeStep1' as TranslationKeys)}</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <Mic size={15} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                                <span>{t('howToPracticeStep2' as TranslationKeys)}</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <HardDrive size={15} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                                <span>{t('howToPracticeStep3' as TranslationKeys)}</span>
                            </li>
                        </ul>
                    </section>
                </div>

                {/* Annotated UI Visual Guide: Tooltip Icon, Bookmark Icon, Recording Button & Study Layout Screenshot */}
                <div className="p-4 sm:p-5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 space-y-4">
                    <h4 className="font-bold text-sm sm:text-base text-emerald-900 dark:text-emerald-200">
                        {t('howToVisualGuideTitle' as TranslationKeys)}
                    </h4>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
                        {/* Callout 1: Reading Guide Tooltip & Bookmark Preview */}
                        <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3">
                            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                {t('howToIconTooltipCaption' as TranslationKeys)}
                            </p>
                            <div className="relative bg-emerald-50 dark:bg-emerald-950/60 border-2 border-emerald-400 dark:border-emerald-600 rounded-xl p-4 text-center">
                                <button
                                    type="button"
                                    onClick={() => setSampleTipOpen((prev) => !prev)}
                                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-emerald-600 text-white shadow-sm flex items-center justify-center"
                                    aria-label={t('showPronunciationTip' as TranslationKeys)}
                                >
                                    <Info size={14} />
                                </button>
                                <span className="font-arabic text-4xl text-slate-900 dark:text-white leading-[1.9]" dir="rtl">
                                    إِبِلِ
                                </span>
                                <span
                                    className="absolute bottom-2 right-2 p-1 text-amber-500"
                                    aria-hidden="true"
                                >
                                    <Bookmark size={14} fill="currentColor" />
                                </span>
                            </div>
                            {sampleTipOpen && (
                                <div className="p-2.5 rounded-lg bg-slate-900 text-white text-[11px] leading-relaxed">
                                    <span className="font-bold text-emerald-300 block mb-0.5">
                                        {t('tipTitle' as TranslationKeys)}:
                                    </span>
                                    {t('howToSampleTooltipBody' as TranslationKeys)}
                                </div>
                            )}
                        </div>

                        {/* Callout 2: Recitation Recording Button Preview */}
                        <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3">
                            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                {t('howToIconRecordCaption' as TranslationKeys)}
                            </p>
                            <div className="flex flex-col items-center justify-center gap-2.5 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                                    <Mic size={15} />
                                    <span>{t('checkMyRecitationAI' as TranslationKeys)}</span>
                                </div>
                                <div
                                    className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 border-2 border-emerald-400 dark:border-emerald-600 flex items-center justify-center shadow-sm"
                                    aria-hidden="true"
                                >
                                    <Mic size={22} />
                                </div>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center px-3">
                                    {t('howToRecordFolderHint' as TranslationKeys)}
                                </p>
                            </div>
                        </div>

                        {/* Callout 3: Authentic Iqro Study Page Screenshot Reference */}
                        <figure className="bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-2">
                            <div className="relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 h-44">
                                <img
                                    src="/assets/aistudio/Iqro_3_-Belajar-Hal_1_57b90670.jpg"
                                    alt={t('howToStudyScreenAlt' as TranslationKeys)}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover object-top"
                                />
                            </div>
                            <figcaption className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                                {t('howToStudyScreenCaption' as TranslationKeys)}
                            </figcaption>
                        </figure>
                    </div>
                </div>

                {/* Step 3: Exam, Scoring, Tajwid & Bookmarks */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <section className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5">
                        <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300">
                                <ClipboardCheck size={18} />
                            </div>
                            <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                                {t('howToExamHeading' as TranslationKeys)}
                            </h3>
                        </div>
                        <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                            {t('howToExamDesc' as TranslationKeys)}
                        </p>
                    </section>

                    <section className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5">
                        <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300">
                                <Award size={18} />
                            </div>
                            <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                                {t('howToScoringHeading' as TranslationKeys)}
                            </h3>
                        </div>
                        <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                            {t('howToScoringDesc' as TranslationKeys)}
                        </p>
                    </section>
                </div>

                {/* Detailed Recording & Exam Process Rules */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Recording Process Guidelines */}
                    <section className="p-4 sm:p-5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/60 space-y-3">
                        <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300">
                                <Mic size={18} />
                            </div>
                            <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                                {t('howToRecordProcessHeading' as TranslationKeys)}
                            </h3>
                        </div>
                        <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200 list-disc pl-5">
                            <li>{t('tipsRecordingStep1' as TranslationKeys)}</li>
                            <li>{t('tipsRecordingStep2' as TranslationKeys)}</li>
                            <li>{t('tipsRecordingStep3' as TranslationKeys)}</li>
                            <li>{t('tipsRecordingStep4' as TranslationKeys)}</li>
                            <li>{t('tipsRecordingStep5' as TranslationKeys)}</li>
                        </ul>
                    </section>

                    {/* Exam Process Rules */}
                    <section className="p-4 sm:p-5 rounded-xl bg-amber-50/50 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/60 space-y-3">
                        <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300">
                                <Lock size={18} />
                            </div>
                            <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                                {t('howToExamRulesHeading' as TranslationKeys)}
                            </h3>
                        </div>
                        <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200 list-disc pl-5">
                            <li>{t('howToExamRule1' as TranslationKeys)}</li>
                            <li>{t('howToExamRule2' as TranslationKeys)}</li>
                            <li>{t('howToExamRule3' as TranslationKeys)}</li>
                            <li>{t('howToExamRule4' as TranslationKeys)}</li>
                        </ul>
                    </section>
                </div>
            </div>
        </details>
    );
};

export default HowToGuide;
