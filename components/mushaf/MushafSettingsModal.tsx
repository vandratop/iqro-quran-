import React, { useState } from 'react';
import {
  X,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Sun,
  Moon,
  BookOpen,
  Contrast,
  Minus,
  Plus,
  Check,
  Palette,
} from 'lucide-react';
import { TAJWID_8_RULES } from './TajwidInfoModal';
import {
  MUSHAF_FONT_OPTIONS,
  MUSHAF_TAFSIR_OPTIONS,
  MUSHAF_SOFT_THEMES,
  MushafSoftThemeId,
  QORI_LIST,
  getQoriById,
} from '../../data/mushafMeta';
import {
  MushafSettingsState,
  MushafFontId,
  MushafTafsirId,
  MushafReadingTheme,
  getArabicFontPxFromLevel,
  getTranslationFontPxFromLevel,
  getMushafFontClass,
  renderTajwidArabic,
} from '../../utils/mushafSettings';
import { getMushafUI } from '../../utils/mushafI18n';

type SettingsTab = 'arab' | 'terjemahan' | 'kata' | 'themes';

interface MushafSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: MushafSettingsState;
  onUpdate: (patch: Partial<MushafSettingsState>) => void;
  activeLanguageLabel?: string;
  translationSourceLabel?: string;
  languageCode?: string;
}

const PREVIEW_ARABIC = 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ';

const PREVIEW_WORDS = [
  { arabic: 'بِسْمِ', latin: "bis'mi", meaning: 'bism' },
  { arabic: 'اللّٰهِ', latin: 'l-lahi', meaning: 'Allah' },
  { arabic: 'الرَّحْمٰنِ', latin: 'l-raḥmāni', meaning: 'Ar-Rahman' },
  { arabic: 'الرَّحِيْمِ', latin: 'l-raḥīmi', meaning: 'Ar-Rahim' },
];

