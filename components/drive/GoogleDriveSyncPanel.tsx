import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  CloudUpload,
  Download,
  ExternalLink,
  FolderOpen,
  HardDrive,
  Loader2,
  Mic,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { TranslationKeys, useTranslation } from '../../contexts/LanguageContext';
import { useFirebase } from '../../contexts/FirebaseContext';
import { useUserAccount } from '../../contexts/UserAccountContext';
import {
  ClassifiedWorkspaceApiError,
  classifyWorkspaceApiError,
  getCurrentWorkspaceUser,
  getWorkspaceAccessToken,
  requestWorkspaceFeatureAccess,
  initGoogleWorkspaceAuth,
  invalidateWorkspaceAccessToken,
  isWorkspaceAuthCancelled,
  sanitizeWorkspaceAuthMessage,
} from '../../services/googleWorkspaceAuth';
import { isGoogleOrGmailUser } from '../../utils/authHelpers';
import {
  downloadDriveFileBlob,
  DriveSyncFile,
  GoogleWorkspaceApiError,
  safeHttpsUrl,
} from '../../services/googleWorkspaceApi';
import {
  deleteDriveSyncedFile,
  downloadAndSaveDriveRecordingLocally,
  DRIVE_PROGRESS_FILE_NAME,
  DRIVE_RECORDINGS_FOLDER_NAME,
  DRIVE_ROOT_FOLDER_NAME,
  DriveSyncInventory,
  fetchDriveSyncInventory,
  getLocalProgressSummary,
  restoreReadingProgressFromDrive,
  syncAllVoiceRecordingsToDrive,
  syncLocalRecordingToDrive,
  syncReadingProgressToDrive,
} from '../../services/driveSyncService';
import {
  getOfflineRecordingBlob,
  OFFLINE_RECORDINGS_EVENT,
  OfflineRecordingMeta,
} from '../../utils/offlineRecordingStore';
import { SYNC_UPDATED_EVENT } from '../../services/syncService';

export interface DriveConfirmRequest {
  title: string;
  description: string;
  confirmLabel: string;
  isDestructive?: boolean;
  onConfirm: () => Promise<void>;
}

interface GoogleDriveSyncPanelProps {
  externalAccessToken?: string | null;
  externalUser?: User | null;
  onRequireAuth?: () => void;
  onApiError?: (err: unknown) => void;
  onConfirmAction?: (req: DriveConfirmRequest) => void;
  compact?: boolean;
}

