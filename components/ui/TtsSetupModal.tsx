import React, { useEffect, useState } from 'react';
import { ExternalLink, Info, VolumeX, X, Smartphone, Globe } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import {
  detectOsAndBrowserTtsInfo,
  TTS_UNAVAILABLE_EVENT,
  TtsRecommendationInfo,
  TtsUnavailableDetail,
} from '../../utils/webSpeech';

const TtsSetupModal: React.FC = () => {
  const { theme } = useTheme();
  const { t, isRTL } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [detail, setDetail] = useState<TtsUnavailableDetail | null>(null);
  const [recInfo, setRecInfo] = useState<TtsRecommendationInfo>(() =>
    detectOsAndBrowserTtsInfo()
  );

  useEffect(() => {
    const handleUnavailable = (event: Event) => {
      const customEvent = event as CustomEvent<TtsUnavailableDetail>;
      setDetail(customEvent.detail || { reason: 'no-voices', lang: 'en-US', isArabic: false });
      setRecInfo(detectOsAndBrowserTtsInfo());
      setIsOpen(true);
    };

    window.addEventListener(TTS_UNAVAILABLE_EVENT, handleUnavailable);
    return () => window.removeEventListener(TTS_UNAVAILABLE_EVENT, handleUnavailable);
  }, []);

  if (!isOpen) return null;

  const isPrimaryOs = recInfo.primaryProviderType === 'os';
  const primaryLabel = isPrimaryOs
    ? t('ttsSetupPrimaryOsBtn' as TranslationKeys, { os: recInfo.osLabel })
    : t('ttsSetupPrimaryBrowserBtn' as TranslationKeys, { browser: recInfo.browserLabel });

  const hasSeparateSecondary = recInfo.osUrl !== recInfo.browserUrl;
  const secondaryUrl = isPrimaryOs ? recInfo.browserUrl : recInfo.osUrl;
  const secondaryLabel = isPrimaryOs
    ? t('ttsSetupSecondaryBrowserBtn' as TranslationKeys, { browser: recInfo.browserLabel })
    : t('ttsSetupSecondaryOsBtn' as TranslationKeys, { os: recInfo.osLabel });

  const guidanceText =
    recInfo.os === 'android'
      ? t('ttsSetupAndroidSteps' as TranslationKeys)
      : recInfo.os === 'ios'
      ? t('ttsSetupIosSteps' as TranslationKeys)
      : t('ttsSetupDesktopSteps' as TranslationKeys);

  return (
    <div
      className={`${theme === 'dark' ? 'dark' : ''} fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in`}
      dir={isRTL ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tts-setup-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-amber-50/70 dark:bg-amber-950/25">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
              <VolumeX className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3
                id="tts-setup-modal-title"
                className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug"
              >
                {t('ttsSetupTitle' as TranslationKeys)}
              </h3>
              {detail?.lang && (
                <p className="text-xs text-amber-700 dark:text-amber-300 font-medium mt-0.5">
                  {recInfo.osLabel} · {recInfo.browserLabel}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            aria-label={t('ttsSetupCloseBtn' as TranslationKeys)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {t('ttsSetupDesc' as TranslationKeys)}
          </p>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-3.5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Smartphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{t('ttsSetupDetectedLabel' as TranslationKeys)}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
              <span>{recInfo.osLabel}</span>
              <span className="text-slate-400">•</span>
              <span className="inline-flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                {recInfo.browserLabel}
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 p-3.5 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-emerald-700 dark:text-emerald-300 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-emerald-900 dark:text-emerald-100 leading-relaxed">
              {guidanceText}
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2.5 pt-1">
            <a
              href={recInfo.primaryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-emerald-dark hover:bg-emerald-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <span>{primaryLabel}</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>

            {hasSeparateSecondary && (
              <a
                href={secondaryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-700 transition-colors"
              >
                <span>{secondaryLabel}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            )}

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-full min-h-[44px] px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-sm transition-colors"
            >
              {t('ttsSetupCloseBtn' as TranslationKeys)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TtsSetupModal;
