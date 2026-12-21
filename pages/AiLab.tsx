import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  MessageSquare,
  Scale,
  Search,
  Bookmark,
  Trash2,
  Cloud,
  Box,
  Mic,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  LogIn,
  Volume2,
  ShieldAlert,
} from 'lucide-react';
import ChatbotPanel from '../components/ailab/ChatbotPanel';
import DecisionsPanel from '../components/ailab/DecisionsPanel';
import SemanticSearchPanel from '../components/ailab/SemanticSearchPanel';
import VoiceStudioPanel from '../components/ailab/VoiceStudioPanel';
import { useFirebase } from '../contexts/FirebaseContext';
import { useUserAccount } from '../contexts/UserAccountContext';
import { isGoogleOrGmailUser } from '../utils/authHelpers';
import { languages, TranslationKeys, useTranslation } from '../contexts/LanguageContext';
import { translateTexts } from '../services/geminiService';
import { mapLanguageToBcp47, speakWithWebSpeech } from '../utils/webSpeech';
import {
  AiLabRecordKind,
  SavedAiLabRecord,
  deleteAiLabRecord,
  listAiLabRecords,
  saveAiLabRecord,
} from '../services/aiLabStorage';

export type AiLabTab = 'chat' | 'decisions' | 'search' | 'voice';

const KIND_BADGE_MAP: Record<AiLabRecordKind, { labelKey: TranslationKeys; badgeClass: string }> = {
  chat: {
    labelKey: 'aiLabKindChat',
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  },
  decision: {
    labelKey: 'aiLabKindDecision',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  },
  search: {
    labelKey: 'aiLabKindSearch',
    badgeClass: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
  },
  translation: {
    labelKey: 'aiLabKindTranslation',
    badgeClass: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300',
  },
};

