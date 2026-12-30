
import React, { useState, useEffect, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate, Link, Navigate, Outlet } from 'react-router-dom';
import { HomeIcon, BookOpen, Mic, Headphones, BookHeart, Menu, X, Cog, Bookmark, Mail, Heart, HeartHandshake, ShieldCheck, FileText, HelpCircle, Users, Accessibility, Award, Download, BarChart3, GraduationCap, ChevronDown, Music, Tv, Globe, Sparkles, LogIn } from 'lucide-react'; // Import icons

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
import Login from './pages/Login';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import FAQ from './pages/FAQ';
import PopupEntry from './pages/PopupEntry';
import FamilyPrayerPopup from './components/ui/FamilyPrayerPopup';
import SetoranBerhadiah from './pages/SetoranBerhadiah'; // Import new SetoranBerhadiah page
import CertificatePage from './pages/CertificatePage'; // NEW IMPORT
import Donation from './pages/Donation';
import ProgresBelajar from './pages/ProgresBelajar';
import Review from './pages/Review';
import AiLab from './pages/AiLab';
import HijaiyahPage from './pages/HijaiyahPage';
import OfflineIndicator from './components/ui/OfflineIndicator';
import MenuGuideModal, { MenuGuideTab } from './components/ui/MenuGuideModal';
import AskIqdSvgIcon from './components/ui/AskIqdIcon';
import TtsSetupModal from './components/ui/TtsSetupModal';
import PageLoader from './components/ui/PageLoader';
import RouteSEO from './components/RouteSEO';

const Makhraj3D = React.lazy(() => import('./pages/Makhraj3D'));
const GuruNgaji = React.lazy(() => import('./pages/GuruNgaji'));
const Profile = React.lazy(() => import('./pages/Profile'));
const IqroSignIn = React.lazy(() => import('./pages/IqroSignIn'));
const IqroAdminUsers = React.lazy(() => import('./pages/IqroAdminUsers'));
const AdminStats = React.lazy(() => import('./pages/AdminStats'));
const AdminLogin = React.lazy(() => import('./pages/AdminLogin'));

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
                        <BrowserRouter>
                          <LegacyHashRedirect />
                          <RouteSEO />
                          <AppRoutes />
                          <TtsSetupModal />
                        </BrowserRouter>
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

const LegacyHashRedirect: React.FC = () => {
  const navigate = useNavigate();
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (hash && hash.startsWith('#/')) {
      const targetPath = hash.slice(1);
      if (targetPath.startsWith('/') && !targetPath.startsWith('//')) {
        navigate(targetPath, { replace: true });
      }
    }
  }, [navigate]);
  return null;
};

