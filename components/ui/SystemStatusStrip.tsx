import React, { useState } from 'react';
import {
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Cpu,
  WifiOff,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Info,
} from 'lucide-react';
import { useDeviceStatus } from '../../hooks/useDeviceStatus';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';

interface SystemStatusStripProps {
  compact?: boolean;
}

const SystemStatusStrip: React.FC<SystemStatusStripProps> = ({ compact = false }) => {
  const { t } = useTranslation();
  const {
    micStatus,
    audioStatus,
    aiStatus,
    requestMicrophonePermission,
    toggleAutoAudio,
  } = useDeviceStatus();
  const [isRequestingMic, setIsRequestingMic] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const hasLimitedFeature =
    micStatus === 'denied' ||
    micStatus === 'unsupported' ||
    aiStatus !== 'ready' ||
    audioStatus !== 'ready';

  const handleMicClick = async () => {
    if (micStatus === 'unsupported' || isRequestingMic) return;
    if (micStatus === 'granted') {
      setShowDetails((prev) => !prev);
      return;
    }
    setIsRequestingMic(true);
    try {
      await requestMicrophonePermission();
    } finally {
      setIsRequestingMic(false);
    }
  };

  const audioConfig =
    audioStatus === 'ready'
      ? {
          icon: Volume2,
          label: t('statusAudioReady' as TranslationKeys),
          hint: t('statusAudioReadyHint' as TranslationKeys),
          tone: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200',
          iconTone: 'text-emerald-700 dark:text-emerald-300',
        }
      : audioStatus === 'manual'
      ? {
          icon: VolumeX,
          label: t('statusAudioManual' as TranslationKeys),
          hint: t('statusAudioManualHint' as TranslationKeys),
          tone: 'border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200',
          iconTone: 'text-amber-700 dark:text-amber-300',
        }
      : {
          icon: VolumeX,
          label: t('statusAudioUnavailable' as TranslationKeys),
          hint: t('statusAudioUnavailableHint' as TranslationKeys),
          tone: 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300',
          iconTone: 'text-slate-500 dark:text-slate-400',
        };

  const micConfig =
    micStatus === 'granted'
      ? {
          icon: Mic,
          label: t('statusMicReady' as TranslationKeys),
          hint: t('statusMicReadyHint' as TranslationKeys),
          tone: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200',
          iconTone: 'text-emerald-700 dark:text-emerald-300',
        }
      : micStatus === 'prompt'
      ? {
          icon: Mic,
          label: t('statusMicPrompt' as TranslationKeys),
          hint: t('statusMicPromptHint' as TranslationKeys),
          tone: 'border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200',
          iconTone: 'text-amber-700 dark:text-amber-300',
        }
      : {
          icon: MicOff,
          label:
            micStatus === 'denied'
              ? t('statusMicDenied' as TranslationKeys)
              : t('statusMicUnsupported' as TranslationKeys),
          hint:
            micStatus === 'denied'
              ? t('statusMicDeniedHint' as TranslationKeys)
              : t('statusMicUnsupportedHint' as TranslationKeys),
          tone: 'border-rose-200 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200',
          iconTone: 'text-rose-700 dark:text-rose-300',
        };

  const aiConfig =
    aiStatus === 'ready'
      ? {
          icon: CheckCircle2,
          label: t('statusAiReady' as TranslationKeys),
          hint: t('statusAiReadyHint' as TranslationKeys),
          tone: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200',
          iconTone: 'text-emerald-700 dark:text-emerald-300',
        }
      : aiStatus === 'offline'
      ? {
          icon: WifiOff,
          label: t('statusOfflineMode' as TranslationKeys),
          hint: t('statusOfflineModeHint' as TranslationKeys),
          tone: 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200',
          iconTone: 'text-slate-600 dark:text-slate-300',
        }
      : {
          icon: Cpu,
          label: t('statusAiLocalMode' as TranslationKeys),
          hint: t('statusAiLocalModeHint' as TranslationKeys),
          tone: 'border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200',
          iconTone: 'text-amber-700 dark:text-amber-300',
        };

  const AudioIcon = audioConfig.icon;
  const MicIcon = micConfig.icon;
  const AiIcon = aiConfig.icon;

  return (
    <div
      role="status"
      aria-label={t('deviceStatusAriaLabel' as TranslationKeys)}
      className={`space-y-2 min-w-0 ${compact ? '' : 'w-full'}`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 min-w-0">
        <button
          type="button"
          onClick={audioStatus !== 'unavailable' ? toggleAutoAudio : () => setShowDetails((p) => !p)}
          title={audioConfig.hint}
          className={`flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl border text-left transition-colors min-h-[44px] min-w-0 cursor-pointer hover:opacity-90 ${audioConfig.tone}`}
        >
          <AudioIcon size={17} className={`shrink-0 mt-0.5 ${audioConfig.iconTone}`} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold leading-tight break-words">{audioConfig.label}</p>
            {!compact && (
              <p className="text-[11px] opacity-85 leading-snug line-clamp-2 mt-0.5 break-words">
                {audioConfig.hint}
              </p>
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => void handleMicClick()}
          disabled={micStatus === 'unsupported' || isRequestingMic}
          title={micConfig.hint}
          className={`flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl border text-left transition-colors min-h-[44px] min-w-0 ${micConfig.tone} ${
            micStatus !== 'unsupported' ? 'hover:opacity-90 cursor-pointer' : 'cursor-default'
          }`}
        >
          <MicIcon size={17} className={`shrink-0 mt-0.5 ${micConfig.iconTone}`} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold leading-tight break-words">{micConfig.label}</p>
            {!compact && (
              <p className="text-[11px] opacity-85 leading-snug line-clamp-2 mt-0.5 break-words">
                {micConfig.hint}
              </p>
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setShowDetails((prev) => !prev)}
          title={aiConfig.hint}
          className={`flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl border text-left transition-colors min-h-[44px] min-w-0 cursor-pointer hover:opacity-90 ${aiConfig.tone}`}
        >
          <AiIcon size={17} className={`shrink-0 mt-0.5 ${aiConfig.iconTone}`} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold leading-tight break-words">{aiConfig.label}</p>
            {!compact && (
              <p className="text-[11px] opacity-85 leading-snug line-clamp-2 mt-0.5 break-words">
                {aiConfig.hint}
              </p>
            )}
          </div>
        </button>
      </div>

      {/* Transparent Status Details Toggle & Actionable Guidance */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <button
          type="button"
          onClick={() => setShowDetails((prev) => !prev)}
          aria-expanded={showDetails}
          className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-300 transition min-h-[32px]"
        >
          <Info size={13} />
          <span>
            {showDetails
              ? t('statusDetailsHide' as TranslationKeys)
              : t('statusDetailsShow' as TranslationKeys)}
          </span>
          {showDetails ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>

        {hasLimitedFeature && !showDetails && (
          <div className="flex items-center gap-2">
            {(micStatus === 'denied' || micStatus === 'prompt') && (
              <button
                type="button"
                onClick={() => void requestMicrophonePermission()}
                disabled={isRequestingMic}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-100 dark:bg-rose-900/50 text-rose-800 dark:text-rose-200 text-[11px] font-bold hover:opacity-90 min-h-[30px]"
              >
                <RefreshCw size={11} className={isRequestingMic ? 'animate-spin' : ''} />
                <span>{t('statusMicRetryBtn' as TranslationKeys)}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {showDetails && (
        <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 space-y-3 text-xs">
          {/* Audio Explanation */}
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <p className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <AudioIcon size={14} className={audioConfig.iconTone} />
                <span>{audioConfig.label}</span>
              </p>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {audioConfig.hint} {t('statusAudioFallbackExplain' as TranslationKeys)}
              </p>
            </div>
          </div>

          {/* Microphone Explanation & Retry */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
            <div className="space-y-0.5 min-w-0">
              <p className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <MicIcon size={14} className={micConfig.iconTone} />
                <span>{micConfig.label}</span>
              </p>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {micStatus === 'denied'
                  ? t('statusMicDeniedAction' as TranslationKeys)
                  : micConfig.hint}
              </p>
            </div>
            {(micStatus === 'denied' || micStatus === 'prompt') && (
              <button
                type="button"
                onClick={() => void requestMicrophonePermission()}
                disabled={isRequestingMic}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 min-h-[38px]"
              >
                <RefreshCw size={13} className={isRequestingMic ? 'animate-spin' : ''} />
                <span>{t('statusMicRetryBtn' as TranslationKeys)}</span>
              </button>
            )}
          </div>

          {/* AI Quota / Fallback Explanation */}
          <div className="space-y-0.5 pt-2 border-t border-slate-200 dark:border-slate-700">
            <p className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <AiIcon size={14} className={aiConfig.iconTone} />
              <span>{aiConfig.label}</span>
            </p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              {aiStatus !== 'ready'
                ? t('statusAiQuotaExplain' as TranslationKeys)
                : aiConfig.hint}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SystemStatusStrip;

