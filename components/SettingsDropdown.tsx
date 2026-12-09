import React, { useEffect, useRef, useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useUI } from '../contexts/UIContext';
import { useTranslation, languages } from '../contexts/LanguageContext';
import {
  Sun,
  Moon,
  ZoomIn,
  ZoomOut,
  Book,
  Languages,
  Download,
  X,
  LogOut,
  Check,
  Loader2,
  Search,
  Vibrate,
  ShieldCheck,
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { usePiAuth } from '../contexts/PiAuthContext';
import { useFirebase } from '../contexts/FirebaseContext';
import { useUserAccount } from '../contexts/UserAccountContext';
import type { TranslationKeys } from '../contexts/LanguageContext';

interface SettingsDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  isLoggedIn: boolean;
  handleLogout: () => void;
}

const SettingsDropdown: React.FC<SettingsDropdownProps> = ({
  isOpen,
  onClose,
  isLoggedIn,
  handleLogout,
}) => {
  const { theme, toggleTheme } = useTheme();
  const {
    zoom,
    increaseZoom,
    decreaseZoom,
    toggleReadingMode,
    isReadingMode,
    hapticsEnabled,
    hapticsSupported,
    toggleHaptics,
  } = useUI();
  const { changeLanguage, currentLanguage, isRTL, isLoading, translationError, t } = useTranslation();
  const { piUser } = usePiAuth();
  const { firebaseUser } = useFirebase();
  const { currentAccount } = useUserAccount();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [langFilter, setLangFilter] = useState('');
  const [pendingLang, setPendingLang] = useState<string | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredLanguages = languages.filter(
    (lang) =>
      lang.name.toLowerCase().includes(langFilter.toLowerCase()) ||
      lang.code.toLowerCase().includes(langFilter.toLowerCase())
  );

  const handleSelectLanguage = async (langCode: string) => {
    if (isLoading) return;
    setPendingLang(langCode);
    await changeLanguage(langCode);
    setPendingLang(null);
    triggerHaptic('success');
  };

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  return (
    <div
      ref={dropdownRef}
      dir={isRTL ? 'rtl' : 'ltr'}
      style={{ zoom: 1 }}
      className={`fixed sm:absolute top-[60px] sm:top-full inset-x-3 sm:inset-x-auto ${
        isRTL ? 'sm:left-0' : 'sm:right-0'
      } sm:mt-2 mx-auto sm:mx-0 w-auto sm:w-80 max-w-[340px] max-h-[min(74dvh,32rem)] overflow-y-auto overscroll-contain scroll-smooth bg-soft-white dark:bg-dark-blue-card rounded-2xl shadow-2xl p-4 z-[60] border border-gray-200 dark:border-gray-700 transition-all duration-200 animate-fade-in`}
    >
      <button
        onClick={onClose}
        className={`sticky top-0 float-end p-1.5 text-gray-500 hover:text-gray-800 dark:hover:text-white rounded-full bg-soft-white/90 dark:bg-dark-blue-card/90 hover:bg-gray-200 dark:hover:bg-gray-700 transition z-10`}
        aria-label={t('closeSettings')}
      >
        <X size={20} />
      </button>
      <div className="space-y-3.5 pt-2 clear-both">
        {isLoggedIn && (
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-gray-100/90 dark:bg-dark-blue border border-gray-200/80 dark:border-gray-700 text-xs">
            {piUser ? (
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#7030A0] text-amber-300 font-bold text-xs shrink-0">
                  π
                </span>
                <span className="font-semibold text-gray-800 dark:text-white truncate">
                  @{piUser.username}
                </span>
              </div>
            ) : currentAccount ? (
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-dark text-white font-bold text-[10px] shrink-0 uppercase">
                  {currentAccount.username[0]}
                </span>
                <div className="min-w-0">
                  <div className="font-semibold text-gray-800 dark:text-white truncate">
                    @{currentAccount.username}
                  </div>
                  <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 truncate">
                    {currentAccount.role === 'kepala_sekolah'
                      ? t('roleKepalaSekolahLabel' as TranslationKeys)
                      : currentAccount.role === 'guru_admin'
                      ? t('roleGuruAdminLabel' as TranslationKeys)
                      : t('roleSiswaLabel' as TranslationKeys)}
                  </div>
                </div>
              </div>
            ) : firebaseUser ? (
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-dark text-white font-bold text-[10px] shrink-0">
                  {(firebaseUser.displayName || firebaseUser.email || 'G')[0]}
                </span>
                <span className="font-semibold text-gray-800 dark:text-white truncate">
                  {firebaseUser.displayName || firebaseUser.email}
                </span>
              </div>
            ) : (
              <span className="font-medium text-gray-600 dark:text-gray-300">
                {t('guestModeLabel' as TranslationKeys)}
              </span>
            )}
            {(piUser || currentAccount || firebaseUser) && (
              <ShieldCheck size={14} className="text-emerald-dark dark:text-emerald-light shrink-0" />
            )}
          </div>
        )}
        <div className="space-y-2">
          <label className="flex items-center justify-between text-sm font-semibold text-gray-600 dark:text-gray-300">
            <span className="flex items-center gap-2">
              <Languages size={16} /> {t('language')}
            </span>
            <span className="text-xs font-bold text-emerald-dark dark:text-emerald-light">
              {languages.find((l) => l.code === currentLanguage)?.name || currentLanguage}
            </span>
          </label>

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
              className={`w-full ${isRTL ? 'pr-8 pl-3' : 'pl-8 pr-3'} py-1.5 bg-gray-100 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-dark`}
            />
          </div>

          <div
            role="listbox"
            aria-label={t('language')}
            className="max-h-40 overflow-y-auto overscroll-contain scroll-smooth space-y-1 pe-1 custom-scrollbar"
          >
            {filteredLanguages.map((lang) => {
              const isSelected = currentLanguage === lang.code;
              const isTranslatingThis = isLoading && pendingLang === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={isLoading}
                  onClick={() => handleSelectLanguage(lang.code)}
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

          {isLoading && (
            <p className="text-xs text-emerald-dark dark:text-emerald-light animate-pulse">
              {t('translating')}...
            </p>
          )}
          {translationError && !isLoading && (
            <p className="text-xs text-red-600 dark:text-red-400">{translationError}</p>
          )}
        </div>

        <div className="rounded-xl bg-emerald-dark/5 dark:bg-emerald-light/10 border border-emerald-dark/15 dark:border-emerald-light/20 p-3 flex items-center gap-2.5">
          <img
            src="/assets/aistudio/IQRO_Quran_logo_1848fd23.jpg"
            alt="IQRO QURAN"
            className="w-9 h-9 rounded-full object-cover border border-emerald-dark/25 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold text-emerald-dark dark:text-emerald-light leading-tight">
              IQRO QURAN
            </p>
            <p className="text-[11px] text-gray-600 dark:text-gray-300 leading-snug mt-0.5">
              {t('appSlogan')}
            </p>
          </div>
        </div>

        {installPrompt && (
          <button
            onClick={handleInstallClick}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold text-white bg-emerald-dark rounded-lg hover:bg-opacity-90 transition"
          >
            <Download size={16} /> {t('installApp')}
          </button>
        )}

        <div className="border-t border-gray-200 dark:border-gray-700"></div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-300">
            {t('display')}
          </label>
          <div className="flex justify-between items-center p-2 rounded-lg">
            <span className="font-medium text-sm">{t('zoom')}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={decreaseZoom}
                aria-label={t('decreaseFontSize')}
                className="p-1.5 rounded-full bg-gray-200 dark:bg-dark-blue hover:bg-gray-300 dark:hover:bg-gray-700 transition"
              >
                <ZoomOut size={18} />
              </button>
              <span className="text-xs font-bold tabular-nums min-w-[3rem] text-center text-emerald-dark dark:text-emerald-light">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={increaseZoom}
                aria-label={t('increaseFontSize')}
                className="p-1.5 rounded-full bg-gray-200 dark:bg-dark-blue hover:bg-gray-300 dark:hover:bg-gray-700 transition"
              >
                <ZoomIn size={18} />
              </button>
            </div>
          </div>
          <div className="flex justify-between items-center p-2 rounded-lg">
            <span className="font-medium text-sm">{t('theme')}</span>
            <button
              onClick={toggleTheme}
              aria-label={t('theme')}
              className="p-1.5 rounded-full bg-gray-200 dark:bg-dark-blue hover:bg-gray-300 dark:hover:bg-gray-700"
            >
              {theme === 'dark' ? (
                <Sun size={18} className="text-gold-light" />
              ) : (
                <Moon size={18} className="text-emerald-dark" />
              )}
            </button>
          </div>
          <div className="flex justify-between items-center p-2 rounded-lg">
            <span className="font-medium text-sm">{t('readingMode')}</span>
            <button
              onClick={toggleReadingMode}
              aria-label={t('readingMode')}
              className={`p-1.5 rounded-full transition-colors ${
                isReadingMode ? 'bg-emerald-dark' : 'bg-gray-200 dark:bg-dark-blue'
              }`}
            >
              <Book size={18} className={isReadingMode ? 'text-white' : ''} />
            </button>
          </div>
          <div className="flex justify-between items-center p-2 rounded-lg gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 font-medium text-sm">
                <Vibrate size={16} className="text-emerald-dark dark:text-emerald-light shrink-0" />
                <span className="truncate">{t('hapticFeedback')}</span>
              </div>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                {!hapticsSupported
                  ? t('hapticUnsupported')
                  : hapticsEnabled
                  ? t('hapticEnabledDesc')
                  : t('hapticDisabledDesc')}
              </p>
            </div>
            <button
              type="button"
              dir="ltr"
              role="switch"
              aria-checked={hapticsEnabled}
              aria-label={t('hapticFeedback')}
              data-haptics-toggle="true"
              onClick={toggleHaptics}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                hapticsEnabled ? 'bg-emerald-dark' : 'bg-gray-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  hapticsEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {isLoggedIn && (
          <>
            <div className="border-t border-gray-200 dark:border-gray-700"></div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold text-red-600 bg-red-500/10 rounded-lg hover:bg-red-500/20 transition"
            >
              <LogOut size={16} /> {t('logout')}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default SettingsDropdown;