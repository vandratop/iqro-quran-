import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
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
  ChevronDown,
  LogIn,
  User,
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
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
    resetZoom,
    toggleReadingMode,
    isReadingMode,
    hapticsEnabled,
    hapticsSupported,
    toggleHaptics,
  } = useUI();
  const {
    changeLanguage,
    currentLanguage,
    bnRegion,
    setBnRegion,
    isRTL,
    isLoading,
    translationError,
    t,
  } = useTranslation();
  const { firebaseUser } = useFirebase();
  const { currentAccount } = useUserAccount();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [langFilter, setLangFilter] = useState('');
  const [pendingLang, setPendingLang] = useState<string | null>(null);
  const [isLangOpen, setIsLangOpen] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setIsLangOpen(false);
      setLangFilter('');
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredLanguages = languages.filter(
    (lang) =>
      lang.name.toLowerCase().includes(langFilter.toLowerCase()) ||
      lang.code.toLowerCase().includes(langFilter.toLowerCase())
  );

  const activeLanguageLabel =
    languages.find((l) => l.code === currentLanguage)?.name || currentLanguage;

  const handleSelectLanguage = async (langCode: string) => {
    if (isLoading) return;
    setPendingLang(langCode);
    await changeLanguage(langCode);
    setPendingLang(null);
    setIsLangOpen(false);
    setLangFilter('');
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
    <>
      {/* Translucent backdrop prevents settings panel from visually bleeding into underlying dashboard cards */}
      <div
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm z-[65]"
        style={{ zoom: 1 }}
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={dropdownRef}
        dir={isRTL ? 'rtl' : 'ltr'}
        style={{ zoom: 1 }}
        role="dialog"
        aria-label={t('openSettings')}
        className={`fixed sm:absolute top-[64px] sm:top-full inset-x-3 sm:inset-x-auto ${
          isRTL ? 'sm:left-0' : 'sm:right-0'
        } sm:mt-2 mx-auto sm:mx-0 w-auto sm:w-80 max-w-[350px] max-h-[min(82dvh,36rem)] overflow-y-auto overscroll-contain scroll-smooth bg-soft-white dark:bg-dark-blue-card rounded-2xl shadow-2xl p-4 z-[70] border border-gray-200 dark:border-gray-700 animate-fade-in`}
      >
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-200/80 dark:border-gray-700/80">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src="/assets/aistudio/IQRO_Quran_logo_1848fd23.jpg"
              alt="IQRO QURAN"
              className="w-7 h-7 rounded-full object-cover border border-emerald-dark/25 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-emerald-dark dark:text-emerald-light leading-tight truncate">
                IQRO QURAN
              </p>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate">
                {t('appSlogan')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-500 hover:text-gray-800 dark:hover:text-white rounded-full bg-gray-100/80 dark:bg-dark-blue/80 hover:bg-gray-200 dark:hover:bg-gray-700 transition shrink-0"
            aria-label={t('closeSettings')}
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3.5 pt-3">
          {isLoggedIn && (
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-gray-100/90 dark:bg-dark-blue border border-gray-200/80 dark:border-gray-700 text-xs">
              {currentAccount ? (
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
              {(currentAccount || firebaseUser) && (
                <ShieldCheck size={14} className="text-emerald-dark dark:text-emerald-light shrink-0" />
              )}
            </div>
          )}

          {/* My Profile / Profil Saya shortcut (moved from sidebar above Language selector) */}
          <Link
            to="/profil"
            onClick={onClose}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-gray-100/90 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 hover:border-emerald-dark/50 dark:hover:border-emerald-light/50 transition text-start"
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
              <User size={16} className="text-emerald-dark dark:text-emerald-light shrink-0" />
              <span>{t('profileNavLabel' as TranslationKeys)}</span>
            </span>
          </Link>

          {/* Compact Collapsible Language Selector */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setIsLangOpen((prev) => !prev)}
              aria-expanded={isLangOpen}
              className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-gray-100/90 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 hover:border-emerald-dark/50 dark:hover:border-emerald-light/50 transition text-start"
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
                <Languages size={16} className="text-emerald-dark dark:text-emerald-light shrink-0" />
                <span>{t('language')}</span>
              </span>
              <span className="flex items-center gap-1.5 min-w-0">
                {isLoading ? (
                  <Loader2 size={14} className="animate-spin text-emerald-dark dark:text-emerald-light shrink-0" />
                ) : (
                  <span className="text-xs font-bold text-emerald-dark dark:text-emerald-light truncate max-w-[125px]">
                    {activeLanguageLabel}
                  </span>
                )}
                <ChevronDown
                  size={15}
                  className={`text-gray-500 transition-transform duration-200 shrink-0 ${
                    isLangOpen ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </button>

            {isLangOpen && (
              <div className="p-2 rounded-xl bg-white dark:bg-dark-blue border border-gray-200 dark:border-gray-700 space-y-2 shadow-inner">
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
                    className={`w-full ${isRTL ? 'pr-8 pl-3' : 'pl-8 pr-3'} py-1.5 bg-gray-100 dark:bg-dark-blue-card border border-gray-200 dark:border-gray-700 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-dark`}
                  />
                </div>

                <div
                  role="listbox"
                  aria-label={t('language')}
                  className="max-h-48 overflow-y-auto overscroll-contain scroll-smooth space-y-1 pe-1"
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
                            : 'bg-gray-50 dark:bg-dark-blue-card text-gray-700 dark:text-gray-200 hover:bg-emerald-50 dark:hover:bg-slate-700'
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

                {currentLanguage === 'bn' && (
                  <div className="pt-2 border-t border-gray-200 dark:border-gray-700 grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setBnRegion('bn-BD');
                        triggerHaptic('tap');
                      }}
                      aria-pressed={bnRegion === 'bn-BD'}
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold transition ${
                        bnRegion === 'bn-BD'
                          ? 'bg-emerald-dark text-white shadow-sm'
                          : 'bg-gray-100 dark:bg-dark-blue-card text-gray-700 dark:text-gray-200 hover:bg-emerald-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      বাংলাদেশ (bn-BD)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBnRegion('bn-IN');
                        triggerHaptic('tap');
                      }}
                      aria-pressed={bnRegion === 'bn-IN'}
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold transition ${
                        bnRegion === 'bn-IN'
                          ? 'bg-emerald-dark text-white shadow-sm'
                          : 'bg-gray-100 dark:bg-dark-blue-card text-gray-700 dark:text-gray-200 hover:bg-emerald-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      ভারত (bn-IN)
                    </button>
                  </div>
                )}
              </div>
            )}

            {isLoading && (
              <p className="text-xs text-emerald-dark dark:text-emerald-light animate-pulse">
                {t('translating')}...
              </p>
            )}
            {translationError && !isLoading && (
              <p className="text-xs text-red-600 dark:text-red-400">{translationError}</p>
            )}
          </div>

          {installPrompt && (
            <button
              onClick={handleInstallClick}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold text-white bg-emerald-dark rounded-lg hover:bg-opacity-90 transition"
            >
              <Download size={16} /> {t('installApp')}
            </button>
          )}

          <div className="border-t border-gray-200 dark:border-gray-700" />

          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-1">
              {t('display')}
            </label>
            <div className="flex justify-between items-center p-2 rounded-lg">
              <span className="font-medium text-sm">{t('zoom')}</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={decreaseZoom}
                  disabled={zoom <= 0.8}
                  aria-label={t('decreaseFontSize')}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-gray-200 dark:bg-dark-blue hover:bg-gray-300 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ZoomOut size={18} />
                </button>
                <button
                  type="button"
                  onClick={resetZoom}
                  title="Reset 100%"
                  className="text-xs font-bold tabular-nums min-w-[3.25rem] min-h-[40px] px-1.5 rounded-xl hover:bg-gray-200/70 dark:hover:bg-dark-blue text-center text-emerald-dark dark:text-emerald-light transition"
                >
                  {Math.round(zoom * 100)}%
                </button>
                <button
                  type="button"
                  onClick={increaseZoom}
                  disabled={zoom >= 1.5}
                  aria-label={t('increaseFontSize')}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-gray-200 dark:bg-dark-blue hover:bg-gray-300 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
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
              <div className="border-t border-gray-200 dark:border-gray-700" />
              <button
                type="button"
                onClick={() => {
                  onClose();
                  handleLogout();
                }}
                className={`w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg transition ${
                  currentAccount || firebaseUser
                    ? 'text-red-600 bg-red-500/10 hover:bg-red-500/20'
                    : 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20'
                }`}
              >
                {currentAccount || firebaseUser ? (
                  <>
                    <LogOut size={16} /> {t('logout')}
                  </>
                ) : (
                  <>
                    <LogIn size={16} /> {t('loginNavLabel' as TranslationKeys)}
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default SettingsDropdown;