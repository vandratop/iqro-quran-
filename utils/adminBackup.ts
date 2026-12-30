import {
  AccountUser,
  fetchAdminDevBackup,
} from '../services/accountAuthService';

export const LAST_BACKUP_STORAGE_KEY = 'iqro_admin_last_backup';
export const ADMIN_THEME_STORAGE_KEY = 'iqro_admin_theme';

export type AdminThemeMode = 'light' | 'dark' | 'auto';

export interface BackupSummary {
  fileName: string;
  exportedAt: string;
  source?: 'firestore' | 'local_store';
  counts: Record<string, number>;
}

export interface BackupPayload {
  project: string;
  app: string;
  exportedAt: string;
  source: 'firestore' | 'local_store';
  counts: Record<string, number>;
  data: Record<string, unknown[]>;
}

const SECRET_KEYS = new Set(['password', 'passwordHash', 'passwordSalt']);

export function stripBackupSecrets<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripBackupSecrets(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (SECRET_KEYS.has(k)) continue;
      clean[k] = stripBackupSecrets(v);
    }
    return clean as T;
  }
  return value;
}

/**
 * Formats backup filename strictly as `iqroquran-backup-YYYY-MM-DD-HHmm.json`.
 */
export function buildBackupFileName(
  exportedAtIso: string = new Date().toISOString(),
  ext: 'json' | 'csv' = 'json'
): string {
  const d = new Date(exportedAtIso);
  if (Number.isNaN(d.getTime())) {
    const fallback = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 16);
    return `iqroquran-backup-${fallback}.${ext}`;
  }
  const yyyy = String(d.getFullYear());
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `iqroquran-backup-${yyyy}-${mm}-${dd}-${hh}${min}.${ext}`;
}

/**
 * Escapes CSV cells safely and neutralizes spreadsheet formula injection (=, +, -, @, \t, \r).
 */
export function escapeCsvCell(raw: unknown): string {
  const str = raw === null || raw === undefined ? '' : String(raw);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildUsersSummaryCsv(users: AccountUser[]): string {
  const headers = [
    'ID / UID',
    'Username',
    'Display Name',
    'Email',
    'Email Verified',
    'Auth Provider',
    'Role',
    'Account Status',
    'Profile Status',
    'Gender',
    'City',
    'Country',
    'WhatsApp',
    'Has Photo',
    'Last Education',
    'Has Certificate',
    'Certificate Institution',
    'Teaching Experiences',
    'Teaching Mode',
    'Teaching Schedules',
    'Created At',
  ];

  const rows = users.map((u) => {
    const experiences = Array.isArray(u.teachingExperiences)
      ? u.teachingExperiences
          .map((e) => `${e.placeType}: ${e.institution}`)
          .join(' | ')
      : '';
    const schedules = Array.isArray(u.teachingSchedules)
      ? u.teachingSchedules
          .map((s) => `${s.mode} ${s.day} ${s.timeSlot}`)
          .join(' | ')
      : '';
    return [
      u.firebaseUid || u.id,
      `@${u.username}`,
      u.displayName || '',
      u.email,
      u.emailVerified ? 'Yes' : 'No',
      u.authProvider,
      u.role,
      u.status || 'active',
      u.profileStatus || u.status || 'active',
      u.gender || '',
      u.city || '',
      u.country || '',
      u.whatsapp || '',
      u.photoURL ? 'Yes' : 'No',
      u.lastEducation || '',
      u.hasCertificate || '',
      u.certificateInstitution || '',
      experiences,
      u.teachingMode || '',
      schedules,
      u.createdAt,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}

export function loadLastBackupSummary(): BackupSummary | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LAST_BACKUP_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BackupSummary;
    if (parsed && typeof parsed.fileName === 'string' && typeof parsed.exportedAt === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveLastBackupSummary(summary: BackupSummary): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(LAST_BACKUP_STORAGE_KEY, JSON.stringify(summary));
  } catch {
    // ignore storage quota errors
  }
}

function triggerFileDownload(content: string, fileName: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Exports a full JSON backup of IQRO QURAN Firestore collections via the
 * strictly admin-authenticated `/api/admin-dev/backup` backend endpoint.
 * Never weakens client Firestore security rules.
 */
export async function exportFirestoreBackup(): Promise<BackupSummary> {
  const payload = await fetchAdminDevBackup();
  const safePayload = stripBackupSecrets(payload);
  const exportedAt = safePayload.exportedAt || new Date().toISOString();
  const fileName = buildBackupFileName(exportedAt, 'json');

  triggerFileDownload(
    JSON.stringify(safePayload, null, 2),
    fileName,
    'application/json;charset=utf-8'
  );

  const summary: BackupSummary = {
    fileName,
    exportedAt,
    source: safePayload.source,
    counts: safePayload.counts || {},
  };
  saveLastBackupSummary(summary);
  return summary;
}

export function exportUsersSummaryCsv(users: AccountUser[]): BackupSummary {
  const exportedAt = new Date().toISOString();
  const fileName = buildBackupFileName(exportedAt, 'csv');
  const csv = buildUsersSummaryCsv(users);
  triggerFileDownload(`\uFEFF${csv}`, fileName, 'text/csv;charset=utf-8');
  return {
    fileName,
    exportedAt,
    counts: { users_csv: users.length },
  };
}