function formatBytes(bytes?: number | string): string {
  const num = Number(bytes || 0);
  if (!Number.isFinite(num) || num <= 0) return '—';
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

function formatShortDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  try {
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

const GoogleDriveSyncPanel: React.FC<GoogleDriveSyncPanelProps> = ({
  externalAccessToken,
  externalUser,
  onRequireAuth,
  onApiError,
  onConfirmAction,
  compact = false,
}) => {
  const { t, isRTL, currentLanguage } = useTranslation();
  const isId = currentLanguage === 'id';

  const tr = useCallback(
    (key: string, vars?: Record<string, string>) => {
      let text = t(key as TranslationKeys);
      if (vars) {
        Object.entries(vars).forEach(([k, v]) => {
          text = text.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), v);
        });
      }
      return text;
    },
    [t]
  );

  const { firebaseUser, syncNowWithCloud, isSyncingCloud, lastCloudSyncAt } = useFirebase();
  const { currentAccount } = useUserAccount();

  const [localToken, setLocalToken] = useState<string | null>(
    () => externalAccessToken || getWorkspaceAccessToken()
  );
  const [localUser, setLocalUser] = useState<User | null>(
    () => externalUser || getCurrentWorkspaceUser() || firebaseUser
  );

  useEffect(() => {
    if (firebaseUser && !localUser) {
      setLocalUser(firebaseUser);
    }
  }, [firebaseUser, localUser]);

  useEffect(() => {
    return initGoogleWorkspaceAuth(
      (user, token) => {
        setLocalUser(user);
        setLocalToken(token);
      },
      (user) => {
        setLocalUser(user);
        setLocalToken(null);
      }
    );
  }, []);

  const effectiveToken = externalAccessToken ?? localToken;
  const effectiveUser = externalUser ?? localUser ?? firebaseUser ?? null;
  const hasGoogleOrGmailAccess = isGoogleOrGmailUser(effectiveUser, currentAccount);
  const signedInEmail =
    effectiveUser?.email ||
    effectiveUser?.providerData?.[0]?.email ||
    (currentAccount?.email ? currentAccount.email : null);
  const signedInDisplayName =
    effectiveUser?.displayName ||
    currentAccount?.displayName ||
    currentAccount?.username ||
    signedInEmail ||
    null;
  const isAppSignedIn = Boolean(effectiveUser || signedInEmail);

  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busyActionId, setBusyActionId] = useState<string | null>(null);
  const [inventory, setInventory] = useState<DriveSyncInventory | null>(null);
  const [localSummary, setLocalSummary] = useState(() => getLocalProgressSummary());
  const [panelError, setPanelError] = useState<string | null>(null);
  const [panelErrorMeta, setPanelErrorMeta] = useState<ClassifiedWorkspaceApiError | null>(null);
  const [panelSuccess, setPanelSuccess] = useState<string | null>(null);

  // Local confirmation modal when rendered outside GuruNgaji
  const [internalConfirm, setInternalConfirm] = useState<DriveConfirmRequest | null>(null);
  const [isConfirmExecuting, setIsConfirmExecuting] = useState(false);

  // Audio playback state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);

  const cleanupAudio = useCallback(() => {
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.src = '';
      } catch {
        // Ignore cleanup errors
      }
      audioRef.current = null;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setPlayingAudioKey(null);
  }, []);

  useEffect(() => cleanupAudio, [cleanupAudio]);

  useEffect(() => {
    const refreshSummary = () => {
      setLocalSummary(getLocalProgressSummary(inventory));
    };
    window.addEventListener(SYNC_UPDATED_EVENT, refreshSummary);
    window.addEventListener(OFFLINE_RECORDINGS_EVENT, refreshSummary);
    window.addEventListener('storage', refreshSummary);
    return () => {
      window.removeEventListener(SYNC_UPDATED_EVENT, refreshSummary);
      window.removeEventListener(OFFLINE_RECORDINGS_EVENT, refreshSummary);
      window.removeEventListener('storage', refreshSummary);
    };
  }, [inventory]);

  const handleDriveError = useCallback(
    (err: unknown) => {
      const classified = classifyWorkspaceApiError(err);
      if (classified.kind === 'auth_expired') {
        invalidateWorkspaceAccessToken();
        setLocalToken(null);
        setPanelErrorMeta(null);
        if (onApiError) {
          onApiError(err);
        } else {
          setPanelError(tr('wsReconnectPrompt'));
        }
        onRequireAuth?.();
        return;
      }
      if (classified.kind === 'service_disabled') {
        const svc = classified.serviceName || 'Google Drive API';
        setPanelErrorMeta(classified);
        setPanelError(
          isId
            ? `${svc} belum diaktifkan di Google Cloud Console untuk proyek ini. Aktifkan API tersebut lalu klik Coba Lagi. Sinkronisasi Cloud Firestore & penyimpanan lokal tetap aktif.`
            : `${svc} is not enabled yet in Google Cloud Console for this project. Enable it and click Retry. Cloud Firestore sync and local backup remain active.`
        );
        onApiError?.(err);
        return;
      }
      if (classified.kind === 'insufficient_scope') {
        setPanelErrorMeta(classified);
        setPanelError(
          isId
            ? 'Izin Google Drive belum disetujui pada sesi login ini. Klik Hubungkan Google Drive untuk menyetujui ulang izin.'
            : 'Google Drive permission has not been granted for this session. Click Connect Google Drive to approve access.'
        );
        onApiError?.(err);
        return;
      }
      if (err instanceof GoogleWorkspaceApiError && err.status === 403) {
        setPanelErrorMeta(classified);
        setPanelError(
          sanitizeWorkspaceAuthMessage(err.message, tr('wsReconnectPrompt')) ||
            tr('wsReconnectPrompt')
        );
        onApiError?.(err);
        return;
      }
      setPanelErrorMeta(null);
      const msg = sanitizeWorkspaceAuthMessage(err, tr('wsAuthFailed'));
      if (msg) {
        setPanelError(msg);
      }
      onApiError?.(err);
    },
    [isId, onApiError, onRequireAuth, tr]
  );

  const loadInventory = useCallback(
    async (tokenOverride?: string) => {
      const token = tokenOverride || effectiveToken || getWorkspaceAccessToken();
      if (!token) return;
      setLoading(true);
      setPanelError(null);
      setPanelErrorMeta(null);
      try {
        const inv = await fetchDriveSyncInventory(token);
        setInventory(inv);
        setLocalSummary(getLocalProgressSummary(inv));
      } catch (err) {
        handleDriveError(err);
      } finally {
        setLoading(false);
      }
    },
    [effectiveToken, handleDriveError]
  );

  useEffect(() => {
    if (effectiveToken) {
      void loadInventory(effectiveToken);
    } else {
      setInventory(null);
    }
  }, [effectiveToken, loadInventory]);

  const handleAuthorizeDrive = async () => {
    if (isAuthorizing) return;
    setIsAuthorizing(true);
    setPanelError(null);
    setPanelSuccess(null);
    try {
      const { user, accessToken } = await requestWorkspaceFeatureAccess(
        'drive',
        signedInEmail,
        '/guru-ngaji'
      );
      setLocalUser(user);
      setLocalToken(accessToken);
      await loadInventory(accessToken);
    } catch (err) {
      if (isWorkspaceAuthCancelled(err)) {
        setPanelError(null);
      } else {
        setPanelError(sanitizeWorkspaceAuthMessage(err, tr('wsAuthFailed')) || tr('wsAuthFailed'));
      }
    } finally {
      setIsAuthorizing(false);
    }
  };

  const askConfirmation = (req: DriveConfirmRequest) => {
    if (onConfirmAction) {
      onConfirmAction(req);
    } else {
      setInternalConfirm(req);
    }
  };

  const executeInternalConfirm = async () => {
    if (!internalConfirm) return;
    setIsConfirmExecuting(true);
    setPanelError(null);
    setPanelSuccess(null);
    try {
      await internalConfirm.onConfirm();
      setInternalConfirm(null);
    } catch (err) {
      setInternalConfirm(null);
      handleDriveError(err);
    } finally {
      setIsConfirmExecuting(false);
    }
  };

  const requestSyncProgress = () => {
    const token = effectiveToken || getWorkspaceAccessToken();
    if (!token) {
      if (firebaseUser) {
        setBusyActionId('sync-progress');
        setPanelError(null);
        setPanelSuccess(null);
        void syncNowWithCloud()
          .then((ok) => {
            if (ok) {
              setPanelSuccess(tr('syncSuccessMsg'));
            } else {
              void handleAuthorizeDrive();
            }
          })
          .finally(() => {
            setBusyActionId(null);
          });
      } else {
        void handleAuthorizeDrive();
      }
      return;
    }

    askConfirmation({
      title: tr('wsConfirmActionTitle'),
      description: tr('driveConfirmSyncProgress', { file: DRIVE_PROGRESS_FILE_NAME }),
      confirmLabel: tr('driveSyncProgressBtn'),
      onConfirm: async () => {
        const activeToken = effectiveToken || getWorkspaceAccessToken();
        if (!activeToken) {
          onRequireAuth?.();
          return;
        }
        setBusyActionId('sync-progress');
        try {
          await syncReadingProgressToDrive(activeToken, inventory?.rootFolder.id);
          if (firebaseUser) {
            void syncNowWithCloud();
          }
          await loadInventory(activeToken);
          setPanelSuccess(tr('driveProgressSyncSuccess'));
        } finally {
          setBusyActionId(null);
        }
      },
    });
  };

  const requestRestoreProgress = () => {
    if (!inventory?.progressFile) return;
    const remoteDate = formatShortDate(
      inventory.remoteProgressPreview?.exportedAt || inventory.progressFile.modifiedTime
    );
    const fileId = inventory.progressFile.id;
    askConfirmation({
      title: tr('wsConfirmActionTitle'),
      description: tr('driveConfirmRestoreProgress', { date: remoteDate }),
      confirmLabel: tr('driveRestoreProgressBtn'),
      onConfirm: async () => {
        const token = effectiveToken || getWorkspaceAccessToken();
        if (!token) {
          onRequireAuth?.();
          return;
        }
        setBusyActionId('restore-progress');
        try {
          await restoreReadingProgressFromDrive(token, fileId);
          await loadInventory(token);
          setPanelSuccess(tr('driveProgressRestoreSuccess'));
        } finally {
          setBusyActionId(null);
        }
      },
    });
  };

  const requestUploadSingleRecording = (rec: OfflineRecordingMeta) => {
    if (!(effectiveToken || getWorkspaceAccessToken())) {
      void handleAuthorizeDrive();
      return;
    }
    askConfirmation({
      title: tr('wsConfirmActionTitle'),
      description: tr('driveConfirmUploadRecording', { name: rec.fileName }),
      confirmLabel: tr('driveUploadToDriveBtn'),
      onConfirm: async () => {
        const token = effectiveToken || getWorkspaceAccessToken();
        if (!token) {
          onRequireAuth?.();
          return;
        }
        setBusyActionId(`upload_${rec.id}`);
        try {
          await syncLocalRecordingToDrive(token, rec, inventory?.recordingsFolder.id);
          await loadInventory(token);
          setPanelSuccess(tr('driveRecordingUploadedMsg', { name: rec.fileName }));
        } finally {
          setBusyActionId(null);
        }
      },
    });
  };

  const requestSyncAllRecordings = () => {
    const unsyncedCount = inventory?.unsyncedLocalRecordings.length ?? localSummary.unsyncedRecordingsCount;
    if (unsyncedCount <= 0) return;
    if (!(effectiveToken || getWorkspaceAccessToken())) {
      void handleAuthorizeDrive();
      return;
    }
    askConfirmation({
      title: tr('wsConfirmActionTitle'),
      description: tr('driveConfirmUploadAllRecordings', { count: String(unsyncedCount) }),
      confirmLabel: tr('driveSyncAllRecordingsBtn', { count: String(unsyncedCount) }),
      onConfirm: async () => {
        const token = effectiveToken || getWorkspaceAccessToken();
        if (!token) {
          onRequireAuth?.();
          return;
        }
        setBusyActionId('sync-all-rec');
        try {
          const result = await syncAllVoiceRecordingsToDrive(token);
          setInventory(result.inventory);
          setLocalSummary(getLocalProgressSummary(result.inventory));
          setPanelSuccess(
            tr('driveAllRecordingsSyncedMsg', { uploaded: String(result.uploadedCount) })
          );
        } finally {
          setBusyActionId(null);
        }
      },
    });
  };

  const requestDownloadRemoteRecording = (file: DriveSyncFile) => {
    askConfirmation({
      title: tr('wsConfirmActionTitle'),
      description: tr('driveConfirmDownloadRecording', { name: file.name }),
      confirmLabel: tr('driveDownloadOfflineBtn'),
      onConfirm: async () => {
        const token = effectiveToken || getWorkspaceAccessToken();
        if (!token) {
          onRequireAuth?.();
          return;
        }
        setBusyActionId(`dl_${file.id}`);
        try {
          await downloadAndSaveDriveRecordingLocally(token, file);
          await loadInventory(token);
          setPanelSuccess(tr('driveRecordingDownloadedMsg', { name: file.name }));
        } finally {
          setBusyActionId(null);
        }
      },
    });
  };

  const requestDeleteRemoteFile = (file: DriveSyncFile) => {
    askConfirmation({
      title: tr('wsConfirmActionTitle'),
      description: tr('driveConfirmDeleteRemoteFile', { name: file.name }),
      confirmLabel: tr('wsDeleteBtn'),
      isDestructive: true,
      onConfirm: async () => {
        const token = effectiveToken || getWorkspaceAccessToken();
        if (!token) {
          onRequireAuth?.();
          return;
        }
        setBusyActionId(`del_${file.id}`);
        try {
          await deleteDriveSyncedFile(token, file.id);
          await loadInventory(token);
          setPanelSuccess(tr('wsActionSuccess'));
        } finally {
          setBusyActionId(null);
        }
      },
    });
  };

  const playLocalRecording = async (rec: OfflineRecordingMeta) => {
    const key = `local_${rec.id}`;
    if (playingAudioKey === key) {
      cleanupAudio();
      return;
    }
    cleanupAudio();
    try {
      const blob = await getOfflineRecordingBlob(rec.id);
      if (!blob) {
        setPanelError(`Audio for "${rec.fileName}" is unavailable offline.`);
        return;
      }
      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => cleanupAudio();
      audio.onerror = () => cleanupAudio();
      setPlayingAudioKey(key);
      await audio.play();
    } catch (err) {
      cleanupAudio();
      setPanelError(err instanceof Error ? err.message : 'Playback failed');
    }
  };

  const playRemoteRecording = async (file: DriveSyncFile) => {
    const key = `remote_${file.id}`;
    if (playingAudioKey === key) {
      cleanupAudio();
      return;
    }
    const token = effectiveToken || getWorkspaceAccessToken();
    if (!token) {
      onRequireAuth?.();
      return;
    }
    cleanupAudio();
    setBusyActionId(`play_${file.id}`);
    try {
      const blob = await downloadDriveFileBlob(token, file.id);
      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => cleanupAudio();
      audio.onerror = () => cleanupAudio();
      setPlayingAudioKey(key);
      await audio.play();
    } catch (err) {
      cleanupAudio();
      handleDriveError(err);
    } finally {
      setBusyActionId(null);
    }
  };

  const sourceLabel = (rec: OfflineRecordingMeta) => {
    if (rec.source === 'setoran') {
      return `${tr('driveSourceSetoran')}${rec.surahNumber ? ` · S${rec.surahNumber}` : ''}${
        rec.ayahNumber ? `:${rec.ayahNumber}` : ''
      }`;
    }
    if (rec.source === 'iqro' || rec.level > 0) {
      return `${tr('driveSourceIqro')} · Jilid ${rec.level} (${rec.pageIndex + 1})`;
    }
    return tr('driveSourceRekam');
  };

  const rootFolderUrl = safeHttpsUrl(inventory?.rootFolder.webViewLink);
  const localRecordings = inventory?.localRecordings ?? localSummary.localRecordings ?? [];
  const remoteRecordings = inventory?.remoteRecordings ?? [];
  const unsyncedCount =
    inventory?.unsyncedLocalRecordings.length ?? localSummary.unsyncedRecordingsCount;

  if (!hasGoogleOrGmailAccess) {
    return (
      <div
        dir={isRTL ? 'rtl' : 'ltr'}
        className="bg-amber-50/70 dark:bg-amber-900/20 rounded-2xl border border-amber-200 dark:border-amber-800/70 p-5 space-y-2 shadow-sm"
      >
        <div className="flex items-center gap-2 text-amber-800 dark:text-amber-200 font-extrabold text-sm">
          <ShieldAlert size={18} className="shrink-0" />
          <span>{tr('wsGoogleGmailOnlyTitle')}</span>
        </div>
        <p className="text-xs sm:text-sm text-amber-900/90 dark:text-amber-100/80 leading-relaxed">
          {tr('wsGoogleGmailOnlyDesc')}
        </p>
      </div>
    );
  }

  if (!effectiveToken && !isAppSignedIn) {
    return (
      <div
        dir={isRTL ? 'rtl' : 'ltr'}
        className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-4 shadow-sm"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-700/70">
          <img
            src="/assets/aistudio/IQRO_Quran_logo_1848fd23.jpg"
            alt="IQRO QURAN"
            onError={(e) => {
              e.currentTarget.src = '/assets/iqro-quran-icon.svg';
            }}
            className="w-8 h-8 rounded-full object-cover border border-emerald-dark/25 dark:border-emerald-light/30 shadow-xs shrink-0"
          />
          <div className="min-w-0">
            <p className="text-xs font-extrabold tracking-wide uppercase text-emerald-dark dark:text-emerald-light leading-tight">
              IQRO QURAN
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {tr('driveSyncTitle')}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <HardDrive size={20} />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {tr('driveSyncTitle')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {tr('driveSyncSignInDesc')}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
                {tr('driveProgressLocalSummary', {
                  surahs: String(localSummary.readSurahsCount),
                  pages: String(localSummary.iqroCompletedPagesCount),
                  bookmarks: String(localSummary.bookmarksCount),
                  xp: String(localSummary.quizXp),
                })}{' '}
                · {localSummary.localRecordingsCount} {tr('driveRecordingsSectionTitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isAuthorizing}
            onClick={handleAuthorizeDrive}
            className="gsi-material-button inline-flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 active:bg-slate-100 text-xs sm:text-sm font-semibold shadow-sm transition min-h-[44px] shrink-0 disabled:opacity-60"
          >
            {isAuthorizing ? (
              <Loader2 size={16} className="animate-spin text-emerald-dark" />
            ) : (
              <span className="w-4 h-4 shrink-0 block" aria-hidden="true">
                <svg viewBox="0 0 48 48" className="w-4 h-4 block">
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
              </span>
            )}
            <span>{tr('driveSyncAuthorizeBtn')}</span>
          </button>
        </div>

        {panelError && (
          <div
            role="alert"
            className="flex items-start justify-between gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs"
          >
            <div className="flex items-start gap-2 min-w-0">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span className="break-words leading-relaxed">{panelError}</span>
            </div>
            <button
              type="button"
              onClick={() => setPanelError(null)}
              aria-label={tr('close')}
              className="p-1 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/40 shrink-0"
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="space-y-4">
      {/* Header & Folder Strip */}
      <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <img
              src="/assets/aistudio/IQRO_Quran_logo_1848fd23.jpg"
              alt="IQRO QURAN"
              onError={(e) => {
                e.currentTarget.src = '/assets/iqro-quran-icon.svg';
              }}
              className="w-10 h-10 rounded-full object-cover border border-emerald-dark/25 dark:border-emerald-light/30 shadow-xs shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {tr('driveSyncTitle')}
                </h2>
                {isAppSignedIn && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 size={11} />
                    {tr('cloudSyncConnectedBadge')}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                {signedInDisplayName ? `${signedInDisplayName}${signedInEmail && signedInDisplayName !== signedInEmail ? ` · ${signedInEmail}` : ''}` : tr('driveSyncSubtitle')}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                {tr('driveSyncFolderLabel')}: {DRIVE_ROOT_FOLDER_NAME} / {DRIVE_RECORDINGS_FOLDER_NAME}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            {!effectiveToken && (
              <button
                type="button"
                disabled={isAuthorizing}
                onClick={handleAuthorizeDrive}
                className="gsi-material-button inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 active:bg-slate-100 text-xs font-semibold shadow-sm transition min-h-[40px] disabled:opacity-60"
              >
                {isAuthorizing ? (
                  <Loader2 size={14} className="animate-spin text-emerald-dark" />
                ) : (
                  <span className="w-4 h-4 shrink-0 block" aria-hidden="true">
                    <svg viewBox="0 0 48 48" className="w-4 h-4 block">
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      />
                    </svg>
                  </span>
                )}
                <span>{tr('driveSyncAuthorizeBtn')}</span>
              </button>
            )}
            {rootFolderUrl && (
              <a
                href={rootFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[40px]"
              >
                <FolderOpen size={14} />
                <span>{tr('driveSyncOpenFolderBtn')}</span>
                <ExternalLink size={12} />
              </a>
            )}
            {effectiveToken && (
              <button
                type="button"
                onClick={() => void loadInventory()}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[40px]"
              >
                <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                <span>{tr('wsRefreshBtn')}</span>
              </button>
            )}
          </div>
        </div>

        {panelError && (
          <div
            role="alert"
            className="flex flex-col gap-2.5 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs overflow-hidden"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2 min-w-0">
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span className="break-words leading-relaxed">{panelError}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPanelError(null);
                  setPanelErrorMeta(null);
                }}
                aria-label={tr('close')}
                className="p-1 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/40 shrink-0"
              >
                <X size={14} />
              </button>
            </div>
            {(panelErrorMeta?.enableUrl || effectiveToken) && (
              <div className="flex flex-wrap items-center gap-2 pl-5">
                {panelErrorMeta?.enableUrl && (
                  <a
                    href={panelErrorMeta.enableUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold transition min-h-[32px]"
                  >
                    <ExternalLink size={12} />
                    <span>{isId ? 'Aktifkan API di Google Cloud' : 'Enable API in Google Cloud'}</span>
                  </a>
                )}
                {effectiveToken && (
                  <button
                    type="button"
                    onClick={() => void loadInventory()}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-100 text-[11px] font-bold hover:bg-amber-100/60 dark:hover:bg-slate-700 transition min-h-[32px]"
                  >
                    <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
                    <span>{isId ? 'Coba Lagi' : 'Retry'}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {panelSuccess && (
          <div
            role="status"
            className="flex items-start justify-between gap-2 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs"
          >
            <div className="flex items-start gap-2 min-w-0">
              <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
              <span className="break-words">{panelSuccess}</span>
            </div>
            <button
              type="button"
              onClick={() => setPanelSuccess(null)}
              aria-label={tr('close')}
              className="p-1 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/40 shrink-0"
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Section Grid: Reading Progress Backup + Voice Recordings Sync */}
      <div className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-12'} gap-4 items-start`}>
        {/* Left: Quran Reading Progress Backup */}
        <div
          className={`${
            compact ? '' : 'lg:col-span-5'
          } bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-4 shadow-sm`}
        >
          <div className="flex items-center gap-2">
            <BookOpen size={17} className="text-emerald-dark dark:text-emerald-light shrink-0" />
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
              {tr('driveProgressSectionTitle')}
            </h3>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2 text-xs">
            <p className="font-semibold text-slate-800 dark:text-slate-100 tabular-nums leading-relaxed">
              {tr('driveProgressLocalSummary', {
                surahs: String(localSummary.readSurahsCount),
                pages: String(localSummary.iqroCompletedPagesCount),
                bookmarks: String(localSummary.bookmarksCount),
                xp: String(localSummary.quizXp),
              })}
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              {inventory?.progressFile
                ? tr('driveProgressRemoteSynced', {
                    date: formatShortDate(
                      inventory.remoteProgressPreview?.exportedAt ||
                        inventory.progressFile.modifiedTime
                    ),
                  })
                : lastCloudSyncAt
                ? tr('driveProgressRemoteSynced', {
                    date: formatShortDate(lastCloudSyncAt),
                  })
                : tr('driveProgressRemoteNone')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
            <button
              type="button"
              onClick={requestSyncProgress}
              disabled={busyActionId === 'sync-progress' || loading || isSyncingCloud}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-xs sm:text-sm font-bold transition min-h-[44px] disabled:opacity-60"
            >
              {busyActionId === 'sync-progress' || isSyncingCloud ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <CloudUpload size={16} />
              )}
              <span>{tr('driveSyncProgressBtn')}</span>
            </button>

            <button
              type="button"
              onClick={requestRestoreProgress}
              disabled={!inventory?.progressFile || busyActionId === 'restore-progress' || loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-dark-blue-card text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-bold transition min-h-[44px] disabled:opacity-50"
            >
              {busyActionId === 'restore-progress' ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <RotateCcw size={15} />
              )}
              <span>{tr('driveRestoreProgressBtn')}</span>
            </button>
          </div>
        </div>

        {/* Right: Voice Recordings Sync */}
        <div
          className={`${
            compact ? '' : 'lg:col-span-7'
          } bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-4 shadow-sm`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Mic size={17} className="text-emerald-dark dark:text-emerald-light shrink-0" />
                <span>{tr('driveRecordingsSectionTitle')}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {tr('driveRecordingsSummary', {
                  local: String(localRecordings.length),
                  unsynced: String(unsyncedCount),
                  remote: String(remoteRecordings.length),
                })}
              </p>
            </div>

            <button
              type="button"
              onClick={requestSyncAllRecordings}
              disabled={unsyncedCount === 0 || busyActionId === 'sync-all-rec' || loading}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-xs font-bold transition min-h-[40px] disabled:opacity-50"
            >
              {busyActionId === 'sync-all-rec' ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Upload size={14} />
              )}
              <span>{tr('driveSyncAllRecordingsBtn', { count: String(unsyncedCount) })}</span>
            </button>
          </div>

          {/* Local Recordings List */}
          {localRecordings.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
              {tr('driveNoLocalRecordings')}
            </p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {localRecordings.map((rec) => {
                const isSynced = Boolean(rec.driveFileId);
                const isPlaying = playingAudioKey === `local_${rec.id}`;
                const isUploading = busyActionId === `upload_${rec.id}`;
                const driveLink = safeHttpsUrl(rec.driveWebViewLink);
                return (
                  <div
                    key={rec.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {rec.fileName}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {sourceLabel(rec)} · {formatBytes(rec.sizeBytes)} ·{' '}
                        <span
                          className={
                            isSynced
                              ? 'text-emerald-700 dark:text-emerald-300 font-semibold'
                              : 'text-amber-700 dark:text-amber-300 font-semibold'
                          }
                        >
                          {isSynced ? tr('driveSyncedStatus') : tr('driveLocalOnlyStatus')}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => void playLocalRecording(rec)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-dark-blue-card text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 min-h-[36px]"
                      >
                        {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                        <span>{isPlaying ? tr('stopBtn') : tr('play')}</span>
                      </button>

                      {!isSynced ? (
                        <button
                          type="button"
                          disabled={isUploading}
                          onClick={() => requestUploadSingleRecording(rec)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-dark text-white text-xs font-bold hover:bg-opacity-90 min-h-[36px] disabled:opacity-60"
                        >
                          {isUploading ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <CloudUpload size={13} />
                          )}
                          <span>{tr('driveUploadToDriveBtn')}</span>
                        </button>
                      ) : driveLink ? (
                        <a
                          href={driveLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-emerald-dark dark:text-emerald-light text-xs font-semibold hover:underline min-h-[36px]"
                        >
                          <ExternalLink size={12} />
                          <span>{tr('wsOpenExternal')}</span>
                        </a>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Remote Drive Voice Recordings */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wide text-slate-700 dark:text-slate-200">
              {tr('driveRemoteRecordingsTitle')} · {remoteRecordings.length}
            </h4>

            {remoteRecordings.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tr('driveNoRemoteRecordings')}
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {remoteRecordings.map((rf) => {
                  const isPlaying = playingAudioKey === `remote_${rf.id}`;
                  const isBusyPlay = busyActionId === `play_${rf.id}`;
                  const isBusyDl = busyActionId === `dl_${rf.id}`;
                  const webUrl = safeHttpsUrl(rf.webViewLink);
                  return (
                    <div
                      key={rf.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {rf.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatShortDate(rf.modifiedTime)} · {formatBytes(rf.size)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={isBusyPlay}
                          onClick={() => void playRemoteRecording(rf)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-dark-blue-card text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 min-h-[36px]"
                        >
                          {isBusyPlay ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : isPlaying ? (
                            <Pause size={13} />
                          ) : (
                            <Play size={13} />
                          )}
                          <span>{isPlaying ? tr('stopBtn') : tr('play')}</span>
                        </button>

                        <button
                          type="button"
                          disabled={isBusyDl}
                          onClick={() => requestDownloadRemoteRecording(rf)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-dark-blue-card text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 min-h-[36px]"
                        >
                          {isBusyDl ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <Download size={13} />
                          )}
                          <span>{tr('driveDownloadOfflineBtn')}</span>
                        </button>

                        {webUrl && (
                          <a
                            href={webUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-emerald-dark dark:text-emerald-light text-xs font-semibold hover:underline min-h-[36px]"
                          >
                            <ExternalLink size={12} />
                            <span>{tr('wsOpenExternal')}</span>
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => requestDeleteRemoteFile(rf)}
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-red-600 dark:text-red-400 text-xs font-semibold hover:underline min-h-[36px]"
                        >
                          <Trash2 size={12} />
                          <span>{tr('wsDeleteBtn')}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Standalone Confirmation Modal when used outside GuruNgaji */}
      {internalConfirm && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => !isConfirmExecuting && setInternalConfirm(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-dark-blue-card rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  internalConfirm.isDestructive
                    ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                    : 'bg-emerald-dark/10 text-emerald-dark dark:bg-emerald-light/15 dark:text-emerald-light'
                }`}
              >
                <ShieldAlert size={20} />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {internalConfirm.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {internalConfirm.description}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isConfirmExecuting}
                onClick={() => setInternalConfirm(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[44px]"
              >
                {tr('wsCancelBtn')}
              </button>
              <button
                type="button"
                disabled={isConfirmExecuting}
                onClick={() => void executeInternalConfirm()}
                className={`px-5 py-2.5 rounded-xl text-white text-sm font-bold transition min-h-[44px] ${
                  internalConfirm.isDestructive
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-emerald-dark hover:bg-opacity-90'
                }`}
              >
                {isConfirmExecuting ? '...' : internalConfirm.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoogleDriveSyncPanel;
