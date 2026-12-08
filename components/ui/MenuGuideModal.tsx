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
  Coins,
  Accessibility,
  Download,
  Languages,
  ZoomIn,
  Sun,
  Book,
  Vibrate,
  LogOut,
} from 'lucide-react';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';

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

const MenuGuideModal: React.FC<MenuGuideModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'sidebar',
}) => {
  const { t, isRTL } = useTranslation();
  const [activeTab, setActiveTab] = useState<MenuGuideTab>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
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
      { icon: Mic, titleKey: 'guideSidebarRekamTitle' as TranslationKeys, descKey: 'guideSidebarRekamDesc' as TranslationKeys },
      { icon: Award, titleKey: 'guideSidebarSetoranTitle' as TranslationKeys, descKey: 'guideSidebarSetoranDesc' as TranslationKeys },
      { icon: Users, titleKey: 'guideSidebarFamilyTitle' as TranslationKeys, descKey: 'guideSidebarFamilyDesc' as TranslationKeys },
      { icon: Bookmark, titleKey: 'guideSidebarOtherTitle' as TranslationKeys, descKey: 'guideSidebarOtherDesc' as TranslationKeys },
    ],
    header: [
      { icon: Menu, titleKey: 'guideHeaderMenuBtnTitle' as TranslationKeys, descKey: 'guideHeaderMenuBtnDesc' as TranslationKeys },
      { icon: Coins, titleKey: 'guideHeaderLogoTitle' as TranslationKeys, descKey: 'guideHeaderLogoDesc' as TranslationKeys },
      { icon: HelpCircle, titleKey: 'guideHeaderGuideTitle' as TranslationKeys, descKey: 'guideHeaderGuideDesc' as TranslationKeys },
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
      { icon: Mic, titleKey: 'guideFooterRekamTitle' as TranslationKeys, descKey: 'guideFooterRekamDesc' as TranslationKeys },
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
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm"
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
        <div className="px-5 py-4 sm:px-6 sm:py-5 bg-gradient-to-r from-emerald-dark to-[#055757] text-white flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0 mt-0.5">
              <HelpCircle size={22} className="text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2
                id="menu-guide-modal-title"
                className="text-base sm:text-xl font-extrabold leading-snug break-words"
              >
                {t('menuGuideTitle' as TranslationKeys)}
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100/90 mt-0.5 leading-relaxed">
                {t('menuGuideSubtitle' as TranslationKeys)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('close' as TranslationKeys)}
            className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition min-h-[40px] min-w-[40px] flex items-center justify-center shrink-0"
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
                  className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-emerald-dark/10 dark:bg-emerald-light/15 text-emerald-dark dark:text-emerald-light flex items-center justify-center shrink-0 mt-0.5">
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
      </div>
    </div>
  );
};

export default MenuGuideModal;
