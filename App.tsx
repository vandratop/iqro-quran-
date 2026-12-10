
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation, Link, Navigate, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HomeIcon, BookOpen, Mic, BrainCircuit, Headphones, BookHeart, Menu, X, Cog, Sun, Moon, Bookmark, Mail, Heart, ShieldCheck, FileText, HelpCircle, Users, Accessibility, Award, Server, Download, Coins, BarChart3, GraduationCap, ChevronDown, Music, Tv } from 'lucide-react'; // Import icons

import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { BookmarkProvider } from './contexts/BookmarkContext';
import { UIProvider, useUI } from './contexts/UIContext';
import { LanguageProvider, useTranslation, TranslationKeys } from './contexts/LanguageContext'; // NEW: Import TranslationKeys
import { PopupProvider, usePopup } from './contexts/PopupContext';
import { ApiHealthProvider } from './contexts/ApiHealthContext'; // NEW IMPORT
import { PiAuthProvider, usePiAuth } from './contexts/PiAuthContext';
import { FirebaseProvider, useFirebase } from './contexts/FirebaseContext';
import { UserAccountProvider, useUserAccount } from './contexts/UserAccountContext';

import Dashboard from './pages/Dashboard';
import Mushaf from './pages/Mushaf';
import SurahDetail from './pages/SurahDetail';
import JuzDetail from './pages/JuzDetail';
import Iqro from './pages/Iqro';
import IqroDetail from './pages/IqroDetail';
import Rekam from './pages/Rekam'; // Rekam now uses RecordingModule internally
import Murotal from './pages/Murotal';
import Tafsir from './pages/Tafsir';
import DoaPage from './pages/Doa';
import Bookmarks from './pages/Bookmarks';
import ScrollButtons from './components/ui/ScrollButtons';
import SettingsDropdown from './components/SettingsDropdown';
import ReadingModeExitButton from './components/ui/ReadingModeExitButton';
import Welcome from './pages/Welcome';
import Login from './pages/Login';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import FAQ from './pages/FAQ';
import PopupEntry from './pages/PopupEntry';
import FamilyPrayerPopup from './components/ui/FamilyPrayerPopup';
import SetoranBerhadiah from './pages/SetoranBerhadiah'; // Import new SetoranBerhadiah page
import CertificatePage from './pages/CertificatePage'; // NEW IMPORT
import AdminStats from './pages/AdminStats';
import AdminLogin from './pages/AdminLogin';
import Donation from './pages/Donation';
import ProgresBelajar from './pages/ProgresBelajar';
import GuruNgaji from './pages/GuruNgaji';
import IqroSignIn from './pages/IqroSignIn';
import IqroAdminUsers from './pages/IqroAdminUsers';
import { triggerHaptic } from './utils/haptics';
import OfflineIndicator from './components/ui/OfflineIndicator';
import MenuGuideModal, { MenuGuideTab } from './components/ui/MenuGuideModal';

// Custom Emoji Icon component for 🗣️
const SpeakingHeadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <span role="img" aria-label="Belajar Iqro" className={className}>
        🗣️
    </span>
);

// Inline crisp SVG emblem for BottomNav center "Belajar Iqro" button (zero broken img risk)
const IqroBottomNavSvgIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <linearGradient id="iqroNavRingGrad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="50%" stopColor="#2DD4BF" />
        <stop offset="100%" stopColor="#036666" />
      </linearGradient>
      <linearGradient id="iqroNavBookGrad" x1="16" y1="18" x2="48" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#036666" />
        <stop offset="100%" stopColor="#065F46" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="29" fill="#FFFFFF" stroke="url(#iqroNavRingGrad)" strokeWidth="3.5" />
    <path
      d="M15 24.5C15 22.8 16.4 21.5 18.1 21.7C22.4 22.2 27.6 24.1 32 27.2C36.4 24.1 41.6 22.2 45.9 21.7C47.6 21.5 49 22.8 49 24.5V43.8C49 45.2 47.9 46.3 46.5 46.5C41.8 47.1 36.8 48.9 32 51.5C27.2 48.9 22.2 47.1 17.5 46.5C16.1 46.3 15 45.2 15 43.8V24.5Z"
      fill="url(#iqroNavBookGrad)"
      fillOpacity="0.12"
      stroke="#036666"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M32 27.2V51.2" stroke="#D4AF37" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M23.5 23.5V35.5" stroke="#036666" strokeWidth="2.6" strokeLinecap="round" />
    <path
      d="M22.2 18.2C23.4 17.4 24.8 18.4 23.6 19.6C22.7 20.5 23.8 21.3 25 20.9"
      stroke="#D4AF37"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M36 28.5C36 26.8 38.8 26.8 38.8 28.8C38.8 32 36.2 33.4 33.8 33.4C32.4 33.4 31.8 32.8 31 35.8C30.2 38.2 28.3 39.2 26.5 39.4"
      stroke="#036666"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="35.8" cy="23.5" r="1.4" fill="#D4AF37" />
    <circle cx="39.2" cy="23.5" r="1.4" fill="#D4AF37" />
    <path d="M43.2 24.2V35.5" stroke="#036666" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);


interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  declare props: Readonly<ErrorBoundaryProps>;
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-soft-white dark:bg-dark-blue text-slate-900 dark:text-white">
          <div className="max-w-md w-full bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-md text-center space-y-4">
            <h2 className="text-lg font-bold text-emerald-dark dark:text-emerald-light">
              IQRO QURAN
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 rounded-xl bg-emerald-dark text-white text-sm font-bold hover:opacity-90 transition min-h-[44px]"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const App: React.FC = () => {
  return (
    <AppErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <UIProvider>
            <FirebaseProvider>
              <UserAccountProvider>
                <BookmarkProvider>
                  <PopupProvider>
                    <ApiHealthProvider> {/* NEW: ApiHealthProvider */}
                      <PiAuthProvider>
                        <HashRouter>
                          <AppRoutes />
                        </HashRouter>
                      </PiAuthProvider>
                    </ApiHealthProvider>
                  </PopupProvider>
                </BookmarkProvider>
              </UserAccountProvider>
            </FirebaseProvider>
          </UIProvider>
        </LanguageProvider>
      </ThemeProvider>
    </AppErrorBoundary>
  );
};

const AppRoutes: React.FC = () => {
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [hasSeenWelcome, setHasSeenWelcome] = useState(sessionStorage.getItem('hasSeenWelcome') === 'true');
  const { piUser, signOut } = usePiAuth();
  const { signOutFirebase } = useFirebase();
  const { currentAccount, logoutAccount } = useUserAccount();

  const isPrivateAdminRoute =
    location.pathname === '/iqro-sign-in' || location.pathname === '/iqro-admin-users';

  useEffect(() => {
    const loggedIn =
      localStorage.getItem('isLoggedIn') === 'true' ||
      Boolean(piUser) ||
      Boolean(currentAccount);
    setIsLoggedIn(loggedIn);
  }, [piUser, currentAccount]);

  const handleLogin = () => {
    localStorage.setItem('isLoggedIn', 'true');
    setIsLoggedIn(true);
  };

  const handleLogout = async () => {
    await signOut();
    logoutAccount();
    try {
      await signOutFirebase();
    } catch {
      // Ignore if firebase was not active
    }
    localStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('hasSeenFamilyPrayerPopup');
    sessionStorage.removeItem('hasSeenMenuGuidePopup');
    sessionStorage.removeItem('hasSeenWelcome');
    setIsLoggedIn(false);
  };

  if (isPrivateAdminRoute) {
    return (
      <Routes>
        <Route path="/iqro-sign-in" element={<IqroSignIn />} />
        <Route path="/iqro-admin-users" element={<IqroAdminUsers />} />
      </Routes>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {!hasSeenWelcome ? (
        <motion.div
          key="welcome"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="h-full"
        >
          <Welcome onFinish={() => setHasSeenWelcome(true)} />
        </motion.div>
      ) : !isLoggedIn ? (
        <motion.div
          key="login"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="h-full"
        >
          <Routes>
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </motion.div>
      ) : (
        <div className="h-full">
          <Routes>
            <Route element={<MainLayout isLoggedIn={isLoggedIn} handleLogout={handleLogout} />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/mushaf" element={<Mushaf />} />
              <Route path="/surah/:number" element={<SurahDetail />} />
              <Route path="/juz/:number" element={<JuzDetail />} />
              <Route path="/iqro" element={<Iqro />} />
              <Route path="/iqro/:levelNumber" element={<IqroDetail />} />
              <Route path="/iqro/:levelNumber/certificate" element={<CertificatePage />} />
              <Route path="/iqro/:levelNumber/certificate/:score" element={<CertificatePage />} />
              <Route path="/murotal" element={<Murotal />} />
              <Route path="/tafsir" element={<Tafsir />} />
              <Route path="/doa" element={<DoaPage />} />
              <Route path="/rekam" element={<Rekam />} />
              <Route path="/setoran-berhadiah" element={<SetoranBerhadiah />} /> {/* NEW ROUTE */}
              <Route path="/progres-belajar" element={<ProgresBelajar />} />
              <Route path="/guru-ngaji" element={<GuruNgaji />} />
              <Route path="/bookmarks" element={<Bookmarks />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<TermsOfService />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/donation" element={<Donation />} />
              <Route path="/donation/socialbuzz" element={<Donation />} />
              <Route path="/doa-keluarga" element={<PopupEntry />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route 
                path="/admin/stats" 
                element={
                  localStorage.getItem('isAdminLoggedIn') === 'true' 
                    ? <AdminStats /> 
                    : <Navigate to="/admin/login" />
                } 
              />
            </Route>
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      )}
    </AnimatePresence>
  );
};

interface MainLayoutProps {
    isLoggedIn: boolean;
    handleLogout: () => void;
}

const MainLayout: React.FC<MainLayoutProps> = ({ isLoggedIn, handleLogout }) => {
  const { theme } = useTheme();
  const { isRTL } = useTranslation();
  const { isReadingMode, zoom } = useUI();
  const { names } = usePopup();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isSettingsOpen, setSettingsOpen] = useState(false);
  const [showFamilyPrayerPopup, setShowFamilyPrayerPopup] = useState(false);
  const [isMenuGuideOpen, setMenuGuideOpen] = useState(false);
  const [menuGuideTab, setMenuGuideTab] = useState<MenuGuideTab>('sidebar');
  const location = useLocation();

  const openMenuGuide = (tab: MenuGuideTab = 'sidebar') => {
    setMenuGuideTab(tab);
    setMenuGuideOpen(true);
  };

  const [installPrompt, setInstallPrompt] = useState<any>(null); // NEW: State for PWA install prompt

  useEffect(() => {
      const handler = (e: Event) => {
          e.preventDefault();
          setInstallPrompt(e);
      };
      const installedHandler = () => {
          setInstallPrompt(null);
      };
      window.addEventListener('beforeinstallprompt', handler);
      window.addEventListener('appinstalled', installedHandler);

      return () => {
          window.removeEventListener('beforeinstallprompt', handler);
          window.removeEventListener('appinstalled', installedHandler);
      };
  }, []);

  useEffect(() => {
    const hasSeenFamily = sessionStorage.getItem('hasSeenFamilyPrayerPopup') === 'true';
    const hasSeenGuide = sessionStorage.getItem('hasSeenMenuGuidePopup') === 'true';
    const autoShowGuideAllowed = localStorage.getItem('iqro_menu_guide_auto_show') !== 'false';
    const hasFamilyNames = names.length > 0;

    if (hasFamilyNames && !hasSeenFamily) {
      const timer = setTimeout(() => {
        setShowFamilyPrayerPopup(true);
        sessionStorage.setItem('hasSeenFamilyPrayerPopup', 'true');
      }, 1500);
      return () => clearTimeout(timer);
    }

    if (location.pathname === '/' && !showFamilyPrayerPopup && !hasSeenGuide && autoShowGuideAllowed) {
      const guideTimer = setTimeout(() => {
        sessionStorage.setItem('hasSeenMenuGuidePopup', 'true');
        setMenuGuideTab('sidebar');
        setMenuGuideOpen(true);
      }, 1400);
      return () => clearTimeout(guideTimer);
    }
  }, [names.length, location.pathname, showFamilyPrayerPopup]);

  const handleCloseFamilyPrayerPopup = () => {
    setShowFamilyPrayerPopup(false);
    const autoShowGuideAllowed = localStorage.getItem('iqro_menu_guide_auto_show') !== 'false';
    if (
      location.pathname === '/' &&
      autoShowGuideAllowed &&
      sessionStorage.getItem('hasSeenMenuGuidePopup') !== 'true'
    ) {
      sessionStorage.setItem('hasSeenMenuGuidePopup', 'true');
      setMenuGuideTab('sidebar');
      setMenuGuideOpen(true);
    }
  };
  
  return (
    <div className={`${theme} font-sans w-full max-w-full`}>
      <div className="bg-soft-white dark:bg-dark-blue text-gray-800 dark:text-gray-200 min-h-screen w-full max-w-full">
        <div className="flex w-full min-w-0">
          {!isReadingMode && (
            <Sidebar
              isSidebarOpen={isSidebarOpen}
              setSidebarOpen={setSidebarOpen}
              onOpenGuide={() => openMenuGuide('sidebar')}
            />
          )}
          <div
            className={`flex-1 min-w-0 w-full flex flex-col transition-all duration-300 ${
              isReadingMode
                ? 'md:ml-0 md:mr-0'
                : isRTL
                ? 'md:mr-56 lg:mr-64'
                : 'md:ml-56 lg:ml-64'
            }`}
          >
             {!isReadingMode && <Header 
                onMenuClick={() => setSidebarOpen(!isSidebarOpen)} 
                onSettingsClick={() => setSettingsOpen(!isSettingsOpen)}
                onOpenGuide={openMenuGuide}
                isSettingsOpen={isSettingsOpen}
                setSettingsOpen={setSettingsOpen}
                isLoggedIn={isLoggedIn}
                handleLogout={handleLogout}
                installPrompt={installPrompt} // NEW: Pass installPrompt
                setInstallPrompt={setInstallPrompt} // NEW: Pass setInstallPrompt
             />}
            <main className="flex-1 min-w-0 w-full max-w-full p-3 sm:p-4 md:p-6 pb-24 md:pb-8">
              <div className="h-full min-w-0 w-full" style={zoom !== 1 ? { zoom } : undefined}>
                <Outlet />
              </div>
            </main>
          </div>
        </div>
        {!isReadingMode && <BottomNav />}
        <ScrollButtons />
        <OfflineIndicator />
        {isReadingMode && <ReadingModeExitButton />}
        {showFamilyPrayerPopup && <FamilyPrayerPopup onClose={handleCloseFamilyPrayerPopup} />}
        <MenuGuideModal
          isOpen={isMenuGuideOpen}
          onClose={() => setMenuGuideOpen(false)}
          initialTab={menuGuideTab}
        />
      </div>
    </div>
  );
};


interface HeaderProps {
  onMenuClick: () => void;
  onSettingsClick: () => void;
  onOpenGuide: (tab?: MenuGuideTab) => void;
  isSettingsOpen: boolean;
  setSettingsOpen: (isOpen: boolean) => void;
  isLoggedIn: boolean;
  handleLogout: () => void;
  installPrompt: any; // NEW: Prop for PWA install prompt
  setInstallPrompt: (prompt: any) => void; // NEW: Setter for PWA install prompt
}

const Header: React.FC<HeaderProps> = ({ onMenuClick, onSettingsClick, onOpenGuide, isSettingsOpen, setSettingsOpen, isLoggedIn, handleLogout, installPrompt, setInstallPrompt }) => {
    const { t, isRTL } = useTranslation(); // Use translation hook
    const [showInstallHint, setShowInstallHint] = useState(true);

    useEffect(() => {
        if (!installPrompt) return;
        const interval = window.setInterval(() => {
            setShowInstallHint((prev) => !prev);
        }, 3200);
        return () => window.clearInterval(interval);
    }, [installPrompt]);

    const handleInstallClick = async () => { // NEW: PWA install logic
        if (!installPrompt) return;
        installPrompt.prompt();
        const { outcome } = await installPrompt.userChoice;
        if (outcome === 'accepted') {
            setInstallPrompt(null);
        }
    };

    return (
        <header dir={isRTL ? 'rtl' : 'ltr'} className="sticky top-0 w-full bg-soft-white dark:bg-dark-blue z-40 flex items-center justify-between gap-1.5 sm:gap-2 px-2.5 py-2.5 sm:p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1 overflow-hidden">
                <button
                  type="button"
                  onClick={onMenuClick}
                  className="md:hidden p-1.5 sm:p-2 rounded-xl bg-emerald-dark/5 dark:bg-emerald-light/10 hover:bg-emerald-dark/15 dark:hover:bg-emerald-light/20 border border-emerald-dark/15 dark:border-emerald-light/20 min-h-[38px] min-w-[38px] sm:min-h-[42px] sm:min-w-[42px] flex items-center justify-center shrink-0 transition-colors"
                  aria-label={t('openMenu' as TranslationKeys)}
                >
                    <Menu className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-dark dark:text-emerald-light" />
                </button>
                 <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1 overflow-hidden">
                    <img
                      src="/assets/aistudio/IQRO_Quran_logo_1848fd23.jpg"
                      alt="IQRO Quran Logo"
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover shadow-sm border border-emerald-dark/20 dark:border-emerald-light/30 shrink-0"
                    />
                    <div className="flex flex-col min-w-0">
                      <h1 className="text-sm sm:text-xl font-bold text-emerald-dark dark:text-emerald-light truncate leading-tight">IQRO Quran</h1>
                      <p className="hidden sm:block text-[10px] text-emerald-700/80 dark:text-emerald-300/80 truncate leading-tight">
                        {t('appSlogan' as TranslationKeys)}
                      </p>
                    </div>
                    <Link
                      to="/donation"
                      onClick={() => triggerHaptic('tap')}
                      className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full bg-gradient-to-r from-[#7030A0] to-emerald-dark hover:opacity-90 text-white text-[11px] sm:text-xs font-semibold shadow-sm transition shrink-0 max-w-[125px] sm:max-w-none"
                      aria-label={t('donation' as TranslationKeys)}
                    >
                      <Coins className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      <span className="truncate">{t('donation' as TranslationKeys)}</span>
                    </Link>
                </div>
            </div>
            <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
                {installPrompt && ( // Show install button with blink-blink + intermittent "save aplikasi disini" hint below
                    <div className="relative flex flex-col items-center">
                        <button
                            type="button"
                            onClick={handleInstallClick}
                            className="p-1.5 sm:p-2 rounded-full bg-emerald-50 dark:bg-emerald-900/40 border border-emerald-300 dark:border-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-800/60 min-h-[36px] min-w-[36px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center animate-highlight-blink"
                            aria-label={t('installApp' as TranslationKeys)}
                            title={t('saveAppHereHint' as TranslationKeys)}
                        >
                            <Download className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-dark dark:text-emerald-light" />
                        </button>
                        {showInstallHint && (
                            <button
                                type="button"
                                onClick={handleInstallClick}
                                className="absolute top-full mt-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full bg-emerald-dark dark:bg-amber-400 text-white dark:text-slate-950 text-[10px] font-bold shadow-md z-50 animate-fade-in"
                            >
                                {t('saveAppHereHint' as TranslationKeys)}
                            </button>
                        )}
                    </div>
                )}
                <button
                    type="button"
                    onClick={() => onOpenGuide('sidebar')}
                    className="p-1.5 sm:p-2 rounded-full hover:bg-gray-200 dark:hover:bg-dark-blue-card min-h-[36px] min-w-[36px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center"
                    aria-label={t('menuGuideBtnLabel' as TranslationKeys)}
                    title={t('menuGuideBtnLabel' as TranslationKeys)}
                >
                    <HelpCircle className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-dark dark:text-emerald-light" />
                </button>
                <button
                    type="button"
                    className="p-1.5 sm:p-2 rounded-full hover:bg-gray-200 dark:hover:bg-dark-blue-card min-h-[36px] min-w-[36px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center"
                    aria-label={t('accessibilitySettings' as TranslationKeys)}
                    title={t('guideHeaderAccessTitle' as TranslationKeys)}
                    onClick={() => onOpenGuide('settings')}
                >
                    <Accessibility className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-dark dark:text-emerald-light" />
                </button>
                <Link to="/" className="p-1.5 sm:p-2 rounded-full hover:bg-gray-200 dark:hover:bg-dark-blue-card min-h-[36px] min-w-[36px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center" aria-label={t('goToHomePage' as TranslationKeys)}>
                    <HomeIcon className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-dark dark:text-emerald-light" />
                </Link>
                <div className="relative">
                    <button onClick={onSettingsClick} className="p-1.5 sm:p-2 rounded-full hover:bg-gray-200 dark:hover:bg-dark-blue-card min-h-[36px] min-w-[36px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center" aria-label={t('openSettings' as TranslationKeys)}>
                        <Cog className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-dark dark:text-emerald-light" />
                    </button>
                    <SettingsDropdown isOpen={isSettingsOpen} onClose={() => setSettingsOpen(false)} isLoggedIn={isLoggedIn} handleLogout={handleLogout} />
                </div>
            </div>
        </header>
    );
};

const Sidebar: React.FC<{ isSidebarOpen: boolean; setSidebarOpen: (isOpen: boolean) => void; onOpenGuide: () => void }> = ({ isSidebarOpen, setSidebarOpen, onOpenGuide }) => {
    const location = useLocation();
    const { t, isRTL } = useTranslation();
    const [isMurotalMenuOpen, setIsMurotalMenuOpen] = useState<boolean>(() =>
      location.pathname.startsWith('/murotal')
    );
    const [isDonationMenuOpen, setIsDonationMenuOpen] = useState<boolean>(() =>
      location.pathname.startsWith('/donation')
    );

    useEffect(() => {
      if (location.pathname.startsWith('/murotal')) {
        setIsMurotalMenuOpen(true);
      }
      if (location.pathname.startsWith('/donation')) {
        setIsDonationMenuOpen(true);
      }
    }, [location.pathname]);

    const currentMurotalTab = new URLSearchParams(location.search).get('tab') === 'video' ? 'video' : 'audio';
    const currentDonationTab =
      location.pathname === '/donation/socialbuzz' ||
      new URLSearchParams(location.search).get('tab') === 'socialbuzz'
        ? 'socialbuzz'
        : 'pi';

    const navItems = [
        { path: '/', icon: HomeIcon, label: t('dashboard' as TranslationKeys) },
        { path: '/mushaf', icon: BookOpen, label: t('mushaf' as TranslationKeys) },
        { path: '/iqro', icon: SpeakingHeadIcon, label: t('learnIqro' as TranslationKeys) },
        { path: '/progres-belajar', icon: BarChart3, label: t('learningProgress' as TranslationKeys) },
        { path: '/guru-ngaji', icon: GraduationCap, label: t('guruNgajiNav' as TranslationKeys) },
        { path: '/murotal', icon: Headphones, label: t('murotal' as TranslationKeys), isMurotalDropdown: true },
        { path: '/tafsir', icon: BookOpen, label: t('tafsir' as TranslationKeys) },
        { path: '/doa', icon: BookHeart, label: t('prayers' as TranslationKeys) },
        { path: '/rekam', icon: Mic, label: t('record' as TranslationKeys) },
        { path: '/setoran-berhadiah', icon: Award, label: t('setoranBerhadiah' as TranslationKeys) }, // NEW: Setoran Berhadiah
        { path: '/doa-keluarga', icon: Users, label: t('familyPrayer' as TranslationKeys) },
    ];

    const staticItems = [
        { path: '/bookmarks', icon: Bookmark, label: t('bookmark' as TranslationKeys) },
        { type: 'link', href: 'mailto:hijr.time+qoriquran@gmail.com', icon: Mail, label: t('contactUs' as TranslationKeys) },
        { type: 'link', href: 'https://sociabuzz.com/syukrankatsiron/tribe', icon: Heart, label: t('supportUs' as TranslationKeys) },
        { path: '/privacy', icon: ShieldCheck, label: t('privacyPolicy' as TranslationKeys) },
        { path: '/terms', icon: FileText, label: t('termsOfService' as TranslationKeys) },
        { path: '/faq', icon: HelpCircle, label: t('faq' as TranslationKeys) },
        { path: '/donation', icon: Coins, label: t('donation' as TranslationKeys), isDonationDropdown: true },
    ];

    const drawerPositionClass = isRTL
      ? `right-0 border-l ${isSidebarOpen ? 'translate-x-0 pointer-events-auto visible' : 'translate-x-full pointer-events-none invisible md:pointer-events-auto md:visible md:translate-x-0'}`
      : `left-0 border-r ${isSidebarOpen ? 'translate-x-0 pointer-events-auto visible' : '-translate-x-full pointer-events-none invisible md:pointer-events-auto md:visible md:translate-x-0'}`;

    return (
        <>
          {isSidebarOpen && (
            <div
              className="fixed inset-0 bg-black/40 z-40 md:hidden transition-opacity"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
          )}
          <aside
            dir={isRTL ? 'rtl' : 'ltr'}
            className={`fixed top-0 ${drawerPositionClass} h-full bg-white dark:bg-dark-blue-card w-64 md:w-56 lg:w-64 z-50 md:z-40 transform transition-transform duration-300 ease-in-out border-gray-200 dark:border-gray-700 flex flex-col shadow-xl md:shadow-none`}
          >
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src="/assets/aistudio/IQRO_Quran_logo_1848fd23.jpg"
                        alt="IQRO Quran Logo"
                        className="w-8 h-8 rounded-full object-cover shadow-sm border border-emerald-dark/20 dark:border-emerald-light/30 shrink-0"
                      />
                      <div className="min-w-0">
                        <h1 className="text-lg font-bold text-emerald-dark dark:text-emerald-light truncate leading-tight">IQRO QURAN</h1>
                        <p className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80 leading-snug line-clamp-2">
                          {t('appSlogan' as TranslationKeys)}
                        </p>
                      </div>
                  </div>
                  <button onClick={() => setSidebarOpen(false)} className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0" aria-label={t('closeMenu' as TranslationKeys)}>
                      <X className="h-6 w-6" />
                  </button>
              </div>
              <nav className="p-3 sm:p-4 flex-grow overflow-y-auto">
                <ul className="space-y-1">
                    {navItems.map(item => {
                        if (item.isMurotalDropdown) {
                          const isMurotalActive = location.pathname.startsWith('/murotal');
                          return (
                            <li key={item.path}>
                              <button
                                type="button"
                                onClick={() => setIsMurotalMenuOpen(prev => !prev)}
                                aria-expanded={isMurotalMenuOpen}
                                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg transition-colors min-h-[44px] text-start ${isMurotalActive ? 'bg-emerald-light/30 text-emerald-dark dark:bg-emerald-dark/50 dark:text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                              >
                                <span className="flex items-center gap-3 min-w-0">
                                  <item.icon className="h-5 w-5 shrink-0" />
                                  <span className="font-medium leading-snug break-words min-w-0">{item.label}</span>
                                </span>
                                <ChevronDown className={`h-4 w-4 shrink-0 transition-transform duration-200 ${isMurotalMenuOpen ? 'rotate-180' : ''}`} />
                              </button>
                              {isMurotalMenuOpen && (
                                <ul className={`mt-1 space-y-1 ${isRTL ? 'pr-7' : 'pl-7'}`}>
                                  <li>
                                    <Link
                                      to="/murotal?tab=audio"
                                      onClick={() => setSidebarOpen(false)}
                                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors min-h-[40px] ${
                                        isMurotalActive && currentMurotalTab === 'audio'
                                          ? 'bg-emerald-dark text-white font-bold shadow-sm'
                                          : 'text-slate-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium'
                                      }`}
                                    >
                                      <Music className="h-4 w-4 shrink-0" />
                                      <span className="truncate">{t('murotalSubAudio' as TranslationKeys)}</span>
                                    </Link>
                                  </li>
                                  <li>
                                    <Link
                                      to="/murotal?tab=video"
                                      onClick={() => setSidebarOpen(false)}
                                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors min-h-[40px] ${
                                        isMurotalActive && currentMurotalTab === 'video'
                                          ? 'bg-emerald-dark text-white font-bold shadow-sm'
                                          : 'text-slate-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium'
                                      }`}
                                    >
                                      <Tv className="h-4 w-4 shrink-0" />
                                      <span className="truncate">{t('murotalSubVideo' as TranslationKeys)}</span>
                                    </Link>
                                  </li>
                                </ul>
                              )}
                            </li>
                          );
                        }
                        return (
                          <li key={item.path}>
                              <Link to={item.path} onClick={() => setSidebarOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors min-h-[44px] text-start ${location.pathname === item.path ? 'bg-emerald-light/30 text-emerald-dark dark:bg-emerald-dark/50 dark:text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                                  { item.label === t('learnIqro' as TranslationKeys)
                                    ? <item.icon className="w-5 text-center text-xl shrink-0" />
                                    : <item.icon className="h-5 w-5 shrink-0" />
                                  }
                                  <span className="font-medium leading-snug break-words min-w-0">{item.label}</span>
                              </Link>
                          </li>
                        );
                    })}
                </ul>
                <hr className="my-4 border-gray-200 dark:border-gray-700" />
                 <ul className="space-y-1">
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          setSidebarOpen(false);
                          onOpenGuide();
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-emerald-dark/10 dark:bg-emerald-light/15 text-emerald-dark dark:text-emerald-light hover:bg-emerald-dark/20 transition-colors min-h-[44px] text-start font-bold"
                      >
                        <HelpCircle className="h-5 w-5 shrink-0" />
                        <span className="leading-snug break-words min-w-0">{t('menuGuideBtnLabel' as TranslationKeys)}</span>
                      </button>
                    </li>
                    {staticItems.map(item => {
                        if ('isDonationDropdown' in item && item.isDonationDropdown) {
                          const isDonationActive = location.pathname.startsWith('/donation');
                          return (
                            <li key={item.path}>
                              <button
                                type="button"
                                onClick={() => setIsDonationMenuOpen(prev => !prev)}
                                aria-expanded={isDonationMenuOpen}
                                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg transition-colors min-h-[44px] text-start ${isDonationActive ? 'bg-emerald-light/30 text-emerald-dark dark:bg-emerald-dark/50 dark:text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                              >
                                <span className="flex items-center gap-3 min-w-0">
                                  <item.icon className="h-5 w-5 shrink-0" />
                                  <span className="font-medium leading-snug break-words min-w-0">{item.label}</span>
                                </span>
                                <ChevronDown className={`h-4 w-4 shrink-0 transition-transform duration-200 ${isDonationMenuOpen ? 'rotate-180' : ''}`} />
                              </button>
                              {isDonationMenuOpen && (
                                <ul className={`mt-1 space-y-1 ${isRTL ? 'pr-7' : 'pl-7'}`}>
                                  <li>
                                    <Link
                                      to="/donation?tab=pi"
                                      onClick={() => setSidebarOpen(false)}
                                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors min-h-[40px] ${
                                        isDonationActive && currentDonationTab === 'pi'
                                          ? 'bg-emerald-dark text-white font-bold shadow-sm'
                                          : 'text-slate-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium'
                                      }`}
                                    >
                                      <Coins className="h-4 w-4 shrink-0" />
                                      <span className="truncate">{t('donationSubPiCoin' as TranslationKeys)}</span>
                                    </Link>
                                  </li>
                                  <li>
                                    <Link
                                      to="/donation?tab=socialbuzz"
                                      onClick={() => setSidebarOpen(false)}
                                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors min-h-[40px] ${
                                        isDonationActive && currentDonationTab === 'socialbuzz'
                                          ? 'bg-emerald-dark text-white font-bold shadow-sm'
                                          : 'text-slate-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium'
                                      }`}
                                    >
                                      <Heart className="h-4 w-4 shrink-0" />
                                      <span className="truncate">{t('donationSubSocialBuzz' as TranslationKeys)}</span>
                                    </Link>
                                  </li>
                                </ul>
                              )}
                            </li>
                          );
                        }
                        return (
                          <li key={item.label}>
                            {item.type === 'link' ? (
                                <a href={item.href} target={item.href.startsWith('http') ? '_blank' : '_self'} rel="noopener noreferrer" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 min-h-[44px] text-start">
                                   <item.icon className="h-5 w-5 shrink-0" />
                                   <span className="font-medium leading-snug break-words min-w-0">{item.label}</span>
                                </a>
                            ) : (
                              <Link to={item.path!} onClick={() => setSidebarOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors min-h-[44px] text-start ${location.pathname === item.path ? 'bg-emerald-light/30 text-emerald-dark dark:bg-emerald-dark/50 dark:text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                                  <item.icon className="h-5 w-5 shrink-0" />
                                  <span className="font-medium leading-snug break-words min-w-0">{item.label}</span>
                              </Link>
                            )}
                          </li>
                        );
                    })}
                </ul>
              </nav>
               <div className="text-center text-xs text-gray-400 p-4 border-t border-gray-200 dark:border-gray-700">
                  <p className="mb-1 font-mono">System V.2.0</p>
                  <p>Te_eR™ Inovative @2026</p>
              </div>
          </aside>
        </>
    );
};

const BottomNav: React.FC = () => {
    const location = useLocation();
    const { t } = useTranslation();
    const navItems = [
        { path: '/mushaf', icon: BookOpen, label: t('mushaf' as TranslationKeys) },
        { path: '/murotal', icon: Headphones, label: t('murotal' as TranslationKeys) },
        { path: '/iqro', icon: SpeakingHeadIcon, label: t('learnIqro' as TranslationKeys), isCenter: true },
        { path: '/setoran-berhadiah', icon: Award, label: t('setoranNavLabel' as TranslationKeys) },
        { path: '/rekam', icon: Mic, label: t('record' as TranslationKeys) },
    ];
    
    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-dark-blue-card border-t border-gray-200 dark:border-gray-700 md:hidden z-30 px-1 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
            <div className="flex justify-around items-center h-16 w-full max-w-full">
                {navItems.map(item => (
                    <Link 
                        to={item.path} 
                        key={item.path} 
                        className={`flex flex-col items-center justify-center flex-1 min-w-0 px-0.5 pt-2 pb-1 transition-all duration-200 min-h-[44px] ${location.pathname === item.path ? 'text-emerald-dark dark:text-gold-light' : 'text-gray-500 dark:text-gray-400'} ${item.isCenter ? 'transform -translate-y-3' : ''}`}
                        aria-label={item.label}
                    >
                        <div className={`flex items-center justify-center rounded-full transition-all duration-200 ${item.isCenter ? 'bg-emerald-dark dark:bg-gold-light p-2 sm:p-2.5 -mt-6 shadow-lg ring-4 ring-white dark:ring-dark-blue-card' : 'p-1.5 sm:p-2'}`}>
                          { item.isCenter
                            ? <IqroBottomNavSvgIcon className="h-8 w-8 sm:h-9 sm:w-9 rounded-full" />
                            : <item.icon className="h-5 w-5 sm:h-6 sm:w-6" />
                          }
                        </div>
                        <span className={`text-[10px] mt-0.5 leading-tight truncate max-w-full px-0.5 text-center ${item.isCenter ? 'font-semibold text-emerald-dark dark:text-gold-light' : ''}`}>{item.label}</span>
                    </Link>
                ))}
            </div>
        </nav>
    );
};

export default App;