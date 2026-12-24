export function isPlayAbortError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { name?: string; message?: string };
  return (
    e.name === 'AbortError' ||
    (typeof e.message === 'string' &&
      (e.message.includes('interrupted by a call to pause') ||
        e.message.includes('interrupted by a new load request')))
  );
}

export async function safePlayMedia(
  media: HTMLMediaElement | null | undefined,
  onError?: (err: unknown) => void
): Promise<boolean> {
  if (!media) return false;
  try {
    await media.play();
    return true;
  } catch (err) {
    if (isPlayAbortError(err)) {
      return false;
    }
    onError?.(err);
    return false;
  }
}

export interface AyahAudioCandidateParams {
  ayahNumber: number;
  surahNumber?: number;
  ayahInSurah?: number;
  preferredUrl?: string;
  qoriFolder?: string;
  qoriEdition?: string;
}

export function buildQuranAyahAudioCandidates({
  ayahNumber,
  surahNumber,
  ayahInSurah,
  preferredUrl,
  qoriFolder,
  qoriEdition,
}: AyahAudioCandidateParams): string[] {
  const candidates: string[] = [];
  const hasValidSurahAyah =
    typeof surahNumber === 'number' &&
    surahNumber >= 1 &&
    surahNumber <= 114 &&
    typeof ayahInSurah === 'number' &&
    ayahInSurah >= 1 &&
    ayahInSurah <= 286;

  if (preferredUrl && typeof preferredUrl === 'string') {
    candidates.push(preferredUrl);
  }
  const activeFolder = qoriFolder || 'Alafasy_128kbps';
  const activeEdition = qoriEdition || 'ar.alafasy';

  if (hasValidSurahAyah) {
    const sPad = String(surahNumber).padStart(3, '0');
    const aPad = String(ayahInSurah).padStart(3, '0');
    candidates.push(`https://everyayah.com/data/${activeFolder}/${sPad}${aPad}.mp3`);
    if (activeFolder !== 'Alafasy_128kbps') {
      candidates.push(`https://everyayah.com/data/Alafasy_128kbps/${sPad}${aPad}.mp3`);
    }
  }
  candidates.push(`https://cdn.islamic.network/quran/audio/128/${activeEdition}/${ayahNumber}.mp3`);
  if (activeEdition !== 'ar.alafasy') {
    candidates.push(`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${ayahNumber}.mp3`);
  }
  candidates.push(`https://cdn.islamic.network/quran/audio/64/ar.alafasy/${ayahNumber}.mp3`);

  const proxyParams = hasValidSurahAyah
    ? `?surah=${surahNumber}&ayah=${ayahInSurah}`
    : '';
  candidates.push(`/api/quran-audio/${ayahNumber}${proxyParams}`);

  return Array.from(new Set(candidates));
}

export interface PlayAudioWithFallbackOptions {
  urls: string[];
  isCancelled?: () => boolean;
  onAudioCreated?: (audio: HTMLAudioElement) => void;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  onTimeUpdate?: (audio: HTMLAudioElement) => void;
  onAllFailed?: (lastError: unknown) => void;
}

export async function playAudioWithFallback({
  urls,
  isCancelled,
  onAudioCreated,
  onPlay,
  onPause,
  onEnded,
  onTimeUpdate,
  onAllFailed,
}: PlayAudioWithFallbackOptions): Promise<boolean> {
  let lastError: unknown = null;

  for (const url of urls) {
    if (isCancelled?.()) return false;

    const audio = new Audio();
    audio.preload = 'auto';
    audio.src = url;
    onAudioCreated?.(audio);

    let failedDuringAttempt = false;
    const handlePrePlayError = () => {
      failedDuringAttempt = true;
    };
    audio.addEventListener('error', handlePrePlayError, { once: true });

    try {
      await audio.play();
      if (isCancelled?.() || failedDuringAttempt) {
        audio.pause();
        audio.removeEventListener('error', handlePrePlayError);
        if (isCancelled?.()) return false;
        continue;
      }

      audio.removeEventListener('error', handlePrePlayError);
      audio.onplay = () => onPlay?.();
      audio.onpause = () => onPause?.();
      audio.onended = () => onEnded?.();
      audio.onerror = () => onEnded?.();
      if (onTimeUpdate) {
        audio.ontimeupdate = () => onTimeUpdate(audio);
      }

      onPlay?.();
      return true;
    } catch (err) {
      audio.removeEventListener('error', handlePrePlayError);
      if (isPlayAbortError(err) || isCancelled?.()) {
        return false;
      }
      lastError = err;
      try {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // Ignore cleanup failures
      }
    }
  }

  if (!isCancelled?.()) {
    console.warn('Qori audio unavailable from all sources:', lastError);
    onAllFailed?.(lastError);
  }
  return false;
}
