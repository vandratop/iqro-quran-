import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  ImagePlus,
  Music,
  Loader2,
  ExternalLink,
  AlertCircle,
  X,
  BookmarkPlus,
  Volume2,
  LogIn,
} from 'lucide-react';
import { EmbedSearchResult, runSemanticEmbedSearch } from '../../services/geminiLabService';
import { languages, TranslationKeys, useTranslation } from '../../contexts/LanguageContext';
import { translateTexts } from '../../services/geminiService';
import { mapLanguageToBcp47, speakWithWebSpeech } from '../../utils/webSpeech';
import { useFirebase } from '../../contexts/FirebaseContext';
import { useUserAccount } from '../../contexts/UserAccountContext';
import { isGoogleOrGmailUser, resolveAiErrorPresentation } from '../../utils/aiQuotaAuth';

interface SemanticSearchPanelProps {
  onSaveNote: (kind: 'search', title: string, summary: string) => Promise<void>;
}

const CATEGORY_KEY_MAP: Record<string, TranslationKeys> = {
  surah: 'aiLabSearchCatSurah',
  iqro: 'aiLabSearchCatIqro',
  tajwid: 'aiLabSearchCatTajwid',
  makhraj: 'aiLabSearchCatMakhraj',
  doa: 'aiLabSearchCatDoa',
  custom: 'aiLabSearchCatCustom',
};