const AiLab: React.FC<{ defaultTab?: AiLabTab }> = ({ defaultTab = 'chat' }) => {
  const { firebaseUser, isSigningIn, signInWithGoogle } = useFirebase();
  const { currentAccount } = useUserAccount();
  const { t, currentLanguage, isRTL } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = useMemo<AiLabTab>(() => {
    const q = searchParams.get('tab');
    if (q === 'chat' || q === 'decisions' || q === 'search' || q === 'voice') {
      return q;
    }
    return defaultTab;
  }, [searchParams, defaultTab]);

  const [activeTab, setActiveTab] = useState<AiLabTab>(initialTab);
  const [savedNotes, setSavedNotes] = useState<SavedAiLabRecord[]>([]);
  const [translatedNotesMap, setTranslatedNotesMap] = useState<
    Record<string, { title: string; summary: string }>
  >({});
  const [isLoadingNotes, setIsLoadingNotes] = useState(false);
  const [isNotesDrawerOpen, setIsNotesDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isGoogleUser = isGoogleOrGmailUser(firebaseUser, currentAccount);
  const uid = firebaseUser?.emailVerified ? firebaseUser.uid : null;
  const activeLanguageName = useMemo(
    () => languages.find((l) => l.code === currentLanguage)?.name || 'English',
    [currentLanguage]
  );

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const refreshNotes = useCallback(async () => {
    setIsLoadingNotes(true);
    try {
      const items = await listAiLabRecords(uid);
      setSavedNotes(items);
    } finally {
      setIsLoadingNotes(false);
    }
  }, [uid]);

  useEffect(() => {
    void refreshNotes();
  }, [refreshNotes]);

  useEffect(() => {
    if (!isNotesDrawerOpen || savedNotes.length === 0) {
      return;
    }
    let cancelled = false;
    const payload: Record<string, string> = {};
    for (const item of savedNotes.slice(0, 20)) {
      payload[`title::${item.id}`] = item.title;
      payload[`summary::${item.id}`] = item.summary;
    }

    translateTexts(payload, activeLanguageName)
      .then((translated) => {
        if (cancelled || !translated) return;
        const nextMap: Record<string, { title: string; summary: string }> = {};
        for (const item of savedNotes.slice(0, 20)) {
          nextMap[item.id] = {
            title: translated[`title::${item.id}`] || item.title,
            summary: translated[`summary::${item.id}`] || item.summary,
          };
        }
        setTranslatedNotesMap(nextMap);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isNotesDrawerOpen, savedNotes, activeLanguageName]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const handleSaveNote = async (kind: AiLabRecordKind, title: string, summary: string) => {
    const created = await saveAiLabRecord(uid, { kind, title, summary });
    setSavedNotes((prev) => [created, ...prev.filter((item) => item.id !== created.id)]);
    showToast(uid ? t('aiLabToastSavedCloud') : t('aiLabToastSavedLocal'));
  };

  const handleDeleteNote = async (itemId: string) => {
    await deleteAiLabRecord(uid, itemId);
    setSavedNotes((prev) => prev.filter((item) => item.id !== itemId));
    showToast(t('aiLabToastDeleted'));
  };

  const handleTabSelect = (next: AiLabTab) => {
    setActiveTab(next);
    setSearchParams(next === 'chat' ? {} : { tab: next }, { replace: true });
  };

  const tabs: { id: AiLabTab; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
    { id: 'chat', label: t('aiLabTabChat'), icon: MessageSquare },
    { id: 'decisions', label: t('aiLabTabDecisions'), icon: Scale },
    { id: 'search', label: t('aiLabTabSearch'), icon: Search },
    { id: 'voice', label: t('recordingStudio'), icon: Mic },
  ];

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="max-w-5xl mx-auto space-y-5">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-emerald-dark via-teal-800 to-slate-900 rounded-2xl p-5 sm:p-6 text-white shadow-md flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-200">
            {t('aiLabHeaderBadge')}
          </p>
          <h1 className="text-xl sm:text-2xl font-bold leading-tight">
            {t('aiLabHeaderTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl">
            {t('aiLabHeaderSubtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to="/iqro/makhraj-3d"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition min-h-[42px]"
          >
            <Box size={15} />
            <span>{t('aiLabBtnMakhraj3d')}</span>
          </Link>
        </div>
      </div>

      {toastMessage && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-700 text-xs font-semibold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Strict Access Control Gate: Guest & Non-Gmail users cannot access Lab AI Qurani */}
      {!isGoogleUser ? (
        <div className="bg-white dark:bg-dark-blue-card rounded-3xl border border-amber-200 dark:border-amber-800/70 p-6 sm:p-10 text-center space-y-4 shadow-sm">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 flex items-center justify-center">
            <ShieldAlert size={28} />
          </div>
          <div className="space-y-2 max-w-lg mx-auto">
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              {t('wsGoogleGmailOnlyTitle')}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t('aiLabGoogleLoginRequired')}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              disabled={isSigningIn}
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-dark text-white text-sm font-bold hover:opacity-90 disabled:opacity-50 min-h-[44px]"
            >
              <LogIn size={16} />
              <span>{isSigningIn ? t('aiLabConnectingBtn') : t('aiLabGoogleSignInBtn')}</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Feature Navigation Tabs + Cloud Notes Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5 p-1 rounded-2xl bg-white dark:bg-dark-blue-card border border-slate-200 dark:border-slate-700 shadow-sm">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabSelect(tab.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition min-h-[40px] ${
                      active
                        ? 'bg-emerald-dark text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon size={16} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsNotesDrawerOpen((prev) => !prev)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-dark-blue-card border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm min-h-[42px]"
            >
              <Bookmark size={15} className="text-emerald-dark dark:text-emerald-light" />
              <span>{t('aiLabSavedNotesBtn', { count: savedNotes.length })}</span>
              {isNotesDrawerOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
          </div>

          {/* Collapsible Saved Notes Drawer */}
          {isNotesDrawerOpen && (
            <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Cloud size={17} className="text-emerald-dark dark:text-emerald-light" />
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t('aiLabArchiveTitle')}
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {uid
                        ? t('aiLabSyncCloudActive', {
                            email: firebaseUser?.email || t('aiLabYourGoogleAccount'),
                          })
                        : t('aiLabSyncLocalHint')}
                    </p>
                  </div>
                </div>
              </div>

              {isLoadingNotes ? (
                <p className="text-xs text-slate-500">{t('aiLabLoadingNotes')}</p>
              ) : savedNotes.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-3">
                  {t('aiLabNoSavedNotes')}
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
                  {savedNotes.map((item) => {
                    const badge = KIND_BADGE_MAP[item.kind] || KIND_BADGE_MAP.chat;
                    const displayTitle = translatedNotesMap[item.id]?.title || item.title;
                    const displaySummary = translatedNotesMap[item.id]?.summary || item.summary;
                    return (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1 min-w-0">
                            <span
                              className={`inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${badge.badgeClass}`}
                            >
                              {t(badge.labelKey)}
                            </span>
                            <h3 className="text-xs font-bold text-slate-900 dark:text-white break-words">
                              {displayTitle}
                            </h3>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                void speakWithWebSpeech({
                                  text: `${displayTitle}. ${displaySummary}`.slice(0, 500),
                                  lang: mapLanguageToBcp47(currentLanguage),
                                  isArabic: currentLanguage === 'ar',
                                })
                              }
                              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                              aria-label={t('aiLabBtnListen')}
                              title={t('aiLabBtnListen')}
                            >
                              <Volume2 size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteNote(item.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                              aria-label={t('aiLabDeleteNoteAria')}
                              title={t('aiLabDeleteNoteAria')}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap line-clamp-4">
                          {displaySummary}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Active Feature Panel */}
          {activeTab === 'chat' && <ChatbotPanel onSaveNote={handleSaveNote} />}
          {activeTab === 'decisions' && <DecisionsPanel onSaveNote={handleSaveNote} />}
          {activeTab === 'search' && <SemanticSearchPanel onSaveNote={handleSaveNote} />}
          {activeTab === 'voice' && <VoiceStudioPanel onSaveNote={handleSaveNote} />}
        </>
      )}
    </div>
  );
};

export default AiLab;
