import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  HeartHandshake,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Sparkles,
  BookOpen,
  Clock,
  Server,
  ChevronDown,
  Coins,
  Heart,
  ExternalLink,
} from 'lucide-react';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { usePiAuth } from '../contexts/PiAuthContext';
import { PiAuthError } from '../services/piService';
import { triggerHaptic } from '../utils/haptics';

const PRESET_AMOUNTS = [1, 3, 5, 10];
const SOCIALBUZZ_URL = 'https://sociabuzz.com/syukrankatsiron/tribe';

type DonationTab = 'pi' | 'socialbuzz';

type PaymentUiPhase =
  | 'idle'
  | 'approving'
  | 'waiting_wallet'
  | 'completing'
  | 'completed'
  | 'cancelled'
  | 'error';

const Donation: React.FC = () => {
  const { t, isRTL } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const {
    piUser,
    isAuthenticating,
    donationHistory,
    signInWithPi,
    donateWithPi,
  } = usePiAuth();

  const resolvedTab: DonationTab =
    location.pathname === '/donation/socialbuzz' ||
    new URLSearchParams(location.search).get('tab') === 'socialbuzz'
      ? 'socialbuzz'
      : 'pi';

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const [selectedPreset, setSelectedPreset] = useState<number | null>(3);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [memo, setMemo] = useState<string>('');
  const [phase, setPhase] = useState<PaymentUiPhase>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [completedAmount, setCompletedAmount] = useState<number>(0);
  const [completedTxId, setCompletedTxId] = useState<string>('');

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

  const parsedCustom = Number(customAmount.replace(',', '.'));
  const activeAmount =
    selectedPreset !== null
      ? selectedPreset
      : Number.isFinite(parsedCustom) && parsedCustom > 0
      ? parsedCustom
      : 0;

  const isBusy =
    isAuthenticating ||
    phase === 'approving' ||
    phase === 'waiting_wallet' ||
    phase === 'completing';

  const handleSelectPreset = (amount: number) => {
    triggerHaptic('tap');
    setSelectedPreset(amount);
    setCustomAmount('');
  };

  const handleCustomChange = (value: string) => {
    setSelectedPreset(null);
    setCustomAmount(value);
  };

  const handleConnectPi = async () => {
    triggerHaptic('tap');
    setPhase('idle');
    setStatusMessage('');

    try {
      await signInWithPi();
      setPhase('idle');
      setStatusMessage('');
      triggerHaptic('success');
    } catch (err: any) {
      triggerHaptic('error');
      setPhase('error');
      const baseMsg =
        err instanceof PiAuthError
          ? t(err.translationKey)
          : err?.message || t('donationErrorGeneric' as TranslationKeys);
      const extraDetail =
        err instanceof PiAuthError &&
        err.message &&
        err.message !== err.translationKey &&
        err.message !== baseMsg
          ? ` (${err.message})`
          : '';
      setStatusMessage(`${baseMsg}${extraDetail}`);
    }
  };

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeAmount <= 0 || isBusy) return;

    triggerHaptic('tap');
    setPhase('waiting_wallet');
    setStatusMessage(t('donationWaitingWallet' as TranslationKeys));
    setCompletedTxId('');

    try {
      await donateWithPi(
        {
          amount: activeAmount,
          memo: memo.trim() || t('defaultDonationMemo' as TranslationKeys),
        },
        {
          onApproving: () => {
            setPhase('approving');
            setStatusMessage(t('donationProcessingApproval' as TranslationKeys));
          },
          onApproved: () => {
            setPhase('waiting_wallet');
            setStatusMessage(t('donationWaitingWallet' as TranslationKeys));
          },
          onCompleting: () => {
            setPhase('completing');
            setStatusMessage(t('donationProcessingCompletion' as TranslationKeys));
          },
          onCompleted: (result) => {
            triggerHaptic('success');
            setPhase('completed');
            setCompletedAmount(result.amount);
            setCompletedTxId(result.txid);
            setStatusMessage('');
            setMemo('');
          },
          onCancelled: () => {
            triggerHaptic('tap');
            setPhase('cancelled');
            setStatusMessage(t('donationCancelled' as TranslationKeys));
          },
          onError: (msg) => {
            triggerHaptic('error');
            setPhase('error');
            setStatusMessage(msg || t('donationErrorGeneric' as TranslationKeys));
          },
        }
      );
    } catch (err: any) {
      triggerHaptic('error');
      setPhase('error');
      const translatedMsg =
        err instanceof PiAuthError
          ? t(err.translationKey)
          : err?.message || t('donationErrorGeneric' as TranslationKeys);
      setStatusMessage(translatedMsg);
    }
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="max-w-3xl mx-auto space-y-6 pb-8">
      {/* Donation Channel Dropdown Selector */}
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
                {resolvedTab === 'socialbuzz' ? (
                  <Heart className="w-4 h-4 text-rose-500 shrink-0" />
                ) : (
                  <Coins className="w-4 h-4 text-amber-500 shrink-0" />
                )}
                <span className="truncate">
                  {resolvedTab === 'socialbuzz'
                    ? t('donationSubSocialBuzz' as TranslationKeys)
                    : t('donationSubPiCoin' as TranslationKeys)}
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
                  aria-selected={resolvedTab === 'pi'}
                  onClick={() => handleSelectDonationTab('pi')}
                  className={`w-full flex items-center justify-between gap-2 px-4 py-3 text-sm font-bold transition text-start min-h-[44px] ${
                    resolvedTab === 'pi'
                      ? 'bg-emerald-dark text-white'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Coins className="w-4 h-4 shrink-0" />
                    <span className="truncate">{t('donationSubPiCoin' as TranslationKeys)}</span>
                  </span>
                  {resolvedTab === 'pi' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                </button>
                <button
                  type="button"
                  role="option"
                  aria-selected={resolvedTab === 'socialbuzz'}
                  onClick={() => handleSelectDonationTab('socialbuzz')}
                  className={`w-full flex items-center justify-between gap-2 px-4 py-3 text-sm font-bold transition text-start min-h-[44px] ${
                    resolvedTab === 'socialbuzz'
                      ? 'bg-emerald-dark text-white'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Heart className="w-4 h-4 shrink-0" />
                    <span className="truncate">{t('donationSubSocialBuzz' as TranslationKeys)}</span>
                  </span>
                  {resolvedTab === 'socialbuzz' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {resolvedTab === 'socialbuzz' ? (
        <>
          {/* SocialBuzz Sub-page Banner */}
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
        </>
      ) : (
        <>
          {/* Header Banner */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#4f1d7a] via-[#6b21a8] to-emerald-dark text-white p-5 sm:p-7 shadow-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2 min-w-0">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                  <HeartHandshake className="w-4 h-4 shrink-0" />
                  <span>{t('piNetworkEcosystem' as TranslationKeys)}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold leading-tight">
                  {t('donationTitle' as TranslationKeys)}
                </h1>
                <p className="text-sm text-purple-100/90 leading-relaxed max-w-xl">
                  {t('donationSubtitle' as TranslationKeys)}
                </p>
              </div>
              <div className="shrink-0 self-start sm:self-center flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#3d1860] border border-white/25 shadow-inner">
                <span className="text-4xl sm:text-5xl font-bold text-amber-300 leading-none">
                  π
                </span>
              </div>
            </div>

            {/* Account Badge */}
            <div className="mt-5 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              {piUser ? (
                <div className="inline-flex items-center gap-2 font-medium text-emerald-100">
                  <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>
                    {t('signedInAsPi' as TranslationKeys)}:{' '}
                    <strong className="text-white">@{piUser.username}</strong>
                  </span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 text-amber-200 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{t('guestModeLabel' as TranslationKeys)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Guest prompt to link Pi Network account */}
          {!piUser && (
            <div className="bg-white dark:bg-dark-blue-card rounded-2xl p-5 sm:p-6 shadow-md border border-purple-200 dark:border-purple-800/40 space-y-4">
              <div className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/40 text-[#7030A0] dark:text-purple-300 font-bold text-xl shrink-0">
                  π
                </span>
                <div className="space-y-1 min-w-0">
                  <h2 className="text-base sm:text-lg font-bold text-gray-800 dark:text-white">
                    {t('donationRequirePiAuthTitle' as TranslationKeys)}
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                    {t('donationRequirePiAuthDesc' as TranslationKeys)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleConnectPi}
                disabled={isAuthenticating}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[#7030A0] hover:bg-[#5b2484] disabled:opacity-70 text-white font-semibold py-3 px-5 rounded-xl shadow transition min-h-[44px]"
              >
                {isAuthenticating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t('authenticatingPi' as TranslationKeys)}</span>
                  </>
                ) : (
                  <>
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-400 text-[#4a1870] font-bold text-sm">
                      π
                    </span>
                    <span>{t('donationSignInWithPiBtn' as TranslationKeys)}</span>
                  </>
                )}
              </button>
            </div>
          )}

      {/* Main Donation Form */}
      <form
        onSubmit={handleDonate}
        className="bg-white dark:bg-dark-blue-card rounded-2xl p-5 sm:p-6 shadow-md border border-gray-200/80 dark:border-gray-700 space-y-5"
      >
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
            {t('donationSelectAmount' as TranslationKeys)}
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            {PRESET_AMOUNTS.map((amt) => {
              const isSelected = selectedPreset === amt;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => handleSelectPreset(amt)}
                  className={`flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl font-bold text-base border-2 transition min-h-[48px] ${
                    isSelected
                      ? 'border-[#7030A0] bg-purple-50 text-[#7030A0] dark:bg-purple-900/30 dark:text-purple-200 dark:border-purple-400 shadow-sm'
                      : 'border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-dark-blue text-gray-700 dark:text-gray-200 hover:border-purple-300 dark:hover:border-purple-600'
                  }`}
                >
                  <span>{amt}</span>
                  <span className="text-amber-500 font-extrabold">π</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="custom-pi-amount"
              className="block text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1.5"
            >
              {t('donationCustomAmount' as TranslationKeys)}
            </label>
            <div className="relative">
              <input
                id="custom-pi-amount"
                type="number"
                step="0.01"
                min="0.01"
                inputMode="decimal"
                value={customAmount}
                onChange={(e) => handleCustomChange(e.target.value)}
                placeholder={t('donationCustomPlaceholder' as TranslationKeys)}
                className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-soft-white dark:bg-dark-blue text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#7030A0]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 font-bold text-amber-500 pointer-events-none">
                π
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="donation-memo"
              className="block text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1.5"
            >
              {t('donationMemoLabel' as TranslationKeys)}
            </label>
            <input
              id="donation-memo"
              type="text"
              maxLength={120}
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder={t('donationMemoPlaceholder' as TranslationKeys)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-soft-white dark:bg-dark-blue text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#7030A0]"
            />
          </div>
        </div>

        {/* Status Feedback */}
        {(phase === 'approving' ||
          phase === 'waiting_wallet' ||
          phase === 'completing') && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-700/50 text-sm text-purple-900 dark:text-purple-200">
            <Loader2 className="w-5 h-5 animate-spin text-[#7030A0] dark:text-purple-300 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {phase === 'completed' && (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700/50 space-y-1.5 text-emerald-900 dark:text-emerald-100">
            <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{t('donationSuccessTitle' as TranslationKeys)}</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed">
              {t('donationSuccessDesc' as TranslationKeys, {
                amount: completedAmount.toString(),
              })}
            </p>
            {completedTxId && (
              <p className="text-[11px] font-mono break-all opacity-80">
                {t('donationTxIdLabel' as TranslationKeys)}: {completedTxId}
              </p>
            )}
          </div>
        )}

        {(phase === 'error' || phase === 'cancelled') && statusMessage && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/50 text-xs sm:text-sm text-red-800 dark:text-red-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
            <span>{statusMessage}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={activeAmount <= 0 || isBusy}
          className="w-full flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#7030A0] to-emerald-dark hover:opacity-95 disabled:opacity-50 text-white font-bold py-3.5 px-5 rounded-xl shadow-md transition min-h-[50px]"
        >
          {isBusy ? (
            <Loader2 className="w-5 h-5 animate-spin shrink-0" />
          ) : (
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-400 text-[#4a1870] font-bold text-sm shrink-0">
              π
            </span>
          )}
          <span>
            {t('donationButton' as TranslationKeys)}
            {activeAmount > 0 ? ` (${activeAmount} π)` : ''}
          </span>
        </button>
      </form>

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

      {/* Local Donation History */}
      <div className="bg-white dark:bg-dark-blue-card rounded-2xl p-5 sm:p-6 shadow-sm border border-gray-200/80 dark:border-gray-700 space-y-3">
        <h2 className="text-base sm:text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
          <Clock className="w-5 h-5 text-emerald-dark dark:text-emerald-light shrink-0" />
          <span>{t('donationHistoryTitle' as TranslationKeys)}</span>
        </h2>
        {donationHistory.length === 0 ? (
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            {t('donationHistoryEmpty' as TranslationKeys)}
          </p>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-gray-700/70">
            {donationHistory.map((item) => (
              <li
                key={item.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="font-semibold text-gray-800 dark:text-white truncate">
                    {item.memo}
                  </p>
                  <p className="text-[11px] font-mono text-gray-500 dark:text-gray-400 truncate">
                    @{item.username} • {item.txid}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-bold text-[#7030A0] dark:text-purple-300">
                    {item.amount} π
                  </span>
                  <span className="text-[11px] text-gray-400">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
        </>
      )}
    </div>
  );
};

export default Donation;