function fileToBase64(file: File): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve({
          base64: reader.result.split(',')[1] || '',
          mimeType: file.type || 'application/octet-stream',
        });
      } else {
        reject(new Error('Failed to read file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

const SemanticSearchPanel: React.FC<SemanticSearchPanelProps> = ({ onSaveNote }) => {
  const { t, currentLanguage, isRTL } = useTranslation();
  const { firebaseUser, isSigningIn, signInWithGoogle } = useFirebase();
  const { currentAccount } = useUserAccount();
  const isGoogleUser = isGoogleOrGmailUser(firebaseUser, currentAccount);

  const [searchMode, setSearchMode] = useState<'corpus' | 'custom'>('corpus');
  const [queryText, setQueryText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [customCandidatesRaw, setCustomCandidatesRaw] = useState(() => t('aiLabSearchCustomDefault'));
  const [imageFile, setImageFile] = useState<{ name: string; base64: string; mimeType: string } | null>(null);
  const [audioFile, setAudioFile] = useState<{ name: string; base64: string; mimeType: string } | null>(null);

  const [isSearching, setIsSearching] = useState(false);
  const [isTranslatingResults, setIsTranslatingResults] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requiresGoogleLogin, setRequiresGoogleLogin] = useState(false);
  const [results, setResults] = useState<EmbedSearchResult[]>([]);
  const [resultLang, setResultLang] = useState<string>(currentLanguage);
  const [hasSearched, setHasSearched] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    if (isGoogleUser && requiresGoogleLogin) {
      setError(null);
      setRequiresGoogleLogin(false);
    }
  }, [isGoogleUser, requiresGoogleLogin]);

  const prevCustomDefaultRef = useRef(t('aiLabSearchCustomDefault'));
  const activeLanguageName = useMemo(
    () => languages.find((l) => l.code === currentLanguage)?.name || 'English',
    [currentLanguage]
  );

  const sampleQueries = useMemo(
    () => [
      t('aiLabSearchSample1'),
      t('aiLabSearchSample2'),
      t('aiLabSearchSample3'),
      t('aiLabSearchSample4'),
    ],
    [t]
  );

  // Sync default custom candidates when language switches if user has not edited them
  useEffect(() => {
    const nextDefault = t('aiLabSearchCustomDefault');
    if (customCandidatesRaw === prevCustomDefaultRef.current) {
      setCustomCandidatesRaw(nextDefault);
    }
    prevCustomDefaultRef.current = nextDefault;
  }, [t, customCandidatesRaw]);

  // Auto-translate already-displayed search results whenever the active language switches
  useEffect(() => {
    if (!hasSearched || results.length === 0 || resultLang === currentLanguage) {
      return;
    }

    let cancelled = false;
    const payload: Record<string, string> = {};
    for (const item of results) {
      payload[`title::${item.id}`] = item.title;
      payload[`subtitle::${item.id}`] = item.subtitle;
      payload[`desc::${item.id}`] = item.description;
    }

    setIsTranslatingResults(true);
    translateTexts(payload, activeLanguageName)
      .then((translated) => {
        if (cancelled || !translated) return;
        setResults((prev) =>
          prev.map((item) => ({
            ...item,
            title: translated[`title::${item.id}`] || item.title,
            subtitle: translated[`subtitle::${item.id}`] || item.subtitle,
            description: translated[`desc::${item.id}`] || item.description,
          }))
        );
        setResultLang(currentLanguage);
      })
      .catch(() => {
        // Preserve existing text if translation fails temporarily
      })
      .finally(() => {
        if (!cancelled) setIsTranslatingResults(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentLanguage, activeLanguageName, hasSearched, results, resultLang]);

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      setError(t('aiLabSearchImageSizeErr'));
      return;
    }
    const { base64, mimeType } = await fileToBase64(file);
    setImageFile({ name: file.name, base64, mimeType });
  };

  const handleAudioPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setError(t('aiLabSearchAudioSizeErr'));
      return;
    }
    const { base64, mimeType } = await fileToBase64(file);
    setAudioFile({ name: file.name, base64, mimeType });
  };

  const handleSearch = async (overrideQuery?: string) => {
    const textVal = (overrideQuery ?? queryText).trim();
    if (!textVal && !imageFile && !audioFile) {
      setError(t('aiLabSearchEmptyQueryErr'));
      return;
    }
    if (overrideQuery) setQueryText(overrideQuery);
    setError(null);
    setRequiresGoogleLogin(false);
    setIsSearching(true);
    try {
      const customCandidates =
        searchMode === 'custom'
          ? customCandidatesRaw
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean)
          : undefined;

      const data = await runSemanticEmbedSearch({
        queryText: textVal || undefined,
        imageBase64: imageFile?.base64,
        imageMimeType: imageFile?.mimeType,
        audioBase64: audioFile?.base64,
        audioMimeType: audioFile?.mimeType,
        categoryFilter,
        customCandidates,
        topK: 8,
        targetLanguage: activeLanguageName,
        isGoogleUser,
      });
      setResults(data.results || []);
      setResultLang(currentLanguage);
      setHasSearched(true);
    } catch (err: any) {
      const presentation = resolveAiErrorPresentation({
        error: err,
        isGoogleUser,
        t,
        fallbackKey: 'aiLabSearchError',
      });
      setError(presentation.message);
      setRequiresGoogleLogin(presentation.requiresGoogleLogin);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="space-y-5">
      <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setSearchMode('corpus')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                searchMode === 'corpus'
                  ? 'bg-emerald-dark text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {t('aiLabSearchModeCorpus')}
            </button>
            <button
              type="button"
              onClick={() => setSearchMode('custom')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                searchMode === 'custom'
                  ? 'bg-emerald-dark text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {t('aiLabSearchModeCustom')}
            </button>
          </div>

          {searchMode === 'corpus' && (
            <select
              aria-label={t('aiLabSearchFilterAria')}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <option value="all">{t('aiLabSearchCatAll')}</option>
              <option value="surah">{t('aiLabSearchCatSurah')}</option>
              <option value="iqro">{t('aiLabSearchCatIqro')}</option>
              <option value="tajwid">{t('aiLabSearchCatTajwid')}</option>
              <option value="makhraj">{t('aiLabSearchCatMakhraj')}</option>
              <option value="doa">{t('aiLabSearchCatDoa')}</option>
            </select>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSearch();
          }}
          className="space-y-3"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder={t('aiLabSearchPlaceholder')}
              className="flex-1 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark"
            />
            <button
              type="submit"
              disabled={isSearching}
              className="px-5 py-3 rounded-xl bg-emerald-dark text-white font-bold text-sm hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2 min-h-[44px]"
            >
              {isSearching ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
              <span>{isSearching ? t('aiLabSearchBtnSearching') : t('aiLabSearchBtnSearch')}</span>
            </button>
          </div>

          {/* Multimodal attachment bar */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold">
              <ImagePlus size={15} />
              <span>{t('aiLabSearchAddImage')}</span>
              <input type="file" accept="image/*" onChange={handleImagePick} className="hidden" />
            </label>
            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold">
              <Music size={15} />
              <span>{t('aiLabSearchAddAudio')}</span>
              <input type="file" accept="audio/*" onChange={handleAudioPick} className="hidden" />
            </label>

            {imageFile && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 font-medium">
                {t('aiLabSearchImageLabel')} {imageFile.name}
                <button
                  type="button"
                  onClick={() => setImageFile(null)}
                  aria-label={t('aiLabSearchRemoveImageAria')}
                >
                  <X size={13} />
                </button>
              </span>
            )}
            {audioFile && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 font-medium">
                {t('aiLabSearchAudioLabel')} {audioFile.name}
                <button
                  type="button"
                  onClick={() => setAudioFile(null)}
                  aria-label={t('aiLabSearchRemoveAudioAria')}
                >
                  <X size={13} />
                </button>
              </span>
            )}
          </div>

          {searchMode === 'custom' && (
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                {t('aiLabSearchCustomLabel')}
              </label>
              <textarea
                rows={4}
                value={customCandidatesRaw}
                onChange={(e) => setCustomCandidatesRaw(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
              />
            </div>
          )}
        </form>

        <div className="flex flex-wrap gap-2">
          {sampleQueries.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => void handleSearch(q)}
              className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-slate-600 dark:text-slate-300 transition text-start"
            >
              {q}
            </button>
          ))}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <AlertCircle size={16} className="shrink-0" />
              <span className="break-words">{error}</span>
            </div>
            {requiresGoogleLogin && !isGoogleUser && (
              <button
                type="button"
                disabled={isSigningIn}
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-dark text-white text-xs font-bold hover:opacity-90 disabled:opacity-50 shrink-0"
              >
                <LogIn size={13} />
                <span>{isSigningIn ? t('authGoogleSigningIn') : t('authGoogleLoginBtn')}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {hasSearched && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('aiLabSearchResultsCount', {
                count: results.length,
                model: 'gemini-embedding-2',
              })}
            </p>
            {isTranslatingResults && (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                <Loader2 size={13} className="animate-spin" />
                {t('aiLabSearchTranslatingResults')}
              </span>
            )}
          </div>

          {results.map((item) => {
            const catKey = CATEGORY_KEY_MAP[item.category];
            const categoryLabel = catKey ? t(catKey) : item.category;
            return (
              <div
                key={item.id}
                className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-md bg-emerald-dark/10 dark:bg-emerald-light/15 text-emerald-dark dark:text-emerald-light">
                      {categoryLabel}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white break-words">
                      {item.title}
                    </h4>
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                      {t('aiLabSearchMatchPct', { pct: item.matchPercent })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.subtitle}</p>
                  {item.arabic && (
                    <div className="flex items-center gap-2">
                      <p dir="rtl" className="font-arabic text-lg text-emerald-dark dark:text-emerald-light">
                        {item.arabic}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          void speakWithWebSpeech({
                            text: item.arabic!,
                            lang: 'ar-SA',
                            isArabic: true,
                          })
                        }
                        className="p-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100"
                        title={t('makhraj3dBtnListenArabic')}
                        aria-label={t('makhraj3dBtnListenArabic')}
                      >
                        <Volume2 size={13} />
                      </button>
                    </div>
                  )}
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      void speakWithWebSpeech({
                        text: `${item.title}. ${item.subtitle}. ${item.description}`.slice(0, 500),
                        lang: mapLanguageToBcp47(currentLanguage),
                        isArabic: currentLanguage === 'ar',
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    title={t('aiLabBtnListen')}
                  >
                    <Volume2 size={14} />
                    <span>{t('aiLabBtnListen')}</span>
                  </button>
                  <button
                    type="button"
                    disabled={savingId === item.id}
                    onClick={async () => {
                      setSavingId(item.id);
                      try {
                        await onSaveNote(
                          'search',
                          item.title,
                          `${item.subtitle}\n${t('aiLabSearchMatchPct', { pct: item.matchPercent })}\n${item.description}`
                        );
                      } finally {
                        setSavingId(null);
                      }
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    <BookmarkPlus size={14} />
                    <span>{savingId === item.id ? t('aiLabBtnSaving') : t('aiLabBtnSave')}</span>
                  </button>
                  {item.route !== '/ai-lab' && (
                    <Link
                      to={item.route}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-dark text-white text-xs font-bold hover:opacity-90"
                    >
                      <span>{t('aiLabBtnOpen')}</span>
                      <ExternalLink size={13} />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SemanticSearchPanel;
