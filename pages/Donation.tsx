import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HeartHandshake,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Server,
  ChevronDown,
  Heart,
  ExternalLink,
} from 'lucide-react';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { triggerHaptic } from '../utils/haptics';

const SOCIALBUZZ_URL = 'https://sociabuzz.com/syukrankatsiron/tribe';

type DonationTab = 'socialbuzz';

const Donation: React.FC = () => {
  const { t, isRTL } = useTranslation();
  const navigate = useNavigate();

  const resolvedTab: DonationTab = 'socialbuzz';
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSelectDonationTab = (tab: DonationTab) => {
    triggerHaptic('tap');
    setIsDropdownOpen(false);
    navigate(`/donation?tab=${tab}`);
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="max-w-3xl mx-auto space-y-6 pb-8">
      {/* Donation Channel Dropdown Selector (Pi Network temporarily hidden from screen) */}
      <div
        ref={dropdownRef}
        className="relative bg-white dark:bg-dark-blue-card rounded-2xl p-4 sm:p-5 shadow-md border border-gray-200/80 dark:border-gray-700"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-dark dark:text-emerald-light">
              {t('donationChannelMenuLabel' as TranslationKeys)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t('donationChannelMenuHint' as TranslationKeys)}
            </p>
          </div>

          <div className="relative w-full sm:w-64 shrink-0">
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              aria-expanded={isDropdownOpen}
              aria-haspopup="listbox"
              className="w-full flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-slate-50 dark:bg-dark-blue border-2 border-emerald-dark/25 dark:border-emerald-light/30 text-sm font-bold text-slate-900 dark:text-white hover:border-emerald-dark transition min-h-[46px]"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Heart className="w-4 h-4 text-rose-500 shrink-0" />
                <span className="truncate">
                  {t('donationSubSocialBuzz' as TranslationKeys)}
                </span>
              </span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                  isDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isDropdownOpen && (
              <div
                role="listbox"
                aria-label={t('donationChannelMenuLabel' as TranslationKeys)}
                className="absolute left-0 right-0 mt-2 bg-white dark:bg-dark-blue-card rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 z-30"
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={resolvedTab === 'socialbuzz'}
                  onClick={() => handleSelectDonationTab('socialbuzz')}
                  className="w-full flex items-center justify-between gap-2 px-4 py-3 text-sm font-bold transition text-start min-h-[44px] bg-emerald-dark text-white"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Heart className="w-4 h-4 shrink-0" />
                    <span className="truncate">{t('donationSubSocialBuzz' as TranslationKeys)}</span>
                  </span>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SocialBuzz Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-dark via-[#045252] to-slate-900 text-white p-5 sm:p-7 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <Heart className="w-4 h-4 shrink-0" />
              <span>{t('donationSubSocialBuzz' as TranslationKeys)}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold leading-tight">
              {t('donationSocialBuzzTitle' as TranslationKeys)}
            </h1>
            <p className="text-sm text-emerald-100/90 leading-relaxed max-w-xl">
              {t('donationSocialBuzzSubtitle' as TranslationKeys)}
            </p>
          </div>
          <div className="shrink-0 self-start sm:self-center flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#024d4d] border border-emerald-400/30 shadow-inner">
            <HeartHandshake className="w-9 h-9 text-amber-300" />
          </div>
        </div>
      </div>

      {/* SocialBuzz Donation Action Card */}
      <div className="bg-white dark:bg-dark-blue-card rounded-2xl p-5 sm:p-7 shadow-md border border-gray-200/80 dark:border-gray-700 space-y-5">
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {t('donationSocialBuzzCardTitle' as TranslationKeys)}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {t('donationSocialBuzzCardDesc' as TranslationKeys)}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-blue border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-600 dark:text-slate-300 break-all font-mono">
          {SOCIALBUZZ_URL}
        </div>

        <a
          href={SOCIALBUZZ_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => triggerHaptic('tap')}
          className="w-full flex items-center justify-center gap-2.5 bg-gradient-to-r from-emerald-dark to-[#0d9488] hover:opacity-95 text-white font-bold py-3.5 px-5 rounded-xl shadow-md transition min-h-[50px]"
        >
          <Heart className="w-5 h-5 text-amber-300 shrink-0" />
          <span>{t('donationSocialBuzzBtn' as TranslationKeys)}</span>
          <ExternalLink className="w-4 h-4 shrink-0" />
        </a>
      </div>

      {/* Impact Cards */}
      <div className="bg-white dark:bg-dark-blue-card rounded-2xl p-5 sm:p-6 shadow-sm border border-gray-200/80 dark:border-gray-700 space-y-4">
        <h2 className="text-base sm:text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-gold-dark shrink-0" />
          <span>{t('donationImpactTitle' as TranslationKeys)}</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-soft-white dark:bg-dark-blue border border-gray-100 dark:border-gray-700/60 space-y-1.5">
            <Server className="w-5 h-5 text-emerald-dark dark:text-emerald-light" />
            <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
              {t('donationImpact1' as TranslationKeys)}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-soft-white dark:bg-dark-blue border border-gray-100 dark:border-gray-700/60 space-y-1.5">
            <BookOpen className="w-5 h-5 text-emerald-dark dark:text-emerald-light" />
            <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
              {t('donationImpact2' as TranslationKeys)}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-soft-white dark:bg-dark-blue border border-gray-100 dark:border-gray-700/60 space-y-1.5">
            <HeartHandshake className="w-5 h-5 text-emerald-dark dark:text-emerald-light" />
            <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
              {t('donationImpact3' as TranslationKeys)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Donation;
