
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation, Link, Navigate, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HomeIcon, BookOpen, Mic, BrainCircuit, Headphones, BookHeart, Menu, X, Cog, Sun, Moon, Bookmark, Mail, Heart, ShieldCheck, FileText, HelpCircle, Users, Accessibility, Award, Server, Download, Coins, BarChart3, GraduationCap, ChevronDown, Music, Tv } from 'lucide-react'; // Import icons

import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { BookmarkProvider } from './contexts/BookmarkContext';
import { UIProvider, useUI } from './contexts/UIContext';
import { LanguageProvider, useTranslation, TranslationKeys } from './contexts/LanguageContext'; // NEW: Import TranslationKeys
import { PopupProvider } from './contexts/PopupContext';
import { ApiHealthProvider } from './contexts/ApiHealthContext'; // NEW IMPORT
import { PiAuthProvider, usePiAuth } from './contexts/PiAuthContext';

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
import { triggerHaptic } from './utils/haptics';
import OfflineIndicator from './components/ui/OfflineIndicator';
import MenuGuideModal, { MenuGuideTab } from './components/ui/MenuGuideModal';

// Custom Emoji Icon component for 🗣️
const SpeakingHeadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <span role="img" aria-label="Belajar Iqro" className={className}>
        🗣️
    </span>
);


const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <UIProvider>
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
        </UIProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

const AppRoutes: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [hasSeenWelcome, setHasSeenWelcome] = useState(sessionStorage.getItem('hasSeenWelcome') === 'true');
  const { piUser, signOut } = usePiAuth();

  useEffect(() => {
    const loggedIn = localStorage.getItem('isLoggedIn') === 'true' || Boolean(piUser);
    setIsLoggedIn(loggedIn);
  }, [piUser]);

  const handleLogin = () => {
    localStorage.setItem('isLoggedIn', 'true');
    setIsLoggedIn(true);
  };

  const handleLogout = async () => {
    await signOut();
    localStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('hasSeenFamilyPrayerPopup');
    sessionStorage.removeItem('hasSeenWelcome');
    setIsLoggedIn(false);
  };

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
        <motion.div
          key="app"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="h-full"
        >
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
        </motion.div>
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
    const hasSeenPopup = sessionStorage.getItem('hasSeenFamilyPrayerPopup');
    if (!hasSeenPopup) {
      const timer = setTimeout(() => {
        setShowFamilyPrayerPopup(true);
        sessionStorage.setItem('hasSeenFamilyPrayerPopup', 'true');
      }, 1500); // 1.5 second delay
      return () => clearTimeout(timer);
    }
  }, []);
  
  return (
    <div className={`${theme} font-sans w-full max-w-full overflow-x-clip`}>
      <div className="bg-soft-white dark:bg-dark-blue text-gray-800 dark:text-gray-200 min-h-screen w-full max-w-full overflow-x-clip">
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
            <main className="flex-1 min-w-0 w-full max-w-full p-3 sm:p-4 md:p-6 pb-24 md:pb-8 overflow-y-auto overflow-x-clip">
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
        {showFamilyPrayerPopup && <FamilyPrayerPopup onClose={() => setShowFamilyPrayerPopup(false)} />}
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
    const { t } = useTranslation(); // Use translation hook

    const handleInstallClick = async () => { // NEW: PWA install logic
        if (!installPrompt) return;
        installPrompt.prompt();
        const { outcome } = await installPrompt.userChoice;
        if (outcome === 'accepted') {
            setInstallPrompt(null);
        }
    };

    return (
        <header dir={useTranslation().isRTL ? 'rtl' : 'ltr'} className="sticky top-0 w-full bg-soft-white/95 dark:bg-dark-blue/95 z-40 flex items-center justify-between gap-1.5 sm:gap-2 px-2.5 py-2.5 sm:p-4 border-b border-gray-200 dark:border-gray-700">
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
                {installPrompt && ( // NEW: Show install button if prompt is available
                    <button 
                        onClick={handleInstallClick} 
                        className="p-1.5 sm:p-2 rounded-full hover:bg-gray-200 dark:hover:bg-dark-blue-card min-h-[36px] min-w-[36px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center" 
                        aria-label={t('installApp' as TranslationKeys)}
                    >
                        <Download className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-dark dark:text-emerald-light" />
                    </button>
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

    useEffect(() => {
      if (location.pathname.startsWith('/murotal')) {
        setIsMurotalMenuOpen(true);
      }
    }, [location.pathname]);

    const currentMurotalTab = new URLSearchParams(location.search).get('tab') === 'video' ? 'video' : 'audio';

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
        { path: '/donation', icon: Coins, label: t('donation' as TranslationKeys) },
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
                    {staticItems.map(item => (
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
                    ))}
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
        <nav className="fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-dark-blue-card/90 backdrop-blur-md border-t border-gray-200 dark:border-gray-700 md:hidden z-30 px-1">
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
                            ? <img src="/assets/iqro-quran-icon.svg" alt={item.label} className="h-8 w-8 sm:h-9 sm:w-9 rounded-full object-contain" />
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