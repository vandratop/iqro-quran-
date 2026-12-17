import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { useUserAccount } from '../contexts/UserAccountContext';
import { AccountApiError, getAdminDevStatus } from '../services/accountAuthService';
import { triggerHaptic } from '../utils/haptics';

const IqroSignIn: React.FC = () => {
  const navigate = useNavigate();
  const { t, isRTL } = useTranslation();
  const {
    isAdminDevAuthenticated,
    loginAsAdminDev,
    refreshAdminDevSession,
  } = useUserAccount();

  const [loadingStatus, setLoadingStatus] = useState(true);
  const [configuredByEnv, setConfiguredByEnv] = useState(false);
  const [hasConfiguredAdmin, setHasConfiguredAdmin] = useState(true);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try {
        const active = await refreshAdminDevSession();
        if (active && !cancelled) {
          navigate('/iqro-admin-users', { replace: true });
          return;
        }
        const status = await getAdminDevStatus();
        if (!cancelled) {
          setConfiguredByEnv(Boolean(status.configuredByEnv));
          setHasConfiguredAdmin(Boolean(status.hasConfiguredAdmin ?? status.configuredByEnv));
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(
            err instanceof Error ? err.message : t('adminDevInvalidErr' as TranslationKeys)
          );
        }
      } finally {
        if (!cancelled) setLoadingStatus(false);
      }
    };
    void init();
    return () => {
      cancelled = true;
    };
  }, [navigate, refreshAdminDevSession, t]);

  useEffect(() => {
    if (isAdminDevAuthenticated) {
      navigate('/iqro-admin-users', { replace: true });
    }
  }, [isAdminDevAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic('tap');
    setErrorMsg(null);

    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setErrorMsg(t('adminDevInvalidErr' as TranslationKeys));
      return;
    }

    setSubmitting(true);
    try {
      await loginAsAdminDev(trimmedUser, password);
      triggerHaptic('success');
      navigate('/iqro-admin-users', { replace: true });
    } catch (err) {
      if (err instanceof AccountApiError) {
        if (err.code === 'INVALID_ADMIN_CREDENTIALS') {
          setErrorMsg(t('adminDevInvalidErr' as TranslationKeys));
        } else if (err.code === 'TOO_MANY_ATTEMPTS') {
          setErrorMsg(t('authErrTooManyAttempts' as TranslationKeys));
        } else if (err.code === 'ADMIN_NOT_CONFIGURED') {
          setErrorMsg(t('adminDevEnvNotSetNotice' as TranslationKeys));
        } else {
          setErrorMsg(err.message);
        }
      } else {
        setErrorMsg(t('adminDevInvalidErr' as TranslationKeys));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 sm:p-6"
    >
      <div className="w-full max-w-md space-y-5">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              {t('adminDevSignInTitle' as TranslationKeys)}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              {t('adminDevSignInSubtitle' as TranslationKeys)}
            </p>
          </div>

          {loadingStatus ? (
            <div className="py-10 flex items-center justify-center">
              <Loader2 className="w-7 h-7 animate-spin text-emerald-400" />
            </div>
          ) : (
            <>
              <div className="rounded-xl bg-slate-800/80 border border-slate-700 px-3.5 py-2.5 text-xs text-slate-300 flex items-start gap-2">
                <KeyRound className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  {configuredByEnv
                    ? t('adminDevEnvNotice' as TranslationKeys)
                    : !hasConfiguredAdmin
                    ? t('adminDevEnvNotSetNotice' as TranslationKeys)
                    : t('adminDevSignInSubtitle' as TranslationKeys)}
                </span>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2 p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-dev-username"
                    className="block text-xs font-semibold text-slate-300 mb-1.5"
                  >
                    {t('authUsernameLabel' as TranslationKeys)}
                  </label>
                  <div className="relative">
                    <UserIcon
                      size={15}
                      className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none`}
                    />
                    <input
                      id="admin-dev-username"
                      type="text"
                      required
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="admin_dev"
                      className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500`}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-dev-password"
                    className="block text-xs font-semibold text-slate-300 mb-1.5"
                  >
                    {t('authPasswordLabel' as TranslationKeys)}
                  </label>
                  <div className="relative">
                    <Lock
                      size={15}
                      className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none`}
                    />
                    <input
                      id="admin-dev-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`w-full ${isRTL ? 'pr-9 pl-10' : 'pl-9 pr-10'} py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={t('authPasswordLabel' as TranslationKeys)}
                      className={`absolute ${isRTL ? 'left-2.5' : 'right-2.5'} top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white`}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg transition min-h-[46px] disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
                  <span>{t('adminDevLoginBtn' as TranslationKeys)}</span>
                </button>
              </form>
            </>
          )}
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-emerald-400 transition"
          >
            <ArrowLeft className={`w-3.5 h-3.5 ${isRTL ? 'rotate-180' : ''}`} />
            <span>{t('adminDevBackAppBtn' as TranslationKeys)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default IqroSignIn;
