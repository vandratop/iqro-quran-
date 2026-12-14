import { TranslationKeys } from '../contexts/LanguageContext';

export interface HijaiyahLetter {
  id: number;
  arabic: string;
  spokenArabic: string;
  latin: string;
  makhrajKey: TranslationKeys;
}

export const HIJAIYAH_LETTERS: HijaiyahLetter[] = [
  { id: 1, arabic: 'ا', spokenArabic: 'أَلِفْ', latin: 'Alif', makhrajKey: 'hijaiyahMakhraj_1' as TranslationKeys },
  { id: 2, arabic: 'ب', spokenArabic: 'بَاءْ', latin: 'Ba', makhrajKey: 'hijaiyahMakhraj_2' as TranslationKeys },
  { id: 3, arabic: 'ت', spokenArabic: 'تَاءْ', latin: 'Ta', makhrajKey: 'hijaiyahMakhraj_3' as TranslationKeys },
  { id: 4, arabic: 'ث', spokenArabic: 'ثَاءْ', latin: 'Tsa', makhrajKey: 'hijaiyahMakhraj_4' as TranslationKeys },
  { id: 5, arabic: 'ج', spokenArabic: 'جِيمْ', latin: 'Jim', makhrajKey: 'hijaiyahMakhraj_5' as TranslationKeys },
  { id: 6, arabic: 'ح', spokenArabic: 'حَاءْ', latin: 'Ha', makhrajKey: 'hijaiyahMakhraj_6' as TranslationKeys },
  { id: 7, arabic: 'خ', spokenArabic: 'خَاءْ', latin: 'Kho', makhrajKey: 'hijaiyahMakhraj_7' as TranslationKeys },
  { id: 8, arabic: 'د', spokenArabic: 'دَالْ', latin: 'Dal', makhrajKey: 'hijaiyahMakhraj_8' as TranslationKeys },
  { id: 9, arabic: 'ذ', spokenArabic: 'ذَالْ', latin: 'Dzal', makhrajKey: 'hijaiyahMakhraj_9' as TranslationKeys },
  { id: 10, arabic: 'ر', spokenArabic: 'رَاءْ', latin: 'Ro', makhrajKey: 'hijaiyahMakhraj_10' as TranslationKeys },
  { id: 11, arabic: 'ز', spokenArabic: 'زَايْ', latin: 'Zai', makhrajKey: 'hijaiyahMakhraj_11' as TranslationKeys },
  { id: 12, arabic: 'س', spokenArabic: 'سِينْ', latin: 'Sin', makhrajKey: 'hijaiyahMakhraj_12' as TranslationKeys },
  { id: 13, arabic: 'ش', spokenArabic: 'شِينْ', latin: 'Syin', makhrajKey: 'hijaiyahMakhraj_13' as TranslationKeys },
  { id: 14, arabic: 'ص', spokenArabic: 'صَادْ', latin: 'Shod', makhrajKey: 'hijaiyahMakhraj_14' as TranslationKeys },
  { id: 15, arabic: 'ض', spokenArabic: 'ضَادْ', latin: 'Dhod', makhrajKey: 'hijaiyahMakhraj_15' as TranslationKeys },
  { id: 16, arabic: 'ط', spokenArabic: 'طَاءْ', latin: 'Tho', makhrajKey: 'hijaiyahMakhraj_16' as TranslationKeys },
  { id: 17, arabic: 'ظ', spokenArabic: 'ظَاءْ', latin: 'Zho', makhrajKey: 'hijaiyahMakhraj_17' as TranslationKeys },
  { id: 18, arabic: 'ع', spokenArabic: 'عَيْنْ', latin: "'Ain", makhrajKey: 'hijaiyahMakhraj_18' as TranslationKeys },
  { id: 19, arabic: 'غ', spokenArabic: 'غَيْنْ', latin: 'Ghoin', makhrajKey: 'hijaiyahMakhraj_19' as TranslationKeys },
  { id: 20, arabic: 'ف', spokenArabic: 'فَاءْ', latin: 'Fa', makhrajKey: 'hijaiyahMakhraj_20' as TranslationKeys },
  { id: 21, arabic: 'ق', spokenArabic: 'قَافْ', latin: 'Qof', makhrajKey: 'hijaiyahMakhraj_21' as TranslationKeys },
  { id: 22, arabic: 'ك', spokenArabic: 'كَافْ', latin: 'Kaf', makhrajKey: 'hijaiyahMakhraj_22' as TranslationKeys },
  { id: 23, arabic: 'ل', spokenArabic: 'لَامْ', latin: 'Lam', makhrajKey: 'hijaiyahMakhraj_23' as TranslationKeys },
  { id: 24, arabic: 'م', spokenArabic: 'مِيمْ', latin: 'Mim', makhrajKey: 'hijaiyahMakhraj_24' as TranslationKeys },
  { id: 25, arabic: 'ن', spokenArabic: 'نُونْ', latin: 'Nun', makhrajKey: 'hijaiyahMakhraj_25' as TranslationKeys },
  { id: 26, arabic: 'و', spokenArabic: 'وَاوْ', latin: 'Waw', makhrajKey: 'hijaiyahMakhraj_26' as TranslationKeys },
  { id: 27, arabic: 'ه', spokenArabic: 'هَاءْ', latin: 'Ha', makhrajKey: 'hijaiyahMakhraj_27' as TranslationKeys },
  { id: 28, arabic: 'ي', spokenArabic: 'يَاءْ', latin: 'Ya', makhrajKey: 'hijaiyahMakhraj_28' as TranslationKeys },
];
