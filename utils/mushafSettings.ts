import React, { useState, useEffect, useCallback } from 'react';
import { MUSHAF_FONT_OPTIONS, MushafSoftThemeId } from '../data/mushafMeta';

export type MushafReadingMode = 'list' | 'flipbook' | 'arabic-pages' | 'translation-pages';
export type MushafScriptMode = 'usmani' | 'tajwid';
export type MushafFontId = 'kfgqpc' | 'amiri_quran' | 'scheherazade' | 'lateef' | 'noto_naskh';
export type MushafTafsirId = 'jalalayn' | 'saadi' | 'mokhtasar';
export type MushafReadingTheme = 'auto' | 'light' | 'dark' | 'sepia';
export type MushafStartupBehavior = 'lanjutkan' | 'beranda';

export interface MushafSettingsState {
  scriptMode: MushafScriptMode;
  fontFamily: MushafFontId;
  arabicFontSizeLevel: number; // 1..7 (default 3)
  translationFontSizeLevel: number; // 1..6 (default 2)
  selectedQoriId: string;
  tafsirSource: MushafTafsirId;
  wordHoverTranslation: boolean;
  wordBelowTranslation: boolean;
  wordBelowTransliteration: boolean;
  readingTheme: MushafReadingTheme;
  softTheme: MushafSoftThemeId;
  fullscreenReading: boolean;
  sideBySideTranslation: boolean;
  pageFlipSound: boolean;
  startupBehavior: MushafStartupBehavior;
  autoPlayOnAyahClick: boolean;
}

const STORAGE_KEY = 'iqro_mushaf_settings_v1';
const SETTINGS_EVENT = 'iqro-mushaf-settings-updated';
const NOTES_STORAGE_KEY = 'iqro_ayah_notes_v1';
const HIGHLIGHTS_STORAGE_KEY = 'iqro_ayah_highlights_v1';

const VALID_TAFSIR_IDS: MushafTafsirId[] = ['jalalayn', 'saadi', 'mokhtasar'];
const VALID_SOFT_THEMES: MushafSoftThemeId[] = ['cream', 'green', 'pink', 'purple', 'blue'];

function normalizeTafsirSource(raw: unknown): MushafTafsirId {
  if (typeof raw === 'string' && VALID_TAFSIR_IDS.includes(raw as MushafTafsirId)) {
    return raw as MushafTafsirId;
  }
  if (raw === 'muyassar') return 'saadi';
  if (raw === 'auto') return 'jalalayn';
  return 'jalalayn';
}

function normalizeSoftTheme(raw: unknown): MushafSoftThemeId {
  if (typeof raw === 'string' && VALID_SOFT_THEMES.includes(raw as MushafSoftThemeId)) {
    return raw as MushafSoftThemeId;
  }
  return 'cream';
}

export const DEFAULT_MUSHAF_SETTINGS: MushafSettingsState = {
  scriptMode: 'usmani',
  fontFamily: 'kfgqpc',
  arabicFontSizeLevel: 3,
  translationFontSizeLevel: 2,
  selectedQoriId: 'alafasy',
  tafsirSource: 'jalalayn',
  wordHoverTranslation: true,
  wordBelowTranslation: false,
  wordBelowTransliteration: false,
  readingTheme: 'light',
  softTheme: 'cream',
  fullscreenReading: false,
  sideBySideTranslation: false,
  pageFlipSound: true,
  startupBehavior: 'lanjutkan',
  autoPlayOnAyahClick: true,
};

export function loadMushafSettings(): MushafSettingsState {
  if (typeof window === 'undefined') return DEFAULT_MUSHAF_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_MUSHAF_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<MushafSettingsState>;
    return {
      ...DEFAULT_MUSHAF_SETTINGS,
      ...parsed,
      tafsirSource: normalizeTafsirSource(parsed.tafsirSource),
      softTheme: normalizeSoftTheme(parsed.softTheme),
      arabicFontSizeLevel: Math.max(1, Math.min(7, Number(parsed.arabicFontSizeLevel) || 3)),
      translationFontSizeLevel: Math.max(1, Math.min(6, Number(parsed.translationFontSizeLevel) || 2)),
    };
  } catch {
    return DEFAULT_MUSHAF_SETTINGS;
  }
}

