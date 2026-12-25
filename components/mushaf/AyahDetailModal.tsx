import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Play,
  Pause,
  Bookmark,
  Copy,
  Check,
  Share2,
  Pencil,
  Highlighter,
  MoreHorizontal,
  Volume2,
  Loader2,
  BookOpen,
} from 'lucide-react';
import {
  SHARE_ASPECT_RATIOS,
  SHARE_BACKGROUNDS,
  QURANENC_AUDIO_KEY_BY_LANG,
  MUSHAF_TAFSIR_OPTIONS,
} from '../../data/mushafMeta';
import {
  buildQuranAyahAudioCandidates,
  playAudioWithFallback,
} from '../../utils/mediaPlayback';
import {
  resolveAccentLocale,
  speakWithWebSpeech,
  stopWebSpeech,
} from '../../utils/webSpeech';
import { toArabicNumerals } from '../../utils/arabicNumbers';
import {
  MushafTafsirId,
  getAyahNotes,
  saveAyahNote,
  getAyahHighlights,
  toggleAyahHighlight,
  renderTajwidArabic,
  stripHtmlToParagraphs,
} from '../../utils/mushafSettings';
import {
  fetchQuranComTafsirByAyah,
  fetchTafsir,
  fetchTafsirEnc,
} from '../../services/quranService';
import { getExactTafsirLanguageKey } from '../../data/tafsirCatalog';
import { getMushafUI, getShareAspectLabel } from '../../utils/mushafI18n';

export interface MushafShareVersePayload {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  arabic: string;
  translation: string;
  latin?: string;
}

interface MushafShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  verse: MushafShareVersePayload | null;
  languageCode?: string;
}

type ExportFormat = 'png' | 'jpeg' | 'webp';
type SocialPlatformId =
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'tiktok'
  | 'x'
  | 'telegram'
  | 'whatsapp'
  | 'threads'
  | 'website';
type SocialIconStyle = 'filled' | 'outline' | 'brand' | 'icon';
type SocialDisplayMode = 'both' | 'name' | 'icons';

interface ShareSocialPrefs {
  handle: string;
  platforms: SocialPlatformId[];
  iconStyle: SocialIconStyle;
  displayMode: SocialDisplayMode;
}

const SHARE_SOCIAL_STORAGE_KEY = 'iqro_share_social_prefs_v1';
const IQRO_LOGO_SRC = '/assets/aistudio/IQRO_Quran_logo_1848fd23.jpg';
const BISMILLAH_HEADER_AR = 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ';

const DEFAULT_SOCIAL_PREFS: ShareSocialPrefs = {
  handle: '@iqroquran1',
  platforms: ['instagram', 'facebook', 'youtube', 'tiktok', 'threads', 'whatsapp'],
  iconStyle: 'filled',
  displayMode: 'both',
};

const SOCIAL_PLATFORMS: Array<{
  id: SocialPlatformId;
  label: string;
  brandColor: string;
}> = [
  { id: 'instagram', label: 'Instagram', brandColor: '#E1306C' },
  { id: 'facebook', label: 'Facebook', brandColor: '#1877F2' },
  { id: 'youtube', label: 'YouTube', brandColor: '#FF0000' },
  { id: 'tiktok', label: 'TikTok', brandColor: '#111111' },
  { id: 'x', label: 'X', brandColor: '#111827' },
  { id: 'telegram', label: 'Telegram', brandColor: '#26A5E4' },
  { id: 'whatsapp', label: 'WhatsApp', brandColor: '#25D366' },
  { id: 'threads', label: 'Threads', brandColor: '#111827' },
  { id: 'website', label: 'Website', brandColor: '#146c43' },
];

const VALID_PLATFORM_IDS = new Set<string>(SOCIAL_PLATFORMS.map((p) => p.id));

function loadShareSocialPrefs(): ShareSocialPrefs {
  if (typeof window === 'undefined') return DEFAULT_SOCIAL_PREFS;
  try {
    const raw = window.localStorage.getItem(SHARE_SOCIAL_STORAGE_KEY);
    if (!raw) return DEFAULT_SOCIAL_PREFS;
    const parsed = JSON.parse(raw) as Partial<ShareSocialPrefs>;
    const platforms = Array.isArray(parsed.platforms)
      ? parsed.platforms.filter((id): id is SocialPlatformId => VALID_PLATFORM_IDS.has(id))
      : DEFAULT_SOCIAL_PREFS.platforms;
    const iconStyle: SocialIconStyle =
      parsed.iconStyle === 'filled' ||
      parsed.iconStyle === 'outline' ||
      parsed.iconStyle === 'brand' ||
      parsed.iconStyle === 'icon'
        ? parsed.iconStyle
        : DEFAULT_SOCIAL_PREFS.iconStyle;
    const displayMode: SocialDisplayMode =
      parsed.displayMode === 'both' ||
      parsed.displayMode === 'name' ||
      parsed.displayMode === 'icons'
        ? parsed.displayMode
        : DEFAULT_SOCIAL_PREFS.displayMode;
    return {
      handle: typeof parsed.handle === 'string' ? parsed.handle : DEFAULT_SOCIAL_PREFS.handle,
      platforms,
      iconStyle,
      displayMode,
    };
  } catch {
    return DEFAULT_SOCIAL_PREFS;
  }
}

function saveShareSocialPrefs(prefs: ShareSocialPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SHARE_SOCIAL_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function isColorDark(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6 && clean.length !== 3) return false;
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const luma = 0.299 * r + 0.587 * g + 0.114 * b;
  return luma < 140;
}

