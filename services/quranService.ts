
import { Surah, Ayah, Qari, SurahDetail } from '../types';

const BASE_URL = 'https://api.alquran.cloud/v1';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const fetchWithRetry = async (url: string, options: RequestInit = {}, retries: number = 3): Promise<Response> => {
  try {
    const response = await fetch(url, options);
    if (!response.ok && retries > 0 && response.status !== 404) {
      await sleep(1000);
      return fetchWithRetry(url, options, retries - 1);
    }
    return response;
  } catch (error) {
    if (retries > 0) {
      await sleep(1000);
      return fetchWithRetry(url, options, retries - 1);
    }
    throw error;
  }
};

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    let errorMessage = `API Error: ${response.status}`;
    try {
      const text = await response.text();
      errorMessage += ` - ${text}`;
    } catch (e) {}
    throw new Error(errorMessage);
  }
  const data = await response.json();
  return data.data;
};

let surahCache: Surah[] | null = null;

export const fetchAllSurahs = async (): Promise<Surah[]> => {
  if (surahCache) return surahCache;
  const response = await fetchWithRetry(`${BASE_URL}/surah`);
  const data = await handleResponse(response);
  surahCache = data;
  return data;
};

export const fetchSurahWithTranslation = async (surahNumber: number, lang: string = 'id.indonesian'): Promise<any> => {
  const editions = ['quran-uthmani', lang, 'en.transliteration'];
  const promises = editions.map(async (edition) => {
    const response = await fetchWithRetry(`${BASE_URL}/surah/${surahNumber}/${edition}`);
    return handleResponse(response);
  });
  return Promise.all(promises);
};

export const fetchTafsir = async (surahNumber: number, tafsirEdition: string = 'id.jalalayn'): Promise<any> => {
    const response = await fetchWithRetry(`${BASE_URL}/surah/${surahNumber}/${tafsirEdition}`);
    return handleResponse(response);
};

export const fetchTranslationEditions = async (): Promise<any[]> => {
    const response = await fetchWithRetry(`${BASE_URL}/edition/type/translation`);
    return handleResponse(response);
};

export const fetchJuz = async (juzNumber: number, lang: string = 'id.indonesian') => {
  const editions = ['quran-uthmani', lang, 'en.transliteration'];
  const promises = editions.map(async (edition) => {
    const response = await fetchWithRetry(`${BASE_URL}/juz/${juzNumber}/${edition}`);
    return handleResponse(response);
  });
  return Promise.all(promises);
};

export const searchQuran = async (keyword: string, surah: number | 'all', language: string) => {
  const url = `${BASE_URL}/search/${keyword}/${surah}/${language}`;
  const response = await fetchWithRetry(url);
  return handleResponse(response);
};

export const fetchDailyAyah = async () => {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const ayahNumber = (dayOfYear % 6236) + 1;
  const response = await fetchWithRetry(`${BASE_URL}/ayah/${ayahNumber}/editions/quran-uthmani,id.indonesian`);
  return handleResponse(response);
};

export interface RandomAyahResult {
  number: number;
  numberInSurah: number;
  arabic: string;
  audio?: string;
  translationId: string;
  translationEn: string;
  translationLocalized?: string;
  translationEdition?: string;
  surahNumber: number;
  surahName: string;
  surahEnglishName: string;
  surahEnglishTranslation: string;
}

export const fetchRandomAyah = async (
  specificAyahNumber?: number,
  translationEdition?: string
): Promise<RandomAyahResult> => {
  const ayahNumber = specificAyahNumber ?? Math.floor(Math.random() * 6236) + 1;
  const editionsList = ['quran-uthmani', 'id.indonesian', 'en.sahih', 'ar.alafasy'];
  if (
    translationEdition &&
    translationEdition !== 'id.indonesian' &&
    translationEdition !== 'en.sahih'
  ) {
    editionsList.push(translationEdition);
  }
  const response = await fetchWithRetry(
    `${BASE_URL}/ayah/${ayahNumber}/editions/${editionsList.join(',')}`
  );
  const editions = await handleResponse(response);
  const arabicEd = editions?.[0];
  const idEd = editions?.[1];
  const enEd = editions?.[2];
  const audioEd = editions?.[3];
  const localizedEd = editionsList.length > 4 ? editions?.[4] : undefined;

  if (!arabicEd || !arabicEd.text) {
    throw new Error('Failed to parse random ayah response.');
  }

  return {
    number: arabicEd.number,
    numberInSurah: arabicEd.numberInSurah,
    arabic: arabicEd.text,
    audio:
      audioEd?.audio ||
      `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${arabicEd.number}.mp3`,
    translationId: idEd?.text || enEd?.text || '',
    translationEn: enEd?.text || idEd?.text || '',
    translationLocalized: localizedEd?.text,
    translationEdition,
    surahNumber: arabicEd.surah?.number || 1,
    surahName: arabicEd.surah?.name || '',
    surahEnglishName: arabicEd.surah?.englishName || '',
    surahEnglishTranslation: arabicEd.surah?.englishNameTranslation || '',
  };
};

export const fetchSurah = async (
  surahNumber: number,
  translationEdition: string = 'en.sahih'
): Promise<SurahDetail> => {
    const editionsToFetch = ['quran-uthmani', translationEdition, 'en.transliteration', 'ar.alafasy'];
    const fetchedEditions = await Promise.all(editionsToFetch.map(async (editionIdentifier) => {
        const response = await fetchWithRetry(`${BASE_URL}/surah/${surahNumber}/${editionIdentifier}`);
        return handleResponse(response);
    }));

    const surahInfo = fetchedEditions[0]; 
    if (fetchedEditions.some(edition => !edition || !edition.ayahs)) {
        throw new Error('Failed to fetch one or more required editions for the surah.');
    }

    const combineAyahData = (editionsData: any[]): Ayah[] => {
        const textEdition = editionsData[0].ayahs;
        const translationEditionData = editionsData[1].ayahs;
        const transliterationEdition = editionsData[2].ayahs;
        const audioEdition = editionsData[3].ayahs;

        return textEdition.map((textAyah: any, index: number) => {
            return {
                number: textAyah.number,
                text: textAyah.text,
                translation: translationEditionData[index].text,
                textLatin: transliterationEdition[index].text,
                audio: audioEdition[index].audio,
                numberInSurah: textAyah.numberInSurah,
                juz: textAyah.juz,
                manzil: textAyah.manzil,
                page: textAyah.page,
                ruku: textAyah.ruku,
                hizbQuarter: textAyah.hizbQuarter,
                sajda: typeof textAyah.sajda === 'boolean' ? textAyah.sajda : false,
            };
        });
    };

    return {
        number: surahInfo.number,
        name: surahInfo.name,
        englishName: surahInfo.englishName,
        englishNameTranslation: surahInfo.englishNameTranslation,
        numberOfAyahs: surahInfo.numberOfAyahs,
        revelationType: surahInfo.revelationType,
        ayahs: combineAyahData(fetchedEditions),
    };
};
