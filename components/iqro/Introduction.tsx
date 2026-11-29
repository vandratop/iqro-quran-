import React from 'react';
import { ChevronDown, BookOpen } from 'lucide-react';
import { useTranslation } from '../../contexts/LanguageContext';

const Introduction: React.FC = () => {
    const { t } = useTranslation();

    return (
        <details className="group bg-white dark:bg-dark-blue-card rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300 min-w-0">
            <summary className="font-bold text-base sm:text-lg cursor-pointer list-none flex justify-between items-center gap-2 text-emerald-dark dark:text-white p-4 sm:p-5 hover:bg-gray-50 dark:hover:bg-dark-blue transition-colors min-w-0">
                <span className="flex items-center gap-2.5 sm:gap-3 min-w-0 break-words">
                    <BookOpen className="shrink-0" />
                    <span className="min-w-0 break-words">{t('introTitle')}</span>
                </span>
                <ChevronDown className="text-gray-400 group-open:rotate-180 transition-transform shrink-0" />
            </summary>
            <div className="px-5 pb-5 border-t border-gray-200 dark:border-gray-700 prose prose-sm dark:prose-invert max-w-none">
                <p>{t('introP1')}</p>
                <p>{t('introP2')}</p>
                <p>{t('introP3')}</p>
                
                <h4>{t('introMethodsHeading')}</h4>
                <p>{t('introMethodsIntro')}</p>
                <ol>
                    <li>{t('introMethod1')}</li>
                    <li>{t('introMethod2')}</li>
                    <li>{t('introMethod3')}</li>
                    <li>{t('introMethod4')}</li>
                    <li>{t('introMethod5')}</li>
                </ol>

                <h4>{t('introIqroMethodHeading')}</h4>
                <p>{t('introIqroMethodDesc')}</p>
                
                <h4>{t('introGuideHeading')}</h4>
                <p>{t('introGuideIntro')}</p>

                <h5>{t('introWhyPopularHeading')}</h5>
                <p>{t('introWhyPopularDesc')}</p>

                <h5>{t('introFeaturesHeading')}</h5>
                <ol>
                    <li>{t('introFeature1')}</li>
                    <li>{t('introFeature2')}</li>
                    <li>{t('introFeature3')}</li>
                    <li>{t('introFeature4')}</li>
                </ol>

                <h4>{t('introLevelsHeading')}</h4>
                
                <h5>{t('introLevel1Title')}</h5>
                <p>{t('introLevel1Desc')}</p>
                
                <h5>{t('introLevel2Title')}</h5>
                <p>{t('introLevel2Desc')}</p>

                <h5>{t('introLevel3Title')}</h5>
                <p>{t('introLevel3Desc')}</p>

                <h5>{t('introLevel4Title')}</h5>
                <p>{t('introLevel4Desc')}</p>

                <h5>{t('introLevel5Title')}</h5>
                <p>{t('introLevel5Desc')}</p>

                <h5>{t('introLevel6Title')}</h5>
                <p>{t('introLevel6Desc')}</p>
                
                <h4>{t('introTipsHeading')}</h4>
                <ul>
                    <li>{t('introTip1')}</li>
                    <li>{t('introTip2')}</li>
                    <li>{t('introTip3')}</li>
                    <li>{t('introTip4')}</li>
                </ul>
            </div>
        </details>
    );
};

export default Introduction;