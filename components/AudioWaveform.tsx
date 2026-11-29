import React, { useEffect, useMemo, useRef } from 'react';
import WaveSurfer from 'wavesurfer.js';
import RecordPlugin from 'wavesurfer.js/dist/plugins/record.esm.js';
import { useTheme } from '../contexts/ThemeContext';
import { triggerHaptic } from '../utils/haptics';

export interface AudioWaveformProps {
  mode: 'live' | 'blob' | 'media';
  stream?: MediaStream | null;
  audioBlob?: Blob | null;
  mediaElement?: HTMLAudioElement | null;
  audioUrl?: string;
  isObjectUrl?: boolean;
  duration?: number;
  seedNumber?: number;
  height?: number;
  label?: string;
  hint?: string;
  idleLabel?: string;
  className?: string;
}

function generateDeterministicWaveformPeaks(seed: number = 1, barCount: number = 140): number[] {
  const peaks: number[] = [];
  let state = (Math.abs(Math.floor(seed)) || 1) * 9301 + 49297;
  for (let i = 0; i < barCount; i++) {
    state = (state * 9301 + 49297) % 233280;
    const rand = state / 233280;
    const phraseEnvelope = 0.55 + 0.45 * Math.sin((i / barCount) * Math.PI * 5 + (seed % 7));
    const value = Math.max(0.16, Math.min(0.98, (0.28 + rand * 0.72) * phraseEnvelope));
    peaks.push(Number(value.toFixed(3)));
  }
  return peaks;
}

