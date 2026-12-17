import React, { useEffect, useState } from 'react';
import {
  X,
  HelpCircle,
  Menu,
  Cog,
  LayoutPanelTop,
  PanelBottom,
  Home,
  BookOpen,
  Headphones,
  Mic,
  Award,
  BarChart3,
  GraduationCap,
  BookHeart,
  Users,
  Bookmark,
  Sparkles,
  Accessibility,
  Download,
  Languages,
  ZoomIn,
  Sun,
  Book,
  Vibrate,
  LogIn,
  LogOut,
} from 'lucide-react';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import AskIqdSvgIcon from './AskIqdIcon';

export type MenuGuideTab = 'sidebar' | 'header' | 'footer' | 'settings';

interface MenuGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: MenuGuideTab;
}

interface GuideEntry {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  titleKey: TranslationKeys;
  descKey: TranslationKeys;
}

const MENU_GUIDE_AUTO_SHOW_KEY = 'iqro_menu_guide_auto_show';

const MenuGuideModal: React.FC<MenuGuideModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'sidebar',
}) => {
  const { t, isRTL } = useTranslation();
  const [activeTab, setActiveTab] = useState<MenuGuideTab>(initialTab);
  const [showAgainNextTime, setShowAgainNextTime] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem(MENU_GUIDE_AUTO_SHOW_KEY) !== 'false';
  });

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setShowAgainNextTime(localStorage.getItem(MENU_GUIDE_AUTO_SHOW_KEY) !== 'false');
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleToggleShowAgain = (checked: boolean) => {
    setShowAgainNextTime(checked);
    try {
      localStorage.setItem(MENU_GUIDE_AUTO_SHOW_KEY, checked ? 'true' : 'false');
    } catch {
      // Ignore storage error
    }
  };

  const handleDontShowAgainClick = () => {
    handleToggleShowAgain(false);
    onClose();
  };

  if (!isOpen) return null;

  const tabs: { id: MenuGuideTab; labelKey: TranslationKeys; icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
    { id: 'sidebar', labelKey: 'menuGuideTabSidebar' as TranslationKeys, icon: Menu },
    { id: 'header', labelKey: 'menuGuideTabHeader' as TranslationKeys, icon: LayoutPanelTop },
    { id: 'footer', labelKey: 'menuGuideTabFooter' as TranslationKeys, icon: PanelBottom },
    { id: 'settings', labelKey: 'menuGuideTabSettings' as TranslationKeys, icon: Cog },
  ];

  const entriesByTab: Record<MenuGuideTab, GuideEntry[]> = {
    sidebar: [
      { icon: Home, titleKey: 'guideSidebarDashboardTitle' as TranslationKeys, descKey: 'guideSidebarDashboardDesc' as TranslationKeys },
      { icon: BookOpen, titleKey: 'guideSidebarMushafTitle' as TranslationKeys, descKey: 'guideSidebarMushafDesc' as TranslationKeys },
      { icon: GraduationCap, titleKey: 'guideSidebarIqroTitle' as TranslationKeys, descKey: 'guideSidebarIqroDesc' as TranslationKeys },
      { icon: BarChart3, titleKey: 'guideSidebarProgressTitle' as TranslationKeys, descKey: 'guideSidebarProgressDesc' as TranslationKeys },
      { icon: GraduationCap, titleKey: 'guideSidebarGuruTitle' as TranslationKeys, descKey: 'guideSidebarGuruDesc' as TranslationKeys },
      { icon: Headphones, titleKey: 'guideSidebarMurotalTitle' as TranslationKeys, descKey: 'guideSidebarMurotalDesc' as TranslationKeys },
      { icon: BookOpen, titleKey: 'guideSidebarTafsirTitle' as TranslationKeys, descKey: 'guideSidebarTafsirDesc' as TranslationKeys },
      { icon: BookHeart, titleKey: 'guideSidebarDoaTitle' as TranslationKeys, descKey: 'guideSidebarDoaDesc' as TranslationKeys },
      { icon: AskIqdSvgIcon, titleKey: 'guideSidebarRekamTitle' as TranslationKeys, descKey: 'guideSidebarRekamDesc' as TranslationKeys },
      { icon: Award, titleKey: 'guideSidebarSetoranTitle' as TranslationKeys, descKey: 'guideSidebarSetoranDesc' as TranslationKeys },
      { icon: Users, titleKey: 'guideSidebarFamilyTitle' as TranslationKeys, descKey: 'guideSidebarFamilyDesc' as TranslationKeys },
      { icon: Bookmark, titleKey: 'guideSidebarOtherTitle' as TranslationKeys, descKey: 'guideSidebarOtherDesc' as TranslationKeys },
    ],
    header: [
      { icon: Menu, titleKey: 'guideHeaderMenuBtnTitle' as TranslationKeys, descKey: 'guideHeaderMenuBtnDesc' as TranslationKeys },
      { icon: Sparkles, titleKey: 'guideHeaderLogoTitle' as TranslationKeys, descKey: 'guideHeaderLogoDesc' as TranslationKeys },
      { icon: HelpCircle, titleKey: 'guideHeaderGuideTitle' as TranslationKeys, descKey: 'guideHeaderGuideDesc' as TranslationKeys },
      { icon: LogIn, titleKey: 'guideHeaderLoginTitle' as TranslationKeys, descKey: 'guideHeaderLoginDesc' as TranslationKeys },
      { icon: Accessibility, titleKey: 'guideHeaderAccessTitle' as TranslationKeys, descKey: 'guideHeaderAccessDesc' as TranslationKeys },
      { icon: Download, titleKey: 'guideHeaderInstallTitle' as TranslationKeys, descKey: 'guideHeaderInstallDesc' as TranslationKeys },
      { icon: Home, titleKey: 'guideHeaderHomeTitle' as TranslationKeys, descKey: 'guideHeaderHomeDesc' as TranslationKeys },
      { icon: Cog, titleKey: 'guideHeaderGearTitle' as TranslationKeys, descKey: 'guideHeaderGearDesc' as TranslationKeys },
    ],
    footer: [
      { icon: BookOpen, titleKey: 'guideFooterMushafTitle' as TranslationKeys, descKey: 'guideFooterMushafDesc' as TranslationKeys },
      { icon: Headphones, titleKey: 'guideFooterMurotalTitle' as TranslationKeys, descKey: 'guideFooterMurotalDesc' as TranslationKeys },
      { icon: GraduationCap, titleKey: 'guideFooterIqroTitle' as TranslationKeys, descKey: 'guideFooterIqroDesc' as TranslationKeys },
      { icon: Award, titleKey: 'guideFooterSetoranTitle' as TranslationKeys, descKey: 'guideFooterSetoranDesc' as TranslationKeys },
      { icon: AskIqdSvgIcon, titleKey: 'guideFooterRekamTitle' as TranslationKeys, descKey: 'guideFooterRekamDesc' as TranslationKeys },
    ],
    settings: [
      { icon: Languages, titleKey: 'guideSettingsLangTitle' as TranslationKeys, descKey: 'guideSettingsLangDesc' as TranslationKeys },
      { icon: ZoomIn, titleKey: 'guideSettingsZoomTitle' as TranslationKeys, descKey: 'guideSettingsZoomDesc' as TranslationKeys },
      { icon: Sun, titleKey: 'guideSettingsThemeTitle' as TranslationKeys, descKey: 'guideSettingsThemeDesc' as TranslationKeys },
      { icon: Book, titleKey: 'guideSettingsReadingTitle' as TranslationKeys, descKey: 'guideSettingsReadingDesc' as TranslationKeys },
      { icon: Vibrate, titleKey: 'guideSettingsHapticsTitle' as TranslationKeys, descKey: 'guideSettingsHapticsDesc' as TranslationKeys },
      { icon: LogOut, titleKey: 'guideSettingsAccountTitle' as TranslationKeys, descKey: 'guideSettingsAccountDesc' as TranslationKeys },
    ],
  };

  const entries = entriesByTab[activeTab];

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-black/60"
      style={{ zoom: 1 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="menu-guide-modal-title"
    >
      <div
        dir={isRTL ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[88vh] flex flex-col bg-white dark:bg-dark-blue-card rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 sm:px-6 sm:py-5 bg-emerald-dark text-white flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#024d4d] flex items-center justify-center shrink-0 mt-0.5">
              <HelpCircle size={22} className="text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2
                id="menu-guide-modal-title"
                className="text-base sm:text-xl font-extrabold leading-snug break-words"
              >
                {t('menuGuideTitle' as TranslationKeys)}
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100 mt-0.5 leading-relaxed">
                {t('menuGuideSubtitle' as TranslationKeys)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('close' as TranslationKeys)}
            className="p-2 rounded-full bg-[#024d4d] hover:bg-[#013b3b] text-white transition min-h-[40px] min-w-[40px] flex items-center justify-center shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="px-4 sm:px-6 py-3 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 shrink-0">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition min-h-[42px] ${
                    isSelected
                      ? 'bg-emerald-dark text-white shadow-sm'
                      : 'bg-white dark:bg-dark-blue-card text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-emerald-dark/40'
                  }`}
                >
                  <Icon size={16} className="shrink-0" />
                  <span className="truncate">{t(tab.labelKey)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain space-y-3 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {entries.map((entry, idx) => {
              const EntryIcon = entry.icon;
              return (
                <div
                  key={`${activeTab}-${idx}`}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-slate-700 text-emerald-dark dark:text-emerald-light flex items-center justify-center shrink-0 mt-0.5">
                    <EntryIcon size={18} />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">
                      {t(entry.titleKey)}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {t(entry.descKey)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Persistent Auto-Show Preference Footer */}
        <div className="px-4 sm:px-6 py-3.5 bg-slate-50 dark:bg-slate-900/70 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none min-h-[40px]">
            <input
              type="checkbox"
              checked={showAgainNextTime}
              onChange={(e) => handleToggleShowAgain(e.target.checked)}
              className="w-4 h-4 accent-emerald-600 rounded cursor-pointer shrink-0"
            />
            <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
              {t('menuGuideShowAgainLabel' as TranslationKeys)}
            </span>
          </label>

          <div className="flex items-center gap-2 justify-end shrink-0">
            <button
              type="button"
              onClick={handleDontShowAgainClick}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-200 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-xs font-bold transition min-h-[40px]"
            >
              <X size={14} className="shrink-0" />
              <span>{t('menuGuideDontShowAgainBtn' as TranslationKeys)}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-emerald-dark hover:bg-emerald-800 text-white text-xs font-bold transition min-h-[40px]"
            >
              {t('close' as TranslationKeys)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MenuGuideModal;
