import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Loader2,
  LogIn,
  Languages,
  Check,
  Search,
  ChevronDown,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useTranslation, languages } from '../contexts/LanguageContext';
import { usePiAuth } from '../contexts/PiAuthContext';
import { triggerHaptic } from '../utils/haptics';
import {
  detectNativeTtsEngine,
  isAutoSpeechEnabled,
  setAutoSpeechEnabled,
  speakWithWebSpeech,
  startAutoSpeak,
  stopWebSpeech,
} from '../utils/webSpeech';

const BISMILLAH_ARABIC = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const MIC_AUTO_STORAGE_KEY = 'iqro_auto_mic_permission_v1';

type MicPermissionState = 'prompt' | 'granted' | 'denied' | 'unsupported';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const navigate = useNavigate();
  const {
    t,
    currentLanguage,
    isRTL,
    changeLanguage,
    isLoading: isTranslating,
    translationError,
  } = useTranslation();
  const { signInAsGuest, clearAuthError } = usePiAuth();

  const [isLangOpen, setIsLangOpen] = useState(false);
  const [langFilter, setLangFilter] = useState('');
  const [pendingLang, setPendingLang] = useState<string | null>(null);
  const [isSpeakingBismillah, setIsSpeakingBismillah] = useState(false);

  const [autoMicEnabled, setAutoMicEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(MIC_AUTO_STORAGE_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [micPermission, setMicPermission] = useState<MicPermissionState>('prompt');
  const [isRequestingMic, setIsRequestingMic] = useState(false);
  const [autoTtsEnabled, setAutoTtsEnabled] = useState<boolean>(() => isAutoSpeechEnabled());

  const langMenuRef = useRef<HTMLDivElement>(null);
  const currentYear = new Date().getFullYear();
  const activeEngine = useMemo(() => detectNativeTtsEngine(), []);

  useEffect(() => {
    const stopAuto = startAutoSpeak({
      text: BISMILLAH_ARABIC,
      isArabic: true,
      lang: 'ar-SA',
      rate: 0.88,
      forceEvenIfDisabled: true,
      onStart: () => setIsSpeakingBismillah(true),
      onEnd: () => setIsSpeakingBismillah(false),
    });

    return () => {
      stopAuto();
      stopWebSpeech();
    };
  }, []);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicPermission('unsupported');
      return;
    }

    let permStatus: PermissionStatus | null = null;
    const handlePermChange = () => {
      if (!permStatus) return;
      if (permStatus.state === 'granted' || permStatus.state === 'denied' || permStatus.state === 'prompt') {
        setMicPermission(permStatus.state);
      }
    };

    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'microphone' as PermissionName })
        .then((status) => {
          permStatus = status;
          handlePermChange();
          status.addEventListener?.('change', handlePermChange);
        })
        .catch(() => {
          // Some mobile browsers (iOS Safari) do not support permissions.query('microphone')
        });
    }

    return () => {
      permStatus?.removeEventListener?.('change', handlePermChange);
    };
  }, []);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
    };
    if (isLangOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isLangOpen]);

  const filteredLanguages = languages.filter(
    (lang) =>
      lang.name.toLowerCase().includes(langFilter.toLowerCase()) ||
      lang.code.toLowerCase().includes(langFilter.toLowerCase())
  );

  const handleSelectLanguage = async (langCode: string) => {
    if (isTranslating) return;
    triggerHaptic('tap');
    setPendingLang(langCode);
    await changeLanguage(langCode);
    setPendingLang(null);
    setIsLangOpen(false);
    triggerHaptic('success');
  };

  const handleToggleBismillahAudio = () => {
    triggerHaptic('tap');
    if (isSpeakingBismillah) {
      stopWebSpeech();
      setIsSpeakingBismillah(false);
      return;
    }
    void speakWithWebSpeech({
      text: BISMILLAH_ARABIC,
      isArabic: true,
      lang: 'ar-SA',
      rate: 0.88,
      onStart: () => setIsSpeakingBismillah(true),
      onEnd: () => setIsSpeakingBismillah(false),
    });
  };

  const requestMicrophonePermission = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicPermission('unsupported');
      return;
    }
    setIsRequestingMic(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      setMicPermission('granted');
      triggerHaptic('success');
    } catch (err: any) {
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setMicPermission('denied');
      }
    } finally {
      setIsRequestingMic(false);
    }
  };

  const handleToggleMicAuto = async () => {
    triggerHaptic('tap');
    const next = !autoMicEnabled;
    setAutoMicEnabled(next);
    try {
      localStorage.setItem(MIC_AUTO_STORAGE_KEY, next ? 'true' : 'false');
    } catch {
      // Ignore storage errors
    }
    if (next && micPermission !== 'granted') {
      await requestMicrophonePermission();
    }
  };

  const handleToggleTtsAuto = () => {
    triggerHaptic('tap');
    const next = !autoTtsEnabled;
    setAutoTtsEnabled(next);
    setAutoSpeechEnabled(next);
    if (!next) {
      stopWebSpeech();
      setIsSpeakingBismillah(false);
    }
  };

  const handleSignIn = () => {
    triggerHaptic('tap');
    stopWebSpeech();
    clearAuthError();
    signInAsGuest();
    onLogin();
    navigate('/');
  };

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative flex flex-col items-center justify-between min-h-screen bg-soft-white dark:bg-dark-blue px-4 pt-16 pb-6 sm:p-6"
    >
      {/* Top-Right Translate Language Dropdown */}
      <div ref={langMenuRef} className="fixed top-4 right-4 z-50">
        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            setIsLangOpen((prev) => !prev);
          }}
          aria-expanded={isLangOpen}
          aria-haspopup="listbox"
          aria-label={t('selectTranslationLanguage')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-dark-blue-card border border-gray-200 dark:border-gray-700 shadow-sm hover:bg-gray-50 dark:hover:bg-slate-800 text-emerald-dark dark:text-emerald-light text-xs font-semibold transition min-h-[40px]"
        >
          {isTranslating ? (
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          ) : (
            <Languages className="w-4 h-4 shrink-0" />
          )}
          <span className="uppercase tracking-wide">{currentLanguage}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${isLangOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {isLangOpen && (
          <div className="absolute right-0 mt-2 w-[min(18rem,calc(100vw-2rem))] bg-white dark:bg-dark-blue-card rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 p-3 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-gray-600 dark:text-gray-300 px-1">
              <span className="flex items-center gap-1.5">
                <Languages className="w-3.5 h-3.5 text-emerald-dark dark:text-emerald-light" />
                {t('language')}
              </span>
              <span className="text-[11px] font-bold text-emerald-dark dark:text-emerald-light truncate max-w-[130px]">
                {languages.find((l) => l.code === currentLanguage)?.name || currentLanguage}
              </span>
            </div>

            <div className="relative">
              <Search
                size={14}
                className={`absolute ${isRTL ? 'right-2.5' : 'left-2.5'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
              />
              <input
                type="text"
                value={langFilter}
                onChange={(e) => setLangFilter(e.target.value)}
                placeholder={t('searchLanguage')}
                aria-label={t('searchLanguage')}
                className={`w-full ${isRTL ? 'pr-8 pl-3' : 'pl-8 pr-3'} py-1.5 bg-gray-100 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 rounded-lg text-xs text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-dark`}
              />
            </div>

            <div
              role="listbox"
              aria-label={t('language')}
              className="max-h-56 overflow-y-auto space-y-1 pe-1"
            >
              {filteredLanguages.map((lang) => {
                const isSelected = currentLanguage === lang.code;
                const isTranslatingThis = isTranslating && pendingLang === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={isTranslating}
                    onClick={() => void handleSelectLanguage(lang.code)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-start transition ${
                      isSelected
                        ? 'bg-emerald-dark text-white shadow-sm'
                        : 'bg-gray-100/80 dark:bg-dark-blue text-gray-700 dark:text-gray-200 hover:bg-emerald-50 dark:hover:bg-slate-700'
                    } disabled:opacity-60`}
                  >
                    <span className="truncate">{lang.name}</span>
                    {isTranslatingThis ? (
                      <Loader2 size={14} className="animate-spin shrink-0" />
                    ) : isSelected ? (
                      <Check size={14} className="shrink-0" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {isTranslating && (
              <p className="text-[11px] text-emerald-dark dark:text-emerald-light animate-pulse px-1">
                {t('translating')}...
              </p>
            )}
            {translationError && !isTranslating && (
              <p className="text-[11px] text-red-600 dark:text-red-400 px-1">
                {translationError}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Main Login Card */}
      <div className="w-full max-w-sm text-center my-auto py-6">
        <div className="flex flex-col items-center justify-center gap-2 mb-4">
          <p
            dir="rtl"
            className="font-arabic text-2xl sm:text-3xl text-emerald-dark dark:text-emerald-light leading-relaxed"
          >
            {BISMILLAH_ARABIC}
          </p>
          <button
            type="button"
            onClick={handleToggleBismillahAudio}
            aria-label={isSpeakingBismillah ? t('stopBtn') : t('audio')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition min-h-[36px] ${
              isSpeakingBismillah
                ? 'bg-emerald-dark text-white border-emerald-dark animate-pulse'
                : 'bg-white dark:bg-dark-blue-card text-emerald-dark dark:text-emerald-light border-emerald-dark/20 dark:border-emerald-light/25 hover:bg-emerald-50 dark:hover:bg-slate-800'
            }`}
          >
            {isSpeakingBismillah ? (
              <VolumeX className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{isSpeakingBismillah ? t('stopBtn') : t('audio')}</span>
          </button>
        </div>

        <div className="flex items-center justify-center gap-3 mb-6">
          <img
            src="/assets/aistudio/IQRO_Quran_logo_1848fd23.jpg"
            alt="IQRO Quran Logo"
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover shadow-md border-2 border-emerald-dark/20 dark:border-emerald-light/30 shrink-0"
          />
          <h1 className="text-3xl sm:text-4xl font-bold text-emerald-dark dark:text-emerald-light">
            IQRO Quran
          </h1>
        </div>

        <div className="bg-white dark:bg-dark-blue-card p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700/60">
          <button
            type="button"
            onClick={handleSignIn}
            className="w-full flex items-center justify-center gap-2 bg-emerald-dark text-white font-semibold py-3.5 px-4 rounded-xl hover:bg-opacity-90 shadow-md transition min-h-[48px]"
          >
            <LogIn className="w-5 h-5 shrink-0" />
            <span>{t('loginSignInButton')}</span>
          </button>
        </div>

        <p className="mt-6 text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
          {t('loginAgreementPrefix')}{' '}
          <Link to="/terms" className="text-emerald-dark dark:text-emerald-light hover:underline">
            {t('termsOfService')}
          </Link>{' '}
          {t('loginAgreementAnd')}{' '}
          <Link to="/privacy" className="text-emerald-dark dark:text-emerald-light hover:underline">
            {t('privacyPolicy')}
          </Link>
          {t('loginAgreementSuffix') && ` ${t('loginAgreementSuffix')}`}
        </p>

        <p className="mt-4 text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          {t('loginTranslateHint')}
        </p>

        {/* Device Permissions (Microphone Auto & TTS Auto) placed below translate hint */}
        <div className="mt-4 space-y-2.5 text-start">
          {/* 1. Microphone Permission (Auto Option) */}
          <div className="bg-white dark:bg-dark-blue-card border border-gray-200 dark:border-gray-700/80 rounded-xl p-3 shadow-sm flex items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => void requestMicrophonePermission()}
              disabled={isRequestingMic}
              className="flex items-start gap-2.5 min-w-0 flex-1 text-start"
              aria-label={t('loginMicPermissionTitle')}
            >
              <div
                className={`p-2 rounded-lg shrink-0 ${
                  micPermission === 'granted'
                    ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                    : micPermission === 'denied'
                    ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                    : 'bg-emerald-50 dark:bg-slate-800 text-emerald-dark dark:text-emerald-light'
                }`}
              >
                {isRequestingMic ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : micPermission === 'denied' ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-100 leading-tight">
                    {t('loginMicPermissionTitle')}
                  </span>
                  {micPermission === 'granted' && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                      {t('loginPermissionGranted')}
                    </span>
                  )}
                  {micPermission === 'denied' && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-red-600 dark:text-red-400">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {t('loginPermissionDenied')}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-snug mt-0.5">
                  {t('loginMicPermissionDesc')}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => void handleToggleMicAuto()}
              aria-pressed={autoMicEnabled}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition shrink-0 min-h-[34px] ${
                autoMicEnabled
                  ? 'bg-emerald-dark text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <span>
                {t('loginPermissionAuto')}: {autoMicEnabled ? t('onLabel') : t('offLabel')}
              </span>
            </button>
          </div>

          {/* 2. TTS Auto for Device Icon Permission (Auto Option) */}
          <div className="bg-white dark:bg-dark-blue-card border border-gray-200 dark:border-gray-700/80 rounded-xl p-3 shadow-sm flex items-center justify-between gap-2.5">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <div
                className={`p-2 rounded-lg shrink-0 ${
                  autoTtsEnabled
                    ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                {autoTtsEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-100 leading-tight">
                    {t('loginTtsPermissionTitle')}
                  </span>
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-dark/10 dark:bg-emerald-light/15 text-emerald-dark dark:text-emerald-light">
                    {activeEngine.label}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-snug mt-0.5">
                  {t('loginTtsPermissionDesc')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggleTtsAuto}
              aria-pressed={autoTtsEnabled}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition shrink-0 min-h-[34px] ${
                autoTtsEnabled
                  ? 'bg-gold-dark text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <span>
                {t('loginPermissionAuto')}: {autoTtsEnabled ? t('onLabel') : t('offLabel')}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer with Highlight & Blink-Blink Animation */}
      <footer className="w-full text-center pt-4 pb-2">
        <div className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-gradient-to-r from-amber-300/35 via-emerald-300/30 to-amber-300/35 dark:from-amber-400/20 dark:via-emerald-500/20 dark:to-amber-400/20 border border-gold-dark/50 dark:border-gold-light/50 animate-highlight-blink">
          <span className="text-xs sm:text-sm font-bold tracking-wide text-emerald-dark dark:text-gold-light">
            Develop by Te_eR Inovative @{currentYear}
          </span>
        </div>
      </footer>
    </div>
  );
};

export default Login;