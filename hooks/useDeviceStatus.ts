import { useState, useEffect, useCallback } from 'react';
import { useOnlineStatus } from './useOnlineStatus';
import { useApiHealth } from '../contexts/ApiHealthContext';
import {
  isRecitationFallbackActive,
  VOCAL_STUDIO_STATUS_EVENT,
} from '../services/vocalStudioService';
import {
  isAutoSpeechEnabled,
  setAutoSpeechEnabled,
} from '../utils/webSpeech';

export type MicStatusState = 'granted' | 'prompt' | 'denied' | 'unsupported';
export type AudioStatusState = 'ready' | 'manual' | 'unavailable';
export type AiQuotaStatusState = 'ready' | 'local' | 'offline';

export function useDeviceStatus() {
  const isOnline = useOnlineStatus();
  const { isVocalStudioApiHealthy } = useApiHealth();

  const [micStatus, setMicStatus] = useState<MicStatusState>(() => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return 'unsupported';
    }
    return 'prompt';
  });

  const [speechSupported, setSpeechSupported] = useState<boolean>(() => {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  });

  const [autoAudioEnabled, setAutoAudioEnabledState] = useState<boolean>(() =>
    isAutoSpeechEnabled()
  );

  const [fallbackActive, setFallbackActive] = useState<boolean>(() =>
    isRecitationFallbackActive()
  );

  useEffect(() => {
    setSpeechSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
  }, []);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicStatus('unsupported');
      return;
    }

    let permStatus: PermissionStatus | null = null;
    const handleChange = () => {
      if (!permStatus) return;
      if (
        permStatus.state === 'granted' ||
        permStatus.state === 'denied' ||
        permStatus.state === 'prompt'
      ) {
        setMicStatus(permStatus.state);
      }
    };

    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'microphone' as PermissionName })
        .then((status) => {
          permStatus = status;
          handleChange();
          status.addEventListener?.('change', handleChange);
        })
        .catch(() => {
          // Browsers like iOS Safari don't implement permissions.query('microphone')
        });
    }

    return () => {
      permStatus?.removeEventListener?.('change', handleChange);
    };
  }, []);

  useEffect(() => {
    const syncFallback = () => setFallbackActive(isRecitationFallbackActive());
    const syncAutoAudio = () => setAutoAudioEnabledState(isAutoSpeechEnabled());

    window.addEventListener(VOCAL_STUDIO_STATUS_EVENT, syncFallback);
    window.addEventListener('storage', syncAutoAudio);
    return () => {
      window.removeEventListener(VOCAL_STUDIO_STATUS_EVENT, syncFallback);
      window.removeEventListener('storage', syncAutoAudio);
    };
  }, []);

  const requestMicrophonePermission = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicStatus('unsupported');
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      setMicStatus('granted');
      return true;
    } catch {
      setMicStatus('denied');
      return false;
    }
  }, []);

  const toggleAutoAudio = useCallback(() => {
    const next = !autoAudioEnabled;
    setAutoSpeechEnabled(next);
    setAutoAudioEnabledState(next);
  }, [autoAudioEnabled]);

  const audioStatus: AudioStatusState = !speechSupported
    ? 'unavailable'
    : autoAudioEnabled
    ? 'ready'
    : 'manual';

  const aiStatus: AiQuotaStatusState = !isOnline
    ? 'offline'
    : isVocalStudioApiHealthy && !fallbackActive
    ? 'ready'
    : 'local';

  return {
    isOnline,
    micStatus,
    audioStatus,
    aiStatus,
    autoAudioEnabled,
    requestMicrophonePermission,
    toggleAutoAudio,
  };
}