const AudioWaveform: React.FC<AudioWaveformProps> = ({
  mode,
  stream = null,
  audioBlob = null,
  mediaElement = null,
  audioUrl = '',
  isObjectUrl = false,
  duration = 0,
  seedNumber = 1,
  height = 68,
  label,
  hint,
  idleLabel,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const { theme } = useTheme();

  const isDark = theme === 'dark';
  const waveColor = isDark ? '#475569' : '#cbd5e1';
  const progressColor = isDark ? '#10b981' : '#036666';
  const liveWaveColor = isDark ? '#34d399' : '#059669';
  const cursorColor = isDark ? '#fbbf24' : '#d4af37';

  const fallbackPeaks = useMemo(
    () => generateDeterministicWaveformPeaks(seedNumber, 130),
    [seedNumber]
  );

  // Live microphone stream mode
  useEffect(() => {
    if (mode !== 'live') return;
    const container = containerRef.current;
    if (!container || !stream) {
      wavesurferRef.current?.destroy();
      wavesurferRef.current = null;
      return;
    }

    let cancelled = false;
    const ws = WaveSurfer.create({
      container,
      height,
      waveColor: liveWaveColor,
      progressColor: liveWaveColor,
      cursorWidth: 0,
      barWidth: 3,
      barGap: 2,
      barRadius: 3,
      interact: false,
      normalize: true,
    });

    const record = ws.registerPlugin(
      RecordPlugin.create({
        scrollingWaveform: true,
        scrollingWaveformWindow: 5,
        renderRecordedAudio: false,
      })
    );

    wavesurferRef.current = ws;

    let micStreamHandle: { onDestroy: () => void; onEnd: () => void } | null = null;
    try {
      if (!cancelled) {
        micStreamHandle = record.renderMicStream(stream);
      }
    } catch (err) {
      console.warn('WaveSurfer live mic stream render error:', err);
    }

    return () => {
      cancelled = true;
      try {
        micStreamHandle?.onDestroy();
      } catch {}
      try {
        ws.destroy();
      } catch {}
      if (wavesurferRef.current === ws) {
        wavesurferRef.current = null;
      }
    };
  }, [mode, stream, height, liveWaveColor]);

  // Recorded Blob playback mode
  useEffect(() => {
    if (mode !== 'blob') return;
    const container = containerRef.current;
    if (!container || !audioBlob) {
      wavesurferRef.current?.destroy();
      wavesurferRef.current = null;
      return;
    }

    let cancelled = false;
    const ws = WaveSurfer.create({
      container,
      height,
      waveColor,
      progressColor,
      cursorColor,
      cursorWidth: 2,
      barWidth: 3,
      barGap: 2,
      barRadius: 3,
      dragToSeek: true,
      normalize: true,
      media: mediaElement || undefined,
    });

    wavesurferRef.current = ws;

    const unsubInteract = ws.on('interaction', () => {
      triggerHaptic('tap');
    });

    ws.loadBlob(audioBlob).catch((err) => {
      if (!cancelled) {
        console.warn('WaveSurfer loadBlob warning:', err);
      }
    });

    return () => {
      cancelled = true;
      unsubInteract();
      try {
        ws.destroy();
      } catch {}
      if (wavesurferRef.current === ws) {
        wavesurferRef.current = null;
      }
    };
  }, [mode, audioBlob, mediaElement, height, waveColor, progressColor, cursorColor]);

  // Remote or cached MediaElement playback mode
  useEffect(() => {
    if (mode !== 'media') return;
    const container = containerRef.current;
    if (!container || !mediaElement || !audioUrl) {
      wavesurferRef.current?.destroy();
      wavesurferRef.current = null;
      return;
    }

    let cancelled = false;
    const resolvedDuration = duration > 0 ? duration : 180;

    const ws = WaveSurfer.create({
      container,
      height,
      waveColor,
      progressColor,
      cursorColor,
      cursorWidth: 2,
      barWidth: 3,
      barGap: 2,
      barRadius: 3,
      dragToSeek: true,
      normalize: true,
      media: mediaElement,
      ...(isObjectUrl
        ? { url: audioUrl }
        : {
            url: audioUrl,
            peaks: [fallbackPeaks],
            duration: resolvedDuration,
          }),
    });

    wavesurferRef.current = ws;

    const unsubInteract = ws.on('interaction', () => {
      triggerHaptic('tap');
    });

    const unsubError = ws.on('error', () => {
      if (cancelled) return;
      // Gracefully render deterministic envelope peaks if decoding fails
      ws.setOptions({
        peaks: [fallbackPeaks],
        duration: mediaElement.duration > 0 ? mediaElement.duration : resolvedDuration,
      });
    });

    return () => {
      cancelled = true;
      unsubInteract();
      unsubError();
      try {
        ws.destroy();
      } catch {}
      if (wavesurferRef.current === ws) {
        wavesurferRef.current = null;
      }
    };
    // Intentionally keep duration out of mount dependencies so metadata load updates smoothly via setOptions below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, mediaElement, audioUrl, isObjectUrl, fallbackPeaks, height]);

  // Update theme colors or media duration smoothly without recreating WaveSurfer
  useEffect(() => {
    const ws = wavesurferRef.current;
    if (!ws) return;
    if (mode === 'live') {
      ws.setOptions({ waveColor: liveWaveColor, progressColor: liveWaveColor });
      return;
    }
    if (mode === 'media' && !isObjectUrl && duration > 0) {
      ws.setOptions({
        waveColor,
        progressColor,
        cursorColor,
        peaks: [fallbackPeaks],
        duration,
      });
      return;
    }
    ws.setOptions({ waveColor, progressColor, cursorColor });
  }, [mode, isObjectUrl, duration, fallbackPeaks, waveColor, progressColor, cursorColor, liveWaveColor]);

  const showIdleBars = mode === 'live' && !stream;

  return (
    <div
      className={`w-full min-w-0 overflow-hidden rounded-2xl bg-slate-50/90 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 p-3 sm:p-3.5 space-y-2 ${className}`}
    >
      {label && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs min-w-0">
          <span className="font-bold text-slate-700 dark:text-slate-200 truncate">{label}</span>
          {hint && <span className="text-[11px] text-slate-400 dark:text-slate-400 shrink-0">{hint}</span>}
        </div>
      )}

      <div className="relative w-full overflow-hidden rounded-xl" style={{ minHeight: `${height}px` }}>
        <div ref={containerRef} className="w-full" />
        {showIdleBars && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 pointer-events-none px-4"
            aria-hidden="true"
          >
            <div className="flex items-center justify-center gap-1 w-full max-w-xs h-8">
              {Array.from({ length: 28 }).map((_, idx) => {
                const barH = 22 + Math.round(Math.abs(Math.sin(idx * 0.65)) * 62);
                return (
                  <span
                    key={idx}
                    className="w-1 rounded-full bg-slate-300 dark:bg-slate-600/80 transition-all"
                    style={{ height: `${barH}%` }}
                  />
                );
              })}
            </div>
            {idleLabel && (
              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-400">
                {idleLabel}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AudioWaveform;
