import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Crown,
  Database,
  Edit3,
  ExternalLink,
  GraduationCap,
  Link2,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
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
import { triggerHaptic } from '../utils/haptics';

const IqroAdminUsers: React.FC = () => {
  const navigate = useNavigate();
  const { t, isRTL } = useTranslation();
  const {
    adminDevSession,
    isAdminDevAuthenticated,
    refreshAdminDevSession,
    logoutAdminDev,
  } = useUserAccount();

  const [checkingSession, setCheckingSession] = useState(true);
  const [users, setUsers] = useState<AccountUser[]>([]);
  const [relationships, setRelationships] = useState<TeacherStudentRelationship[]>([]);
  const [guruNgajiRecords, setGuruNgajiRecords] = useState<GuruNgajiAdminRecord[]>([]);
  const [storageSource, setStorageSource] = useState<'firestore' | 'local_store'>('local_store');
  const [firestoreDiagnostic, setFirestoreDiagnostic] = useState<FirebaseAdminDiagnostic>('MISSING_ENV');
  const [firestoreRuntimeError, setFirestoreRuntimeError] = useState<string | null>(null);
  const [firestoreConfigSummary, setFirestoreConfigSummary] = useState<FirebaseAdminConfigSummary | null>(null);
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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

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
          const next = prev.map((u) => (u.id === updated.id ? updated : u));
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
        const nextList = prev.map((u) => (u.id === updated.id ? updated : u));
        setSummary(recomputeSummary(nextList));
        return nextList;
      });
      triggerHaptic('success');
      setSuccessMsg(
        t('adminDevRoleSaved' as TranslationKeys).replace(
          '{{username}}',
          updated.username
        )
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

  const studentsList = useMemo(
    () => users.filter((u) => u.role === 'siswa'),
    [users]
  );

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.displayName || '').toLowerCase().includes(q)
      );
    });
  }, [users, searchQuery, roleFilter]);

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
      return 'bg-amber-500/15 text-amber-300 border-amber-500/35';
    }
    if (role === 'guru_admin') {
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
    }
    return 'bg-slate-800 text-slate-300 border-slate-700';
  };

  const getRoleLabel = (role: IqroUserRole) => {
    if (role === 'kepala_sekolah') return t('roleKepalaSekolahLabel' as TranslationKeys);
    if (role === 'guru_admin') return t('roleGuruAdminLabel' as TranslationKeys);
    return t('roleSiswaLabel' as TranslationKeys);
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8"
    >
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Bar */}
        <header className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-xl">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Database className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  {t('adminDevUsersTitle' as TranslationKeys)}
                </h1>
                {adminDevSession && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
                    <ShieldCheck className="w-3.5 h-3.5" />@{adminDevSession.username}
                  </span>
                )}
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    storageSource === 'firestore'
                      ? 'bg-blue-500/15 border-blue-500/30 text-blue-300'
                      : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                  }`}
                >
                  {t('adminDevDirectorySourceLabel' as TranslationKeys)}:{' '}
                  {storageSource === 'firestore' ? 'Cloud Firestore' : 'Local Store'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
                {t('adminDevUsersSubtitle' as TranslationKeys)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition min-h-[40px]"
            >
              <Plus className="w-4 h-4" />
              <span>{t('adminDevCreateUserBtn' as TranslationKeys)}</span>
            </button>

            <button
              type="button"
              onClick={() => void loadUsers()}
              disabled={loadingUsers}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition min-h-[40px]"
            >
              <RefreshCw
                className={`w-4 h-4 ${loadingUsers ? 'animate-spin' : ''}`}
              />
              <span>{t('adminDevRefreshBtn' as TranslationKeys)}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/guru-ngaji')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-xs font-semibold text-emerald-300 transition min-h-[40px]"
            >
              <ArrowLeft className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
              <span>{t('guruNgajiNav' as TranslationKeys)}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-xs font-semibold text-red-300 transition min-h-[40px]"
            >
              <LogOut className="w-4 h-4" />
              <span>{t('adminDevLogoutBtn' as TranslationKeys)}</span>
            </button>
          </div>
        </header>

        {/* Actionable warning when backend falls back to ephemeral Local Store or Firestore returns a runtime error */}
        {storageSource === 'local_store' && (
          <div
            role="alert"
            className="bg-amber-500/10 border border-amber-500/40 rounded-2xl p-4 sm:p-5 flex items-start gap-3 text-amber-100"
          >
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="min-w-0 space-y-2 text-xs sm:text-sm leading-relaxed">
              <p className="font-bold text-amber-300">
                Database Back-End masih menggunakan Local Store sementara ({firestoreDiagnostic})
              </p>
              <p className="text-amber-100/90 break-words">
                Pada Vercel, file lokal (<code className="text-amber-200">/tmp</code>) selalu direset setiap redeploy atau instance baru. Akun yang sebelumnya dibuat saat berstatus Local Store hanya tersimpan di <code className="text-amber-200">/tmp</code> sehingga kembali 0 setelah redeploy; sedangkan akun login Google yang tercatat di Cloud Firestore (<code className="text-amber-200">userRoles</code>) akan tampil otomatis kembali setelah status berubah menjadi <strong>Cloud Firestore</strong>.
              </p>
              {firestoreConfigSummary && (
                <div className="flex flex-wrap gap-1.5 pt-0.5 text-[11px] font-semibold">
                  <span
                    className={`px-2 py-0.5 rounded-md border ${
                      firestoreConfigSummary.serviceAccountJsonValid
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : firestoreConfigSummary.hasServiceAccountJson
                        ? 'bg-red-500/15 border-red-500/40 text-red-300'
                        : 'bg-slate-800 border-slate-700 text-slate-300'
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
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                  >
                    FIREBASE_CLIENT_EMAIL: {firestoreConfigSummary.hasClientEmail ? 'set' : 'not set'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md border ${
                      firestoreConfigSummary.privateKeyValid
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : firestoreConfigSummary.hasPrivateKey
                        ? 'bg-red-500/15 border-red-500/40 text-red-300'
                        : 'bg-slate-800 border-slate-700 text-slate-300'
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
              <p className="text-amber-100/80 break-words">
                {firestoreDiagnostic === 'INVALID_KEY'
                  ? 'Solusi (INVALID_KEY): tempel seluruh isi file JSON Service Account Firebase ke satu variabel FIREBASE_SERVICE_ACCOUNT_JSON di Vercel Environment Variables (tanpa tanda kutip pembungkus tambahan, pilih Production & Preview), hapus nilai FIREBASE_PRIVATE_KEY lama yang rusak/terpotong bila ada, lalu redeploy.'
                  : firestoreDiagnostic === 'MISSING_CLIENT_EMAIL'
                  ? 'Solusi (MISSING_CLIENT_EMAIL): private key sudah valid, tetapi FIREBASE_CLIENT_EMAIL belum diisi dengan alamat email service account (...iam.gserviceaccount.com).'
                  : 'Solusi: tambahkan FIREBASE_SERVICE_ACCOUNT_JSON (atau pasangan FIREBASE_CLIENT_EMAIL & FIREBASE_PRIVATE_KEY) di Vercel Environment Variables, lalu redeploy.'}
              </p>
            </div>
          </div>
        )}

        {storageSource === 'firestore' && firestoreRuntimeError && (
          <div
            role="alert"
            className="bg-red-500/10 border border-red-500/40 rounded-2xl p-4 sm:p-5 flex items-start gap-3 text-red-100"
          >
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="min-w-0 space-y-1.5 text-xs sm:text-sm leading-relaxed">
              <p className="font-bold text-red-300">
                Kredensial Firebase Admin terbaca, tetapi akses Cloud Firestore gagal ({firestoreRuntimeError})
              </p>
              <p className="text-red-100/90 break-words">
                {firestoreRuntimeError === 'PERMISSION_DENIED'
                  ? 'Pastikan akun Service Account di IAM Google Cloud memiliki role Cloud Datastore User (roles/datastore.user) untuk membaca/menulis database.'
                  : firestoreRuntimeError === 'NOT_FOUND'
                  ? 'Database ID tidak ditemukan di project ini. Periksa FIREBASE_DATABASE_ID di Vercel Environment Variables.'
                  : firestoreRuntimeError === 'UNAUTHENTICATED'
                  ? 'Token Service Account ditolak oleh Google Auth. Buat ulang Service Account JSON di Firebase Console dan perbarui variabel di Vercel.'
                  : 'Koneksi ke Cloud Firestore mengalami timeout atau gangguan sementara. Silakan klik Muat Ulang beberapa saat lagi.'}
              </p>
              {firestoreConfigSummary && (
                <p className="text-[11px] font-mono text-red-200/80 break-all">
                  Project: {firestoreConfigSummary.projectId} · Database: {firestoreConfigSummary.databaseId}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Summary Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-400">
                {t('adminDevTotalUsers' as TranslationKeys)}
              </p>
              <p className="text-2xl font-extrabold text-white mt-1 tabular-nums">
                {summary.total}
              </p>
            </div>
            <Users className="w-8 h-8 text-slate-500 shrink-0" />
          </div>

          <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-amber-300/90 font-semibold">
                {t('roleKepalaSekolahLabel' as TranslationKeys)}
              </p>
              <p className="text-2xl font-extrabold text-amber-300 mt-1 tabular-nums">
                {summary.kepala_sekolah}
              </p>
            </div>
            <Crown className="w-8 h-8 text-amber-400 shrink-0" />
          </div>

          <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-emerald-300/90 font-semibold">
                {t('roleGuruAdminLabel' as TranslationKeys)}
              </p>
              <p className="text-2xl font-extrabold text-emerald-300 mt-1 tabular-nums">
                {summary.guru_admin}
              </p>
            </div>
            <GraduationCap className="w-8 h-8 text-emerald-400 shrink-0" />
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-400">
                {t('roleSiswaLabel' as TranslationKeys)}
              </p>
              <p className="text-2xl font-extrabold text-slate-200 mt-1 tabular-nums">
                {summary.siswa}
              </p>
            </div>
            <Users className="w-8 h-8 text-slate-500 shrink-0" />
          </div>
        </section>

        {/* Alerts */}
        {errorMsg && (
          <div
            role="alert"
            className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs sm:text-sm"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Filter Bar + User Directory Table */}
        <section className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
          <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                size={15}
                className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none`}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('adminDevSearchPlaceholder' as TranslationKeys)}
                className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500`}
              />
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
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {loadingUsers && users.length === 0 ? (
            <div className="py-16 flex items-center justify-center">
              <Loader2 className="w-7 h-7 animate-spin text-emerald-400" />
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400 px-4">
              {t('adminDevNoUsers' as TranslationKeys)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-4 text-start">
                      {t('adminDevColUsername' as TranslationKeys)}
                    </th>
                    <th className="py-3.5 px-4 text-start">
                      {t('adminDevColEmail' as TranslationKeys)}
                    </th>
                    <th className="py-3.5 px-4 text-start">
                      {t('adminDevColMethod' as TranslationKeys)}
                    </th>
                    <th className="py-3.5 px-4 text-start">
                      {t('adminDevColStatus' as TranslationKeys)}
                    </th>
                    <th className="py-3.5 px-4 text-start">
                      {t('adminDevColCreated' as TranslationKeys)}
                    </th>
                    <th className="py-3.5 px-4 text-start">
                      {t('adminDevColRole' as TranslationKeys)}
                    </th>
                    <th className="py-3.5 px-4 text-start">
                      {t('adminDevColActions' as TranslationKeys)}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-sm">
                  {filteredUsers.map((user) => {
                    const isUpdating = updatingUserId === user.id;
                    const isSuspended = user.status === 'suspended';
                    return (
                      <tr
                        key={user.id}
                        className="hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white">@{user.username}</div>
                          {user.displayName && (
                            <div className="text-xs text-slate-400">{user.displayName}</div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-slate-300 font-mono text-xs">
                          {user.email}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                              user.authProvider === 'google'
                                ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                                : 'bg-slate-800 text-slate-300 border-slate-700'
                            }`}
                          >
                            {user.authProvider === 'google' ? 'Google / Gmail' : 'Username'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border ${
                              isSuspended
                                ? 'bg-red-500/15 text-red-300 border-red-500/30'
                                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            }`}
                          >
                            {isSuspended
                              ? t('adminDevStatusSuspended' as TranslationKeys)
                              : t('adminDevStatusActive' as TranslationKeys)}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-400 whitespace-nowrap">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <span
                              className={`hidden md:inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border ${getRoleBadgeStyle(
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
                                void handleRoleChange(
                                  user,
                                  e.target.value as IqroUserRole
                                )
                              }
                              className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50"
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
                              <Loader2 className="w-4 h-4 animate-spin text-emerald-400 shrink-0" />
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(user)}
                              disabled={isUpdating}
                              aria-label={`Edit ${user.username}`}
                              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteUser(user)}
                              disabled={isUpdating}
                              aria-label={`Delete ${user.username}`}
                              className="p-2 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Teacher–Student Assignment Console */}
        <section className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Link2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white">
                {t('adminDevRelTitle' as TranslationKeys)}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {t('adminDevRelSubtitle' as TranslationKeys)}
              </p>
            </div>
          </div>

          <form onSubmit={handleLinkRelationship} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t('adminDevTeacherLabel' as TranslationKeys)}
              </label>
              <select
                value={selectedTeacherId}
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                required
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t('adminDevStudentLabel' as TranslationKeys)}
              </label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                required
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold min-h-[42px] disabled:opacity-50 transition"
            >
              {linkingRel && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{t('adminDevAssignTeacherBtn' as TranslationKeys)}</span>
            </button>
          </form>

          {relationships.length === 0 ? (
            <p className="text-xs text-slate-400 pt-2">
              {t('adminDevNoRels' as TranslationKeys)}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-2">
              {relationships.map((rel) => (
                <div
                  key={rel.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-emerald-300 truncate">
                      {t('adminDevTeacherLabel' as TranslationKeys)}: @{rel.teacherUsername}
                    </p>
                    <p className="text-slate-300 truncate mt-0.5">
                      {t('adminDevStudentLabel' as TranslationKeys)}: @{rel.studentUsername} ({rel.studentEmail})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRemoveRelationship(rel.id)}
                    aria-label="Remove relationship"
                    className="p-2 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Guru Ngaji Workspace History (from Cloud Firestore via Admin SDK) */}
        <section className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="w-5 h-5 text-emerald-400 shrink-0" />
              <h2 className="text-base sm:text-lg font-extrabold text-white">
                Riwayat Aktivitas Guru Ngaji
              </h2>
            </div>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 tabular-nums">
              {guruNgajiRecords.length} record
            </span>
          </div>

          {guruNgajiRecords.length === 0 ? (
            <p className="text-xs text-slate-400 leading-relaxed">
              {storageSource === 'firestore'
                ? 'Belum ada kelas Classroom, Meet, Slides, atau jadwal belajar yang tersimpan di Cloud Firestore.'
                : 'Aktifkan Cloud Firestore Admin SDK di Vercel Environment Variables agar riwayat Classroom, Meet, Slides, dan jadwal dari seluruh pengguna tampil di sini.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {guruNgajiRecords.map((rec) => (
                <div
                  key={`${rec.uid}_${rec.recordId}`}
                  className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold uppercase text-[10px]">
                        {rec.kind}
                      </span>
                      <span className="font-bold text-white truncate">{rec.title}</span>
                    </div>
                    {rec.subtitle && (
                      <p className="text-slate-400 truncate">{rec.subtitle}</p>
                    )}
                    <p className="text-[11px] text-slate-500 truncate">
                      UID: {rec.uid} · {new Date(rec.createdAtIso).toLocaleString()}
                    </p>
                  </div>
                  {rec.externalUrl && /^https:\/\//i.test(rec.externalUrl) && (
                    <a
                      href={rec.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 font-semibold shrink-0"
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

      {/* Create / Edit User Modal */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-white">
                {editingUser
                  ? t('adminDevEditUserTitle' as TranslationKeys)
                  : t('adminDevCreateUserTitle' as TranslationKeys)}
              </h2>
              <button
                type="button"
                onClick={() => setShowUserModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveUserModal} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {t('authUsernameLabel' as TranslationKeys)}
                </label>
                <input
                  type="text"
                  required
                  value={formUsername}
                  onChange={(e) => setFormUsername(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {t('adminDevColEmail' as TranslationKeys)}
                </label>
                <input
                  type="email"
                  required
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {t('adminDevDisplayNameLabel' as TranslationKeys)}
                </label>
                <input
                  type="text"
                  value={formDisplayName}
                  onChange={(e) => setFormDisplayName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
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
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {t('adminDevColRole' as TranslationKeys)}
                  </label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as IqroUserRole)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  >
                    <option value="siswa">{t('roleSiswaLabel' as TranslationKeys)}</option>
                    <option value="guru_admin">{t('roleGuruAdminLabel' as TranslationKeys)}</option>
                    <option value="kepala_sekolah">
                      {t('roleKepalaSekolahLabel' as TranslationKeys)}
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {t('adminDevColStatus' as TranslationKeys)}
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as IqroUserStatus)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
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
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
                >
                  {t('adminDevCancelBtn' as TranslationKeys)}
                </button>
                <button
                  type="submit"
                  disabled={savingModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white disabled:opacity-50"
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
