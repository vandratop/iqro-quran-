import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crown,
  Database,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  GraduationCap,
  HardDriveDownload,
  Link2,
  Loader2,
  LogOut,
  MapPin,
  Monitor,
  Moon,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sun,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { useUserAccount } from '../contexts/UserAccountContext';
import {
  AccountApiError,
  AccountUser,
  AdminUserSummary,
  createAdminDevRelationship,
  createAdminDevUser,
  deleteAdminDevRelationship,
  deleteAdminDevUser,
  fetchAdminDevGuruNgajiRecords,
  fetchAdminDevUsers,
  FirebaseAdminConfigSummary,
  FirebaseAdminDiagnostic,
  GuruNgajiAdminRecord,
  IqroUserRole,
  IqroUserStatus,
  TeacherStudentRelationship,
  updateAdminDevUser,
  updateAdminDevUserRole,
} from '../services/accountAuthService';
import {
  ADMIN_THEME_STORAGE_KEY,
  AdminThemeMode,
  BackupSummary,
  exportFirestoreBackup,
  exportUsersSummaryCsv,
  loadLastBackupSummary,
} from '../utils/adminBackup';
import { triggerHaptic } from '../utils/haptics';

type GenderFilter = 'all' | 'male' | 'female' | 'unset';

const COLLECTION_LABELS: Record<string, string> = {
  users: 'users',
  userRoles: 'userRoles',
  teachers: 'teachers',
  teacherRatings: 'teacherRatings',
  students_group: 'students',
  sharedLinks_group: 'sharedLinks',
  teachingSchedule_group: 'teachingSchedule',
  guruNgajiRecords_group: 'guruNgajiRecords',
};

function isSafeAvatarUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (/^https:\/\//i.test(trimmed)) return true;
  if (/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(trimmed)) return true;
  return false;
}

function normalizeGenderKey(raw?: string): 'male' | 'female' | 'unset' {
  const g = (raw || '').trim().toLowerCase();
  if (g === 'laki-laki' || g === 'male' || g === 'pria') return 'male';
  if (g === 'perempuan' || g === 'female' || g === 'wanita') return 'female';
  return 'unset';
}

function formatGenderLabel(raw?: string): string {
  const key = normalizeGenderKey(raw);
  if (key === 'male') return 'Laki-laki';
  if (key === 'female') return 'Perempuan';
  return '—';
}

function formatTeachingModeLabel(raw?: string): string {
  const m = (raw || '').trim().toLowerCase();
  if (m === 'both') return 'Online & Offline';
  if (m === 'online') return 'Online';
  if (m === 'offline') return 'Offline';
  return '—';
}

