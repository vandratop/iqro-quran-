const PROPHET_OR_ANGEL_NAME =
  '(?:Nabi|Prophet|Rasul|Musa|Moses|Isa|Jesus|Ibrahim|Abraham|Nuh|Noah|Dawud|David|Sulaiman|Solomon|Yusuf|Joseph|Adam|Ismail|Ishmael|Ishaq|Isaac|Yaqub|Jacob|Ayyub|Job|Yunus|Jonah|Harun|Aaron|Zakariya|Zechariah|Yahya|John|Jibril|Gabriel|Mikail|Michael|Israfil|Izrail)';

const COMPANION_NAME =
  '(?:Abu\\s+Bakar|Umar|Utsman|Usman|Uthman|Ali|Aisyah|Aisha|Khadijah|Fatimah|Bilal|Ibnu\\s+\\w+|Ibn\\s+\\w+)';

/**
 * Expands Islamic honorific abbreviations safely without ever mutating
 * normal words such as English "as"/"saw" or French "as".
 */
export const formatHonorifics = (text: string): string => {
  if (!text) return text;

  return text
    // Explicit dotted forms
    .replace(/\bs\.w\.t\.\b/gi, "Subhanahu wa Ta'ala")
    .replace(/\bs\.a\.w\.\b/gi, 'Shallallahu ‘Alaihi wa Sallam')
    .replace(/\ba\.s\.\b/gi, 'Alaihis-salam')
    .replace(/\br\.a\.\b/gi, 'Radhiyallahu ‘anhu')
    // Allah SWT / uppercase SWT only
    .replace(/\b(Allah\s+)SWT\b/gi, "$1Subhanahu wa Ta'ala")
    .replace(/\bSWT\b/g, "Subhanahu wa Ta'ala")
    // Muhammad SAW / uppercase SAW only (never lowercase English verb "saw")
    .replace(/\b((?:Muhammad|Nabi|Rasulullah|Prophet)\s+)SAW\b/gi, '$1Shallallahu ‘Alaihi wa Sallam')
    .replace(/\bSAW\b/g, 'Shallallahu ‘Alaihi wa Sallam')
    // AS only immediately after a recognized prophet/angel name (never French/English "as")
    .replace(new RegExp(`\\b(${PROPHET_OR_ANGEL_NAME}\\s+)(?:AS|a\\.s\\.)\\b`, 'g'), '$1Alaihis-salam')
    // RA only immediately after a recognized companion name (never standalone "ra")
    .replace(new RegExp(`\\b(${COMPANION_NAME}\\s+)(?:RA|r\\.a\\.)\\b`, 'g'), '$1Radhiyallahu ‘anhu');
};
