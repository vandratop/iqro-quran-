import React, { useState } from 'react';
import { Volume2, VolumeX, Mic, MicOff, Cpu, WifiOff, CheckCircle2 } from 'lucide-react';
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

  const handleMicClick = async () => {
    if (micStatus === 'unsupported' || micStatus === 'granted' || isRequestingMic) return;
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
      className={`grid grid-cols-1 sm:grid-cols-3 gap-2.5 min-w-0 ${compact ? '' : 'w-full'}`}
    >
      <button
        type="button"
        onClick={audioStatus !== 'unavailable' ? toggleAutoAudio : undefined}
        disabled={audioStatus === 'unavailable'}
        title={audioConfig.hint}
        className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-left transition-colors min-h-[44px] min-w-0 ${audioConfig.tone} ${
          audioStatus !== 'unavailable' ? 'hover:opacity-90 cursor-pointer' : 'cursor-default'
        }`}
      >
        <AudioIcon size={17} className={`shrink-0 ${audioConfig.iconTone}`} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold leading-tight truncate">{audioConfig.label}</p>
          {!compact && (
            <p className="text-[11px] opacity-80 leading-snug truncate mt-0.5">{audioConfig.hint}</p>
          )}
        </div>
      </button>

      <button
        type="button"
        onClick={() => void handleMicClick()}
        disabled={micStatus === 'granted' || micStatus === 'unsupported' || isRequestingMic}
        title={micConfig.hint}
        className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-left transition-colors min-h-[44px] min-w-0 ${micConfig.tone} ${
          micStatus === 'prompt' || micStatus === 'denied' ? 'hover:opacity-90 cursor-pointer' : 'cursor-default'
        }`}
      >
        <MicIcon size={17} className={`shrink-0 ${micConfig.iconTone}`} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold leading-tight truncate">{micConfig.label}</p>
          {!compact && (
            <p className="text-[11px] opacity-80 leading-snug truncate mt-0.5">{micConfig.hint}</p>
          )}
        </div>
      </button>

      <div
        title={aiConfig.hint}
        className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-left min-h-[44px] min-w-0 ${aiConfig.tone}`}
      >
        <AiIcon size={17} className={`shrink-0 ${aiConfig.iconTone}`} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold leading-tight truncate">{aiConfig.label}</p>
          {!compact && (
            <p className="text-[11px] opacity-80 leading-snug truncate mt-0.5">{aiConfig.hint}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default SystemStatusStrip;
