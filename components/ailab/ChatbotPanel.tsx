import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Send, Loader2, Trash2, Sparkles, BookmarkPlus, Volume2, Copy, Check, AlertCircle, LogIn } from 'lucide-react';
import {
  ChatHistoryTurn,
  ChatMode,
  ChatPersona,
  streamGeminiChat,
} from '../../services/geminiLabService';
import { languages, useTranslation } from '../../contexts/LanguageContext';
import { translateTexts } from '../../services/geminiService';
import { mapLanguageToBcp47, speakWithWebSpeech } from '../../utils/webSpeech';
import { useFirebase } from '../../contexts/FirebaseContext';
import { useUserAccount } from '../../contexts/UserAccountContext';
import { isGoogleOrGmailUser, resolveAiErrorPresentation } from '../../utils/aiQuotaAuth';

interface ChatMessage extends ChatHistoryTurn {
  id: string;
  model?: string;
}

interface ChatbotPanelProps {
  onSaveNote: (kind: 'chat', title: string, summary: string) => Promise<void>;
}

const ChatbotPanel: React.FC<ChatbotPanelProps> = ({ onSaveNote }) => {
  const { currentLanguage, t, isRTL } = useTranslation();
  const { firebaseUser, isSigningIn, signInWithGoogle } = useFirebase();
  const { currentAccount } = useUserAccount();
  const isGoogleUser = isGoogleOrGmailUser(firebaseUser, currentAccount);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [persona, setPersona] = useState<ChatPersona>('general');
  const [mode, setMode] = useState<ChatMode>('smart');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requiresGoogleLogin, setRequiresGoogleLogin] = useState(false);
  const [usedFreeFallbackNotice, setUsedFreeFallbackNotice] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const prevLangRef = useRef<string>(currentLanguage);

  const activeLanguageName = useMemo(
    () => languages.find((l) => l.code === currentLanguage)?.name || 'English',
    [currentLanguage]
  );

  useEffect(() => {
    if (isGoogleUser && requiresGoogleLogin) {
      setError(null);
      setRequiresGoogleLogin(false);
    }
  }, [isGoogleUser, requiresGoogleLogin]);

  const starterPrompts = useMemo(
    () => [
      t('aiLabChatStarter1'),
      t('aiLabChatStarter2'),
      t('aiLabChatStarter3'),
      t('aiLabChatStarter4'),
    ],
    [t]
  );

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Auto-translate existing chat thread messages when the user switches UI language
  useEffect(() => {
    if (prevLangRef.current === currentLanguage) return;
    prevLangRef.current = currentLanguage;
    if (isStreaming || messages.length === 0) return;

    const payload: Record<string, string> = {};
    messages.forEach((m) => {
      if (m.text.trim()) {
        payload[m.id] = m.text;
      }
    });
    if (Object.keys(payload).length === 0) return;

    let cancelled = false;
    translateTexts(payload, activeLanguageName)
      .then((translated) => {
        if (cancelled || !translated) return;
        setMessages((prev) =>
          prev.map((m) => ({
            ...m,
            text: translated[m.id] || m.text,
          }))
        );
      })
      .catch(() => {
        // Ignore transient translation failure for existing thread
      });

    return () => {
      cancelled = true;
    };
  }, [currentLanguage, activeLanguageName, isStreaming, messages]);

  const sendMessage = async (promptOverride?: string) => {
    const text = (promptOverride ?? input).trim();
    if (!text || isStreaming) return;

    setError(null);
    setRequiresGoogleLogin(false);
    setUsedFreeFallbackNotice(false);
    if (!promptOverride) setInput('');

    const userMsg: ChatMessage = { id: `u_${Date.now()}`, role: 'user', text };
    const assistantId = `m_${Date.now() + 1}`;
    const historyPayload: ChatHistoryTurn[] = messages.map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: assistantId, role: 'model', text: '' },
    ]);
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const result = await streamGeminiChat(
        {
          message: text,
          history: historyPayload,
          persona,
          mode,
          language: activeLanguageName,
          isGoogleUser,
        },
        (partialText, activeModel, switchedToFreeModel) => {
          if (switchedToFreeModel) {
            setUsedFreeFallbackNotice(true);
          }
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, text: partialText, model: activeModel } : m
            )
          );
        },
        controller.signal
      );

      if (result.switchedToFreeModel) {
        setUsedFreeFallbackNotice(true);
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, text: result.fullText || t('aiLabChatNoAnswer'), model: result.model }
            : m
        )
      );
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      const presentation = resolveAiErrorPresentation({
        error: err,
        isGoogleUser,
        t,
        fallbackKey: 'aiLabChatError',
      });
      setError(presentation.message);
      setRequiresGoogleLogin(presentation.requiresGoogleLogin);
      setMessages((prev) => prev.filter((m) => m.id !== assistantId || m.text.length > 0));
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {}
  };

  const handleSave = async (msg: ChatMessage, idx: number) => {
    const prevUser =
      messages[idx - 1]?.role === 'user' ? messages[idx - 1].text : t('aiLabChatDefaultNoteTitle');
    setSavingId(msg.id);
    try {
      await onSaveNote('chat', prevUser.slice(0, 120), msg.text);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden flex flex-col"
    >
      {/* Controls bar */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={t('aiLabChatPersonaAria')}
            value={persona}
            onChange={(e) => setPersona(e.target.value as ChatPersona)}
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100"
          >
            <option value="general">{t('aiLabChatPersonaGeneral')}</option>
            <option value="tajwid">{t('aiLabChatPersonaTajwid')}</option>
            <option value="iqro">{t('aiLabChatPersonaIqro')}</option>
            <option value="tafsir">{t('aiLabChatPersonaTafsir')}</option>
          </select>

          <select
            aria-label={t('aiLabChatModeAria')}
            value={mode}
            onChange={(e) => setMode(e.target.value as ChatMode)}
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100"
          >
            <option value="smart">{t('aiLabChatModeSmart')}</option>
            <option value="deep">{t('aiLabChatModeDeep')}</option>
            <option value="fast">{t('aiLabChatModeFast')}</option>
          </select>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              abortRef.current?.abort();
              setMessages([]);
              setError(null);
              setRequiresGoogleLogin(false);
              setUsedFreeFallbackNotice(false);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            <Trash2 size={14} />
            <span>{t('aiLabChatClearBtn')}</span>
          </button>
        )}
      </div>

      {/* Scrollable conversation thread */}
      <div className="p-4 sm:p-5 h-[420px] overflow-y-auto space-y-4 bg-soft-white/50 dark:bg-slate-900/20">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-dark/10 dark:bg-emerald-light/15 text-emerald-dark dark:text-emerald-light flex items-center justify-center">
              <Sparkles size={24} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t('aiLabChatEmptyTitle')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                {t('aiLabChatEmptySubtitle')}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
              {starterPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  className="text-start p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-emerald-dark dark:hover:border-emerald-light text-xs text-slate-700 dark:text-slate-200 transition"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                  msg.role === 'user'
                    ? 'bg-emerald-dark text-white rounded-br-sm'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-bl-sm shadow-sm'
                }`}
              >
                {msg.text ? (
                  <p>{msg.text}</p>
                ) : (
                  <span className="inline-flex items-center gap-2 text-xs text-slate-400">
                    <Loader2 size={14} className="animate-spin" />
                    {t('aiLabChatGenerating')}
                  </span>
                )}

                {msg.role === 'model' && msg.text && !isStreaming && (
                  <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span>{msg.model || 'gemini-4-hydrogen'}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void speakWithWebSpeech({
                            text: msg.text.slice(0, 600),
                            lang: mapLanguageToBcp47(currentLanguage),
                            isArabic: currentLanguage === 'ar',
                          })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 font-medium"
                        title={t('aiLabBtnListen')}
                        aria-label={t('aiLabBtnListen')}
                      >
                        <Volume2 size={14} />
                        <span className="hidden sm:inline">{t('aiLabBtnListen')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCopy(msg.id, msg.text)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 font-medium"
                        title={t('aiLabBtnCopy')}
                        aria-label={t('aiLabBtnCopy')}
                      >
                        {copiedId === msg.id ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                        <span className="hidden sm:inline">{t('aiLabBtnCopy')}</span>
                      </button>
                      <button
                        type="button"
                        disabled={savingId === msg.id}
                        onClick={() => void handleSave(msg, idx)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 font-semibold"
                      >
                        <BookmarkPlus size={13} />
                        <span>{savingId === msg.id ? t('aiLabBtnSaving') : t('aiLabBtnSave')}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={scrollEndRef} />
      </div>

      {usedFreeFallbackNotice && !error && (
        <div className="mx-4 mt-2 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/25 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <Sparkles size={15} className="shrink-0" />
          <span>{t('aiQuotaUsingFreeGeminiNote')}</span>
        </div>
      )}

      {error && (
        <div className="mx-4 mt-2 p-3 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 flex flex-wrap items-center justify-between gap-2.5">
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

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage();
        }}
        className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-dark-blue-card flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t('aiLabChatPlaceholder')}
          disabled={isStreaming}
          className="flex-1 min-w-0 px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark"
        />
        <button
          type="submit"
          disabled={isStreaming || !input.trim()}
          className="px-4 py-3 rounded-xl bg-emerald-dark text-white font-bold text-sm hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-2 min-h-[44px] shrink-0"
        >
          {isStreaming ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          <span className="hidden sm:inline">{t('aiLabBtnSend')}</span>
        </button>
      </form>
    </div>
  );
};

export default ChatbotPanel;
