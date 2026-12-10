import React, { useState, useEffect, useCallback } from 'react';
import {
  RefreshCw,
  Wifi,
  WifiOff,
  CheckCircle2,
  Clock,
  HardDriveDownload,
  BookOpen,
  Bookmark,
  Cloud,
  LogOut,
  AlertCircle,
  HardDrive,
} from 'lucide-react';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { useFirebase } from '../../contexts/FirebaseContext';
import {
  getSyncSnapshot,
  syncOfflineDataNow,
  SYNC_UPDATED_EVENT,
  SyncSnapshot,
} from '../../services/syncService';
import { triggerHaptic } from '../../utils/haptics';
import {
  listOfflineRecordings,
  OFFLINE_RECORDINGS_EVENT,
} from '../../utils/offlineRecordingStore';
import GoogleDriveSyncPanel from '../drive/GoogleDriveSyncPanel';

function formatRelativeOrLocalTime(
  isoString: string | null,
  langCode: string,
  justNowLabel: string,
  neverSyncedLabel: string
): string {
  if (!isoString) return neverSyncedLabel;
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return neverSyncedLabel;

  const diffSeconds = Math.floor((Date.now() - parsed.getTime()) / 1000);
  if (diffSeconds >= 0 && diffSeconds < 45) {
    return justNowLabel;
  }

  try {
    return parsed.toLocaleString(langCode === 'id' ? 'id-ID' : langCode, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return parsed.toLocaleString();
  }
}

const SyncStatusWidget: React.FC = () => {
  const { t, currentLanguage } = useTranslation();
  const {
    firebaseUser,
    isSigningIn,
    isSyncingCloud,
    cloudSyncError,
    signInWithGoogle,
    signOutFirebase,
    syncNowWithCloud,
  } = useFirebase();
  const [snapshot, setSnapshot] = useState<SyncSnapshot>(getSyncSnapshot);
  const [localRecordingsCount, setLocalRecordingsCount] = useState(
    () => listOfflineRecordings().length
  );
  const [showDriveSync, setShowDriveSync] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'warning';
    text: string;
  } | null>(null);

  const refreshSnapshot = useCallback(() => {
    setSnapshot(getSyncSnapshot());
    setLocalRecordingsCount(listOfflineRecordings().length);
  }, []);

  useEffect(() => {
    const handleSyncUpdated = () => refreshSnapshot();
    const handleOnlineChange = () => refreshSnapshot();

    window.addEventListener(SYNC_UPDATED_EVENT, handleSyncUpdated);
    window.addEventListener(OFFLINE_RECORDINGS_EVENT, handleSyncUpdated);
    window.addEventListener('storage', handleSyncUpdated);
    window.addEventListener('online', handleOnlineChange);
    window.addEventListener('offline', handleOnlineChange);

    return () => {
      window.removeEventListener(SYNC_UPDATED_EVENT, handleSyncUpdated);
      window.removeEventListener(OFFLINE_RECORDINGS_EVENT, handleSyncUpdated);
      window.removeEventListener('storage', handleSyncUpdated);
      window.removeEventListener('online', handleOnlineChange);
      window.removeEventListener('offline', handleOnlineChange);
    };
  }, [refreshSnapshot]);

  const handleSyncNow = async () => {
    if (isSyncing || isSyncingCloud) return;
    setIsSyncing(true);
    setStatusMessage(null);
    try {
      const [offlineRes, cloudOk] = await Promise.all([
        syncOfflineDataNow(),
        firebaseUser ? syncNowWithCloud() : Promise.resolve(true),
      ]);
      setSnapshot(offlineRes.snapshot);
      if (offlineRes.ok && cloudOk) {
        triggerHaptic('success');
        setStatusMessage({
          type: 'success',
          text: t('syncSuccessMsg' as TranslationKeys),
        });
      } else {
        triggerHaptic('error');
        setStatusMessage({
          type: 'warning',
          text: t('syncOfflineErrorMsg' as TranslationKeys),
        });
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const formattedLastSync = formatRelativeOrLocalTime(
    snapshot.lastSyncedAt,
    currentLanguage,
    t('justNow' as TranslationKeys),
    t('neverSynced' as TranslationKeys)
  );

  const totalProgressCount = snapshot.readSurahsCount + snapshot.iqroCompletedCount;
  const busy = isSyncing || isSyncingCloud;

  return (
    <section
      aria-label={t('syncStatusTitle' as TranslationKeys)}
      className="bg-white dark:bg-dark-blue-card p-4 sm:p-6 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 space-y-4 min-w-0 overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              snapshot.isOnline
                ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
            }`}
          >
            {snapshot.isOnline ? <Wifi size={20} /> : <WifiOff size={20} />}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-emerald-dark dark:text-white leading-tight">
                {t('syncStatusTitle' as TranslationKeys)}
              </h2>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  snapshot.isOnline
                    ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    snapshot.isOnline ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
                {snapshot.isOnline
                  ? t('syncStatusOnline' as TranslationKeys)
                  : t('syncStatusOffline' as TranslationKeys)}
              </span>
              {firebaseUser && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
                  <Cloud size={11} />
                  {t('cloudSyncConnectedBadge' as TranslationKeys)}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {t('syncStatusSubtitle' as TranslationKeys)}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSyncNow}
          disabled={busy}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-dark text-white text-xs sm:text-sm font-bold hover:bg-opacity-90 transition shadow-sm min-h-[44px] disabled:opacity-60"
        >
          <RefreshCw size={16} className={busy ? 'animate-spin' : ''} />
          <span>
            {busy
              ? t('syncingNowBtn' as TranslationKeys)
              : t('syncNowBtn' as TranslationKeys)}
          </span>
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 min-w-0">
        <div className="bg-gray-50 dark:bg-slate-800/70 rounded-xl p-3 border border-gray-100 dark:border-gray-700 min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-500 dark:text-gray-400">
            <Clock size={13} className="text-emerald-600 dark:text-emerald-400" />
            <span>{t('lastSyncedLabel' as TranslationKeys)}</span>
          </div>
          <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-white mt-1 truncate">
            {formattedLastSync}
          </p>
        </div>

        <div className="bg-gray-50 dark:bg-slate-800/70 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-500 dark:text-gray-400">
            <HardDriveDownload size={13} className="text-emerald-600 dark:text-emerald-400" />
            <span>{t('offlineMurotalCount' as TranslationKeys)}</span>
          </div>
          <p className="text-sm font-black text-emerald-dark dark:text-white mt-1">
            {snapshot.offlineMurotalCount} {t('surah' as TranslationKeys)}
          </p>
        </div>

        <div className="bg-gray-50 dark:bg-slate-800/70 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-500 dark:text-gray-400">
            <BookOpen size={13} className="text-gold-dark" />
            <span>{t('readingProgressCount' as TranslationKeys)}</span>
          </div>
          <p className="text-sm font-black text-emerald-dark dark:text-white mt-1">
            {totalProgressCount} {t('itemsCompleted' as TranslationKeys)}
          </p>
        </div>

        <div className="bg-gray-50 dark:bg-slate-800/70 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-500 dark:text-gray-400">
            <Bookmark size={13} className="text-blue-600 dark:text-blue-400" />
            <span>{t('bookmarksCount' as TranslationKeys)}</span>
          </div>
          <p className="text-sm font-black text-emerald-dark dark:text-white mt-1">
            {snapshot.bookmarksCount}
          </p>
        </div>
      </div>

      {/* Firebase Cloud Sync Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
        {firebaseUser ? (
          <>
            <div className="flex items-center gap-2.5 min-w-0">
              {firebaseUser.photoURL ? (
                <img
                  src={firebaseUser.photoURL}
                  alt={firebaseUser.displayName || 'Google'}
                  className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-600 shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-emerald-dark/15 text-emerald-dark dark:text-emerald-light flex items-center justify-center font-bold text-xs shrink-0">
                  {(firebaseUser.displayName || firebaseUser.email || 'G')[0]}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 dark:text-white truncate">
                  {firebaseUser.displayName || firebaseUser.email}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {isSyncingCloud
                    ? t('cloudSyncingLabel' as TranslationKeys)
                    : firebaseUser.email || t('cloudSyncTitle' as TranslationKeys)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void signOutFirebase()}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-dark-blue-card text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition min-h-[38px]"
            >
              <LogOut size={13} />
              <span>{t('cloudSyncSignOutBtn' as TranslationKeys)}</span>
            </button>
          </>
        ) : (
          <>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                <Cloud size={14} className="text-emerald-dark dark:text-emerald-light shrink-0" />
                <span>{t('cloudSyncTitle' as TranslationKeys)}</span>
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                {t('cloudSyncDesc' as TranslationKeys)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              disabled={isSigningIn}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-dark-blue text-slate-800 dark:text-white border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold shadow-sm transition shrink-0 min-h-[40px] disabled:opacity-60"
            >
              <svg viewBox="0 0 48 48" className="w-4 h-4 shrink-0" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              <span>{t('cloudSyncSignInBtn' as TranslationKeys)}</span>
            </button>
          </>
        )}
      </div>

      {/* Google Drive Sync Bar (Quran Progress & Voice Recordings) */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
              <HardDrive size={14} className="text-emerald-dark dark:text-emerald-light shrink-0" />
              <span>{t('driveSyncTitle' as TranslationKeys)}</span>
              <span className="font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                · {localRecordingsCount}
              </span>
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
              {t('driveSyncSubtitle' as TranslationKeys)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowDriveSync((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-dark/30 dark:border-emerald-light/30 bg-white dark:bg-dark-blue-card text-emerald-dark dark:text-emerald-light hover:bg-emerald-50 dark:hover:bg-slate-800 text-xs font-bold transition shrink-0 min-h-[40px]"
          >
            <HardDrive size={14} />
            <span>
              {showDriveSync
                ? t('driveWidgetHidePanelBtn' as TranslationKeys)
                : t('driveWidgetOpenPanelBtn' as TranslationKeys)}
            </span>
          </button>
        </div>

        {showDriveSync && <GoogleDriveSyncPanel compact />}
      </div>

      {cloudSyncError && (
        <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold border bg-red-50 dark:bg-red-900/25 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800">
          <AlertCircle size={15} className="shrink-0" />
          <span className="break-words">{cloudSyncError}</span>
        </div>
      )}

      {statusMessage && (
        <div
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold border ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-900/25 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
              : 'bg-amber-50 dark:bg-amber-900/25 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 size={15} className="shrink-0" />
          ) : (
            <WifiOff size={15} className="shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}
    </section>
  );
};

export default SyncStatusWidget;
