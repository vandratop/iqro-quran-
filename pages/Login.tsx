import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Loader2,
  AlertCircle,
  CheckCircle2,
  UserCheck,
  Languages,
  Check,
  Search,
  ChevronDown,
  ExternalLink,
} from 'lucide-react';
import { useTranslation, languages, TranslationKeys } from '../contexts/LanguageContext';
import { usePiAuth } from '../contexts/PiAuthContext';
import {
  isPiBrowserOrSandbox,
  PI_APP_PINET_URL,
  PI_REGISTER_URL,
  PiAuthError,
  redirectToPiBrowserApp,
} from '../services/piService';
import { triggerHaptic } from '../utils/haptics';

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
  const {
    signInWithPi,
    signInAsGuest,
    isAuthenticating,
    authErrorKey,
    clearAuthError,
  } = usePiAuth();

  const [localErrorKey, setLocalErrorKey] = useState<TranslationKeys | null>(null);
  const [successUsername, setSuccessUsername] = useState<string | null>(null);
  const [isRedirectingPi, setIsRedirectingPi] = useState(false);

  const [isLangOpen, setIsLangOpen] = useState(false);
  const [langFilter, setLangFilter] = useState('');
  const [pendingLang, setPendingLang] = useState<string | null>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);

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

  const handlePiLogin = async () => {
    triggerHaptic('tap');
    setLocalErrorKey(null);
    setSuccessUsername(null);
    clearAuthError();

    // If opened outside Pi Browser / Pi Sandbox, route user to Pi Browser Sign-In gateway -> IQRO Quran PiNet URL
    if (!isPiBrowserOrSandbox()) {
      setIsRedirectingPi(true);
      redirectToPiBrowserApp();
      return;
    }

    try {
      const user = await signInWithPi();
      triggerHaptic('success');
      setSuccessUsername(user.username);
      window.setTimeout(() => {
        onLogin();
        navigate('/');
      }, 850);
    } catch (err) {
      triggerHaptic('error');
      if (!(err instanceof PiAuthError)) {
        setLocalErrorKey('piErrGeneric');
      }
    }
  };

  const handleGuestLogin = () => {
    triggerHaptic('tap');
    clearAuthError();
    setLocalErrorKey(null);
    setSuccessUsername(null);
    setIsRedirectingPi(false);
    signInAsGuest();
    onLogin();
    navigate('/');
  };

  const activeErrorKey = authErrorKey || localErrorKey;

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative flex flex-col items-center justify-center min-h-screen bg-soft-white dark:bg-dark-blue px-4 py-16 sm:p-6"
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
          <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-dark-blue-card rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 p-3 space-y-2.5">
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
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
              <input
                type="text"
                value={langFilter}
                onChange={(e) => setLangFilter(e.target.value)}
                placeholder={t('searchLanguage')}
                aria-label={t('searchLanguage')}
                className="w-full pl-8 pr-3 py-1.5 bg-gray-100 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 rounded-lg text-xs text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-dark"
              />
            </div>

            <div
              role="listbox"
              aria-label={t('language')}
              className="max-h-56 overflow-y-auto space-y-1 pr-1"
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
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-left transition ${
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
      <div className="w-full max-w-sm text-center">
        <div className="flex items-center justify-center gap-3 mb-3">
          <img
            src="/assets/aistudio/IQRO_Quran_logo_1848fd23.jpg"
            alt="IQRO Quran Logo"
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover shadow-md border-2 border-emerald-dark/20 dark:border-emerald-light/30 shrink-0"
          />
          <h1 className="text-3xl sm:text-4xl font-bold text-emerald-dark dark:text-emerald-light">
            IQRO Quran
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mb-6">
          {t('piLoginSubtitle')}
        </p>

        <div className="bg-white dark:bg-dark-blue-card p-6 sm:p-8 rounded-2xl shadow-lg space-y-5 border border-gray-100 dark:border-gray-700/60">
          {/* Login Success Banner */}
          {successUsername && (
            <div
              role="status"
              className="flex items-start gap-2.5 text-left p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700/50 text-xs text-emerald-800 dark:text-emerald-200"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
              <p className="font-semibold leading-relaxed">
                {t('piLoginSuccess', { username: successUsername })}
              </p>
            </div>
          )}

          {/* External Browser Redirect Notice */}
          {isRedirectingPi && (
            <div
              role="status"
              className="flex items-start gap-2.5 text-left p-3 rounded-xl bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-700/50 text-xs text-purple-900 dark:text-purple-200"
            >
              <Loader2 className="w-4 h-4 shrink-0 mt-0.5 animate-spin text-[#7030A0] dark:text-purple-300" />
              <div className="space-y-1.5">
                <p className="font-medium leading-relaxed">{t('piRedirectingNotice')}</p>
                <a
                  href={PI_APP_PINET_URL}
                  target="_top"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#7030A0] dark:text-purple-300 underline"
                >
                  <span>{t('piOpenInPiBrowserLink')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* Error Banner */}
          {activeErrorKey && !successUsername && (
            <div
              role="alert"
              className="flex items-start gap-2.5 text-left p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 text-xs text-amber-800 dark:text-amber-200"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div className="space-y-1">
                <p className="font-medium leading-relaxed">{t(activeErrorKey)}</p>
                <p className="text-[11px] opacity-85">{t('piBrowserHint')}</p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => void handlePiLogin()}
            disabled={isAuthenticating || Boolean(successUsername)}
            className="w-full flex items-center justify-center gap-3 bg-[#7030A0] hover:bg-[#5b2484] disabled:opacity-70 text-white font-semibold py-3.5 px-4 rounded-xl shadow-md transition min-h-[48px]"
          >
            {isAuthenticating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                <span>{t('authenticatingPi')}</span>
              </>
            ) : (
              <>
                <span
                  aria-hidden="true"
                  className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-400 text-[#4a1870] font-bold text-lg leading-none shadow-sm shrink-0"
                >
                  π
                </span>
                <span>{t('loginWithPi')}</span>
              </>
            )}
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2.5 bg-white dark:bg-dark-blue-card text-gray-500 dark:text-gray-400">
                {t('or')}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGuestLogin}
            disabled={isAuthenticating || Boolean(successUsername)}
            className="w-full flex items-center justify-center gap-2 bg-emerald-dark text-white font-semibold py-3 px-4 rounded-xl hover:bg-opacity-90 disabled:opacity-60 transition min-h-[48px]"
          >
            <UserCheck className="w-5 h-5 shrink-0" />
            <span>{t('continueAsGuest')}</span>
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

        {/* Bottom Pi Network Registration Prompt */}
        <p className="mt-4 text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          {t('piNoAccountPrefix')}
          <a
            href={PI_REGISTER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#7030A0] dark:text-purple-300 underline hover:opacity-80"
          >
            {t('piRegisterHereLink')}
          </a>
        </p>
      </div>
    </div>
  );
};

export default Login;