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
  AlertCircle,
  HardDrive,
} from 'lucide-react';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { useFirebase } from '../../contexts/FirebaseContext';
import { useUserAccount } from '../../contexts/UserAccountContext';
import { isGoogleOrGmailUser } from '../../utils/authHelpers';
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
    isSyncingCloud,
    syncStatus,
    cloudSyncError,
    syncNowWithCloud,
  } = useFirebase();
  const { currentAccount } = useUserAccount();
  const hasGoogleOrGmailAccess = isGoogleOrGmailUser(firebaseUser, currentAccount);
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
      if (!offlineRes.ok || !offlineRes.snapshot.isOnline) {
        triggerHaptic('error');
        setStatusMessage({
          type: 'warning',
          text: t('syncOfflineErrorMsg' as TranslationKeys),
        });
      } else if (cloudOk) {
        triggerHaptic('success');
        setStatusMessage({
          type: 'success',
          text: t('syncSuccessMsg' as TranslationKeys),
        });
      } else {
        triggerHaptic('success');
        setStatusMessage({
          type: 'success',
          text: t('syncSuccessMsg' as TranslationKeys),
        });
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const formattedCloudError = React.useMemo(() => {
    if (!cloudSyncError) return null;
    if (cloudSyncError.trim().startsWith('{') || /firebase:\s*error/i.test(cloudSyncError)) {
      return t('wsAuthFailed' as TranslationKeys);
    }
    return cloudSyncError;
  }, [cloudSyncError, t]);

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
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    syncStatus === 'syncing' || isSyncingCloud
                      ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                      : syncStatus === 'offline' || !snapshot.isOnline
                      ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
                      : 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
                  }`}
                >
                  <Cloud size={11} />
                  {syncStatus === 'syncing' || isSyncingCloud
                    ? t('syncStatusSyncingBadge' as TranslationKeys)
                    : syncStatus === 'offline' || !snapshot.isOnline
                    ? t('syncStatusOfflineBadge' as TranslationKeys)
                    : t('syncStatusSyncedBadge' as TranslationKeys)}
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

      {/* Google Drive Sync Bar (Google / Gmail only) */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5 flex-wrap">
              <HardDrive size={14} className="text-emerald-dark dark:text-emerald-light shrink-0" />
              <span>{t('driveSyncTitle' as TranslationKeys)}</span>
              <span className="font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                · {localRecordingsCount}
              </span>
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
              {hasGoogleOrGmailAccess
                ? t('driveSyncSubtitle' as TranslationKeys)
                : t('aiLabGoogleLoginRequired' as TranslationKeys)}
            </p>
          </div>
          {hasGoogleOrGmailAccess ? (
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
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-900/25 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-bold shrink-0">
              {t('wsGoogleGmailOnlyBadge' as TranslationKeys)}
            </span>
          )}
        </div>

        {hasGoogleOrGmailAccess && showDriveSync && <GoogleDriveSyncPanel compact />}
      </div>

      {formattedCloudError && (
        <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold border bg-amber-50 dark:bg-amber-900/25 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800">
          <AlertCircle size={15} className="shrink-0" />
          <span className="break-words">{formattedCloudError}</span>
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
