/**
 * Safe html2canvas helper utilities for PDF & Image exports across Android, iOS,
 * Windows, macOS, and Linux.
 *
 * html2canvas notoriously collapses spaces and misaligns badges when cloning DOM
 * that uses variable/Google fonts like Poppins, negative letter-spacing,
 * `tabular-nums`, or flexbox-centered rounded pills. These helpers normalize the
 * cloned document ONLY (never affecting the live interactive UI).
 */

export const EXPORT_SAFE_SANS_FONT =
  "Arial, Helvetica, 'Liberation Sans', 'Noto Sans', 'Noto Sans Thai', 'Noto Sans JP', 'Noto Sans KR', 'Noto Sans SC', 'Segoe UI', sans-serif";

export const EXPORT_SAFE_SERIF_FONT =
  "Georgia, 'Times New Roman', 'Noto Serif', 'Liberation Serif', serif";

export const EXPORT_SAFE_ARABIC_FONT =
  "'Amiri', 'Noto Naskh Arabic', 'Scheherazade New', 'Times New Roman', serif";

/**
 * Truncate prose cleanly at a sentence or word boundary instead of mid-word.
 */
export function truncateCleanly(text: string, maxChars = 420): string {
  const cleaned = (text || '').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxChars) return cleaned;
  const sliced = cleaned.slice(0, maxChars);
  const lastSentenceEnd = Math.max(
    sliced.lastIndexOf('. '),
    sliced.lastIndexOf('! '),
    sliced.lastIndexOf('? '),
    sliced.lastIndexOf('。'),
    sliced.lastIndexOf('؟')
  );
  if (lastSentenceEnd >= maxChars * 0.55) {
    return sliced.slice(0, lastSentenceEnd + 1).trim();
  }
  const lastSpace = sliced.lastIndexOf(' ');
  if (lastSpace >= maxChars * 0.65) {
    return `${sliced.slice(0, lastSpace).trim()}...`;
  }
  return `${sliced.trim()}...`;
}

/**
 * Wait until web fonts settle before capturing a screenshot canvas.
 */
export async function waitForExportFonts(): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await (document as Document & { fonts: FontFaceSet }).fonts.ready;
    } catch {
      // Continue safely even if fonts API fails
    }
  }
}

/**
 * Apply export-safe typography rules to an html2canvas cloned document so words
 * never collapse together, numbers never shift vertically, and Arabic text keeps
 * proper shaping and direction.
 */
export function applyExportTypographyFixes(
  clonedDoc: Document,
  rootSelector?: string,
  preferSerif = false
): void {
  const styleTag = clonedDoc.createElement('style');
  const primaryFont = preferSerif ? EXPORT_SAFE_SERIF_FONT : EXPORT_SAFE_SANS_FONT;
  styleTag.textContent = `
    .iqro-export-root,
    .iqro-export-root * {
      letter-spacing: 0px !important;
      word-spacing: normal !important;
      font-variant-numeric: normal !important;
      font-feature-settings: normal !important;
      text-rendering: auto !important;
      box-sizing: border-box !important;
      text-shadow: none !important;
    }
    .iqro-export-root {
      font-family: ${primaryFont} !important;
      line-height: 1.45 !important;
      -webkit-font-smoothing: antialiased !important;
    }
    .iqro-export-root .font-arabic,
    .iqro-export-root [dir="rtl"],
    .iqro-export-root [lang="ar"] {
      font-family: ${EXPORT_SAFE_ARABIC_FONT} !important;
      letter-spacing: 0px !important;
      word-spacing: 0.06em !important;
      line-height: 2.35 !important;
    }
    .iqro-export-root .iqro-export-arabic-block {
      display: block !important;
      position: relative !important;
      padding-top: 0.3em !important;
      padding-bottom: 0.45em !important;
      margin-bottom: 16px !important;
      overflow: visible !important;
    }
    .iqro-export-root .iqro-export-latin-block {
      display: block !important;
      position: relative !important;
      line-height: 1.65 !important;
      padding-top: 12px !important;
      overflow: visible !important;
    }
    .iqro-export-root .iqro-export-badge {
      display: inline-block !important;
      line-height: 1.25 !important;
      padding: 4px 10px !important;
      vertical-align: middle !important;
      overflow: visible !important;
      white-space: nowrap !important;
    }
    .iqro-export-root p,
    .iqro-export-root span,
    .iqro-export-root h1,
    .iqro-export-root h2,
    .iqro-export-root h3,
    .iqro-export-root h4 {
      overflow: visible !important;
    }
    .iqro-export-root [class*="tracking-"] {
      letter-spacing: 0px !important;
    }
    .iqro-export-root .tabular-nums {
      font-variant-numeric: normal !important;
    }
    .iqro-export-root .truncate {
      overflow: visible !important;
      text-overflow: clip !important;
      white-space: normal !important;
    }
  `;
  clonedDoc.head.appendChild(styleTag);

  const rootEl = rootSelector
    ? (clonedDoc.querySelector(rootSelector) as HTMLElement | null)
    : null;
  if (rootEl) {
    rootEl.classList.add('iqro-export-root');
    rootEl.style.fontFamily = primaryFont;
    rootEl.style.letterSpacing = '0px';
    rootEl.style.wordSpacing = 'normal';
  }
}
