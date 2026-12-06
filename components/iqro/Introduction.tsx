import React from 'react';
import { ChevronDown, BookOpen, CheckCircle2, Compass } from 'lucide-react';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';

const Introduction: React.FC = () => {
    const { t } = useTranslation();

    const pillars: TranslationKeys[] = [
        'introMethod1',
        'introMethod2',
        'introMethod3',
        'introMethod4',
        'introMethod5',
    ];

    const features: TranslationKeys[] = [
        'introFeature1',
        'introFeature2',
        'introFeature3',
        'introFeature4',
    ];

    const levels: Array<{ num: number; titleKey: TranslationKeys; descKey: TranslationKeys }> = [
        { num: 1, titleKey: 'introLevel1Title', descKey: 'introLevel1Desc' },
        { num: 2, titleKey: 'introLevel2Title', descKey: 'introLevel2Desc' },
        { num: 3, titleKey: 'introLevel3Title', descKey: 'introLevel3Desc' },
        { num: 4, titleKey: 'introLevel4Title', descKey: 'introLevel4Desc' },
        { num: 5, titleKey: 'introLevel5Title', descKey: 'introLevel5Desc' },
        { num: 6, titleKey: 'introLevel6Title', descKey: 'introLevel6Desc' },
    ];

    const tips: TranslationKeys[] = [
        'introTip1',
        'introTip2',
        'introTip3',
        'introTip4',
    ];

    return (
        <details className="group bg-white dark:bg-dark-blue-card rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300 min-w-0">
            <summary className="font-bold text-base sm:text-lg cursor-pointer list-none flex justify-between items-center gap-2 text-emerald-dark dark:text-white p-4 sm:p-5 hover:bg-gray-50 dark:hover:bg-dark-blue transition-colors min-w-0">
                <span className="flex items-center gap-2.5 sm:gap-3 min-w-0 break-words">
                    <BookOpen className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span className="min-w-0 break-words">{t('introTitle')}</span>
                </span>
                <ChevronDown className="text-gray-400 group-open:rotate-180 transition-transform shrink-0" />
            </summary>

            <div className="px-4 sm:px-6 pb-6 pt-5 border-t border-gray-200 dark:border-gray-700 space-y-6 text-slate-700 dark:text-slate-200">
                {/* Opening Overview */}
                <div className="space-y-3 max-w-4xl">
                    <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-200">
                        {t('introP1')}
                    </p>
                    <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                        {t('introP2')}
                    </p>
                    <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                        {t('introP3')}
                    </p>
                </div>

                {/* Five Core Pillars + Why Iqro */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <section className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
                        <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                            {t('introMethodsHeading')}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {t('introMethodsIntro')}
                        </p>
                        <ol className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                            {pillars.map((key, idx) => (
                                <li key={key} className="flex items-start gap-2.5 leading-relaxed">
                                    <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300 tabular-nums shrink-0 mt-0.5">
                                        0{idx + 1}.
                                    </span>
                                    <span>{t(key)}</span>
                                </li>
                            ))}
                        </ol>
                    </section>

                    <div className="space-y-4">
                        <section className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                            <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                                {t('introIqroMethodHeading')}
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                                {t('introIqroMethodDesc')}
                            </p>
                        </section>

                        <section className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                            <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                                {t('introWhyPopularHeading')}
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                                {t('introWhyPopularDesc')}
                            </p>
                        </section>
                    </div>
                </div>

                {/* Key Features */}
                <section className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div>
                        <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                            {t('introFeaturesHeading')}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                            {t('introGuideIntro')}
                        </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {features.map((key) => (
                            <div
                                key={key}
                                className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm leading-relaxed"
                            >
                                <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                                <span>{t(key)}</span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Study Roadmap: Iqro 1 to Iqro 6 */}
                <section className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                        <Compass size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                            {t('introLevelsHeading')}
                        </h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {levels.map((lvl) => (
                            <div
                                key={lvl.num}
                                className="p-4 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 space-y-1.5"
                            >
                                <h4 className="font-bold text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-snug">
                                    {t(lvl.titleKey)}
                                </h4>
                                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                    {t(lvl.descKey)}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Tips for Learning Quickly */}
                <section className="p-4 sm:p-5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-3">
                    <h3 className="font-bold text-sm sm:text-base text-amber-900 dark:text-amber-200">
                        {t('introTipsHeading')}
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                        {tips.map((key, idx) => (
                            <li key={key} className="flex items-start gap-2 leading-relaxed">
                                <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-400 tabular-nums shrink-0 mt-0.5">
                                    {idx + 1}.
                                </span>
                                <span>{t(key)}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </details>
    );
};

export default Introduction;