const AppRoutes: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true);
  const { signOut } = usePiAuth();
  const { signOutFirebase } = useFirebase();
  const { logoutAccount } = useUserAccount();
  const isLoggingOutRef = React.useRef(false);

  const isPrivateAdminRoute =
    location.pathname === '/iqro-sign-in' || location.pathname === '/iqro-admin-users';

  useEffect(() => {
    if (isLoggingOutRef.current) return;
    try {
      if (localStorage.getItem('isLoggedIn') !== 'true') {
        localStorage.setItem('isLoggedIn', 'true');
      }
    } catch {
      // Ignore storage errors
    }
    setIsLoggedIn(true);
  }, []);

  const { firebaseUser } = useFirebase();
  useEffect(() => {
    if (!firebaseUser) return;
    let returnRoute: string | null = null;
    try {
      returnRoute = sessionStorage.getItem('iqro_return_route');
      if (returnRoute) {
        sessionStorage.removeItem('iqro_return_route');
      }
    } catch {
      return;
    }
    if (
      returnRoute &&
      returnRoute.startsWith('/') &&
      !returnRoute.startsWith('//') &&
      location.pathname !== returnRoute
    ) {
      navigate(returnRoute, { replace: true });
    }
  }, [firebaseUser, location.pathname, navigate]);

  const handleLogin = () => {
    try {
      localStorage.setItem('isLoggedIn', 'true');
    } catch {
      // Ignore storage errors
    }
    setIsLoggedIn(true);
  };

  const handleLogout = async () => {
    isLoggingOutRef.current = true;
    try {
      try {
        await signOutFirebase();
      } catch {
        // Ignore if firebase was not active
      }
      await signOut();
      logoutAccount();
      try {
        localStorage.setItem('isLoggedIn', 'true');
      } catch {
        // Ignore storage errors
      }
      sessionStorage.removeItem('hasSeenFamilyPrayerPopup');
      sessionStorage.removeItem('hasSeenMenuGuidePopup');
      setIsLoggedIn(true);
      navigate('/login');
    } finally {
      window.setTimeout(() => {
        isLoggingOutRef.current = false;
      }, 100);
    }
  };

  if (isPrivateAdminRoute) {
    return (
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/iqro-sign-in" element={<IqroSignIn />} />
          <Route path="/iqro-admin-users" element={<IqroAdminUsers />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <div className="h-full">
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<MainLayout isLoggedIn={isLoggedIn} handleLogout={handleLogout} />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
            <Route path="/mushaf" element={<Mushaf />} />
            <Route path="/surah/:number" element={<SurahDetail />} />
            <Route path="/juz/:number" element={<JuzDetail />} />
            <Route path="/iqro" element={<Iqro />} />
            <Route path="/iqro/hijaiyah" element={<HijaiyahPage />} />
            <Route path="/iqro/makhraj-3d" element={<Makhraj3D />} />
            <Route path="/iqro/:levelNumber" element={<IqroDetail />} />
            <Route path="/iqro/:levelNumber/certificate" element={<CertificatePage />} />
            <Route path="/iqro/:levelNumber/certificate/:score" element={<CertificatePage />} />
            <Route path="/murotal" element={<Murotal />} />
            <Route path="/tafsir" element={<Tafsir />} />
            <Route path="/doa" element={<DoaPage />} />
            <Route path="/rekam" element={<Rekam />} />
            <Route path="/ai-lab" element={<AiLab />} />
            <Route path="/makhraj-3d" element={<Makhraj3D />} />
            <Route path="/setoran-berhadiah" element={<SetoranBerhadiah />} /> {/* NEW ROUTE */}
            <Route path="/progres-belajar" element={<ProgresBelajar />} />
            <Route path="/guru-ngaji" element={<GuruNgaji />} />
            <Route path="/profil" element={<Profile />} />
            <Route path="/bookmarks" element={<Bookmarks />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/donation" element={<Donation />} />
            <Route path="/donation/socialbuzz" element={<Donation />} />
            <Route path="/review" element={<Review />} />
            <Route path="/doa-keluarga" element={<PopupEntry />} />
            <Route path="/admin" element={<Navigate to="/iqro-admin-users" replace />} />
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
      </Suspense>
    </div>
  );
};

interface MainLayoutProps {
    isLoggedIn: boolean;
    handleLogout: () => void;
}

const MainLayout: React.FC<MainLayoutProps> = ({ isLoggedIn, handleLogout }) => {
  const { theme } = useTheme();
  const { isRTL } = useTranslation();
  const { isReadingMode } = useUI();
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
            <main className="flex-1 min-w-0 w-full max-w-full p-3 sm:p-4 md:p-6 pb-28 md:pb-14">
              <div className="h-full min-w-0 w-full">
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
    const { firebaseUser } = useFirebase();
    const { currentAccount } = useUserAccount();
    const [showInstallHint, setShowInstallHint] = useState(true);
    const activeAvatarUser = Boolean(firebaseUser || currentAccount);
    const activeAvatarPhoto = firebaseUser?.photoURL || '';
    const activeAvatarInitial = (
      firebaseUser?.displayName ||
      currentAccount?.displayName ||
      currentAccount?.username ||
      firebaseUser?.email ||
      currentAccount?.email ||
      'U'
    )[0].toUpperCase();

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
        <header dir={isRTL ? 'rtl' : 'ltr'} className={`sticky top-0 w-full bg-soft-white dark:bg-dark-blue ${isSettingsOpen ? 'z-[70]' : 'z-40'} flex items-center justify-between gap-1.5 sm:gap-2 px-2.5 py-2.5 sm:p-4 border-b border-gray-200 dark:border-gray-700`}>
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
                <Link
                    to="/login"
                    className="p-1.5 sm:p-2 rounded-full hover:bg-gray-200 dark:hover:bg-dark-blue-card min-h-[36px] min-w-[36px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center"
                    aria-label={t('loginNavLabel' as TranslationKeys)}
                    title={t('loginNavLabel' as TranslationKeys)}
                >
                    <LogIn className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-dark dark:text-emerald-light" />
                </Link>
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
                {activeAvatarUser && (
                    <Link
                        to="/profil"
                        className="p-0.5 rounded-full hover:ring-2 hover:ring-emerald-dark/40 dark:hover:ring-emerald-light/50 min-h-[36px] min-w-[36px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center transition"
                        aria-label={t('profileNavLabel' as TranslationKeys)}
                        title={t('profileNavLabel' as TranslationKeys)}
                    >
                        {activeAvatarPhoto ? (
                            <img
                                src={activeAvatarPhoto}
                                alt={t('profileNavLabel' as TranslationKeys)}
                                referrerPolicy="no-referrer"
                                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-emerald-dark/30 dark:border-emerald-light/40"
                            />
                        ) : (
                            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-dark text-white text-xs sm:text-sm font-extrabold flex items-center justify-center shadow-xs">
                                {activeAvatarInitial}
                            </span>
                        )}
                    </Link>
                )}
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
    const [isIqroMenuOpen, setIsIqroMenuOpen] = useState<boolean>(() =>
      location.pathname.startsWith('/iqro') ||
      location.pathname.startsWith('/progres-belajar') ||
      location.pathname.startsWith('/setoran-berhadiah')
    );
    const [isMushafMenuOpen, setIsMushafMenuOpen] = useState<boolean>(() =>
      location.pathname.startsWith('/mushaf') ||
      location.pathname.startsWith('/surah') ||
      location.pathname.startsWith('/juz') ||
      location.pathname.startsWith('/tafsir')
    );
    const [isMurotalMenuOpen, setIsMurotalMenuOpen] = useState<boolean>(() =>
      location.pathname.startsWith('/murotal')
    );
    const [isDoaMenuOpen, setIsDoaMenuOpen] = useState<boolean>(() =>
      location.pathname.startsWith('/doa')
    );
    const [isDonationMenuOpen, setIsDonationMenuOpen] = useState<boolean>(() =>
      location.pathname.startsWith('/donation')
    );

    useEffect(() => {
      if (
        location.pathname.startsWith('/iqro') ||
        location.pathname.startsWith('/progres-belajar') ||
        location.pathname.startsWith('/setoran-berhadiah')
      ) {
        setIsIqroMenuOpen(true);
      }
      if (
        location.pathname.startsWith('/mushaf') ||
        location.pathname.startsWith('/surah') ||
        location.pathname.startsWith('/juz') ||
        location.pathname.startsWith('/tafsir')
      ) {
        setIsMushafMenuOpen(true);
      }
      if (location.pathname.startsWith('/murotal')) {
        setIsMurotalMenuOpen(true);
      }
      if (location.pathname.startsWith('/doa')) {
        setIsDoaMenuOpen(true);
      }
      if (location.pathname.startsWith('/donation')) {
        setIsDonationMenuOpen(true);
      }
    }, [location.pathname]);

    const currentMurotalTab = new URLSearchParams(location.search).get('tab') === 'video' ? 'video' : 'audio';
    const currentDonationTab = 'socialbuzz';

    const navItems = [
        { path: '/', icon: HomeIcon, label: t('dashboard' as TranslationKeys) },
        { path: '/iqro', icon: SpeakingHeadIcon, label: t('learnIqro' as TranslationKeys), isIqroDropdown: true },
        { path: '/guru-ngaji', icon: GraduationCap, label: t('guruNgajiNav' as TranslationKeys) },
        { path: '/mushaf', icon: BookOpen, label: t('mushaf' as TranslationKeys), isMushafDropdown: true },
        { path: '/murotal', icon: Headphones, label: t('murotal' as TranslationKeys), isMurotalDropdown: true },
        { path: '/doa', icon: BookHeart, label: t('prayers' as TranslationKeys), isDoaDropdown: true },
        { path: '/ai-lab', icon: AskIqdSvgIcon, label: t('aiLabNav' as TranslationKeys) },
    ];

    const staticItems = [
        { path: '/bookmarks', icon: Bookmark, label: t('bookmark' as TranslationKeys) },
        { type: 'link', href: 'mailto:hijr.time+iqroquran@gmail.com', icon: Mail, label: t('contactUs' as TranslationKeys) },
        { path: '/privacy', icon: ShieldCheck, label: t('privacyPolicy' as TranslationKeys) },
        { path: '/terms', icon: FileText, label: t('termsOfService' as TranslationKeys) },
        { path: '/faq', icon: HelpCircle, label: t('faq' as TranslationKeys) },
        { path: '/donation', icon: HeartHandshake, label: t('supportUs' as TranslationKeys), isDonationDropdown: true },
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
                        if ('isIqroDropdown' in item && item.isIqroDropdown) {
                          const isIqroActive =
                            location.pathname.startsWith('/iqro') ||
                            location.pathname.startsWith('/progres-belajar') ||
                            location.pathname.startsWith('/setoran-berhadiah');
                          return (
                            <li key={item.path}>
                              <button
                                type="button"
                                onClick={() => setIsIqroMenuOpen(prev => !prev)}
                                aria-expanded={isIqroMenuOpen}
                                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg transition-colors min-h-[44px] text-start ${isIqroActive ? 'bg-emerald-light/30 text-emerald-dark dark:bg-emerald-dark/50 dark:text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                              >
                                <span className="flex items-center gap-3 min-w-0">
                                  <item.icon className="w-5 text-center text-xl shrink-0" />
                                  <span className="font-medium leading-snug break-words min-w-0">{item.label}</span>
                                </span>
                                <ChevronDown className={`h-4 w-4 shrink-0 transition-transform duration-200 ${isIqroMenuOpen ? 'rotate-180' : ''}`} />
                              </button>
                              {isIqroMenuOpen && (
                                <ul className={`mt-1 space-y-1 ${isRTL ? 'pr-7' : 'pl-7'}`}>
                                  <li>
                                    <Link
                                      to="/iqro"
                                      onClick={() => setSidebarOpen(false)}
                                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors min-h-[40px] ${
                                        location.pathname.startsWith('/iqro')
                                          ? 'bg-emerald-dark text-white font-bold shadow-sm'
                                          : 'text-slate-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium'
                                      }`}
                                    >
                                      <BookOpen className="h-4 w-4 shrink-0" />
                                      <span className="truncate">{t('learnIqro' as TranslationKeys)}</span>
                                    </Link>
                                  </li>
                                  <li>
                                    <Link
                                      to="/progres-belajar"
                                      onClick={() => setSidebarOpen(false)}
                                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors min-h-[40px] ${
                                        location.pathname.startsWith('/progres-belajar')
                                          ? 'bg-emerald-dark text-white font-bold shadow-sm'
                                          : 'text-slate-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium'
                                      }`}
                                    >
                                      <BarChart3 className="h-4 w-4 shrink-0" />
                                      <span className="truncate">{t('learningProgress' as TranslationKeys)}</span>
                                    </Link>
                                  </li>
                                  <li>
                                    <Link
                                      to="/setoran-berhadiah"
                                      onClick={() => setSidebarOpen(false)}
                                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors min-h-[40px] ${
                                        location.pathname.startsWith('/setoran-berhadiah')
                                          ? 'bg-emerald-dark text-white font-bold shadow-sm'
                                          : 'text-slate-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium'
                                      }`}
                                    >
                                      <Award className="h-4 w-4 shrink-0" />
                                      <span className="truncate">{t('setoranBerhadiah' as TranslationKeys)}</span>
                                    </Link>
                                  </li>
                                </ul>
                              )}
                            </li>
                          );
                        }
                        if ('isMushafDropdown' in item && item.isMushafDropdown) {
                          const isMushafActive =
                            location.pathname.startsWith('/mushaf') ||
                            location.pathname.startsWith('/surah') ||
                            location.pathname.startsWith('/juz') ||
                            location.pathname.startsWith('/tafsir');
                          return (
                            <li key={item.path}>
                              <button
                                type="button"
                                onClick={() => setIsMushafMenuOpen(prev => !prev)}
                                aria-expanded={isMushafMenuOpen}
                                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg transition-colors min-h-[44px] text-start ${isMushafActive ? 'bg-emerald-light/30 text-emerald-dark dark:bg-emerald-dark/50 dark:text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                              >
                                <span className="flex items-center gap-3 min-w-0">
                                  <item.icon className="h-5 w-5 shrink-0" />
                                  <span className="font-medium leading-snug break-words min-w-0">{item.label}</span>
                                </span>
                                <ChevronDown className={`h-4 w-4 shrink-0 transition-transform duration-200 ${isMushafMenuOpen ? 'rotate-180' : ''}`} />
                              </button>
                              {isMushafMenuOpen && (
                                <ul className={`mt-1 space-y-1 ${isRTL ? 'pr-7' : 'pl-7'}`}>
                                  <li>
                                    <Link
                                      to="/mushaf"
                                      onClick={() => setSidebarOpen(false)}
                                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors min-h-[40px] ${
                                        location.pathname.startsWith('/mushaf') ||
                                        location.pathname.startsWith('/surah') ||
                                        location.pathname.startsWith('/juz')
                                          ? 'bg-emerald-dark text-white font-bold shadow-sm'
                                          : 'text-slate-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium'
                                      }`}
                                    >
                                      <BookOpen className="h-4 w-4 shrink-0" />
                                      <span className="truncate">{t('mushaf' as TranslationKeys)}</span>
                                    </Link>
                                  </li>
                                  <li>
                                    <Link
                                      to="/tafsir"
                                      onClick={() => setSidebarOpen(false)}
                                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors min-h-[40px] ${
                                        location.pathname.startsWith('/tafsir')
                                          ? 'bg-emerald-dark text-white font-bold shadow-sm'
                                          : 'text-slate-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium'
                                      }`}
                                    >
                                      <FileText className="h-4 w-4 shrink-0" />
                                      <span className="truncate">{t('tafsir' as TranslationKeys)}</span>
                                    </Link>
                                  </li>
                                </ul>
                              )}
                            </li>
                          );
                        }
                        if ('isDoaDropdown' in item && item.isDoaDropdown) {
                          const isDoaActive = location.pathname.startsWith('/doa');
                          return (
                            <li key={item.path}>
                              <button
                                type="button"
                                onClick={() => setIsDoaMenuOpen(prev => !prev)}
                                aria-expanded={isDoaMenuOpen}
                                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg transition-colors min-h-[44px] text-start ${isDoaActive ? 'bg-emerald-light/30 text-emerald-dark dark:bg-emerald-dark/50 dark:text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                              >
                                <span className="flex items-center gap-3 min-w-0">
                                  <item.icon className="h-5 w-5 shrink-0" />
                                  <span className="font-medium leading-snug break-words min-w-0">{item.label}</span>
                                </span>
                                <ChevronDown className={`h-4 w-4 shrink-0 transition-transform duration-200 ${isDoaMenuOpen ? 'rotate-180' : ''}`} />
                              </button>
                              {isDoaMenuOpen && (
                                <ul className={`mt-1 space-y-1 ${isRTL ? 'pr-7' : 'pl-7'}`}>
                                  <li>
                                    <Link
                                      to="/doa"
                                      onClick={() => setSidebarOpen(false)}
                                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors min-h-[40px] ${
                                        location.pathname === '/doa'
                                          ? 'bg-emerald-dark text-white font-bold shadow-sm'
                                          : 'text-slate-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium'
                                      }`}
                                    >
                                      <BookHeart className="h-4 w-4 shrink-0" />
                                      <span className="truncate">{t('prayers' as TranslationKeys)}</span>
                                    </Link>
                                  </li>
                                  <li>
                                    <Link
                                      to="/doa-keluarga"
                                      onClick={() => setSidebarOpen(false)}
                                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors min-h-[40px] ${
                                        location.pathname.startsWith('/doa-keluarga')
                                          ? 'bg-emerald-dark text-white font-bold shadow-sm'
                                          : 'text-slate-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium'
                                      }`}
                                    >
                                      <Users className="h-4 w-4 shrink-0" />
                                      <span className="truncate">{t('familyPrayer' as TranslationKeys)}</span>
                                    </Link>
                                  </li>
                                </ul>
                              )}
                            </li>
                          );
                        }
                        if ('isMurotalDropdown' in item && item.isMurotalDropdown) {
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
               <div className="text-center text-xs text-gray-400 p-4 border-t border-gray-200 dark:border-gray-700 space-y-2.5">
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      {t('findUsLabel' as TranslationKeys)}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      {/* Facebook */}
                      <a
                        href="https://facebook.com/iqroalquran1"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Facebook"
                        title="Facebook"
                        className="w-8 h-8 rounded-full bg-blue-50 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-slate-700 text-blue-600 dark:text-blue-400 flex items-center justify-center transition"
                      >
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                          <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46H15.2c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z" />
                        </svg>
                      </a>
                      {/* Instagram */}
                      <a
                        href="https://www.instagram.com/iqroalquran1"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Instagram"
                        title="Instagram"
                        className="w-8 h-8 rounded-full bg-pink-50 dark:bg-slate-800 hover:bg-pink-100 dark:hover:bg-slate-700 text-pink-600 dark:text-pink-400 flex items-center justify-center transition"
                      >
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                          <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
                        </svg>
                      </a>
                      {/* Threads */}
                      <a
                        href="https://www.threads.com/@iqroalquran1"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Threads"
                        title="Threads"
                        className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 flex items-center justify-center transition"
                      >
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                          <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32l-1.757-1.182c.98-1.454 2.513-2.259 4.488-2.259h.044c3.192.02 5.063 1.984 5.265 5.468.09.04.181.08.271.124 1.175.573 2.094 1.473 2.589 2.603.758 1.733.839 4.585-1.484 6.86C17.855 23.164 15.533 23.978 12.186 24Zm.14-8.338c-.197 0-.396.006-.593.018-1.976.113-3.116 1.07-3.057 2.148.037.684.644 1.416 2.11 1.337 1.309-.071 2.752-.568 3.237-3.285a10.45 10.45 0 0 0-1.7-.218Z" />
                        </svg>
                      </a>
                      {/* YouTube */}
                      <a
                        href="https://www.youtube.com/@iqroalquran1"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="YouTube"
                        title="YouTube"
                        className="w-8 h-8 rounded-full bg-rose-50 dark:bg-slate-800 hover:bg-rose-100 dark:hover:bg-slate-700 text-rose-600 dark:text-rose-400 flex items-center justify-center transition"
                      >
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                          <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.55A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.55 9.38.55 9.38.55s7.5 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81ZM9.54 15.57V8.43L15.82 12l-6.28 3.57Z" />
                        </svg>
                      </a>
                      {/* WhatsApp */}
                      <a
                        href="https://whatsapp.com/channel/0029VaFq18XICVfhfePyMb1d"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="WhatsApp"
                        title="WhatsApp"
                        className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-slate-700 text-emerald-700 dark:text-emerald-300 flex items-center justify-center transition"
                      >
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                          <path d="M12.03 2a9.94 9.94 0 0 0-8.49 15.13L2 22l5.02-1.48A9.95 9.95 0 1 0 12.03 2Zm5.8 14.08c-.25.7-1.44 1.34-2 1.42-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.37-5.15-4.57-.15-.2-1.23-1.64-1.23-3.13s.78-2.22 1.06-2.52c.28-.3.6-.38.8-.38h.58c.18 0 .43-.07.68.52.25.6.85 2.08.92 2.23.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.3.32-.13.62.18.3.78 1.29 1.67 2.09 1.15 1.02 2.12 1.34 2.42 1.49.3.15.48.13.65-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.77.84 2.07.99.3.15.5.22.58.35.07.12.07.72-.18 1.42Z" />
                        </svg>
                      </a>
                      {/* TikTok */}
                      <a
                        href="https://tiktok.com/@iqroalquran"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="TikTok"
                        title="TikTok"
                        className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white flex items-center justify-center transition"
                      >
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.34 6.34 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07Z" />
                        </svg>
                      </a>
                      {/* Website */}
                      <a
                        href="https://iqroquran.online"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Website"
                        title="Website"
                        className="w-8 h-8 rounded-full bg-blue-50 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-slate-700 text-blue-700 dark:text-blue-300 flex items-center justify-center transition"
                      >
                        <Globe className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                  <div className="pt-1 border-t border-gray-100 dark:border-gray-700/60">
                    <p className="mb-1 font-mono">System V.2.0</p>
                    <p>Te_eR™ Inovative @2026</p>
                  </div>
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
        { path: '/ai-lab', icon: AskIqdSvgIcon, label: t('askIqdNav' as TranslationKeys) },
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