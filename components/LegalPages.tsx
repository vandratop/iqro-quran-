import React from 'react';
import { Mail } from 'lucide-react';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';

const ContactSupportFooter: React.FC = () => {
  const { t } = useTranslation();
  return (
    <div className="pt-4 mt-6 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between flex-wrap gap-3">
      <a
        href="mailto:time.to@iqroquran.online"
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold text-sm hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition no-underline"
      >
        <Mail size={16} className="shrink-0" />
        <span>{t('contactUs' as TranslationKeys)}: time.to@iqroquran.online</span>
      </a>
    </div>
  );
};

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

      <ContactSupportFooter />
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

      <ContactSupportFooter />
    </div>
  );
};