function readStoredAdminTheme(): AdminThemeMode {
  if (typeof localStorage === 'undefined') return 'dark';
  try {
    const raw = localStorage.getItem(ADMIN_THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'auto') return raw;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

const IqroAdminUsers: React.FC = () => {
  const navigate = useNavigate();
  const { t, isRTL } = useTranslation();
  const {
    adminDevSession,
    isAdminDevAuthenticated,
    refreshAdminDevSession,
    logoutAdminDev,
  } = useUserAccount();

  // Admin Screen Theme Switcher (light / dark / auto)
  const [themeMode, setThemeMode] = useState<AdminThemeMode>(() => readStoredAdminTheme());
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => getSystemPrefersDark());
  const isDark = themeMode === 'auto' ? systemPrefersDark : themeMode === 'dark';

  useEffect(() => {
    try {
      localStorage.setItem(ADMIN_THEME_STORAGE_KEY, themeMode);
    } catch {
      // ignore storage errors
    }
  }, [themeMode]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  const [checkingSession, setCheckingSession] = useState(true);
  const [users, setUsers] = useState<AccountUser[]>([]);
  const [relationships, setRelationships] = useState<TeacherStudentRelationship[]>([]);
  const [guruNgajiRecords, setGuruNgajiRecords] = useState<GuruNgajiAdminRecord[]>([]);
  const [storageSource, setStorageSource] = useState<'firestore' | 'local_store'>('local_store');
  const [firestoreDiagnostic, setFirestoreDiagnostic] =
    useState<FirebaseAdminDiagnostic>('MISSING_ENV');
  const [firestoreRuntimeError, setFirestoreRuntimeError] = useState<string | null>(null);
  const [firestoreConfigSummary, setFirestoreConfigSummary] =
    useState<FirebaseAdminConfigSummary | null>(null);
  const [summary, setSummary] = useState<AdminUserSummary>({
    total: 0,
    kepala_sekolah: 0,
    guru_admin: 0,
    siswa: 0,
  });
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | IqroUserRole>('all');
  const [genderFilter, setGenderFilter] = useState<GenderFilter>('all');
  const [expandedUserId, setExpandedUserId] = useState<string | null>(null);
  const [detailUser, setDetailUser] = useState<AccountUser | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Backup state
  const [lastBackup, setLastBackup] = useState<BackupSummary | null>(() => loadLastBackupSummary());
  const [backingUpJson, setBackingUpJson] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [backupNotice, setBackupNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Create / Edit User Modal state
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<AccountUser | null>(null);
  const [formUsername, setFormUsername] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formDisplayName, setFormDisplayName] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formRole, setFormRole] = useState<IqroUserRole>('siswa');
  const [formStatus, setFormStatus] = useState<IqroUserStatus>('active');
  const [savingModal, setSavingModal] = useState(false);

  // Teacher-Student Linking state
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [linkingRel, setLinkingRel] = useState(false);

  const recomputeSummary = useCallback((list: AccountUser[]): AdminUserSummary => {
    return {
      total: list.length,
      kepala_sekolah: list.filter((u) => u.role === 'kepala_sekolah').length,
      guru_admin: list.filter((u) => u.role === 'guru_admin').length,
      siswa: list.filter((u) => u.role === 'siswa').length,
    };
  }, []);

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    setErrorMsg(null);
    try {
      const [data, gnData] = await Promise.all([
        fetchAdminDevUsers(),
        fetchAdminDevGuruNgajiRecords().catch(() => ({
          records: [] as GuruNgajiAdminRecord[],
          firestoreRuntimeError: null as string | null,
        })),
      ]);
      setUsers(data.users);
      setSummary(data.summary);
      setRelationships(Array.isArray(data.relationships) ? data.relationships : []);
      setGuruNgajiRecords(Array.isArray(gnData.records) ? gnData.records : []);
      if (data.storageSource) setStorageSource(data.storageSource);
      if (data.firestoreDiagnostic) setFirestoreDiagnostic(data.firestoreDiagnostic);
      setFirestoreRuntimeError(data.firestoreRuntimeError ?? gnData.firestoreRuntimeError ?? null);
      if (data.firestoreConfigSummary) setFirestoreConfigSummary(data.firestoreConfigSummary);
    } catch (err) {
      if (err instanceof AccountApiError && err.status === 401) {
        logoutAdminDev();
        navigate('/iqro-sign-in', { replace: true });
        return;
      }
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load user database.');
    } finally {
      setLoadingUsers(false);
    }
  }, [logoutAdminDev, navigate]);

  useEffect(() => {
    let cancelled = false;
    const verify = async () => {
      const ok = isAdminDevAuthenticated || (await refreshAdminDevSession());
      if (cancelled) return;
      if (!ok) {
        navigate('/iqro-sign-in', { replace: true });
        return;
      }
      setCheckingSession(false);
      await loadUsers();
    };
    void verify();
    return () => {
      cancelled = true;
    };
  }, [isAdminDevAuthenticated, loadUsers, navigate, refreshAdminDevSession]);

  const handleBackupJson = async () => {
    triggerHaptic('tap');
    setBackingUpJson(true);
    setBackupNotice(null);
    try {
      const result = await exportFirestoreBackup();
      setLastBackup(result);
      triggerHaptic('success');
      const totalDocs = Object.values(result.counts).reduce((acc, n) => acc + (n || 0), 0);
      setBackupNotice({
        type: 'success',
        message: `Backup JSON berhasil diunduh: ${result.fileName} (${totalDocs} dokumen).`,
      });
    } catch (err) {
      if (err instanceof AccountApiError && err.status === 401) {
        logoutAdminDev();
        navigate('/iqro-sign-in', { replace: true });
        return;
      }
      setBackupNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal membuat backup JSON.',
      });
    } finally {
      setBackingUpJson(false);
    }
  };

  const handleExportCsv = () => {
    triggerHaptic('tap');
    setExportingCsv(true);
    setBackupNotice(null);
    try {
      const result = exportUsersSummaryCsv(filteredUsers);
      triggerHaptic('success');
      setBackupNotice({
        type: 'success',
        message: `Ringkasan CSV berhasil diunduh: ${result.fileName} (${filteredUsers.length} pengguna).`,
      });
    } catch (err) {
      setBackupNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal mengekspor CSV.',
      });
    } finally {
      setExportingCsv(false);
    }
  };

  const openCreateModal = () => {
    triggerHaptic('tap');
    setEditingUser(null);
    setFormUsername('');
    setFormEmail('');
    setFormDisplayName('');
    setFormPassword('');
    setFormRole('siswa');
    setFormStatus('active');
    setErrorMsg(null);
    setShowUserModal(true);
  };

  const openEditModal = (u: AccountUser) => {
    triggerHaptic('tap');
    setEditingUser(u);
    setFormUsername(u.username);
    setFormEmail(u.email);
    setFormDisplayName(u.displayName || '');
    setFormPassword('');
    setFormRole(u.role);
    setFormStatus(u.status || 'active');
    setErrorMsg(null);
    setShowUserModal(true);
  };

  const handleSaveUserModal = async (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic('tap');
    setSavingModal(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      if (editingUser) {
        const updated = await updateAdminDevUser(editingUser.id, {
          username: formUsername.trim(),
          email: formEmail.trim(),
          displayName: formDisplayName.trim(),
          role: formRole,
          status: formStatus,
          ...(formPassword ? { password: formPassword } : {}),
        });
        setUsers((prev) => {
          const next = prev.map((u) => (u.id === updated.id ? { ...u, ...updated } : u));
          setSummary(recomputeSummary(next));
          return next;
        });
        setSuccessMsg(
          t('adminDevUpdatedMsg' as TranslationKeys).replace('{{username}}', updated.username)
        );
      } else {
        const created = await createAdminDevUser({
          username: formUsername.trim(),
          email: formEmail.trim(),
          displayName: formDisplayName.trim(),
          password: formPassword,
          role: formRole,
          status: formStatus,
        });
        setUsers((prev) => {
          const next = [created, ...prev];
          setSummary(recomputeSummary(next));
          return next;
        });
        setSuccessMsg(
          t('adminDevCreatedMsg' as TranslationKeys).replace('{{username}}', created.username)
        );
      }
      triggerHaptic('success');
      setShowUserModal(false);
    } catch (err) {
      if (err instanceof AccountApiError && err.status === 401) {
        logoutAdminDev();
        navigate('/iqro-sign-in', { replace: true });
        return;
      }
      setErrorMsg(err instanceof Error ? err.message : 'Operation failed.');
    } finally {
      setSavingModal(false);
    }
  };

  const handleDeleteUser = async (targetUser: AccountUser) => {
    triggerHaptic('tap');
    setUpdatingUserId(targetUser.id);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await deleteAdminDevUser(targetUser.id);
      setUsers((prev) => {
        const next = prev.filter((u) => u.id !== targetUser.id);
        setSummary(recomputeSummary(next));
        return next;
      });
      setRelationships((prev) =>
        prev.filter((r) => r.teacherId !== targetUser.id && r.studentId !== targetUser.id)
      );
      if (expandedUserId === targetUser.id) setExpandedUserId(null);
      if (detailUser?.id === targetUser.id) setDetailUser(null);
      triggerHaptic('success');
      setSuccessMsg(
        t('adminDevDeletedMsg' as TranslationKeys).replace('{{username}}', targetUser.username)
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete user.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleRoleChange = async (targetUser: AccountUser, nextRole: IqroUserRole) => {
    if (targetUser.role === nextRole) return;
    triggerHaptic('tap');
    setUpdatingUserId(targetUser.id);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const updated = await updateAdminDevUserRole(targetUser.id, nextRole);
      setUsers((prev) => {
        const nextList = prev.map((u) => (u.id === updated.id ? { ...u, ...updated } : u));
        setSummary(recomputeSummary(nextList));
        return nextList;
      });
      triggerHaptic('success');
      setSuccessMsg(
        t('adminDevRoleSaved' as TranslationKeys).replace('{{username}}', updated.username)
      );
    } catch (err) {
      if (err instanceof AccountApiError && err.status === 401) {
        logoutAdminDev();
        navigate('/iqro-sign-in', { replace: true });
        return;
      }
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update role.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleLinkRelationship = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacherId || !selectedStudentId) return;
    triggerHaptic('tap');
    setLinkingRel(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const rel = await createAdminDevRelationship(selectedTeacherId, selectedStudentId);
      setRelationships((prev) => [rel, ...prev.filter((r) => r.id !== rel.id)]);
      setSelectedStudentId('');
      triggerHaptic('success');
      setSuccessMsg(t('adminDevRelCreatedMsg' as TranslationKeys));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to link teacher and student.');
    } finally {
      setLinkingRel(false);
    }
  };

  const handleRemoveRelationship = async (relId: string) => {
    triggerHaptic('tap');
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await deleteAdminDevRelationship(relId);
      setRelationships((prev) => prev.filter((r) => r.id !== relId));
      triggerHaptic('success');
      setSuccessMsg(t('adminDevRelRemovedMsg' as TranslationKeys));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to remove relationship.');
    }
  };

  const handleLogout = () => {
    triggerHaptic('tap');
    logoutAdminDev();
    navigate('/iqro-sign-in', { replace: true });
  };

  const teachersList = useMemo(
    () => users.filter((u) => u.role === 'guru_admin' || u.role === 'kepala_sekolah'),
    [users]
  );

  const studentsList = useMemo(() => users.filter((u) => u.role === 'siswa'), [users]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (genderFilter !== 'all' && normalizeGenderKey(u.gender) !== genderFilter) return false;
      if (!q) return true;
      return (
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.displayName || '').toLowerCase().includes(q) ||
        (u.city || '').toLowerCase().includes(q) ||
        (u.country || '').toLowerCase().includes(q)
      );
    });
  }, [users, searchQuery, roleFilter, genderFilter]);

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return iso;
    }
  };

  const getRoleBadgeStyle = (role: IqroUserRole) => {
    if (role === 'kepala_sekolah') {
      return isDark
        ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
        : 'bg-amber-50 text-amber-800 border-amber-300';
    }
    if (role === 'guru_admin') {
      return isDark
        ? 'bg-[#036666]/35 text-teal-200 border-teal-500/40'
        : 'bg-teal-50 text-[#036666] border-teal-300';
    }
    return isDark
      ? 'bg-slate-800 text-slate-300 border-slate-700'
      : 'bg-slate-100 text-slate-700 border-slate-300';
  };

  const getRoleLabel = (role: IqroUserRole) => {
    if (role === 'kepala_sekolah') return t('roleKepalaSekolahLabel' as TranslationKeys);
    if (role === 'guru_admin') return t('roleGuruAdminLabel' as TranslationKeys);
    return t('roleSiswaLabel' as TranslationKeys);
  };

  const getAccountStatusDisplay = (u: AccountUser) => {
    const raw = (u.status === 'suspended' ? 'suspended' : u.profileStatus || u.status || 'active')
      .trim()
      .toLowerCase();
    if (raw === 'suspended' || raw === 'inactive' || raw === 'nonaktif') {
      return {
        label: t('adminDevStatusSuspended' as TranslationKeys),
        className: isDark
          ? 'bg-red-500/15 text-red-300 border-red-500/30'
          : 'bg-red-50 text-red-700 border-red-200',
      };
    }
    if (raw === 'pending') {
      return {
        label: 'Pending',
        className: isDark
          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
          : 'bg-amber-50 text-amber-800 border-amber-200',
      };
    }
    return {
      label: t('adminDevStatusActive' as TranslationKeys),
      className: isDark
        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
        : 'bg-emerald-50 text-emerald-800 border-emerald-200',
    };
  };

  const hasTeacherDetails = (u: AccountUser) =>
    u.role === 'guru_admin' ||
    u.role === 'kepala_sekolah' ||
    Boolean(
      u.lastEducation ||
        u.hasCertificate ||
        u.certificateInstitution ||
        (u.teachingExperiences && u.teachingExperiences.length > 0) ||
        u.teachingMode ||
        (u.teachingSchedules && u.teachingSchedules.length > 0)
    );

  // Theme tokens for sharp Light & Dark contrast
  const pageBg = isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const cardBg = isDark
    ? 'bg-slate-900 border-slate-800 shadow-xl'
    : 'bg-white border-slate-200 shadow-sm';
  const subCardBg = isDark
    ? 'bg-slate-950 border-slate-800'
    : 'bg-slate-50 border-slate-200';
  const inputCls = isDark
    ? 'bg-slate-950 border-slate-700 text-white placeholder:text-slate-500'
    : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400';
  const headingCls = isDark ? 'text-white' : 'text-slate-900';
  const mutedCls = isDark ? 'text-slate-400' : 'text-slate-600';
  const subtleBtnCls = isDark
    ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
    : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800';
  const dividerCls = isDark ? 'divide-slate-800/80' : 'divide-slate-200';
  const rowHoverCls = isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50';
  const theadCls = isDark
    ? 'border-slate-800 bg-slate-950/60 text-slate-400'
    : 'border-slate-200 bg-slate-100/80 text-slate-600';

  if (checkingSession) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${pageBg}`}>
        <Loader2 className="w-8 h-8 animate-spin text-[#036666]" />
      </div>
    );
  }

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className={`min-h-screen p-4 sm:p-6 lg:p-8 ${pageBg}`}>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Bar */}
        <header
          className={`border rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 ${cardBg}`}
        >
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${
                isDark
                  ? 'bg-[#036666]/25 border-teal-500/40 text-teal-300'
                  : 'bg-[#036666]/10 border-[#036666]/25 text-[#036666]'
              }`}
            >
              <Database className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className={`text-xl sm:text-2xl font-extrabold tracking-tight ${headingCls}`}>
                  {t('adminDevUsersTitle' as TranslationKeys)}
                </h1>
                {adminDevSession && (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-bold ${
                      isDark
                        ? 'bg-[#036666]/30 border-teal-500/40 text-teal-200'
                        : 'bg-teal-50 border-teal-300 text-[#036666]'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />@{adminDevSession.username}
                  </span>
                )}
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    storageSource === 'firestore'
                      ? isDark
                        ? 'bg-blue-500/15 border-blue-500/30 text-blue-300'
                        : 'bg-blue-50 border-blue-200 text-blue-700'
                      : isDark
                      ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                      : 'bg-amber-50 border-amber-300 text-amber-800'
                  }`}
                >
                  {t('adminDevDirectorySourceLabel' as TranslationKeys)}:{' '}
                  {storageSource === 'firestore' ? 'Cloud Firestore' : 'Local Store'}
                </span>
              </div>
              <p className={`text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed ${mutedCls}`}>
                {t('adminDevUsersSubtitle' as TranslationKeys)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Admin Screen Theme Switcher: Light / Dark / Auto */}
            <div
              role="group"
              aria-label="Pilih tema layar administrator"
              className={`inline-flex items-center p-1 rounded-xl border ${
                isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-300'
              }`}
            >
              {(
                [
                  { id: 'light', label: 'Terang', Icon: Sun },
                  { id: 'dark', label: 'Gelap', Icon: Moon },
                  { id: 'auto', label: 'Otomatis', Icon: Monitor },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = themeMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      triggerHaptic('tap');
                      setThemeMode(id);
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition min-h-[32px] ${
                      active
                        ? 'bg-[#036666] text-white shadow-sm'
                        : isDark
                        ? 'text-slate-400 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#036666] hover:bg-[#025252] text-xs font-bold text-white transition min-h-[40px]"
            >
              <Plus className="w-4 h-4" />
              <span>{t('adminDevCreateUserBtn' as TranslationKeys)}</span>
            </button>

            <button
              type="button"
              onClick={() => void loadUsers()}
              disabled={loadingUsers}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition min-h-[40px] ${subtleBtnCls}`}
            >
              <RefreshCw className={`w-4 h-4 ${loadingUsers ? 'animate-spin' : ''}`} />
              <span>{t('adminDevRefreshBtn' as TranslationKeys)}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/guru-ngaji')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition min-h-[40px] ${
                isDark
                  ? 'bg-[#036666]/25 hover:bg-[#036666]/40 border-teal-500/35 text-teal-200'
                  : 'bg-teal-50 hover:bg-teal-100 border-teal-300 text-[#036666]'
              }`}
            >
              <ArrowLeft className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
              <span>{t('guruNgajiNav' as TranslationKeys)}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition min-h-[40px] ${
                isDark
                  ? 'bg-red-500/15 hover:bg-red-500/25 border-red-500/30 text-red-300'
                  : 'bg-red-50 hover:bg-red-100 border-red-200 text-red-700'
              }`}
            >
              <LogOut className="w-4 h-4" />
              <span>{t('adminDevLogoutBtn' as TranslationKeys)}</span>
            </button>
          </div>
        </header>

        {/* Actionable warning when backend falls back to Local Store */}
        {storageSource === 'local_store' && (
          <div
            role="alert"
            className={`border rounded-2xl p-4 sm:p-5 flex items-start gap-3 ${
              isDark
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-100'
                : 'bg-amber-50 border-amber-300 text-amber-950'
            }`}
          >
            <AlertCircle
              className={`w-5 h-5 shrink-0 mt-0.5 ${isDark ? 'text-amber-400' : 'text-amber-700'}`}
            />
            <div className="min-w-0 space-y-2 text-xs sm:text-sm leading-relaxed">
              <p className={`font-bold ${isDark ? 'text-amber-300' : 'text-amber-900'}`}>
                Database Back-End masih menggunakan Local Store sementara ({firestoreDiagnostic})
              </p>
              <p className="break-words opacity-90">
                Pada Vercel, file lokal (<code>/tmp</code>) selalu direset setiap redeploy. Setelah
                variabel <strong>FIREBASE_SERVICE_ACCOUNT_JSON</strong> aktif, seluruh akun Cloud
                Firestore (<code>userRoles</code> &amp; <code>users</code>) tampil otomatis di sini.
              </p>
              {firestoreConfigSummary && (
                <div className="flex flex-wrap gap-1.5 pt-0.5 text-[11px] font-semibold">
                  <span
                    className={`px-2 py-0.5 rounded-md border ${
                      firestoreConfigSummary.serviceAccountJsonValid
                        ? isDark
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : firestoreConfigSummary.hasServiceAccountJson
                        ? isDark
                          ? 'bg-red-500/15 border-red-500/40 text-red-300'
                          : 'bg-red-50 border-red-300 text-red-800'
                        : subtleBtnCls
                    }`}
                  >
                    FIREBASE_SERVICE_ACCOUNT_JSON:{' '}
                    {firestoreConfigSummary.serviceAccountJsonValid
                      ? 'valid'
                      : firestoreConfigSummary.hasServiceAccountJson
                      ? 'invalid format'
                      : 'not set'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md border ${
                      firestoreConfigSummary.hasClientEmail
                        ? isDark
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : subtleBtnCls
                    }`}
                  >
                    FIREBASE_CLIENT_EMAIL: {firestoreConfigSummary.hasClientEmail ? 'set' : 'not set'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md border ${
                      firestoreConfigSummary.privateKeyValid
                        ? isDark
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : firestoreConfigSummary.hasPrivateKey
                        ? isDark
                          ? 'bg-red-500/15 border-red-500/40 text-red-300'
                          : 'bg-red-50 border-red-300 text-red-800'
                        : subtleBtnCls
                    }`}
                  >
                    FIREBASE_PRIVATE_KEY:{' '}
                    {firestoreConfigSummary.privateKeyValid
                      ? 'valid'
                      : firestoreConfigSummary.hasPrivateKey
                      ? 'invalid format'
                      : 'not set'}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {storageSource === 'firestore' && firestoreRuntimeError && (
          <div
            role="alert"
            className={`border rounded-2xl p-4 sm:p-5 flex items-start gap-3 ${
              isDark
                ? 'bg-red-500/10 border-red-500/40 text-red-100'
                : 'bg-red-50 border-red-300 text-red-900'
            }`}
          >
            <AlertCircle
              className={`w-5 h-5 shrink-0 mt-0.5 ${isDark ? 'text-red-400' : 'text-red-700'}`}
            />
            <div className="min-w-0 space-y-1.5 text-xs sm:text-sm leading-relaxed">
              <p className={`font-bold ${isDark ? 'text-red-300' : 'text-red-800'}`}>
                Akses Cloud Firestore gagal ({firestoreRuntimeError})
              </p>
              {firestoreConfigSummary && (
                <p className="text-[11px] font-mono break-all opacity-80">
                  Project: {firestoreConfigSummary.projectId} · Database:{' '}
                  {firestoreConfigSummary.databaseId}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Summary Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className={`border rounded-2xl p-4 flex items-center justify-between gap-3 ${cardBg}`}>
            <div>
              <p className={`text-xs ${mutedCls}`}>{t('adminDevTotalUsers' as TranslationKeys)}</p>
              <p className={`text-2xl font-extrabold mt-1 tabular-nums ${headingCls}`}>
                {summary.total}
              </p>
            </div>
            <Users className={`w-8 h-8 shrink-0 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
          </div>

          <div
            className={`border rounded-2xl p-4 flex items-center justify-between gap-3 ${
              isDark ? 'bg-slate-900 border-amber-500/30' : 'bg-white border-amber-300 shadow-sm'
            }`}
          >
            <div>
              <p
                className={`text-xs font-semibold ${isDark ? 'text-amber-300/90' : 'text-amber-800'}`}
              >
                {t('roleKepalaSekolahLabel' as TranslationKeys)}
              </p>
              <p
                className={`text-2xl font-extrabold mt-1 tabular-nums ${
                  isDark ? 'text-amber-300' : 'text-amber-700'
                }`}
              >
                {summary.kepala_sekolah}
              </p>
            </div>
            <Crown className={`w-8 h-8 shrink-0 ${isDark ? 'text-amber-400' : 'text-amber-600'}`} />
          </div>

          <div
            className={`border rounded-2xl p-4 flex items-center justify-between gap-3 ${
              isDark ? 'bg-slate-900 border-teal-500/35' : 'bg-white border-teal-300 shadow-sm'
            }`}
          >
            <div>
              <p
                className={`text-xs font-semibold ${isDark ? 'text-teal-300' : 'text-[#036666]'}`}
              >
                {t('roleGuruAdminLabel' as TranslationKeys)}
              </p>
              <p
                className={`text-2xl font-extrabold mt-1 tabular-nums ${
                  isDark ? 'text-teal-300' : 'text-[#036666]'
                }`}
              >
                {summary.guru_admin}
              </p>
            </div>
            <GraduationCap
              className={`w-8 h-8 shrink-0 ${isDark ? 'text-teal-400' : 'text-[#036666]'}`}
            />
          </div>

          <div className={`border rounded-2xl p-4 flex items-center justify-between gap-3 ${cardBg}`}>
            <div>
              <p className={`text-xs ${mutedCls}`}>{t('roleSiswaLabel' as TranslationKeys)}</p>
              <p className={`text-2xl font-extrabold mt-1 tabular-nums ${headingCls}`}>
                {summary.siswa}
              </p>
            </div>
            <Users className={`w-8 h-8 shrink-0 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
          </div>
        </section>

        {/* Backup & Ekspor Database Panel (Strictly Admin-Only) */}
        {adminDevSession && (
          <section className={`border rounded-3xl p-5 sm:p-6 space-y-4 ${cardBg}`}>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                    isDark
                      ? 'bg-[#036666]/25 border-teal-500/40 text-teal-300'
                      : 'bg-[#036666]/10 border-[#036666]/25 text-[#036666]'
                  }`}
                >
                  <HardDriveDownload className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className={`text-base sm:text-lg font-extrabold ${headingCls}`}>
                      Backup &amp; Ekspor Database
                    </h2>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wide ${
                        isDark
                          ? 'bg-[#036666]/25 border-teal-500/40 text-teal-200'
                          : 'bg-teal-50 border-teal-300 text-[#036666]'
                      }`}
                    >
                      Khusus Admin · Tanpa Blaze
                    </span>
                  </div>
                  <p className={`text-xs mt-1 leading-relaxed ${mutedCls}`}>
                    Mencadangkan koleksi <code>users</code>, <code>userRoles</code>,{' '}
                    <code>teachers</code> (+ subkoleksi <code>students</code>,{' '}
                    <code>sharedLinks</code>, <code>teachingSchedule</code>),{' '}
                    <code>teacherRatings</code>, dan <code>guruNgajiRecords</code> secara aman
                    melalui backend Admin SDK (<code>password</code>, <code>passwordHash</code>, dan{' '}
                    <code>passwordSalt</code> otomatis dihapus).
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleBackupJson()}
                  disabled={backingUpJson || exportingCsv}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#036666] hover:bg-[#025252] text-xs font-bold text-white transition min-h-[40px] disabled:opacity-50"
                >
                  {backingUpJson ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  <span>{backingUpJson ? 'Menyiapkan JSON...' : 'Backup ke JSON'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={backingUpJson || exportingCsv || filteredUsers.length === 0}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-bold transition min-h-[40px] disabled:opacity-50 ${subtleBtnCls}`}
                >
                  {exportingCsv ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <FileSpreadsheet className="w-4 h-4 text-[#036666]" />
                  )}
                  <span>Ekspor Ringkasan CSV</span>
                </button>
              </div>
            </div>

            {backupNotice && (
              <div
                role={backupNotice.type === 'error' ? 'alert' : 'status'}
                className={`flex items-center gap-2 p-3 rounded-xl border text-xs font-medium ${
                  backupNotice.type === 'error'
                    ? isDark
                      ? 'bg-red-500/15 border-red-500/30 text-red-300'
                      : 'bg-red-50 border-red-200 text-red-700'
                    : isDark
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}
              >
                {backupNotice.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                )}
                <span className="break-all">{backupNotice.message}</span>
              </div>
            )}

            <div className={`border rounded-2xl p-4 space-y-3 ${subCardBg}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className={`font-semibold ${headingCls}`}>
                  Backup terakhir:{' '}
                  <span className={mutedCls}>
                    {lastBackup
                      ? `${new Date(lastBackup.exportedAt).toLocaleString('id-ID')} (${lastBackup.fileName})`
                      : 'Belum pernah dilakukan di perangkat ini'}
                  </span>
                </span>
                {lastBackup?.source && (
                  <span
                    className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${
                      lastBackup.source === 'firestore'
                        ? isDark
                          ? 'bg-blue-500/15 border-blue-500/30 text-blue-300'
                          : 'bg-blue-50 border-blue-200 text-blue-700'
                        : isDark
                        ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                        : 'bg-amber-50 border-amber-200 text-amber-800'
                    }`}
                  >
                    Sumber: {lastBackup.source === 'firestore' ? 'Cloud Firestore' : 'Local Store'}
                  </span>
                )}
              </div>

              {lastBackup?.counts && Object.keys(lastBackup.counts).length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                  {Object.entries(lastBackup.counts).map(([key, count]) => (
                    <div
                      key={key}
                      className={`border rounded-xl px-2.5 py-2 text-center ${
                        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                      }`}
                    >
                      <p className={`text-[10px] font-mono truncate ${mutedCls}`}>
                        {COLLECTION_LABELS[key] || key}
                      </p>
                      <p className={`text-sm font-extrabold tabular-nums ${headingCls}`}>{count}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Alerts */}
        {errorMsg && (
          <div
            role="alert"
            className={`flex items-center gap-2.5 p-3.5 rounded-2xl border text-xs sm:text-sm ${
              isDark
                ? 'bg-red-500/15 border-red-500/30 text-red-300'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className={`flex items-center gap-2.5 p-3.5 rounded-2xl border text-xs sm:text-sm ${
              isDark
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Filter Bar + Expanded User Directory Table */}
        <section className={`border rounded-3xl overflow-hidden ${cardBg}`}>
          <div
            className={`p-4 sm:p-5 border-b flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
              isDark ? 'border-slate-800' : 'border-slate-200'
            }`}
          >
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search
                  size={15}
                  className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 pointer-events-none ${mutedCls}`}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama, username, email, kota, negara..."
                  className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#036666] ${inputCls}`}
                />
              </div>

              <select
                aria-label="Filter Gender"
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value as GenderFilter)}
                className={`px-3 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#036666] ${inputCls}`}
              >
                <option value="all">Semua Gender</option>
                <option value="male">Laki-laki</option>
                <option value="female">Perempuan</option>
                <option value="unset">Belum Diisi</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: t('adminDevTotalUsers' as TranslationKeys) },
                  { id: 'kepala_sekolah', label: t('roleKepalaSekolahLabel' as TranslationKeys) },
                  { id: 'guru_admin', label: t('roleGuruAdminLabel' as TranslationKeys) },
                  { id: 'siswa', label: t('roleSiswaLabel' as TranslationKeys) },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRoleFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    roleFilter === tab.id
                      ? 'bg-[#036666] text-white'
                      : isDark
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {loadingUsers && users.length === 0 ? (
            <div className="py-16 flex items-center justify-center">
              <Loader2 className="w-7 h-7 animate-spin text-[#036666]" />
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className={`py-16 text-center text-sm px-4 ${mutedCls}`}>
              {t('adminDevNoUsers' as TranslationKeys)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr
                    className={`border-b text-[11px] font-bold uppercase tracking-wider ${theadCls}`}
                  >
                    <th className="py-3.5 px-4 text-start">Pengguna</th>
                    <th className="py-3.5 px-4 text-start">
                      {t('adminDevColEmail' as TranslationKeys)}
                    </th>
                    <th className="py-3.5 px-4 text-start">Gender</th>
                    <th className="py-3.5 px-4 text-start">Kota / Negara</th>
                    <th className="py-3.5 px-4 text-start">
                      {t('adminDevColStatus' as TranslationKeys)}
                    </th>
                    <th className="py-3.5 px-4 text-start">
                      {t('adminDevColRole' as TranslationKeys)}
                    </th>
                    <th className="py-3.5 px-4 text-start">
                      {t('adminDevColActions' as TranslationKeys)}
                    </th>
                  </tr>
                </thead>
                <tbody className={`divide-y text-sm ${dividerCls}`}>
                  {filteredUsers.map((user) => {
                    const isUpdating = updatingUserId === user.id;
                    const statusBadge = getAccountStatusDisplay(user);
                    const hasPhoto = isSafeAvatarUrl(user.photoURL);
                    const isExpanded = expandedUserId === user.id;
                    const showTeacherInfo = hasTeacherDetails(user);
                    const locationLabel = [user.city, user.country].filter(Boolean).join(', ');
                    const initial = (user.displayName || user.username || '?')
                      .trim()
                      .charAt(0)
                      .toUpperCase();

                    return (
                      <React.Fragment key={user.id}>
                        <tr className={`${rowHoverCls} transition-colors`}>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3 min-w-[180px]">
                              <div className="relative shrink-0">
                                {hasPhoto ? (
                                  <img
                                    src={user.photoURL}
                                    alt={user.displayName || user.username}
                                    className={`w-9 h-9 rounded-full object-cover border ${
                                      isDark ? 'border-slate-700' : 'border-slate-300'
                                    }`}
                                  />
                                ) : (
                                  <div
                                    className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs border ${
                                      isDark
                                        ? 'bg-slate-800 border-slate-700 text-teal-300'
                                        : 'bg-teal-50 border-teal-200 text-[#036666]'
                                    }`}
                                  >
                                    {initial}
                                  </div>
                                )}
                                <span
                                  title={hasPhoto ? 'Foto profil terunggah' : 'Belum ada foto profil'}
                                  className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 ${
                                    isDark ? 'border-slate-900' : 'border-white'
                                  } ${hasPhoto ? 'bg-emerald-500' : 'bg-slate-400'}`}
                                />
                              </div>
                              <div className="min-w-0">
                                <div className={`font-bold truncate ${headingCls}`}>
                                  {user.displayName || user.username}
                                </div>
                                <div className={`text-xs truncate ${mutedCls}`}>
                                  @{user.username} ·{' '}
                                  {user.authProvider === 'google'
                                    ? 'Google'
                                    : user.authProvider === 'facebook'
                                      ? 'Facebook'
                                      : 'Email/User'}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <div
                              className={`font-mono text-xs truncate max-w-[220px] ${
                                isDark ? 'text-slate-200' : 'text-slate-800'
                              }`}
                            >
                              {user.email}
                            </div>
                            <div className="mt-1 flex items-center gap-1.5">
                              {user.emailVerified === true ? (
                                <span
                                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                                    isDark
                                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                      : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  }`}
                                >
                                  <CheckCircle2 className="w-3 h-3" /> Verified
                                </span>
                              ) : user.emailVerified === false ? (
                                <span
                                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                                    isDark
                                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                      : 'bg-amber-50 text-amber-800 border-amber-200'
                                  }`}
                                >
                                  Unverified
                                </span>
                              ) : (
                                <span className={`text-[10px] ${mutedCls}`}>
                                  {formatDate(user.createdAt)}
                                </span>
                              )}
                            </div>
                          </td>

                          <td className={`py-3.5 px-4 text-xs whitespace-nowrap ${headingCls}`}>
                            {formatGenderLabel(user.gender)}
                          </td>

                          <td className={`py-3.5 px-4 text-xs ${mutedCls}`}>
                            {locationLabel ? (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 shrink-0 text-[#036666]" />
                                <span className="truncate max-w-[160px]">{locationLabel}</span>
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>

                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border ${statusBadge.className}`}
                            >
                              {statusBadge.label}
                            </span>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <span
                                className={`hidden xl:inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap ${getRoleBadgeStyle(
                                  user.role
                                )}`}
                              >
                                {getRoleLabel(user.role)}
                              </span>
                              <select
                                aria-label={`${t('adminDevColRole' as TranslationKeys)} ${user.username}`}
                                value={user.role}
                                disabled={isUpdating}
                                onChange={(e) =>
                                  void handleRoleChange(user, e.target.value as IqroUserRole)
                                }
                                className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#036666] disabled:opacity-50 ${inputCls}`}
                              >
                                <option value="siswa">
                                  {t('roleSiswaLabel' as TranslationKeys)}
                                </option>
                                <option value="guru_admin">
                                  {t('roleGuruAdminLabel' as TranslationKeys)}
                                </option>
                                <option value="kepala_sekolah">
                                  {t('roleKepalaSekolahLabel' as TranslationKeys)}
                                </option>
                              </select>
                              {isUpdating && (
                                <Loader2 className="w-4 h-4 animate-spin text-[#036666] shrink-0" />
                              )}
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setExpandedUserId(isExpanded ? null : user.id)}
                                aria-label={`Toggle detail ${user.username}`}
                                title={showTeacherInfo ? 'Lihat kualifikasi guru' : 'Lihat ringkasan'}
                                className={`p-2 rounded-lg border transition ${subtleBtnCls}`}
                              >
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => setDetailUser(user)}
                                aria-label={`Detail ${user.username}`}
                                title="Buka modal biodata lengkap"
                                className={`p-2 rounded-lg border transition ${
                                  isDark
                                    ? 'bg-[#036666]/25 hover:bg-[#036666]/45 border-teal-500/35 text-teal-200'
                                    : 'bg-teal-50 hover:bg-teal-100 border-teal-200 text-[#036666]'
                                }`}
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditModal(user)}
                                disabled={isUpdating}
                                aria-label={`Edit ${user.username}`}
                                className={`p-2 rounded-lg border transition ${subtleBtnCls}`}
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteUser(user)}
                                disabled={isUpdating}
                                aria-label={`Delete ${user.username}`}
                                className={`p-2 rounded-lg border transition ${
                                  isDark
                                    ? 'bg-red-500/15 hover:bg-red-500/25 border-red-500/30 text-red-300'
                                    : 'bg-red-50 hover:bg-red-100 border-red-200 text-red-700'
                                }`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Expandable Biodata & Teacher Qualifications Row */}
                        {isExpanded && (
                          <tr className={isDark ? 'bg-slate-950/70' : 'bg-slate-50/90'}>
                            <td colSpan={7} className="px-4 sm:px-6 py-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                                <div className={`border rounded-xl p-3 space-y-1 ${cardBg}`}>
                                  <p className={`text-[10px] font-bold uppercase ${mutedCls}`}>
                                    Biodata Umum
                                  </p>
                                  <p className={headingCls}>
                                    WhatsApp: <strong>{user.whatsapp || '—'}</strong>
                                  </p>
                                  <p className={headingCls}>
                                    Gender: <strong>{formatGenderLabel(user.gender)}</strong>
                                  </p>
                                  <p className={headingCls}>
                                    Lokasi: <strong>{locationLabel || '—'}</strong>
                                  </p>
                                  <p className={mutedCls}>
                                    Bergabung: {formatDate(user.createdAt)}
                                  </p>
                                </div>

                                <div className={`border rounded-xl p-3 space-y-1 ${cardBg}`}>
                                  <p
                                    className={`text-[10px] font-bold uppercase flex items-center gap-1 ${mutedCls}`}
                                  >
                                    <Award className="w-3 h-3 text-[#036666]" />
                                    Pendidikan &amp; Sertifikat
                                  </p>
                                  <p className={headingCls}>
                                    Pendidikan: <strong>{user.lastEducation || '—'}</strong>
                                  </p>
                                  <p className={headingCls}>
                                    Sertifikat Guru:{' '}
                                    <strong>
                                      {user.hasCertificate === 'yes'
                                        ? 'Ya'
                                        : user.hasCertificate === 'no'
                                        ? 'Tidak'
                                        : '—'}
                                    </strong>
                                  </p>
                                  {user.certificateInstitution && (
                                    <p className={mutedCls}>
                                      Lembaga: {user.certificateInstitution}
                                    </p>
                                  )}
                                  <p className={headingCls}>
                                    Metode Mengajar:{' '}
                                    <strong>{formatTeachingModeLabel(user.teachingMode)}</strong>
                                  </p>
                                </div>

                                <div className={`border rounded-xl p-3 space-y-1.5 ${cardBg}`}>
                                  <p className={`text-[10px] font-bold uppercase ${mutedCls}`}>
                                    Pengalaman Mengajar ({user.teachingExperiences?.length || 0})
                                  </p>
                                  {user.teachingExperiences && user.teachingExperiences.length > 0 ? (
                                    <ul className="space-y-1 max-h-28 overflow-y-auto">
                                      {user.teachingExperiences.map((exp, idx) => (
                                        <li key={idx} className={headingCls}>
                                          <span className="font-bold text-[#036666]">
                                            {exp.placeType}
                                          </span>
                                          : {exp.institution || '—'}
                                        </li>
                                      ))}
                                    </ul>
                                  ) : (
                                    <p className={mutedCls}>Belum ada data pengalaman.</p>
                                  )}
                                </div>

                                <div className={`border rounded-xl p-3 space-y-1.5 ${cardBg}`}>
                                  <p
                                    className={`text-[10px] font-bold uppercase flex items-center gap-1 ${mutedCls}`}
                                  >
                                    <CalendarClock className="w-3 h-3 text-[#036666]" />
                                    Jadwal Mengajar ({user.teachingSchedules?.length || 0})
                                  </p>
                                  {user.teachingSchedules && user.teachingSchedules.length > 0 ? (
                                    <ul className="space-y-1 max-h-28 overflow-y-auto">
                                      {user.teachingSchedules.map((sch, idx) => (
                                        <li key={idx} className={headingCls}>
                                          <span className="font-bold">{sch.mode}</span> · {sch.day}{' '}
                                          ({sch.timeSlot})
                                        </li>
                                      ))}
                                    </ul>
                                  ) : (
                                    <p className={mutedCls}>Belum ada jadwal terdaftar.</p>
                                  )}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Teacher–Student Assignment Console */}
        <section className={`border rounded-3xl p-5 sm:p-6 space-y-4 ${cardBg}`}>
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                isDark
                  ? 'bg-[#036666]/25 border-teal-500/40 text-teal-300'
                  : 'bg-[#036666]/10 border-[#036666]/25 text-[#036666]'
              }`}
            >
              <Link2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className={`text-lg font-extrabold ${headingCls}`}>
                {t('adminDevRelTitle' as TranslationKeys)}
              </h2>
              <p className={`text-xs mt-0.5 ${mutedCls}`}>
                {t('adminDevRelSubtitle' as TranslationKeys)}
              </p>
            </div>
          </div>

          <form
            onSubmit={handleLinkRelationship}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
          >
            <div>
              <label className={`block text-xs font-semibold mb-1.5 ${mutedCls}`}>
                {t('adminDevTeacherLabel' as TranslationKeys)}
              </label>
              <select
                value={selectedTeacherId}
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                required
                className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#036666] ${inputCls}`}
              >
                <option value="">-- Select --</option>
                {teachersList.map((tUser) => (
                  <option key={tUser.id} value={tUser.id}>
                    @{tUser.username} ({tUser.email})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={`block text-xs font-semibold mb-1.5 ${mutedCls}`}>
                {t('adminDevStudentLabel' as TranslationKeys)}
              </label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                required
                className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#036666] ${inputCls}`}
              >
                <option value="">-- Select --</option>
                {studentsList.map((sUser) => (
                  <option key={sUser.id} value={sUser.id}>
                    @{sUser.username} ({sUser.email})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={linkingRel || !selectedTeacherId || !selectedStudentId}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#036666] hover:bg-[#025252] text-white text-sm font-bold min-h-[42px] disabled:opacity-50 transition"
            >
              {linkingRel && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{t('adminDevAssignTeacherBtn' as TranslationKeys)}</span>
            </button>
          </form>

          {relationships.length === 0 ? (
            <p className={`text-xs pt-2 ${mutedCls}`}>
              {t('adminDevNoRels' as TranslationKeys)}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-2">
              {relationships.map((rel) => (
                <div
                  key={rel.id}
                  className={`flex items-center justify-between gap-3 p-3 rounded-xl border text-xs ${subCardBg}`}
                >
                  <div className="min-w-0">
                    <p
                      className={`font-bold truncate ${
                        isDark ? 'text-teal-300' : 'text-[#036666]'
                      }`}
                    >
                      {t('adminDevTeacherLabel' as TranslationKeys)}: @{rel.teacherUsername}
                    </p>
                    <p className={`truncate mt-0.5 ${mutedCls}`}>
                      {t('adminDevStudentLabel' as TranslationKeys)}: @{rel.studentUsername} (
                      {rel.studentEmail})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRemoveRelationship(rel.id)}
                    aria-label="Remove relationship"
                    className={`p-2 rounded-lg border shrink-0 ${
                      isDark
                        ? 'bg-red-500/15 hover:bg-red-500/25 border-red-500/30 text-red-300'
                        : 'bg-red-50 hover:bg-red-100 border-red-200 text-red-700'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Guru Ngaji Workspace History */}
        <section className={`border rounded-3xl p-5 sm:p-6 space-y-4 ${cardBg}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <GraduationCap
                className={`w-5 h-5 shrink-0 ${isDark ? 'text-teal-400' : 'text-[#036666]'}`}
              />
              <h2 className={`text-base sm:text-lg font-extrabold ${headingCls}`}>
                Riwayat Aktivitas Guru Ngaji
              </h2>
            </div>
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full border tabular-nums ${subtleBtnCls}`}
            >
              {guruNgajiRecords.length} record
            </span>
          </div>

          {guruNgajiRecords.length === 0 ? (
            <p className={`text-xs leading-relaxed ${mutedCls}`}>
              {storageSource === 'firestore'
                ? 'Belum ada kelas Classroom, Meet, Slides, atau jadwal belajar yang tersimpan di Cloud Firestore.'
                : 'Aktifkan Cloud Firestore Admin SDK di Vercel Environment Variables agar riwayat Classroom, Meet, Slides, dan jadwal dari seluruh pengguna tampil di sini.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {guruNgajiRecords.map((rec) => (
                <div
                  key={`${rec.uid}_${rec.recordId}`}
                  className={`flex items-start justify-between gap-3 p-3.5 rounded-xl border text-xs ${subCardBg}`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full border font-bold uppercase text-[10px] ${
                          isDark
                            ? 'bg-[#036666]/30 border-teal-500/40 text-teal-200'
                            : 'bg-teal-50 border-teal-200 text-[#036666]'
                        }`}
                      >
                        {rec.kind}
                      </span>
                      <span className={`font-bold truncate ${headingCls}`}>{rec.title}</span>
                    </div>
                    {rec.subtitle && <p className={`truncate ${mutedCls}`}>{rec.subtitle}</p>}
                    <p className={`text-[11px] truncate opacity-75 ${mutedCls}`}>
                      UID: {rec.uid} · {new Date(rec.createdAtIso).toLocaleString()}
                    </p>
                  </div>
                  {rec.externalUrl && /^https:\/\//i.test(rec.externalUrl) && (
                    <a
                      href={rec.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-semibold shrink-0 ${subtleBtnCls}`}
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Buka</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Full Biodata Detail Modal */}
      {detailUser && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detail biodata ${detailUser.username}`}
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
        >
          <div
            className={`border rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl ${cardBg}`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                {isSafeAvatarUrl(detailUser.photoURL) ? (
                  <img
                    src={detailUser.photoURL}
                    alt={detailUser.displayName || detailUser.username}
                    className={`w-14 h-14 rounded-full object-cover border-2 ${
                      isDark ? 'border-teal-500/40' : 'border-[#036666]/30'
                    }`}
                  />
                ) : (
                  <div
                    className={`w-14 h-14 rounded-full flex items-center justify-center text-lg font-extrabold border-2 ${
                      isDark
                        ? 'bg-slate-800 border-teal-500/40 text-teal-300'
                        : 'bg-teal-50 border-[#036666]/30 text-[#036666]'
                    }`}
                  >
                    {(detailUser.displayName || detailUser.username || '?')
                      .trim()
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className={`text-lg font-extrabold truncate ${headingCls}`}>
                    {detailUser.displayName || detailUser.username}
                  </h2>
                  <p className={`text-xs truncate ${mutedCls}`}>
                    @{detailUser.username} · {detailUser.email}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${getRoleBadgeStyle(
                        detailUser.role
                      )}`}
                    >
                      {getRoleLabel(detailUser.role)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${
                        getAccountStatusDisplay(detailUser).className
                      }`}
                    >
                      {getAccountStatusDisplay(detailUser).label}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailUser(null)}
                aria-label="Tutup modal detail"
                className={`p-1.5 rounded-lg border ${subtleBtnCls}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className={`border rounded-2xl p-3.5 space-y-1.5 ${subCardBg}`}>
                <p className={`text-[10px] font-bold uppercase ${mutedCls}`}>Data Umum</p>
                <p className={headingCls}>
                  UID: <span className="font-mono">{detailUser.firebaseUid || detailUser.id}</span>
                </p>
                <p className={headingCls}>
                  Email Verified:{' '}
                  <strong>
                    {detailUser.emailVerified === true
                      ? 'Ya (Terverifikasi)'
                      : detailUser.emailVerified === false
                      ? 'Belum Terverifikasi'
                      : 'Tidak Diketahui'}
                  </strong>
                </p>
                <p className={headingCls}>
                  Gender: <strong>{formatGenderLabel(detailUser.gender)}</strong>
                </p>
                <p className={headingCls}>
                  Kota / Negara:{' '}
                  <strong>
                    {[detailUser.city, detailUser.country].filter(Boolean).join(', ') || '—'}
                  </strong>
                </p>
                <p className={headingCls}>
                  WhatsApp: <strong>{detailUser.whatsapp || '—'}</strong>
                </p>
              </div>

              <div className={`border rounded-2xl p-3.5 space-y-1.5 ${subCardBg}`}>
                <p className={`text-[10px] font-bold uppercase ${mutedCls}`}>
                  Kualifikasi Pengajar (Guru / Ustadz)
                </p>
                <p className={headingCls}>
                  Pendidikan Terakhir: <strong>{detailUser.lastEducation || '—'}</strong>
                </p>
                <p className={headingCls}>
                  Sertifikat Guru Ngaji:{' '}
                  <strong>
                    {detailUser.hasCertificate === 'yes'
                      ? 'Ya'
                      : detailUser.hasCertificate === 'no'
                      ? 'Tidak'
                      : '—'}
                  </strong>
                </p>
                <p className={headingCls}>
                  Lembaga Sertifikat: <strong>{detailUser.certificateInstitution || '—'}</strong>
                </p>
                <p className={headingCls}>
                  Metode Mengajar:{' '}
                  <strong>{formatTeachingModeLabel(detailUser.teachingMode)}</strong>
                </p>
              </div>
            </div>

            <div className={`border rounded-2xl p-3.5 space-y-2 text-xs ${subCardBg}`}>
              <p className={`text-[10px] font-bold uppercase ${mutedCls}`}>
                Pengalaman Mengajar ({detailUser.teachingExperiences?.length || 0})
              </p>
              {detailUser.teachingExperiences && detailUser.teachingExperiences.length > 0 ? (
                <ul className="space-y-1">
                  {detailUser.teachingExperiences.map((exp, idx) => (
                    <li key={idx} className={headingCls}>
                      {idx + 1}. <strong className="text-[#036666]">{exp.placeType}</strong> —{' '}
                      {exp.institution || '—'}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={mutedCls}>Belum ada data pengalaman mengajar.</p>
              )}
            </div>

            <div className={`border rounded-2xl p-3.5 space-y-2 text-xs ${subCardBg}`}>
              <p className={`text-[10px] font-bold uppercase ${mutedCls}`}>
                Jadwal Mengajar ({detailUser.teachingSchedules?.length || 0})
              </p>
              {detailUser.teachingSchedules && detailUser.teachingSchedules.length > 0 ? (
                <ul className="space-y-1">
                  {detailUser.teachingSchedules.map((sch, idx) => (
                    <li key={idx} className={headingCls}>
                      {idx + 1}. <strong>{sch.mode}</strong> · {sch.day} ({sch.timeSlot})
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={mutedCls}>Belum ada jadwal mengajar tersimpan.</p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDetailUser(null)}
                className="px-4 py-2 rounded-xl bg-[#036666] hover:bg-[#025252] text-xs font-bold text-white"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit User Modal */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className={`border rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h2 className={`text-lg font-extrabold ${headingCls}`}>
                {editingUser
                  ? t('adminDevEditUserTitle' as TranslationKeys)
                  : t('adminDevCreateUserTitle' as TranslationKeys)}
              </h2>
              <button
                type="button"
                onClick={() => setShowUserModal(false)}
                className={`p-1.5 rounded-lg border ${subtleBtnCls}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveUserModal} className="space-y-3.5">
              <div>
                <label className={`block text-xs font-semibold mb-1 ${mutedCls}`}>
                  {t('authUsernameLabel' as TranslationKeys)}
                </label>
                <input
                  type="text"
                  required
                  value={formUsername}
                  onChange={(e) => setFormUsername(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-sm ${inputCls}`}
                />
              </div>

              <div>
                <label className={`block text-xs font-semibold mb-1 ${mutedCls}`}>
                  {t('adminDevColEmail' as TranslationKeys)}
                </label>
                <input
                  type="email"
                  required
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-sm ${inputCls}`}
                />
              </div>

              <div>
                <label className={`block text-xs font-semibold mb-1 ${mutedCls}`}>
                  {t('adminDevDisplayNameLabel' as TranslationKeys)}
                </label>
                <input
                  type="text"
                  value={formDisplayName}
                  onChange={(e) => setFormDisplayName(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-sm ${inputCls}`}
                />
              </div>

              <div>
                <label className={`block text-xs font-semibold mb-1 ${mutedCls}`}>
                  {editingUser
                    ? t('adminDevPasswordOptionalLabel' as TranslationKeys)
                    : t('authPasswordLabel' as TranslationKeys)}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full px-3 py-2 rounded-xl border text-sm ${inputCls}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block text-xs font-semibold mb-1 ${mutedCls}`}>
                    {t('adminDevColRole' as TranslationKeys)}
                  </label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as IqroUserRole)}
                    className={`w-full px-3 py-2 rounded-xl border text-sm ${inputCls}`}
                  >
                    <option value="siswa">{t('roleSiswaLabel' as TranslationKeys)}</option>
                    <option value="guru_admin">{t('roleGuruAdminLabel' as TranslationKeys)}</option>
                    <option value="kepala_sekolah">
                      {t('roleKepalaSekolahLabel' as TranslationKeys)}
                    </option>
                  </select>
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1 ${mutedCls}`}>
                    {t('adminDevColStatus' as TranslationKeys)}
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as IqroUserStatus)}
                    className={`w-full px-3 py-2 rounded-xl border text-sm ${inputCls}`}
                  >
                    <option value="active">{t('adminDevStatusActive' as TranslationKeys)}</option>
                    <option value="suspended">
                      {t('adminDevStatusSuspended' as TranslationKeys)}
                    </option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className={`px-4 py-2 rounded-xl border text-xs font-semibold ${subtleBtnCls}`}
                >
                  {t('adminDevCancelBtn' as TranslationKeys)}
                </button>
                <button
                  type="submit"
                  disabled={savingModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#036666] hover:bg-[#025252] text-xs font-bold text-white disabled:opacity-50"
                >
                  {savingModal && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{t('adminDevSaveBtn' as TranslationKeys)}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default IqroAdminUsers;
