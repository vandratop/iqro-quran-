import React from 'react';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';

export const PrivacyPolicyContent: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="prose dark:prose-invert max-w-none space-y-5 text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
      <p>{t('privacyIntro' as TranslationKeys)}</p>

      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
        {t('privacyGoogleAccountTitle' as TranslationKeys)}
      </h3>
      <p>{t('privacyGoogleAccountDesc' as TranslationKeys)}</p>

      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
        {t('privacySecurityTitle' as TranslationKeys)}
      </h3>
      <p>{t('privacySecurityDesc' as TranslationKeys)}</p>

      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
        {t('privacyRecordingTitle' as TranslationKeys)}
      </h3>
      <p>{t('privacyRecordingDesc' as TranslationKeys)}</p>

      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
        {t('privacyStatsTitle' as TranslationKeys)}
      </h3>
      <p>{t('privacyStatsDesc' as TranslationKeys)}</p>

      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
        {t('privacyCloudStorageTitle' as TranslationKeys)}
      </h3>
      <p>{t('privacyCloudStorageDesc' as TranslationKeys)}</p>

      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
        {t('privacyGoogleWorkspaceTitle' as TranslationKeys)}
      </h3>
      <p>{t('privacyGoogleWorkspaceDesc' as TranslationKeys)}</p>
    </div>
  );
};

export const TermsOfServiceContent: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="prose dark:prose-invert max-w-none space-y-5 text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
      <p>{t('termsIntro' as TranslationKeys)}</p>

      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
        {t('termsPurposeTitle' as TranslationKeys)}
      </h3>
      <p>{t('termsPurposeDesc' as TranslationKeys)}</p>

      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
        {t('termsCopyrightTitle' as TranslationKeys)}
      </h3>
      <p>{t('termsCopyrightDesc' as TranslationKeys)}</p>

      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
        {t('termsDatabaseSourceTitle' as TranslationKeys)}
      </h3>
      <p>{t('termsDatabaseSourceDesc' as TranslationKeys)}</p>

      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
        {t('termsAgeUsageTitle' as TranslationKeys)}
      </h3>
      <p>{t('termsAgeUsageDesc' as TranslationKeys)}</p>

      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
        {t('termsLearningResponsibilityTitle' as TranslationKeys)}
      </h3>
      <p>{t('termsLearningResponsibilityDesc' as TranslationKeys)}</p>

      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
        {t('termsAiRecitationTitle' as TranslationKeys)}
      </h3>
      <p>{t('termsAiRecitationDesc' as TranslationKeys)}</p>

      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
        {t('termsSystemUpdatesTitle' as TranslationKeys)}
      </h3>
      <p>{t('termsSystemUpdatesDesc' as TranslationKeys)}</p>
    </div>
  );
};