export const MushafSettingsModal: React.FC<MushafSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdate,
  activeLanguageLabel = 'English',
  translationSourceLabel = 'AlQuran Cloud / Quran.com',
  languageCode,
}) => {
  const ui = getMushafUI(languageCode);
  const [activeTab, setActiveTab] = useState<SettingsTab>('arab');
  const [isQoriPickerOpen, setIsQoriPickerOpen] = useState(false);
  const [isTafsirPickerOpen, setIsTafsirPickerOpen] = useState(false);
  const [isTajwidGuideOpen, setIsTajwidGuideOpen] = useState(false);

  if (!isOpen) return null;

  const selectedQori = getQoriById(settings.selectedQoriId);
  const selectedTafsir =
    MUSHAF_TAFSIR_OPTIONS.find((t) => t.id === settings.tafsirSource) || MUSHAF_TAFSIR_OPTIONS[0];
  const fontClass = getMushafFontClass(settings.fontFamily);
  const arabicPreviewPx = Math.min(44, getArabicFontPxFromLevel(settings.arabicFontSizeLevel));
  const transPreviewPx = getTranslationFontPxFromLevel(settings.translationFontSizeLevel);

  const getThemeDisplayName = (id: MushafSoftThemeId): string => {
    switch (id) {
      case 'cream':
        return ui.themeCreamName;
      case 'green':
        return ui.themeGreenName;
      case 'pink':
        return ui.themePinkName;
      case 'purple':
        return ui.themePurpleName;
      case 'blue':
        return ui.themeBlueName;
    }
  };

  const renderTampilanSection = (includeStartup = false) => (
    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{ui.displayHeading}</h4>

      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-slate-800 dark:text-slate-200">{ui.themeLabel}</span>
        <div className="inline-flex items-center bg-[#edf2ef] dark:bg-slate-800 p-1 rounded-full gap-0.5">
          {(
            [
              { id: 'auto', icon: Contrast, label: ui.themeAuto },
              { id: 'light', icon: Sun, label: ui.themeLight },
              { id: 'dark', icon: Moon, label: ui.themeDark },
              { id: 'sepia', icon: BookOpen, label: ui.themeSepia },
            ] as Array<{ id: MushafReadingTheme; icon: React.ComponentType<{ size?: number }>; label: string }>
          ).map((opt) => {
            const Icon = opt.icon;
            const active = settings.readingTheme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                title={opt.label}
                aria-label={`${ui.themeLabel}: ${opt.label}`}
                onClick={() => onUpdate({ readingTheme: opt.id })}
                className={`w-10 h-9 rounded-full flex items-center justify-center transition-all ${
                  active
                    ? 'bg-white dark:bg-slate-700 text-[#146c43] dark:text-emerald-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon size={17} />
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex items-start justify-between gap-3 cursor-pointer">
        <div>
          <p className="text-sm font-medium text-slate-900 dark:text-white leading-snug">
            {ui.fullscreenReading}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {ui.fullscreenReadingDesc}
          </p>
        </div>
        <button
          type="button"
          role="checkbox"
          aria-checked={settings.fullscreenReading}
          onClick={() => onUpdate({ fullscreenReading: !settings.fullscreenReading })}
          className={`w-5 h-5 rounded mt-0.5 flex items-center justify-center border shrink-0 transition-colors ${
            settings.fullscreenReading
              ? 'bg-[#146c43] border-[#146c43] text-white'
              : 'border-slate-400 bg-white dark:bg-slate-900'
          }`}
        >
          {settings.fullscreenReading && <Check size={14} strokeWidth={3} />}
        </button>
      </label>

      <label className="flex items-start justify-between gap-3 cursor-pointer">
        <div>
          <p className="text-sm font-medium text-slate-900 dark:text-white leading-snug">
            {ui.sideBySideTranslation}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {ui.sideBySideTranslationDesc}
          </p>
        </div>
        <button
          type="button"
          role="checkbox"
          aria-checked={settings.sideBySideTranslation}
          onClick={() => onUpdate({ sideBySideTranslation: !settings.sideBySideTranslation })}
          className={`w-5 h-5 rounded mt-0.5 flex items-center justify-center border shrink-0 transition-colors ${
            settings.sideBySideTranslation
              ? 'bg-[#146c43] border-[#146c43] text-white'
              : 'border-slate-400 bg-white dark:bg-slate-900'
          }`}
        >
          {settings.sideBySideTranslation && <Check size={14} strokeWidth={3} />}
        </button>
      </label>

      <label className="flex items-center justify-between gap-3 cursor-pointer">
        <span className="text-sm font-medium text-slate-900 dark:text-white">
          {ui.pageFlipSound}
        </span>
        <button
          type="button"
          role="checkbox"
          aria-checked={settings.pageFlipSound}
          onClick={() => onUpdate({ pageFlipSound: !settings.pageFlipSound })}
          className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 transition-colors ${
            settings.pageFlipSound
              ? 'bg-[#146c43] border-[#146c43] text-white'
              : 'border-slate-400 bg-white dark:bg-slate-900'
          }`}
        >
          {settings.pageFlipSound && <Check size={14} strokeWidth={3} />}
        </button>
      </label>

      {includeStartup && (
        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="text-sm font-medium text-slate-900 dark:text-white">
            {ui.startupBehavior}
          </span>
          <div className="inline-flex bg-[#edf2ef] dark:bg-slate-800 p-1 rounded-full">
            {(['lanjutkan', 'beranda'] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => onUpdate({ startupBehavior: opt })}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  settings.startupBehavior === opt
                    ? 'bg-slate-200/90 dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {opt === 'lanjutkan' ? ui.startupContinue : ui.startupHome}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-end bg-black/45 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ui.mushafSettings}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[390px] h-full max-h-[100dvh] bg-white dark:bg-dark-blue-card shadow-2xl flex flex-col overflow-hidden relative"
      >
        {/* Top 4-Tab Bar: Arab | Terjemahan | Kata per kata | Themes */}
        <div className="flex items-center justify-between gap-1 px-3 pt-3 border-b border-slate-200 dark:border-slate-700 shrink-0">
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar min-w-0">
            {(
              [
                { id: 'arab', label: ui.settingsTabArabic },
                { id: 'terjemahan', label: ui.settingsTabTranslation },
                { id: 'kata', label: ui.settingsTabWordByWord },
                { id: 'themes', label: ui.settingsTabThemes },
              ] as Array<{ id: SettingsTab; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'border-[#146c43] text-[#146c43] dark:text-emerald-400 dark:border-emerald-400 font-semibold'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.closeLabel}
            className="p-1.5 mb-2 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* ============ TAB 1: ARAB ============ */}
          {activeTab === 'arab' && (
            <>
              <div className="p-4 rounded-2xl bg-[#f1f6f3] dark:bg-slate-800/80 border border-[#e2ece5] dark:border-slate-700 space-y-3">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 border-b border-[#dde7e0] dark:border-slate-700 pb-2">
                  {ui.previewLabel}
                </p>
                <p
                  dir="rtl"
                  lang="ar"
                  className={`${fontClass} text-center text-slate-900 dark:text-white leading-[2.1] py-1`}
                  style={{ fontSize: `${arabicPreviewPx}px` }}
                >
                  {settings.scriptMode === 'tajwid'
                    ? renderTajwidArabic(PREVIEW_ARABIC)
                    : PREVIEW_ARABIC}
                  <span className="mushaf-ayah-marker">١</span>
                </p>
                <p
                  className="text-slate-600 dark:text-slate-300 leading-relaxed"
                  style={{ fontSize: `${Math.max(13, transPreviewPx - 1)}px` }}
                >
                  {ui.themeSampleLatin}
                </p>
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-2 bg-[#edf2ef] dark:bg-slate-800 p-1 rounded-full">
                  <button
                    type="button"
                    onClick={() => onUpdate({ scriptMode: 'usmani' })}
                    className={`py-2.5 rounded-full text-sm font-semibold transition-all ${
                      settings.scriptMode === 'usmani'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {ui.scriptUsmani}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdate({ scriptMode: 'tajwid' })}
                    className={`py-2.5 rounded-full text-sm font-semibold transition-all ${
                      settings.scriptMode === 'tajwid'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {ui.scriptTajwid}
                  </button>
                </div>
                {/* Inline 8-Color Tajwid Guide Panel (exact Screenshot 3 design) */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setIsTajwidGuideOpen((v) => !v)}
                    aria-expanded={isTajwidGuideOpen}
                    className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        {ui.tajwidColorsHeading}
                      </span>
                      <span className="inline-flex items-center gap-1 shrink-0" aria-hidden="true">
                        {TAJWID_8_RULES.map((rule) => (
                          <span
                            key={rule.id}
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: rule.hex }}
                          />
                        ))}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                      {isTajwidGuideOpen ? ui.tajwidHideLabel : ui.tajwidShowLabel}
                      {isTajwidGuideOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </span>
                  </button>

                  {isTajwidGuideOpen && (
                    <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                      {TAJWID_8_RULES.map((rule) => (
                        <div key={rule.id} className="flex items-start gap-2.5">
                          <span
                            className="w-3 h-3 rounded-full shrink-0 mt-1"
                            style={{ backgroundColor: rule.hex }}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-slate-900 dark:text-white leading-snug">
                              {ui[rule.titleKey]}
                            </p>
                            <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-snug">
                              {ui[rule.descKey]}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="mushaf-font-select"
                  className="text-sm font-medium text-slate-900 dark:text-white shrink-0 max-w-[90px]"
                >
                  {ui.fontStyle}
                </label>
                <div className="relative flex-1">
                  <select
                    id="mushaf-font-select"
                    value={settings.fontFamily}
                    onChange={(e) => onUpdate({ fontFamily: e.target.value as MushafFontId })}
                    className="w-full appearance-none pl-4 pr-9 py-2.5 rounded-xl bg-[#edf2ef] dark:bg-slate-800 border border-[#dce6df] dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-white outline-none focus:border-[#146c43] cursor-pointer"
                  >
                    {MUSHAF_FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 dark:text-slate-300"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-900 dark:text-white">
                  {ui.fontSize}
                </span>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    aria-label="-"
                    onClick={() =>
                      onUpdate({ arabicFontSizeLevel: Math.max(1, settings.arabicFontSizeLevel - 1) })
                    }
                    className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-[#edf2ef] dark:hover:bg-slate-800"
                  >
                    <Minus size={18} />
                  </button>
                  <span className="w-6 text-center text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                    {settings.arabicFontSizeLevel}
                  </span>
                  <button
                    type="button"
                    aria-label="+"
                    onClick={() =>
                      onUpdate({ arabicFontSizeLevel: Math.min(7, settings.arabicFontSizeLevel + 1) })
                    }
                    className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-[#edf2ef] dark:hover:bg-slate-800"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsQoriPickerOpen(true)}
                className="w-full flex items-center justify-between gap-3 p-4 rounded-2xl bg-[#f1f6f3] dark:bg-slate-800/80 border border-[#e0ebe4] dark:border-slate-700 hover:border-[#146c43] text-left transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{ui.selectedQori}</p>
                  <p className="text-[15px] font-bold text-slate-900 dark:text-white truncate mt-0.5">
                    {selectedQori.name}
                  </p>
                </div>
                <ChevronRight size={18} className="text-slate-500 shrink-0" />
              </button>

              {renderTampilanSection(false)}
            </>
          )}

          {/* ============ TAB 2: TERJEMAHAN & TAFSIR ============ */}
          {activeTab === 'terjemahan' && (
            <>
              <div className="p-4 rounded-2xl bg-[#f1f6f3] dark:bg-slate-800/80 border border-[#e2ece5] dark:border-slate-700 space-y-2.5">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 border-b border-[#dde7e0] dark:border-slate-700 pb-2">
                  {ui.previewLabel}
                </p>
                <p
                  className="text-slate-800 dark:text-slate-100 leading-relaxed"
                  style={{ fontSize: `${transPreviewPx}px` }}
                >
                  {ui.themeSampleLatin}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium text-slate-900 dark:text-white leading-snug max-w-[140px]">
                  {ui.translationFontSize}
                </span>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    aria-label="-"
                    onClick={() =>
                      onUpdate({
                        translationFontSizeLevel: Math.max(1, settings.translationFontSizeLevel - 1),
                      })
                    }
                    className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-[#edf2ef] dark:hover:bg-slate-800"
                  >
                    <Minus size={18} />
                  </button>
                  <span className="w-6 text-center text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                    {settings.translationFontSizeLevel}
                  </span>
                  <button
                    type="button"
                    aria-label="+"
                    onClick={() =>
                      onUpdate({
                        translationFontSizeLevel: Math.min(6, settings.translationFontSizeLevel + 1),
                      })
                    }
                    className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-[#edf2ef] dark:hover:bg-slate-800"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {ui.activeTranslationPrefix} ({activeLanguageLabel}): {translationSourceLabel}.
              </p>

              {/* All 3 Tafsir sources from Tafsir page database */}
              <div className="space-y-2">
                <p className="text-xs text-slate-600 dark:text-slate-300">{ui.tafsirSourceLabel}</p>
                <button
                  type="button"
                  onClick={() => setIsTafsirPickerOpen(true)}
                  className="w-full flex items-center justify-between gap-2 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white hover:border-[#146c43] text-left"
                >
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{selectedTafsir.label}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {selectedTafsir.arabicName} · {selectedTafsir.languageCountLabel}
                    </p>
                  </div>
                  <ChevronDown size={16} className="text-slate-500 shrink-0" />
                </button>
              </div>

              {renderTampilanSection(true)}
            </>
          )}

          {/* ============ TAB 3: KATA PER KATA ============ */}
          {activeTab === 'kata' && (
            <>
              <div className="p-4 rounded-2xl bg-[#f1f6f3] dark:bg-slate-800/80 border border-[#e2ece5] dark:border-slate-700 space-y-4">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 border-b border-[#dde7e0] dark:border-slate-700 pb-2">
                  {ui.previewLabel}
                </p>
                <p
                  dir="rtl"
                  lang="ar"
                  className={`${fontClass} text-center text-slate-900 dark:text-white text-[32px] leading-[1.9]`}
                >
                  {renderTajwidArabic(PREVIEW_ARABIC)}
                  <span className="mushaf-ayah-marker">١</span>
                </p>
                <div className="grid grid-cols-3 gap-2" dir="rtl">
                  {PREVIEW_WORDS.map((w, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#dce6df] dark:border-slate-700 text-center flex flex-col items-center gap-1"
                    >
                      <span
                        className={`${fontClass} text-xl text-slate-900 dark:text-white leading-snug`}
                      >
                        {w.arabic}
                      </span>
                      <span className="text-[11px] italic text-slate-500 dark:text-slate-400" dir="ltr">
                        {w.latin}
                      </span>
                      <span className="text-[11px] font-medium text-slate-800 dark:text-slate-200 leading-tight" dir="ltr">
                        {w.meaning}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {ui.wordByWordDisclaimer}
                </p>
              </div>

              <div className="flex items-center justify-between">
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  {ui.wordByWordTitle}
                </h4>
                <span className="px-3.5 py-1.5 rounded-full bg-[#edf2ef] dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {activeLanguageLabel}
                </span>
              </div>

              <p className="text-xs italic leading-relaxed text-slate-500 dark:text-slate-400">
                {ui.wordByWordDisclaimer}
              </p>

              <div className="space-y-2">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {ui.wordHoverHeading}
                </p>
                <button
                  type="button"
                  onClick={() => onUpdate({ wordHoverTranslation: !settings.wordHoverTranslation })}
                  className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                    settings.wordHoverTranslation
                      ? 'bg-[#e8f3ec] border-[#146c43] text-[#146c43] dark:bg-emerald-900/40 dark:text-emerald-300'
                      : 'bg-[#edf2ef] border-transparent text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {ui.translationLabel}
                </button>
                <p className="text-xs text-slate-500 dark:text-slate-400">{ui.wordHoverDesc}</p>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {ui.wordBelowHeading}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdate({ wordBelowTranslation: !settings.wordBelowTranslation })}
                    className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                      settings.wordBelowTranslation
                        ? 'bg-[#e8f3ec] border-[#146c43] text-[#146c43] dark:bg-emerald-900/40 dark:text-emerald-300'
                        : 'bg-[#edf2ef] border-transparent text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {ui.translationLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate({ wordBelowTransliteration: !settings.wordBelowTransliteration })
                    }
                    className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                      settings.wordBelowTransliteration
                        ? 'bg-[#e8f3ec] border-[#146c43] text-[#146c43] dark:bg-emerald-900/40 dark:text-emerald-300'
                        : 'bg-[#edf2ef] border-transparent text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {ui.transliterationLabel}
                  </button>
                </div>
              </div>

              {renderTampilanSection(false)}
            </>
          )}

          {/* ============ TAB 4: THEMES (5 SOFT EYE-FRIENDLY THEMES WITH LIVE PREVIEW) ============ */}
          {activeTab === 'themes' && (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#e8f3ec] dark:bg-emerald-900/40 flex items-center justify-center shrink-0 mt-0.5">
                  <Palette size={16} className="text-[#146c43] dark:text-emerald-300" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {ui.softThemesHeading}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
                    {ui.softThemesDesc}
                  </p>
                </div>
              </div>

              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {ui.applyThemeLabel}
              </p>

              <div className="space-y-3">
                {MUSHAF_SOFT_THEMES.map((preset) => {
                  const isActive = settings.softTheme === preset.id;
                  const label = getThemeDisplayName(preset.id);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onUpdate({ softTheme: preset.id, readingTheme: 'light' })}
                      className={`w-full text-left rounded-2xl border-2 p-3.5 transition-all shadow-sm ${
                        isActive ? 'ring-2 ring-offset-2 dark:ring-offset-slate-900' : 'hover:scale-[1.01]'
                      }`}
                      style={{
                        backgroundColor: preset.bg,
                        borderColor: isActive ? preset.accent : preset.border,
                        ...(isActive ? { boxShadow: `0 0 0 2px ${preset.accent}33` } : undefined),
                      }}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                            style={{ backgroundColor: preset.swatch }}
                          />
                          <span
                            className="text-sm font-bold"
                            style={{ color: preset.ink }}
                          >
                            {label}
                          </span>
                        </div>
                        {isActive && (
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
                            style={{ backgroundColor: preset.accent }}
                          >
                            <Check size={12} strokeWidth={3} />
                            {ui.activeThemeBadge}
                          </span>
                        )}
                      </div>

                      {/* Live miniature Mushaf page preview card */}
                      <div
                        className="rounded-xl border px-3 py-2.5 space-y-1.5"
                        style={{
                          backgroundColor: preset.surface,
                          borderColor: preset.border,
                        }}
                      >
                        <p
                          dir="rtl"
                          lang="ar"
                          className={`${fontClass} text-right text-[21px] leading-[1.9]`}
                          style={{ color: preset.ink }}
                        >
                          {PREVIEW_ARABIC}{' '}
                          <span className="mushaf-ayah-marker">١</span>
                        </p>
                        <p
                          className="text-[11.5px] leading-snug"
                          style={{ color: preset.muted }}
                        >
                          {ui.themeSampleLatin}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Dark Radio Dropdown Sheet for QORI */}
        {isQoriPickerOpen && (
          <div
            className="absolute inset-0 z-20 bg-black/50 flex items-center justify-center p-4 animate-fade-in"
            onClick={() => setIsQoriPickerOpen(false)}
          >
            <div
              role="radiogroup"
              aria-label={ui.selectQoriLabel}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[340px] max-h-[82%] bg-[#26292a] text-white rounded-2xl shadow-2xl overflow-y-auto divide-y divide-white/10"
            >
              {QORI_LIST.map((qori) => {
                const selected = qori.id === settings.selectedQoriId;
                return (
                  <button
                    key={qori.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      onUpdate({ selectedQoriId: qori.id });
                      setIsQoriPickerOpen(false);
                    }}
                    className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-white/10 transition-colors"
                  >
                    <span className="text-[16px] font-normal leading-snug">{qori.name}</span>
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        selected ? 'border-[#93c5fd]' : 'border-white/60'
                      }`}
                    >
                      {selected && <span className="w-2.5 h-2.5 rounded-full bg-[#93c5fd]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Dark Radio Dropdown Sheet for ALL 3 TAFSIR SOURCES */}
        {isTafsirPickerOpen && (
          <div
            className="absolute inset-0 z-20 bg-black/50 flex items-center justify-center p-4 animate-fade-in"
            onClick={() => setIsTafsirPickerOpen(false)}
          >
            <div
              role="radiogroup"
              aria-label={ui.selectTafsirLabel}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[340px] bg-[#26292a] text-white rounded-2xl shadow-2xl overflow-hidden divide-y divide-white/10"
            >
              {MUSHAF_TAFSIR_OPTIONS.map((opt) => {
                const selected = opt.id === settings.tafsirSource;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      onUpdate({ tafsirSource: opt.id as MushafTafsirId });
                      setIsTafsirPickerOpen(false);
                    }}
                    className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-white/10 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-[15.5px] font-medium leading-snug text-white">
                        {opt.label}
                      </p>
                      <p className="text-xs text-white/65 mt-0.5 truncate">
                        {opt.arabicName} · {opt.languageCountLabel}
                      </p>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        selected ? 'border-[#93c5fd]' : 'border-white/60'
                      }`}
                    >
                      {selected && <span className="w-2.5 h-2.5 rounded-full bg-[#93c5fd]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