export function saveMushafSettings(next: MushafSettingsState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(SETTINGS_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function useMushafSettings() {
  const [settings, setSettings] = useState<MushafSettingsState>(() => loadMushafSettings());

  useEffect(() => {
    const handleSync = () => setSettings(loadMushafSettings());
    window.addEventListener(SETTINGS_EVENT, handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(SETTINGS_EVENT, handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const updateSettings = useCallback((patch: Partial<MushafSettingsState>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveMushafSettings(next);
      return next;
    });
  }, []);

  return { settings, updateSettings };
}

export function getArabicFontPxFromLevel(level: number): number {
  const map: Record<number, number> = {
    1: 24,
    2: 28,
    3: 34,
    4: 40,
    5: 46,
    6: 54,
    7: 62,
  };
  return map[Math.max(1, Math.min(7, Math.round(level)))] || 34;
}

export function getTranslationFontPxFromLevel(level: number): number {
  const map: Record<number, number> = {
    1: 14,
    2: 16,
    3: 18,
    4: 20,
    5: 22,
    6: 25,
  };
  return map[Math.max(1, Math.min(6, Math.round(level)))] || 16;
}

export function getMushafFontClass(fontId: MushafFontId): string {
  return MUSHAF_FONT_OPTIONS.find((f) => f.id === fontId)?.cssClass || 'font-mushaf-kfgqpc';
}

// ============================================================
// Ayah Notes & Highlights (per-device localStorage persistence)
// ============================================================

export function getAyahNotes(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function saveAyahNote(ayahKey: string, note: string): void {
  if (typeof window === 'undefined') return;
  try {
    const notes = getAyahNotes();
    if (!note.trim()) {
      delete notes[ayahKey];
    } else {
      notes[ayahKey] = note.trim();
    }
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Ignore quota errors
  }
}

export function getAyahHighlights(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(HIGHLIGHTS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function toggleAyahHighlight(ayahKey: string, color: string = 'emerald'): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const map = getAyahHighlights();
    const nextVal = map[ayahKey] === color ? null : color;
    if (nextVal) {
      map[ayahKey] = nextVal;
    } else {
      delete map[ayahKey];
    }
    localStorage.setItem(HIGHLIGHTS_STORAGE_KEY, JSON.stringify(map));
    return nextVal;
  } catch {
    return null;
  }
}

// ============================================================
// Gentle synthesized paper-turn sound via Web Audio API
// ============================================================
let sharedAudioCtx: AudioContext | null = null;

export function playPageFlipSound(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    const ctx = sharedAudioCtx;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const duration = 0.14;
    const sampleRate = ctx.sampleRate;
    const bufferSize = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.18;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + duration);
    filter.Q.value = 1.1;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.24, ctx.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    noise.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio context autoplay restrictions
  }
}

// ============================================================
// Safe React-element 8-Color Tajwid colorizer (ZERO dangerouslySetInnerHTML)
// Exact 8-color palette:
//  1. #9ca3af (Gray)     -> Idgham (silent / hamzat al-wasl / unpronounced carrier)
//  2. #ca8a04 (Gold)     -> Mad 2 harakat (dagger alif / short madd)
//  3. #f97316 (Orange)   -> Mad 2, 4, or 6 harakat (arid lissukun candidate)
//  4. #ef4444 (Red)      -> Mad 4 or 5 harakat (mad wajib muttasil / jaiz munfasil)
//  5. #991b1b (Maroon)   -> Mad 6 harakat (mad lazim: maddah + shaddah)
//  6. #16a34a (Green)    -> Ikhfa / Ghunnah (nun/mim shaddah, nun sukun, tanwin)
//  7. #0ea5e9 (Sky Blue) -> Qalqalah (ق ط ب ج د with sukun)
//  8. #4338ca (Indigo)   -> Tafkhim (emphatic ص ض ط ظ خ غ ق)
//
// IMPORTANT: Never splits mid-word so Arabic cursive shaping & stacked
// diacritics (e.g. مِّن) remain 100% intact across mobile browsers.
// ============================================================
export function renderTajwidArabic(text: string): React.ReactNode {
  if (!text) return null;
  const words = text.split(/(\s+)/);
  const nonEmptyWordIndices = words.reduce<number[]>((acc, w, i) => {
    if (w.trim()) acc.push(i);
    return acc;
  }, []);
  const lastWordIdx = nonEmptyWordIndices[nonEmptyWordIndices.length - 1] ?? -1;

  return words.map((part, idx) => {
    if (!part.trim()) return part;

    let color: string | null = null;

    if (/(\u0653|\u06E4).*\u0651|\u0651.*(\u0653|\u06E4)/.test(part)) {
      // Mad Lazim (6 harakat) — Maroon
      color = '#991b1b';
    } else if (/\u0653|\u06E4/.test(part)) {
      // Mad Wajib Muttasil / Jaiz Munfasil (4-5 harakat) — Red
      color = '#ef4444';
    } else if (/[نم]\u0651/.test(part)) {
      // Ghunnah (nun/mim mushaddadah) — Green
      color = '#16a34a';
    } else if (/[قطبجد][\u0652\u06E1]/.test(part)) {
      // Qalqalah — Sky Blue
      color = '#0ea5e9';
    } else if (/[\u064B\u064C\u064D]|ن[\u0652\u06E1]/.test(part)) {
      // Ikhfa / Ghunnah (tanwin / nun sukun) — Green
      color = '#16a34a';
    } else if (idx === lastWordIdx && /[اويىٰ]/.test(part)) {
      // Mad Arid Lissukun candidate (2, 4, or 6 harakat) — Orange
      color = '#f97316';
    } else if (/\u0670|\u06E5|\u06E6/.test(part)) {
      // Mad 2 harakat (dagger alif / small waw / small ya) — Gold
      color = '#ca8a04';
    } else if (/[صضطظخغق]/.test(part)) {
      // Tafkhim (emphatic heavy letters) — Royal Blue / Indigo
      color = '#4338ca';
    } else if (/\u0671/.test(part)) {
      // Silent hamzat al-wasl / idgham hint — Gray
      color = '#9ca3af';
    }

    if (!color) return part;

    return React.createElement(
      'span',
      { key: idx, style: { color } },
      part
    );
  });
}

// Helper to safely strip HTML tags from Quran.com info / tafsir text without dangerouslySetInnerHTML
export function stripHtmlToParagraphs(html: string): string[] {
  if (!html) return [];
  const normalized = html
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\/\s*(p|div|li|h[1-6])\s*>/gi, '\n\n')
    .replace(/<\s*li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
  return normalized
    .split(/\n{2,}/)
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}
