/**
 * Shared Quran text normalization & cleaning helpers.
 * Never modifies actual Quranic verse wording or transliteration content.
 */

export const BISMILLAH_DISPLAY_AR = 'بِسْمِ ٱللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ';

/**
 * Regex matching a leading Basmalah ("بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ")
 * tolerant to all Unicode Arabic script variants:
 * - Alif / Alif Wasla (ا / ٱ / أ / إ)
 * - Optional harakat / tashkil (fatha, kasra, damma, shaddah, sukun, tanwin)
 * - Optional superscript alif (ٰ), maddah, small signs, tatweel (ـ), BOM / zero-width chars
 * - Optional whitespace variations between the 4 Basmalah tokens
 */
const HARAKAT_AND_MARKS =
  '[\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640\\u200B-\\u200F\\uFEFF]*';
const ALEF_ANY = '[\\u0627\\u0671\\u0623\\u0625\\u0622]';
const YEH_ANY = '[\\u064A\\u0649\\u06CC]';

const LEADING_BISMILLAH_REGEX = new RegExp(
  `^[\\u200B-\\u200F\\uFEFF\\s]*` +
    // بسم
    `ب${HARAKAT_AND_MARKS}س${HARAKAT_AND_MARKS}م${HARAKAT_AND_MARKS}\\s+` +
    // الله (accepts ٱللَّهِ / اللّٰهِ / للَّهِ)
    `(?:${ALEF_ANY}${HARAKAT_AND_MARKS})?ل${HARAKAT_AND_MARKS}ل${HARAKAT_AND_MARKS}ه${HARAKAT_AND_MARKS}\\s+` +
    // الرحمن
    `${ALEF_ANY}${HARAKAT_AND_MARKS}ل${HARAKAT_AND_MARKS}ر${HARAKAT_AND_MARKS}ح${HARAKAT_AND_MARKS}م${HARAKAT_AND_MARKS}(?:${ALEF_ANY}${HARAKAT_AND_MARKS})?ن${HARAKAT_AND_MARKS}\\s+` +
    // الرحيم
    `${ALEF_ANY}${HARAKAT_AND_MARKS}ل${HARAKAT_AND_MARKS}ر${HARAKAT_AND_MARKS}ح${HARAKAT_AND_MARKS}${YEH_ANY}${HARAKAT_AND_MARKS}م${HARAKAT_AND_MARKS}` +
    `[\\u200B-\\u200F\\uFEFF\\s]*`,
  'u'
);

/**
 * Strips the leading Basmalah ONLY from Ayah 1 of surahs other than
 * Surah 1 (Al-Fatihah, where Basmalah IS Ayah 1) and Surah 9 (At-Tawbah, which has no Basmalah).
 *
 * Uses Unicode NFC normalization and a diacritic-tolerant anchored regex so
 * duplicate Basmalahs are prevented without ever clipping the opening letter of Ayah 1.
 */
export function stripLeadingBismillah(
  text: string,
  surahNumber: number,
  ayahNumber: number
): string {
  if (!text) return '';
  if (ayahNumber !== 1 || surahNumber === 1 || surahNumber === 9) {
    return text;
  }

  const normalized = text.normalize('NFC');
  const match = LEADING_BISMILLAH_REGEX.exec(normalized);
  if (!match) {
    return text;
  }

  const stripped = normalized.slice(match[0].length).trim();
  // Safety guard: never return an empty verse if an API payload contained only the Basmalah
  return stripped.length > 0 ? stripped : text;
}
