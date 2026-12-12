import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  Scale,
  Search,
  Languages,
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
} from 'lucide-react';
import ChatbotPanel from '../components/ailab/ChatbotPanel';
import DecisionsPanel from '../components/ailab/DecisionsPanel';
import SemanticSearchPanel from '../components/ailab/SemanticSearchPanel';
import LiveTranslatePanel from '../components/ailab/LiveTranslatePanel';
import { useFirebase } from '../contexts/FirebaseContext';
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

type AiLabTab = 'chat' | 'decisions' | 'search' | 'translate';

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

const AiLab: React.FC = () => {
  const { firebaseUser, isSigningIn, signInWithGoogle } = useFirebase();
  const { t, currentLanguage, isRTL } = useTranslation();
  const [activeTab, setActiveTab] = useState<AiLabTab>('chat');
  const [savedNotes, setSavedNotes] = useState<SavedAiLabRecord[]>([]);
  const [translatedNotesMap, setTranslatedNotesMap] = useState<
    Record<string, { title: string; summary: string }>
  >({});
  const [isLoadingNotes, setIsLoadingNotes] = useState(false);
  const [isNotesDrawerOpen, setIsNotesDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const uid = firebaseUser?.emailVerified ? firebaseUser.uid : null;
  const activeLanguageName = useMemo(
    () => languages.find((l) => l.code === currentLanguage)?.name || 'English',
    [currentLanguage]
  );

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

  // Translate saved archive notes into active language when notes drawer is open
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
      .catch(() => {
        // Keep original text if translation service is temporarily busy
      });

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

  const tabs: { id: AiLabTab; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
    { id: 'chat', label: t('aiLabTabChat'), icon: MessageSquare },
    { id: 'decisions', label: t('aiLabTabDecisions'), icon: Scale },
    { id: 'search', label: t('aiLabTabSearch'), icon: Search },
    { id: 'translate', label: t('aiLabTabTranslate'), icon: Languages },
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
            to="/makhraj-3d"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition min-h-[42px]"
          >
            <Box size={15} />
            <span>{t('aiLabBtnMakhraj3d')}</span>
          </Link>
          <Link
            to="/rekam"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition min-h-[42px]"
          >
            <Mic size={15} />
            <span>{t('aiLabBtnVoiceStudio')}</span>
          </Link>
        </div>
      </div>

      {toastMessage && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-700 text-xs font-semibold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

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
                onClick={() => setActiveTab(tab.id)}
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

      {/* Collapsible Saved Notes Drawer (Cloud Firestore / Local Sync) */}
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

            {!uid && (
              <button
                type="button"
                disabled={isSigningIn}
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-dark text-white text-xs font-bold hover:opacity-90 disabled:opacity-50"
              >
                <LogIn size={13} />
                <span>{isSigningIn ? t('aiLabConnectingBtn') : t('aiLabGoogleSignInBtn')}</span>
              </button>
            )}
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
      {activeTab === 'translate' && <LiveTranslatePanel onSaveNote={handleSaveNote} />}
    </div>
  );
};

export default AiLab;
