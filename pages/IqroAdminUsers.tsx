import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Crown,
  Database,
  GraduationCap,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { useUserAccount } from '../contexts/UserAccountContext';
import {
  AccountApiError,
  AccountUser,
  AdminUserSummary,
  fetchAdminDevUsers,
  IqroUserRole,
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

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    setErrorMsg(null);
    try {
      const data = await fetchAdminDevUsers();
      setUsers(data.users);
      setSummary(data.summary);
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
        setSummary({
          total: nextList.length,
          kepala_sekolah: nextList.filter((u) => u.role === 'kepala_sekolah').length,
          guru_admin: nextList.filter((u) => u.role === 'guru_admin').length,
          siswa: nextList.filter((u) => u.role === 'siswa').length,
        });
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

  const handleLogout = () => {
    triggerHaptic('tap');
    logoutAdminDev();
    navigate('/iqro-sign-in', { replace: true });
  };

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
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
                {t('adminDevUsersSubtitle' as TranslationKeys)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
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

        {/* Filter Bar + Table */}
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
                      {t('adminDevColCreated' as TranslationKeys)}
                    </th>
                    <th className="py-3.5 px-4 text-start">
                      {t('adminDevColRole' as TranslationKeys)}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-sm">
                  {filteredUsers.map((user) => {
                    const isUpdating = updatingUserId === user.id;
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
                        <td className="py-3.5 px-4 text-xs text-slate-400 whitespace-nowrap">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <span
                              className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border ${getRoleBadgeStyle(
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
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default IqroAdminUsers;
