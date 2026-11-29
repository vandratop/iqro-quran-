import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Loader2, AlertCircle, UserCheck } from 'lucide-react';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { usePiAuth } from '../contexts/PiAuthContext';
import { triggerHaptic } from '../utils/haptics';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { signInWithPi, signInAsGuest, isAuthenticating, authError, clearAuthError } = usePiAuth();
  const [localError, setLocalError] = useState<string | null>(null);

  const handlePiLogin = async () => {
    triggerHaptic('tap');
    setLocalError(null);
    clearAuthError();
    try {
      await signInWithPi();
      triggerHaptic('success');
      onLogin();
      navigate('/');
    } catch (err: any) {
      triggerHaptic('error');
      setLocalError(
        err?.message ||
          'Gagal terhubung dengan Pi Network. Anda tetap dapat melanjutkan sebagai Tamu.'
      );
    }
  };

  const handleGuestLogin = () => {
    triggerHaptic('tap');
    clearAuthError();
    setLocalError(null);
    signInAsGuest();
    onLogin();
    navigate('/');
  };

  const displayedError = localError || authError;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-soft-white dark:bg-dark-blue p-4">
      <div className="w-full max-w-sm text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-12 h-12 text-emerald-dark dark:text-emerald-light"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25"
            />
          </svg>
          <h1 className="text-3xl sm:text-4xl font-bold text-emerald-dark dark:text-emerald-light">
            IQRO Quran
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mb-6">
          {t('piLoginSubtitle' as TranslationKeys)}
        </p>

        <div className="bg-white dark:bg-dark-blue-card p-6 sm:p-8 rounded-2xl shadow-lg space-y-5 border border-gray-100 dark:border-gray-700/60">
          {displayedError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 text-left p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 text-xs text-amber-800 dark:text-amber-200"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div className="space-y-1">
                <p className="font-medium leading-relaxed">{displayedError}</p>
                <p className="text-[11px] opacity-85">
                  {t('piBrowserHint' as TranslationKeys)}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handlePiLogin}
            disabled={isAuthenticating}
            className="w-full flex items-center justify-center gap-3 bg-[#7030A0] hover:bg-[#5b2484] disabled:opacity-70 text-white font-semibold py-3.5 px-4 rounded-xl shadow-md transition min-h-[48px]"
          >
            {isAuthenticating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                <span>{t('authenticatingPi' as TranslationKeys)}</span>
              </>
            ) : (
              <>
                <span
                  aria-hidden="true"
                  className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-400 text-[#4a1870] font-bold text-lg leading-none shadow-sm shrink-0"
                >
                  π
                </span>
                <span>{t('loginWithPi' as TranslationKeys)}</span>
              </>
            )}
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2.5 bg-white dark:bg-dark-blue-card text-gray-500 dark:text-gray-400">
                {t('or' as TranslationKeys)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGuestLogin}
            disabled={isAuthenticating}
            className="w-full flex items-center justify-center gap-2 bg-emerald-dark text-white font-semibold py-3 px-4 rounded-xl hover:bg-opacity-90 disabled:opacity-60 transition min-h-[48px]"
          >
            <UserCheck className="w-5 h-5 shrink-0" />
            <span>{t('continueAsGuest' as TranslationKeys)}</span>
          </button>
        </div>

        <p className="mt-6 text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
          {t('loginAgreementPrefix' as TranslationKeys)}{' '}
          <Link to="/terms" className="text-emerald-dark dark:text-emerald-light hover:underline">
            {t('termsOfService' as TranslationKeys)}
          </Link>{' '}
          {t('loginAgreementAnd' as TranslationKeys)}{' '}
          <Link to="/privacy" className="text-emerald-dark dark:text-emerald-light hover:underline">
            {t('privacyPolicy' as TranslationKeys)}
          </Link>{' '}
          {t('loginAgreementSuffix' as TranslationKeys)}
        </p>
      </div>
    </div>
  );
};

export default Login;