function drawSocialGlyph(
  ctx: CanvasRenderingContext2D,
  platform: SocialPlatformId,
  cx: number,
  cy: number,
  s: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1.5, s * 0.14);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (platform) {
    case 'instagram': {
      const r = s * 0.42;
      const box = s * 0.86;
      ctx.beginPath();
      ctx.roundRect(-box / 2, -box / 2, box, box, s * 0.24);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(s * 0.22, -s * 0.22, s * 0.06, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'facebook': {
      ctx.font = `800 ${Math.round(s * 0.92)}px "Poppins", Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('f', s * 0.02, s * 0.04);
      break;
    }
    case 'youtube': {
      const w = s * 0.96;
      const h = s * 0.68;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, s * 0.18);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.14, -s * 0.17);
      ctx.lineTo(s * 0.2, 0);
      ctx.lineTo(-s * 0.14, s * 0.17);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'tiktok': {
      ctx.beginPath();
      ctx.arc(-s * 0.14, s * 0.2, s * 0.18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.04, s * 0.2);
      ctx.lineTo(s * 0.04, -s * 0.36);
      ctx.quadraticCurveTo(s * 0.08, -s * 0.14, s * 0.32, -s * 0.1);
      ctx.stroke();
      break;
    }
    case 'x': {
      const d = s * 0.34;
      ctx.beginPath();
      ctx.moveTo(-d, -d);
      ctx.lineTo(d, d);
      ctx.moveTo(d, -d);
      ctx.lineTo(-d, d);
      ctx.stroke();
      break;
    }
    case 'telegram': {
      ctx.beginPath();
      ctx.moveTo(-s * 0.38, s * 0.02);
      ctx.lineTo(s * 0.38, -s * 0.32);
      ctx.lineTo(s * 0.14, s * 0.36);
      ctx.lineTo(-s * 0.06, s * 0.12);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.06, s * 0.12);
      ctx.lineTo(s * 0.38, -s * 0.32);
      ctx.stroke();
      break;
    }
    case 'whatsapp': {
      ctx.beginPath();
      ctx.arc(0, -s * 0.03, s * 0.38, 0.35 * Math.PI, 2.15 * Math.PI);
      ctx.lineTo(-s * 0.36, s * 0.38);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -s * 0.03, s * 0.12, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'threads': {
      ctx.font = `700 ${Math.round(s * 0.88)}px "Poppins", Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('@', 0, s * 0.02);
      break;
    }
    case 'website': {
      const r = s * 0.4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.48, r, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.lineTo(r, 0);
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

function drawSocialBadge(
  ctx: CanvasRenderingContext2D,
  platform: SocialPlatformId,
  cx: number,
  cy: number,
  radius: number,
  style: SocialIconStyle,
  accentColor: string,
  canvasIsDark: boolean
) {
  const meta = SOCIAL_PLATFORMS.find((p) => p.id === platform);
  const brand = meta?.brandColor || '#146c43';
  const glyphSize = radius * 1.15;

  if (style === 'icon') {
    drawSocialGlyph(ctx, platform, cx, cy, glyphSize * 1.05, accentColor);
    return;
  }

  if (style === 'outline') {
    ctx.save();
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = Math.max(1.8, radius * 0.1);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    drawSocialGlyph(ctx, platform, cx, cy, glyphSize, accentColor);
    return;
  }

  if (style === 'brand') {
    ctx.save();
    ctx.fillStyle = brand;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawSocialGlyph(ctx, platform, cx, cy, glyphSize, '#ffffff');
    return;
  }

  // 'filled'
  const fg = canvasIsDark ? '#0f172a' : '#ffffff';
  ctx.save();
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawSocialGlyph(ctx, platform, cx, cy, glyphSize, fg);
}

const SocialChipIcon: React.FC<{ id: SocialPlatformId; active?: boolean }> = ({ id }) => {
  switch (id) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
          <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.6V3.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V10H7.5v3h2.8v8h3.2z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
          <path d="M10 9l5.5 3L10 15V9z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 4v11.5a3.5 3.5 0 1 1-3-3.46" />
          <path d="M14 4c.8 2.8 2.6 4.2 5 4.5" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M5 5l14 14M19 5L5 19" />
        </svg>
      );
    case 'telegram':
      return (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          <path d="M21 4L3 11.5l6.5 2L18 7l-6.5 7.5L13 21l8-17z" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          <path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 20.5 11.8z" />
          <path d="M9.5 9.2c.2-.3.5-.3.8-.1l1.1 1c.2.2.2.5 0 .7l-.5.5c.5.9 1.3 1.7 2.2 2.2l.5-.5c.2-.2.5-.2.7 0l1 1.1c.2.3.2.6-.1.8-.8.6-1.9.7-2.8.2-1.8-1-3.3-2.5-4.3-4.3-.5-.9-.4-2 .2-2.6z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'threads':
      return (
        <span className="text-[12px] font-bold leading-none">@</span>
      );
    case 'website':
      return (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <ellipse cx="12" cy="12" rx="4" ry="9" />
          <path d="M3 12h18" />
        </svg>
      );
  }
};

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export const MushafShareModal: React.FC<MushafShareModalProps> = ({
  isOpen,
  onClose,
  verse,
  languageCode,
}) => {
  const ui = getMushafUI(languageCode);
  const [tab, setTab] = useState<'text' | 'image'>('image');
  const [bgId, setBgId] = useState(SHARE_BACKGROUNDS[0].id);
  const [ratioId, setRatioId] = useState(SHARE_ASPECT_RATIOS[0].id);
  const [format, setFormat] = useState<ExportFormat>('png');
  const [includeTranslationInImage, setIncludeTranslationInImage] = useState(true);
  const [socialPrefs, setSocialPrefs] = useState<ShareSocialPrefs>(() => loadShareSocialPrefs());
  const [copied, setCopied] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const logoImgRef = useRef<HTMLImageElement | null | undefined>(undefined);

  useEffect(() => {
    saveShareSocialPrefs(socialPrefs);
  }, [socialPrefs]);

  const toggleSocialPlatform = (id: SocialPlatformId) => {
    setSocialPrefs((prev) => {
      const exists = prev.platforms.includes(id);
      return {
        ...prev,
        platforms: exists
          ? prev.platforms.filter((p) => p !== id)
          : [...prev.platforms, id],
      };
    });
  };

  const trimmedHandle = socialPrefs.handle.trim();

  const appUrl =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://iqroquran.online';

  const bg = SHARE_BACKGROUNDS.find((b) => b.id === bgId) || SHARE_BACKGROUNDS[0];
  const ratio = SHARE_ASPECT_RATIOS.find((r) => r.id === ratioId) || SHARE_ASPECT_RATIOS[0];

  const shareText = verse
    ? `${verse.surahName} · ${ui.ayahPrefix} ${verse.ayahNumber}\n\n${verse.arabic}\n\n"${verse.translation}"\n\nshare via IQRO QURAN${
        trimmedHandle ? `\n${ui.socialFollowPrefix} ${trimmedHandle}` : ''
      }\n${appUrl}`
    : '';

  useEffect(() => {
    if (!isOpen || !verse || tab !== 'image') return;
    let cancelled = false;
    setRendering(true);

    const draw = async () => {
      if (typeof document !== 'undefined' && 'fonts' in document) {
        try {
          await (document as Document & { fonts: FontFaceSet }).fonts.ready;
        } catch {
          // Proceed anyway
        }
      }
      if (logoImgRef.current === undefined) {
        logoImgRef.current = await loadImageSafe(IQRO_LOGO_SRC);
      }
      if (cancelled) return;

      const canvas = canvasRef.current || document.createElement('canvas');
      canvas.width = ratio.width;
      canvas.height = ratio.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = ratio.width;
      const H = ratio.height;
      const minDim = Math.min(W, H);
      const pad = Math.round(minDim * 0.082);
      const canvasIsDark = isColorDark(bg.topColor);

      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, bg.topColor);
      grad.addColorStop(1, bg.bottomColor);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Double ornamental frame
      ctx.strokeStyle = bg.borderColor;
      ctx.lineWidth = Math.max(3, Math.round(minDim * 0.004));
      const inset = Math.round(minDim * 0.035);
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);

      ctx.lineWidth = 1.5;
      const inset2 = inset + Math.round(minDim * 0.012);
      ctx.strokeRect(inset2, inset2, W - inset2 * 2, H - inset2 * 2);

      ctx.fillStyle = bg.accentColor;
      const dotR = Math.max(4, Math.round(minDim * 0.006));
      for (const [cx, cy] of [
        [inset, inset],
        [W - inset, inset],
        [inset, H - inset],
        [W - inset, H - inset],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy, dotR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Top-right circular IQRO QURAN logo (medium size)
      const logoSize = Math.round(minDim * 0.088);
      const logoCx = W - inset2 - Math.round(minDim * 0.032) - logoSize / 2;
      const logoCy = inset2 + Math.round(minDim * 0.032) + logoSize / 2;
      if (logoImgRef.current) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(logoCx, logoCy, logoSize / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(
          logoImgRef.current,
          logoCx - logoSize / 2,
          logoCy - logoSize / 2,
          logoSize,
          logoSize
        );
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = bg.borderColor;
        ctx.lineWidth = Math.max(2, Math.round(minDim * 0.0028));
        ctx.beginPath();
        ctx.arc(logoCx, logoCy, logoSize / 2 + 1.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Top-center calligraphic Bismillah adapting to background color
      const bismillahSize = Math.round(minDim * 0.044);
      const headerY = Math.max(pad + bismillahSize * 0.52, logoCy);
      ctx.save();
      ctx.direction = 'rtl';
      ctx.fillStyle = bg.accentColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `400 ${bismillahSize}px "Amiri Quran", "Scheherazade New", "Noto Naskh Arabic", serif`;
      ctx.fillText(BISMILLAH_HEADER_AR, W / 2, headerY);
      ctx.restore();

      const divY = Math.max(headerY + bismillahSize * 0.95, logoCy + logoSize / 2 + Math.round(minDim * 0.025));
      ctx.strokeStyle = bg.borderColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W * 0.34, divY);
      ctx.lineTo(W * 0.66, divY);
      ctx.stroke();

      // Footer calculations (social icons + follow text replacing URL)
      const showIconsRow =
        socialPrefs.displayMode !== 'name' && socialPrefs.platforms.length > 0;
      const showFollowText =
        socialPrefs.displayMode !== 'icons' && trimmedHandle.length > 0;
      const footerBottomY = H - pad + Math.round(minDim * 0.01);
      const followFontSize = Math.max(15, Math.round(minDim * 0.024));
      const brandFontSize = Math.max(15, Math.round(minDim * 0.021));
      const iconR = Math.max(11, Math.round(minDim * 0.019));
      const iconGap = Math.max(8, Math.round(minDim * 0.014));

      let cursorFooterY = footerBottomY;

      if (showFollowText) {
        const followLine = `${ui.socialFollowPrefix} ${trimmedHandle}`;
        ctx.save();
        ctx.direction = 'ltr';
        ctx.fillStyle = bg.textColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.font = `600 ${followFontSize}px "Poppins", Arial, sans-serif`;
        ctx.fillText(followLine, W / 2, cursorFooterY);
        ctx.restore();
        cursorFooterY -= followFontSize * 1.45;
      }

      if (showIconsRow) {
        const count = socialPrefs.platforms.length;
        const maxRowW = W - pad * 2.2;
        const fittedR = Math.min(
          iconR,
          Math.max(8, Math.floor((maxRowW - iconGap * (count - 1)) / (count * 2)))
        );
        const totalRowW = count * fittedR * 2 + (count - 1) * iconGap;
        const rowCy = cursorFooterY - fittedR;
        let startX = (W - totalRowW) / 2 + fittedR;
        for (const pid of socialPrefs.platforms) {
          drawSocialBadge(
            ctx,
            pid,
            startX,
            rowCy,
            fittedR,
            socialPrefs.iconStyle,
            bg.accentColor,
            canvasIsDark
          );
          startX += fittedR * 2 + iconGap;
        }
        cursorFooterY = rowCy - fittedR - Math.round(minDim * 0.02);
      }

      // Subtle share signature above icons/follow line
      ctx.save();
      ctx.direction = 'ltr';
      ctx.fillStyle = bg.mutedColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.font = `600 ${brandFontSize}px "Poppins", Arial, sans-serif`;
      ctx.fillText('share via IQRO QURAN', W / 2, cursorFooterY);
      ctx.restore();
      cursorFooterY -= brandFontSize * 1.45;

      const footerTopY = cursorFooterY - Math.round(minDim * 0.01);
      ctx.strokeStyle = bg.borderColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W * 0.34, footerTopY);
      ctx.lineTo(W * 0.66, footerTopY);
      ctx.stroke();

      // Main content: Arabic verse + Translation + Surah/Ayah label BELOW translation
      const contentTop = divY + Math.round(minDim * 0.036);
      const contentBottom = footerTopY - Math.round(minDim * 0.034);
      const availableH = Math.max(140, contentBottom - contentTop);
      const maxTextW = W - pad * 2.2;

      const surahRefFontSize = Math.max(16, Math.round(minDim * 0.028));
      const surahRefText = `QS. ${verse.surahName}  •  ${ui.ayahPrefix} ${verse.ayahNumber}`;
      const transSize = Math.max(16, Math.round(minDim * 0.026));

      let arabicSize = Math.round(minDim * 0.068);
      const minArabicSize = Math.round(minDim * 0.03);
      let arabicLines: string[] = [];
      let transLines: string[] = [];

      while (arabicSize >= minArabicSize) {
        ctx.direction = 'rtl';
        ctx.font = `400 ${arabicSize}px "Amiri Quran", "Scheherazade New", "Noto Naskh Arabic", serif`;
        arabicLines = wrapTextLines(ctx, verse.arabic, maxTextW);

        ctx.direction = 'ltr';
        if (includeTranslationInImage && verse.translation) {
          ctx.font = `italic 400 ${transSize}px "Poppins", Arial, sans-serif`;
          transLines = wrapTextLines(ctx, `"${verse.translation}"`, maxTextW * 0.94);
        } else {
          transLines = [];
        }

        const arabicBlockH = arabicLines.length * arabicSize * 1.92;
        const transGapH = transLines.length > 0 ? Math.round(minDim * 0.03) : 0;
        const transBlockH = transLines.length * transSize * 1.48;
        const refGapH = Math.round(minDim * 0.028);
        const refBlockH = surahRefFontSize * 1.3;

        if (arabicBlockH + transGapH + transBlockH + refGapH + refBlockH <= availableH * 0.96) {
          break;
        }
        arabicSize -= 3;
      }

      const arabicLineH = arabicSize * 1.92;
      const transLineH = transSize * 1.48;
      const transGapH = transLines.length > 0 ? Math.round(minDim * 0.03) : 0;
      const refGapH = Math.round(minDim * 0.028);
      const refBlockH = surahRefFontSize * 1.3;
      const totalBlockH =
        arabicLines.length * arabicLineH +
        transGapH +
        transLines.length * transLineH +
        refGapH +
        refBlockH;

      let cursorY = contentTop + (availableH - totalBlockH) / 2 + arabicLineH * 0.52;

      ctx.save();
      ctx.direction = 'rtl';
      ctx.fillStyle = bg.textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `400 ${arabicSize}px "Amiri Quran", "Scheherazade New", "Noto Naskh Arabic", serif`;
      for (const ln of arabicLines) {
        ctx.fillText(ln, W / 2, cursorY);
        cursorY += arabicLineH;
      }
      ctx.restore();

      if (transLines.length > 0) {
        cursorY += transGapH - arabicLineH * 0.34;
        ctx.save();
        ctx.direction = 'ltr';
        ctx.fillStyle = bg.mutedColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `italic 400 ${transSize}px "Poppins", Arial, sans-serif`;
        for (const ln of transLines) {
          ctx.fillText(ln, W / 2, cursorY);
          cursorY += transLineH;
        }
        ctx.restore();
        cursorY += refGapH - transLineH * 0.25;
      } else {
        cursorY += refGapH - arabicLineH * 0.25;
      }

      // Surah name & Ayah number BELOW translation text
      ctx.save();
      ctx.direction = 'ltr';
      ctx.fillStyle = bg.accentColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${surahRefFontSize}px "Poppins", Arial, sans-serif`;
      ctx.fillText(surahRefText, W / 2, cursorY + surahRefFontSize * 0.35);
      ctx.restore();

      const mime = format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
      const dataUrl = canvas.toDataURL(mime, 0.94);
      if (!cancelled) {
        setPreviewUrl(dataUrl);
        setRendering(false);
      }
    };

    void draw();
    return () => {
      cancelled = true;
    };
  }, [
    isOpen,
    verse,
    tab,
    bg,
    ratio,
    format,
    includeTranslationInImage,
    ui.ayahPrefix,
    ui.socialFollowPrefix,
    socialPrefs,
    trimmedHandle,
  ]);

  if (!isOpen || !verse) return null;

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleNativeTextShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${verse.surahName} · ${ui.ayahPrefix} ${verse.ayahNumber}`,
          text: shareText,
          url: appUrl,
        });
      } catch {
        // User cancelled
      }
    } else {
      await handleCopyText();
    }
  };

  const handleDownloadImage = () => {
    if (!previewUrl) return;
    const link = document.createElement('a');
    link.href = previewUrl;
    link.download = `IQRO_${verse.surahName.replace(/\s+/g, '_')}_${verse.ayahNumber}_${ratio.ratioText.replace(':', 'x')}.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShareImageNative = async () => {
    if (!canvasRef.current) return;
    const mime = format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvasRef.current?.toBlob(resolve, mime, 0.94)
      );
      if (blob && navigator.canShare) {
        const file = new File(
          [blob],
          `IQRO_${verse.surahNumber}_${verse.ayahNumber}.${format}`,
          { type: mime }
        );
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `${verse.surahName} · ${ui.ayahPrefix} ${verse.ayahNumber}`,
            text: `share via IQRO QURAN — ${appUrl}`,
          });
          return;
        }
      }
    } catch {
      // Fall back to download
    }
    handleDownloadImage();
  };

  const encodedText = encodeURIComponent(shareText);

  return (
    <div
      className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm animate-fade-in p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ui.shareVerseTitle}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[92dvh] bg-white dark:bg-dark-blue-card rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {ui.shareVerseTitle}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {verse.surahName} · {ui.ayahPrefix} {verse.ayahNumber}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.closeLabel}
            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 pt-3 shrink-0">
          <div className="grid grid-cols-2 bg-[#edf2ef] dark:bg-slate-800 p-1 rounded-full">
            <button
              type="button"
              onClick={() => setTab('image')}
              className={`py-2 rounded-full text-sm font-semibold transition-all ${
                tab === 'image'
                  ? 'bg-white dark:bg-slate-700 text-[#146c43] dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {ui.shareImageTab}
            </button>
            <button
              type="button"
              onClick={() => setTab('text')}
              className={`py-2 rounded-full text-sm font-semibold transition-all ${
                tab === 'text'
                  ? 'bg-white dark:bg-slate-700 text-[#146c43] dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {ui.shareTextTab}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

          {tab === 'image' ? (
            <>
              <div className="w-full rounded-2xl bg-slate-100 dark:bg-slate-900/70 p-3 flex items-center justify-center min-h-[220px] max-h-[340px] overflow-hidden">
                {rendering && !previewUrl ? (
                  <Loader2 className="animate-spin text-[#146c43]" size={30} />
                ) : (
                  previewUrl && (
                    <img
                      src={previewUrl}
                      alt={`${verse.surahName} ${verse.ayahNumber}`}
                      className="max-h-[310px] w-auto rounded-xl shadow-md object-contain"
                    />
                  )
                )}
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {ui.shareBgHeading}
                </p>
                <div className="flex flex-wrap gap-2">
                  {SHARE_BACKGROUNDS.map((b) => {
                    const active = b.id === bgId;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setBgId(b.id)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
                          active
                            ? 'border-[#146c43] ring-2 ring-[#146c43]/20 bg-[#e8f3ec] dark:bg-emerald-900/40 text-[#146c43] dark:text-emerald-200'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${b.topColor}, ${b.bottomColor})`,
                          }}
                        />
                        {b.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Aspect Ratio Dropdown */}
              <div className="space-y-1.5">
                <label
                  htmlFor="share-aspect-ratio-select"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  {ui.shareAspectRatioHeading}
                </label>
                <div className="relative">
                  <select
                    id="share-aspect-ratio-select"
                    value={ratioId}
                    onChange={(e) => setRatioId(e.target.value)}
                    className="w-full appearance-none pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-slate-100 outline-none focus:border-[#146c43] focus:ring-2 focus:ring-[#146c43]/20 cursor-pointer transition-colors"
                  >
                    {SHARE_ASPECT_RATIOS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {getShareAspectLabel(r.id, ui)} ({r.ratioText})
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                </div>
              </div>

              {/* Social Media Account Editor (directly below AR dropdown) */}
              <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 space-y-3">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  {ui.socialAccountHeading}
                </p>

                <div className="space-y-1">
                  <label
                    htmlFor="share-social-handle"
                    className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                  >
                    {ui.socialAccountNameLabel}
                  </label>
                  <input
                    id="share-social-handle"
                    type="text"
                    value={socialPrefs.handle}
                    onChange={(e) =>
                      setSocialPrefs((prev) => ({ ...prev, handle: e.target.value }))
                    }
                    placeholder={ui.socialAccountNamePlaceholder}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white outline-none focus:border-[#146c43] focus:ring-2 focus:ring-[#146c43]/20"
                  />
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {ui.socialAccountNameHint}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {ui.socialIconsHeading}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SOCIAL_PLATFORMS.map((p) => {
                      const active = socialPrefs.platforms.includes(p.id);
                      const label = p.id === 'website' ? ui.socialWebsiteChip : p.label;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => toggleSocialPlatform(p.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[11px] font-semibold transition-all ${
                            active
                              ? 'bg-[#e8f3ec] border-[#146c43] text-[#146c43] dark:bg-emerald-900/40 dark:text-emerald-200'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#146c43]/50'
                          }`}
                        >
                          <SocialChipIcon id={p.id} active={active} />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {ui.socialIconStyleHeading}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {(
                      [
                        { id: 'filled', label: ui.socialStyleFilled },
                        { id: 'outline', label: ui.socialStyleOutline },
                        { id: 'brand', label: ui.socialStyleBrand },
                        { id: 'icon', label: ui.socialStyleIconOnly },
                      ] as const
                    ).map((st) => {
                      const active = socialPrefs.iconStyle === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() =>
                            setSocialPrefs((prev) => ({ ...prev, iconStyle: st.id }))
                          }
                          className={`px-2 py-1.5 rounded-xl border text-[11px] font-semibold text-center transition-all ${
                            active
                              ? 'bg-[#146c43] border-[#146c43] text-white'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-[#146c43]/50'
                          }`}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {ui.socialDisplayHeading}
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'both', label: ui.socialDisplayNameIcons },
                        { id: 'name', label: ui.socialDisplayNameOnly },
                        { id: 'icons', label: ui.socialDisplayIconsOnly },
                      ] as const
                    ).map((dm) => {
                      const active = socialPrefs.displayMode === dm.id;
                      return (
                        <button
                          key={dm.id}
                          type="button"
                          onClick={() =>
                            setSocialPrefs((prev) => ({ ...prev, displayMode: dm.id }))
                          }
                          className={`px-2 py-1.5 rounded-full border text-[10.5px] leading-tight font-semibold text-center transition-all ${
                            active
                              ? 'bg-[#e8f3ec] border-[#146c43] text-[#146c43] dark:bg-emerald-900/40 dark:text-emerald-200'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#146c43]/50'
                          }`}
                        >
                          {dm.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="inline-flex items-center gap-1 bg-[#edf2ef] dark:bg-slate-800 p-1 rounded-full">
                  {(['png', 'jpeg', 'webp'] as ExportFormat[]).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setFormat(fmt)}
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase transition-all ${
                        format === fmt
                          ? 'bg-white dark:bg-slate-700 text-[#146c43] dark:text-emerald-300 shadow-sm'
                          : 'text-slate-500'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeTranslationInImage}
                    onChange={(e) => setIncludeTranslationInImage(e.target.checked)}
                    className="accent-[#146c43] w-4 h-4 rounded"
                  />
                  {ui.includeTranslation}
                </label>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleDownloadImage}
                  className="flex-1 py-3 rounded-full bg-[#146c43] text-white text-sm font-semibold hover:bg-[#105736] transition-colors"
                >
                  {ui.downloadLabel} {format.toUpperCase()}
                </button>
                <button
                  type="button"
                  onClick={() => void handleShareImageNative()}
                  className="flex-1 py-3 rounded-full border border-[#146c43] text-[#146c43] dark:text-emerald-300 text-sm font-semibold hover:bg-[#e8f3ec] dark:hover:bg-emerald-900/30 transition-colors"
                >
                  {ui.shareImageBtn}
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#f1f6f3] dark:bg-slate-800/80 border border-[#dfe8e2] dark:border-slate-700 space-y-3">
                <p className="text-xs font-bold text-[#146c43] dark:text-emerald-400">
                  {verse.surahName} · {ui.ayahPrefix} {verse.ayahNumber}
                </p>
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-mushaf-amiri text-2xl leading-[2.1] text-right text-slate-900 dark:text-white"
                >
                  {verse.arabic}
                </p>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  &ldquo;{verse.translation}&rdquo;
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  share via IQRO QURAN · {appUrl}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyText()}
                  className="py-2.5 px-4 rounded-full bg-[#146c43] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#105736]"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? ui.copiedLabel : ui.copyTextBtn}
                </button>
                <button
                  type="button"
                  onClick={() => void handleNativeTextShare()}
                  className="py-2.5 px-4 rounded-full border border-[#146c43] text-[#146c43] dark:text-emerald-300 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#e8f3ec] dark:hover:bg-emerald-900/30"
                >
                  <Share2 size={16} /> {ui.shareLabel}
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {ui.shareDirectHeading}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-semibold">
                  <a
                    href={`https://wa.me/?text=${encodedText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-3 rounded-xl bg-[#e8f5ec] text-[#15803d] dark:bg-emerald-950/60 dark:text-emerald-300 text-center hover:opacity-90"
                  >
                    WhatsApp
                  </a>
                  <a
                    href={`https://t.me/share/url?url=${encodeURIComponent(appUrl)}&text=${encodedText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-3 rounded-xl bg-[#e8f1fb] text-[#0369a1] dark:bg-sky-950/60 dark:text-sky-300 text-center hover:opacity-90"
                  >
                    Telegram
                  </a>
                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodedText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-3 rounded-xl bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 text-center hover:opacity-90"
                  >
                    X / Twitter
                  </a>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(appUrl)}&quote=${encodedText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-3 rounded-xl bg-[#e9effd] text-[#1d4ed8] dark:bg-blue-950/60 dark:text-blue-300 text-center hover:opacity-90"
                  >
                    Facebook
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================
// AyahDetailModal — Loads selected Tafsir database source
// ============================================================

export interface AyahDetailData {
  surahNumber: number;
  surahName: string;
  surahArabicName?: string;
  totalAyahsInSurah: number;
  ayahNumberInSurah: number;
  globalAyahNumber: number;
  arabic: string;
  latin: string;
  translation: string;
}

interface AyahDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  ayah: AyahDetailData | null;
  languageCode: string;
  qoriFolder: string;
  qoriEdition: string;
  qoriName: string;
  arabicFontClass: string;
  scriptMode: 'usmani' | 'tajwid';
  arabicFontSizePx: number;
  translationFontSizePx: number;
  tafsirId?: number;
  tafsirSource?: MushafTafsirId;
  autoPlayOnOpen?: boolean;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onNavigateAyah: (nextAyahInSurah: number) => void;
  onShare: (payload: MushafShareVersePayload) => void;
  arabicLoading?: boolean;
  onRetryArabic?: () => void;
}

export const AyahDetailModal: React.FC<AyahDetailModalProps> = ({
  isOpen,
  onClose,
  ayah,
  languageCode,
  qoriFolder,
  qoriEdition,
  qoriName,
  arabicFontClass,
  scriptMode,
  arabicFontSizePx,
  translationFontSizePx,
  tafsirId = 169,
  tafsirSource = 'jalalayn',
  autoPlayOnOpen = false,
  isBookmarked,
  onToggleBookmark,
  onNavigateAyah,
  onShare,
  arabicLoading = false,
  onRetryArabic,
}) => {
  const ui = getMushafUI(languageCode);
  const selectedTafsirMeta =
    MUSHAF_TAFSIR_OPTIONS.find((t) => t.id === tafsirSource) || MUSHAF_TAFSIR_OPTIONS[0];

  const [playingArabic, setPlayingArabic] = useState(false);
  const [playingTransAudio, setPlayingTransAudio] = useState(false);
  const [copied, setCopied] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [isHighlighted, setIsHighlighted] = useState(false);
  const [showTafsir, setShowTafsir] = useState(false);
  const [tafsirText, setTafsirText] = useState<string | null>(null);
  const [tafsirSourceUsed, setTafsirSourceUsed] = useState<string>(selectedTafsirMeta.label);
  const [tafsirLoading, setTafsirLoading] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sessionRef = useRef(0);

  const ayahKey = ayah ? `${ayah.surahNumber}:${ayah.ayahNumberInSurah}` : '';

  useEffect(() => {
    if (!ayahKey) return;
    const notes = getAyahNotes();
    setNoteDraft(notes[ayahKey] || '');
    const highlights = getAyahHighlights();
    setIsHighlighted(Boolean(highlights[ayahKey]));
    setShowTafsir(false);
    setTafsirText(null);
    setTafsirSourceUsed(selectedTafsirMeta.label);
    setMoreOpen(false);
  }, [ayahKey, tafsirSource, selectedTafsirMeta.label]);

  const stopAllAudio = () => {
    sessionRef.current += 1;
    audioRef.current?.pause();
    audioRef.current = null;
    stopWebSpeech();
    setPlayingArabic(false);
    setPlayingTransAudio(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopAllAudio();
      return;
    }
    if (autoPlayOnOpen && ayah) {
      handlePlayArabic();
    }
    return () => {
      stopAllAudio();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, ayahKey]);

  const handlePlayArabic = () => {
    if (!ayah) return;
    if (playingArabic) {
      stopAllAudio();
      return;
    }
    stopAllAudio();
    const mySession = ++sessionRef.current;
    setPlayingArabic(true);

    const candidates = buildQuranAyahAudioCandidates({
      ayahNumber: ayah.globalAyahNumber,
      surahNumber: ayah.surahNumber,
      ayahInSurah: ayah.ayahNumberInSurah,
      qoriFolder,
      qoriEdition,
    });

    void playAudioWithFallback({
      urls: candidates,
      isCancelled: () => sessionRef.current !== mySession,
      onAudioCreated: (el) => {
        audioRef.current = el;
      },
      onEnded: () => {
        if (sessionRef.current === mySession) setPlayingArabic(false);
      },
      onAllFailed: () => {
        if (sessionRef.current === mySession) setPlayingArabic(false);
      },
    });
  };

  const handlePlayTranslationAudio = async () => {
    if (!ayah) return;
    if (playingTransAudio) {
      stopAllAudio();
      return;
    }
    stopAllAudio();
    const mySession = ++sessionRef.current;
    setPlayingTransAudio(true);

    const sPad = String(ayah.surahNumber).padStart(3, '0');
    const aPad = String(ayah.ayahNumberInSurah).padStart(3, '0');
    const transKey = QURANENC_AUDIO_KEY_BY_LANG[languageCode] || 'english_rwwad';
    const urls = [
      `https://d.quranenc.com/data/audio/${transKey}/${sPad}${aPad}.mp3u`,
      `https://d.quranenc.com/data/audio/${transKey}/${sPad}${aPad}.mp3`,
    ];

    const playedStream = await playAudioWithFallback({
      urls,
      isCancelled: () => sessionRef.current !== mySession,
      onAudioCreated: (el) => {
        audioRef.current = el;
      },
      onEnded: () => {
        if (sessionRef.current === mySession) setPlayingTransAudio(false);
      },
    });

    if (playedStream || sessionRef.current !== mySession) return;

    try {
      const targetLocale = await resolveAccentLocale({
        selectedLangCode: languageCode,
        hasExplicitTarget: true,
      });
      if (sessionRef.current !== mySession) return;
      await speakWithWebSpeech({
        text: ayah.translation,
        lang: targetLocale,
        isArabic: targetLocale.startsWith('ar'),
        rate: 0.94,
        suppressUnavailablePopup: true,
      });
    } finally {
      if (sessionRef.current === mySession) setPlayingTransAudio(false);
    }
  };

  const handleCopy = async () => {
    if (!ayah) return;
    const text = `${ayah.surahName} · ${ui.ayahPrefix} ${ayah.ayahNumberInSurah}\n\n${ayah.arabic}\n${ayah.latin ? `\n${ayah.latin}\n` : ''}\n"${ayah.translation}"\n\nshare via IQRO QURAN`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleLoadTafsir = async () => {
    if (!ayah) return;
    if (showTafsir) {
      setShowTafsir(false);
      return;
    }
    setShowTafsir(true);
    if (tafsirText) return;
    setTafsirLoading(true);

    const lang = (languageCode || 'en').toLowerCase().split('-')[0];
    try {
      if (tafsirSource === 'jalalayn' && (lang === 'ar' || lang === 'id' || lang === 'ms')) {
        const edition = lang === 'ar' ? 'ar.jalalayn' : 'id.jalalayn';
        const res = await fetchTafsir(ayah.surahNumber, edition);
        const ayahs = Array.isArray(res?.ayahs) ? res.ayahs : [];
        const found = ayahs.find((a: { numberInSurah?: number; text?: string }) => a.numberInSurah === ayah.ayahNumberInSurah);
        if (found?.text) {
          setTafsirSourceUsed(selectedTafsirMeta.label);
          setTafsirText(stripHtmlToParagraphs(found.text).join('\n\n'));
          setTafsirLoading(false);
          return;
        }
      } else {
        const exactKey =
          (tafsirSource !== 'jalalayn' ? getExactTafsirLanguageKey(tafsirSource, lang) : null) ||
          getExactTafsirLanguageKey('mokhtasar', lang) ||
          getExactTafsirLanguageKey('saadi', lang);
        if (exactKey) {
          const res = await fetchTafsirEnc(exactKey, ayah.surahNumber);
          const entry = res?.entries?.find(
            (e) => ayah.ayahNumberInSurah >= e.fromAyah && ayah.ayahNumberInSurah <= e.toAyah
          );
          if (entry?.text) {
            const label = exactKey.includes('saadi')
              ? 'Tafsir Al-Saadi'
              : 'Tafsir Al-Mukhtasar';
            setTafsirSourceUsed(label);
            setTafsirText(stripHtmlToParagraphs(entry.text).join('\n\n'));
            setTafsirLoading(false);
            return;
          }
        }
      }
    } catch {
      // Fall back to Quran.com tafsir API if primary tafsir database is unreachable
    }

    const fallback = await fetchQuranComTafsirByAyah(
      `${ayah.surahNumber}:${ayah.ayahNumberInSurah}`,
      tafsirId
    );
    if (fallback?.text) {
      setTafsirSourceUsed(fallback.resourceName || selectedTafsirMeta.label);
      setTafsirText(stripHtmlToParagraphs(fallback.text).join('\n\n'));
    } else {
      setTafsirText(ui.tafsirUnavailable);
    }
    setTafsirLoading(false);
  };

  if (!isOpen || !ayah) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${ayah.surahName} ${ui.ayahPrefix} ${ayah.ayahNumberInSurah}`}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[88dvh] bg-white dark:bg-dark-blue-card rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2 px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-3 py-1.5 rounded-full bg-[#edf2ef] dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white truncate max-w-[140px]">
              {ayah.surahName}
            </span>

            <div className="relative">
              <select
                value={ayah.ayahNumberInSurah}
                aria-label={ui.selectAyahLabel}
                onChange={(e) => onNavigateAyah(Number(e.target.value))}
                className="appearance-none pl-3 pr-7 py-1.5 rounded-full bg-[#edf2ef] dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white outline-none cursor-pointer tabular-nums"
              >
                {Array.from({ length: ayah.totalAyahsInSurah }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-500"
              />
            </div>

            <button
              type="button"
              disabled={ayah.ayahNumberInSurah <= 1}
              onClick={() => onNavigateAyah(ayah.ayahNumberInSurah - 1)}
              aria-label={ui.previousPage}
              className="w-8 h-8 rounded-full bg-[#edf2ef] dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              disabled={ayah.ayahNumberInSurah >= ayah.totalAyahsInSurah}
              onClick={() => onNavigateAyah(ayah.ayahNumberInSurah + 1)}
              aria-label={ui.nextPage}
              className="w-8 h-8 rounded-full bg-[#edf2ef] dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={ui.closeLabel}
            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
            <span className="text-sm font-semibold tabular-nums text-slate-500 dark:text-slate-400">
              {ayah.surahNumber}:{ayah.ayahNumberInSurah}
            </span>
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={handlePlayArabic}
                title={`${ui.playArabicAudio} (${qoriName})`}
                aria-label={ui.playArabicAudio}
                className={`p-2 rounded-full transition-colors ${
                  playingArabic
                    ? 'bg-[#146c43] text-white'
                    : 'hover:bg-[#edf2ef] dark:hover:bg-slate-800'
                }`}
              >
                {playingArabic ? <Pause size={18} /> : <Play size={18} />}
              </button>
              <button
                type="button"
                onClick={onToggleBookmark}
                title={ui.bookmarkLabel}
                aria-label={ui.bookmarkLabel}
                className={`p-2 rounded-full transition-colors ${
                  isBookmarked
                    ? 'text-[#146c43] bg-[#e8f3ec] dark:bg-emerald-900/40'
                    : 'hover:bg-[#edf2ef] dark:hover:bg-slate-800'
                }`}
              >
                <Bookmark size={18} fill={isBookmarked ? 'currentColor' : 'none'} />
              </button>
              <button
                type="button"
                onClick={() => void handleCopy()}
                title={ui.copyLabel}
                aria-label={ui.copyLabel}
                className="p-2 rounded-full hover:bg-[#edf2ef] dark:hover:bg-slate-800 transition-colors"
              >
                {copied ? <Check size={18} className="text-[#146c43]" /> : <Copy size={18} />}
              </button>
              <button
                type="button"
                onClick={() =>
                  onShare({
                    surahNumber: ayah.surahNumber,
                    surahName: ayah.surahName,
                    ayahNumber: ayah.ayahNumberInSurah,
                    arabic: ayah.arabic,
                    translation: ayah.translation,
                    latin: ayah.latin,
                  })
                }
                title={ui.shareLabel}
                aria-label={ui.shareLabel}
                className="p-2 rounded-full hover:bg-[#edf2ef] dark:hover:bg-slate-800 transition-colors"
              >
                <Share2 size={18} />
              </button>
              <button
                type="button"
                onClick={() => setNoteOpen((v) => !v)}
                title={ui.noteLabel}
                aria-label={ui.noteLabel}
                className={`p-2 rounded-full transition-colors ${
                  noteOpen || noteDraft
                    ? 'text-[#146c43] bg-[#e8f3ec] dark:bg-emerald-900/40'
                    : 'hover:bg-[#edf2ef] dark:hover:bg-slate-800'
                }`}
              >
                <Pencil size={18} />
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = toggleAyahHighlight(ayahKey, 'emerald');
                  setIsHighlighted(Boolean(res));
                }}
                title={ui.highlightLabel}
                aria-label={ui.highlightLabel}
                className={`p-2 rounded-full transition-colors ${
                  isHighlighted
                    ? 'text-amber-700 bg-amber-100 dark:bg-amber-900/40 dark:text-amber-300'
                    : 'hover:bg-[#edf2ef] dark:hover:bg-slate-800'
                }`}
              >
                <Highlighter size={18} />
              </button>
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-label={ui.moreOptionsLabel}
                className="p-2 rounded-full hover:bg-[#edf2ef] dark:hover:bg-slate-800 transition-colors"
              >
                <MoreHorizontal size={18} />
              </button>
            </div>
          </div>

          {moreOpen && (
            <div className="flex flex-wrap gap-2 p-2.5 rounded-2xl bg-[#f1f6f3] dark:bg-slate-800/80 text-xs">
              <button
                type="button"
                onClick={() => void handleLoadTafsir()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-slate-700 text-slate-800 dark:text-white font-semibold shadow-sm"
              >
                <BookOpen size={14} className="text-[#146c43]" /> {ui.viewTafsir}
              </button>
              <span className="inline-flex items-center px-3 py-1.5 text-slate-500">
                Qori: {qoriName}
              </span>
            </div>
          )}

          <div
            className={`rounded-2xl p-3 transition-colors ${
              isHighlighted ? 'bg-amber-50 dark:bg-amber-950/30' : ''
            }`}
          >
            {ayah.arabic ? (
              <p
                dir="rtl"
                lang="ar"
                className={`${arabicFontClass} text-right leading-[2.35] text-slate-900 dark:text-white break-words`}
                style={{ fontSize: `${Math.max(26, Math.min(46, arabicFontSizePx))}px` }}
              >
                {scriptMode === 'tajwid' ? renderTajwidArabic(ayah.arabic) : ayah.arabic}{' '}
                <span className="mushaf-ayah-marker">
                  {toArabicNumerals(ayah.ayahNumberInSurah)}
                </span>
              </p>
            ) : arabicLoading ? (
              <div className="space-y-2 py-2 animate-pulse" dir="rtl" aria-label={ui.loadingTranslation}>
                <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded-lg w-5/6" />
                <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded-lg w-2/3" />
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 py-2 px-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/50">
                <p className="text-xs font-medium text-amber-800 dark:text-amber-200">
                  {languageCode?.toLowerCase().startsWith('id')
                    ? 'Teks Arab belum termuat.'
                    : languageCode?.toLowerCase().startsWith('ar')
                    ? 'لم يتم تحميل النص العربي.'
                    : 'Arabic text not loaded yet.'}
                </p>
                {onRetryArabic && (
                  <button
                    type="button"
                    onClick={onRetryArabic}
                    className="px-3 py-1 rounded-full bg-[#146c43] text-white text-xs font-semibold hover:bg-[#105736] shrink-0"
                  >
                    {ui.retryBtn}
                  </button>
                )}
              </div>
            )}
          </div>

          {ayah.latin && (
            <div className="border-l-2 border-[#146c43]/40 pl-3.5">
              <p className="text-[14.5px] italic text-[#146c43] dark:text-emerald-400 leading-relaxed">
                {ayah.latin}
              </p>
            </div>
          )}

          <div className="space-y-3">
            <p
              className="text-slate-800 dark:text-slate-200 leading-relaxed"
              style={{ fontSize: `${translationFontSizePx}px` }}
            >
              {ayah.translation}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={handlePlayArabic}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                  playingArabic
                    ? 'bg-[#146c43] text-white shadow-sm'
                    : 'bg-[#e8f3ec] dark:bg-emerald-900/40 text-[#146c43] dark:text-emerald-300 hover:bg-[#dcebe2]'
                }`}
              >
                {playingArabic ? <Pause size={14} /> : <Play size={14} />}
                {playingArabic ? ui.pauseArabicAudio : ui.playArabicAudio}
              </button>

              <button
                type="button"
                onClick={() => void handlePlayTranslationAudio()}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                  playingTransAudio
                    ? 'bg-sky-700 text-white shadow-sm'
                    : 'bg-[#edf2ef] dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Volume2 size={14} />
                {playingTransAudio ? ui.pauseTranslationAudio : ui.playTranslationAudio}
              </button>

              <button
                type="button"
                onClick={() => void handleLoadTafsir()}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                  showTafsir
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 hover:bg-amber-100'
                }`}
              >
                <BookOpen size={14} />
                {selectedTafsirMeta.label}
              </button>
            </div>
          </div>

          {noteOpen && (
            <div className="space-y-2 p-3.5 rounded-2xl bg-[#f1f6f3] dark:bg-slate-800/70 border border-[#dce6df] dark:border-slate-700">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {ui.personalNoteTitle} · {ayah.surahName} {ayah.ayahNumberInSurah}
              </p>
              <textarea
                rows={3}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder={ui.notePlaceholder}
                className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-[#146c43]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNoteOpen(false)}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  {ui.closeLabel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    saveAyahNote(ayahKey, noteDraft);
                    setNoteOpen(false);
                  }}
                  className="px-4 py-1.5 rounded-full bg-[#146c43] text-white text-xs font-semibold"
                >
                  {ui.saveLabel}
                </button>
              </div>
            </div>
          )}

          {showTafsir && (
            <div className="p-4 rounded-2xl bg-[#fbfcf9] dark:bg-slate-800/60 border border-[#dfe8e2] dark:border-slate-700 space-y-2">
              <p className="text-xs font-bold text-[#146c43] dark:text-emerald-400">
                {tafsirSourceUsed} · {ayah.surahName} {ayah.surahNumber}:{ayah.ayahNumberInSurah}
              </p>
              {tafsirLoading ? (
                <div className="flex items-center gap-2 text-xs text-slate-500 py-2">
                  <Loader2 size={14} className="animate-spin text-[#146c43]" /> {ui.loadingTafsir}
                </div>
              ) : (
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
                  {tafsirText}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
