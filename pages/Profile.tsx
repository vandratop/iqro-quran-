import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Crown,
  Globe,
  GraduationCap,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldAlert,
  ShieldCheck,
  User as UserIcon,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { useFirebase } from '../contexts/FirebaseContext';
import { useUserAccount } from '../contexts/UserAccountContext';
import {
  cancelPendingStudentRequest,
  COUNTRY_OPTIONS,
  createUserProfile,
  formatUsernameHandle,
  getUserProfile,
  isTeacherRoleValue,
  listActiveTeachers,
  listStudentTeacherRelations,
  requestTeacherGuidance,
  TeacherStudentRelation,
  updateOwnUserProfile,
  UserDirectoryProfile,
  UserGender,
} from '../services/userProfileService';

const Profile: React.FC = () => {
  const { t, isRTL } = useTranslation();
  const [searchParams] = useSearchParams();
  const targetStudentUid = searchParams.get('studentUid')?.trim() || null;

  const { firebaseUser, effectiveRole } = useFirebase();
  const { currentAccount } = useUserAccount();

  const tr = useCallback(
    (key: string) => t(key as TranslationKeys),
    [t]
  );

  const authUid = firebaseUser?.uid || currentAccount?.firebaseUid || currentAccount?.id || null;
  const authEmail = firebaseUser?.email || currentAccount?.email || '';
  const authDisplayName =
    firebaseUser?.displayName || currentAccount?.displayName || currentAccount?.username || '';
  const authPhotoUrl = firebaseUser?.photoURL || '';
  const isLoggedIn = Boolean(firebaseUser || currentAccount);

  const effectiveAccountRole =
    currentAccount?.role && currentAccount.role !== 'siswa'
      ? currentAccount.role
      : effectiveRole;
  const isViewingAsTeacher = Boolean(targetStudentUid && targetStudentUid !== authUid);
  const canViewTeacherFeatures = isTeacherRoleValue(effectiveAccountRole);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<UserDirectoryProfile | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Editable owner fields
  const [username, setUsername] = useState('');
  const [gender, setGender] = useState<UserGender>('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Indonesia');
  const [whatsapp, setWhatsapp] = useState('');

  // Student teacher picker state
  const [teachers, setTeachers] = useState<UserDirectoryProfile[]>([]);
  const [relations, setRelations] = useState<TeacherStudentRelation[]>([]);
  const [teachersLoading, setTeachersLoading] = useState(false);
  const [requestingTeacherUid, setRequestingTeacherUid] = useState<string | null>(null);

  const relationByTeacher = useMemo(() => {
    const map = new Map<string, TeacherStudentRelation>();
    relations.forEach((rel) => map.set(rel.teacherUid, rel));
    return map;
  }, [relations]);

  const hydrateForm = (p: UserDirectoryProfile | null) => {
    setUsername(p?.username || currentAccount?.username || authDisplayName || '');
    setGender(p?.gender || '');
    setCity(p?.city || '');
    setCountry(p?.country || 'Indonesia');
    setWhatsapp(p?.whatsapp || '');
  };

  const loadProfileData = useCallback(async () => {
    if (!isLoggedIn || !authUid) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const uidToFetch = isViewingAsTeacher && targetStudentUid ? targetStudentUid : authUid;
      if (firebaseUser) {
        const fetched = await getUserProfile(uidToFetch);
        setProfile(fetched);
        hydrateForm(fetched);
      } else {
        setProfile(null);
        hydrateForm(null);
      }
    } catch {
      setErrorMsg(tr('profileSaveError'));
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn, authUid, isViewingAsTeacher, targetStudentUid, firebaseUser, tr]);

  const loadTeachersAndRelations = useCallback(async () => {
    if (!firebaseUser?.uid || isViewingAsTeacher || canViewTeacherFeatures) return;
    setTeachersLoading(true);
    try {
      const [teacherList, relList] = await Promise.all([
        listActiveTeachers().catch(() => []),
        listStudentTeacherRelations(firebaseUser.uid).catch(() => []),
      ]);
      setTeachers(teacherList.filter((tc) => tc.uid !== firebaseUser.uid));
      setRelations(relList);
    } finally {
      setTeachersLoading(false);
    }
  }, [firebaseUser?.uid, isViewingAsTeacher, canViewTeacherFeatures]);

  useEffect(() => {
    void loadProfileData();
  }, [loadProfileData]);

  useEffect(() => {
    void loadTeachersAndRelations();
  }, [loadTeachersAndRelations]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser?.uid || isViewingAsTeacher) return;
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const cleanUsername = username.trim().replace(/^@+/, '');
      if (cleanUsername.length < 3) {
        setErrorMsg(tr('authErrInvalidUsername'));
        setSaving(false);
        return;
      }

      if (profile) {
        await updateOwnUserProfile(firebaseUser.uid, {
          username: cleanUsername,
          displayName: authDisplayName || cleanUsername,
          photoURL: authPhotoUrl,
          gender,
          city: city.trim(),
          country: country.trim() || 'Indonesia',
          whatsapp: whatsapp.trim(),
        });
      } else {
        const created = await createUserProfile({
          uid: firebaseUser.uid,
          username: cleanUsername,
          email: authEmail,
          displayName: authDisplayName || cleanUsername,
          photoURL: authPhotoUrl,
          gender,
          city: city.trim(),
          country: country.trim() || 'Indonesia',
          whatsapp: whatsapp.trim(),
          role: 'siswa',
        });
        setProfile(created);
      }

      await loadProfileData();
      setSuccessMsg(tr('profileSaveSuccess'));
    } catch {
      setErrorMsg(tr('profileSaveError'));
    } finally {
      setSaving(false);
    }
  };

  const handleRequestGuidance = async (teacherUid: string) => {
    if (!firebaseUser?.uid) return;
    setRequestingTeacherUid(teacherUid);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await requestTeacherGuidance({
        studentUid: firebaseUser.uid,
        studentName: profile?.displayName || authDisplayName || authEmail || 'Santri',
        studentEmail: profile?.email || authEmail,
        studentUsername: profile?.username || currentAccount?.username || '',
        teacherUid,
      });
      setSuccessMsg(tr('profileRequestSentSuccess'));
      await loadTeachersAndRelations();
    } catch {
      setErrorMsg(tr('profileRequestError'));
    } finally {
      setRequestingTeacherUid(null);
    }
  };

  const handleCancelRequest = async (teacherUid: string) => {
    if (!firebaseUser?.uid) return;
    setRequestingTeacherUid(teacherUid);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await cancelPendingStudentRequest(teacherUid, firebaseUser.uid);
      setSuccessMsg(tr('profileRequestCancelledSuccess'));
      await loadTeachersAndRelations();
    } catch {
      setErrorMsg(tr('profileRequestError'));
    } finally {
      setRequestingTeacherUid(null);
    }
  };

  const roleValue = profile?.role || effectiveAccountRole || 'siswa';
  const statusValue = profile?.status || currentAccount?.status || 'active';

  const getRoleLabel = (r: string) => {
    if (r === 'kepala_sekolah') return tr('roleKepalaSekolahLabel');
    if (r === 'guru_admin' || r === 'guru' || r === 'admin') return tr('roleGuruAdminLabel');
    return tr('roleSiswaLabel');
  };

  const getStatusBadge = (s: string) => {
    if (s === 'pending') {
      return {
        label: tr('profileStatusPending'),
        cls: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200 border-amber-300 dark:border-amber-700',
      };
    }
    if (s === 'rejected' || s === 'suspended') {
      return {
        label: s === 'rejected' ? tr('profileStatusRejected') : tr('profileStatusSuspended'),
        cls: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200 border-red-300 dark:border-red-700',
      };
    }
    return {
      label: tr('profileStatusActive'),
      cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700',
    };
  };

  if (!isLoggedIn) {
    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="max-w-xl mx-auto py-10 px-4">
        <div className="bg-white dark:bg-dark-blue-card rounded-3xl border border-slate-200 dark:border-slate-700 p-8 text-center space-y-4 shadow-sm">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-dark/10 text-emerald-dark dark:text-emerald-light flex items-center justify-center">
            <UserIcon size={28} />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            {tr('profileSignInRequiredTitle')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {tr('profileSignInRequiredDesc')}
          </p>
          <Link
            to="/login"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-dark text-white font-bold text-sm hover:bg-opacity-90 transition min-h-[44px]"
          >
            <span>{tr('profileGoToLoginBtn')}</span>
          </Link>
        </div>
      </div>
    );
  }

  const badge = getStatusBadge(statusValue);
  const avatarLetter = (
    profile?.username ||
    profile?.displayName ||
    authDisplayName ||
    authEmail ||
    'U'
  )[0].toUpperCase();

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="max-w-4xl mx-auto py-4 sm:py-6 pb-24 space-y-5">
      {/* Banner Header */}
      <div className="bg-white dark:bg-dark-blue-card rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="bg-gradient-to-br from-emerald-dark to-emerald-light px-5 py-6 sm:px-7 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            {profile?.photoURL || (!isViewingAsTeacher && authPhotoUrl) ? (
              <img
                src={profile?.photoURL || authPhotoUrl}
                alt={profile?.displayName || authDisplayName || 'User'}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-cover border-2 border-white/60 shadow-md shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center text-2xl font-extrabold text-white shrink-0">
                {avatarLetter}
              </div>
            )}
            <div className="min-w-0 space-y-1">
              <h1 className="text-xl sm:text-2xl font-extrabold truncate">
                {isViewingAsTeacher ? tr('profileStudentReadOnlyTitle') : tr('profilePageTitle')}
              </h1>
              <p className="text-xs sm:text-sm text-emerald-50/90 truncate">
                {formatUsernameHandle(profile?.username || username) || authEmail}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold">
                  {roleValue === 'kepala_sekolah' ? (
                    <Crown size={12} />
                  ) : isTeacherRoleValue(roleValue) ? (
                    <ShieldCheck size={12} />
                  ) : (
                    <Users size={12} />
                  )}
                  <span>{getRoleLabel(roleValue)}</span>
                </span>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${badge.cls}`}>
                  {statusValue === 'pending' && <Clock size={11} />}
                  <span>{badge.label}</span>
                </span>
              </div>
            </div>
          </div>

          <Link
            to="/guru-ngaji"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-bold transition min-h-[44px] shrink-0"
          >
            <ArrowLeft size={15} className={isRTL ? 'rotate-180' : ''} />
            <span>{tr('profileBackToGuruNgaji')}</span>
          </Link>
        </div>

        {isViewingAsTeacher && (
          <div className="px-5 py-3 bg-emerald-50/80 dark:bg-emerald-950/30 border-t border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
            <ShieldCheck size={16} className="shrink-0" />
            <span>{tr('profileStudentReadOnlyDesc')}</span>
          </div>
        )}
      </div>

      {/* Alerts */}
      {errorMsg && (
        <div className="flex items-start justify-between gap-3 p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-sm">
          <div className="flex items-start gap-2.5 min-w-0">
            <ShieldAlert size={18} className="shrink-0 mt-0.5" />
            <p className="break-words">{errorMsg}</p>
          </div>
          <button type="button" onClick={() => setErrorMsg(null)} className="p-1 shrink-0">
            <X size={16} />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="flex items-start justify-between gap-3 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-sm">
          <div className="flex items-start gap-2.5 min-w-0">
            <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
            <p className="break-words">{successMsg}</p>
          </div>
          <button type="button" onClick={() => setSuccessMsg(null)} className="p-1 shrink-0">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Profile Biodata Form / Read-Only View */}
      <section className="bg-white dark:bg-dark-blue-card rounded-3xl border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-sm">
        {loading ? (
          <div className="py-12 flex items-center justify-center text-slate-500">
            <Loader2 size={22} className="animate-spin text-emerald-dark" />
          </div>
        ) : (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {tr('authUsernameLabel')}
                </label>
                <div className="relative">
                  <UserIcon size={15} className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400`} />
                  <input
                    type="text"
                    readOnly={isViewingAsTeacher}
                    disabled={isViewingAsTeacher}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white disabled:opacity-75`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {tr('profileEmailReadOnly')}
                </label>
                <div className="relative">
                  <Mail size={15} className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400`} />
                  <input
                    type="email"
                    readOnly
                    disabled
                    value={profile?.email || authEmail}
                    className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {tr('regGenderLabel')}
                </label>
                <select
                  disabled={isViewingAsTeacher}
                  value={gender}
                  onChange={(e) => setGender(e.target.value as UserGender)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white disabled:opacity-75"
                >
                  <option value="">-</option>
                  <option value="Laki-laki">{tr('regGenderMale')}</option>
                  <option value="Perempuan">{tr('regGenderFemale')}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {tr('regWhatsappLabel')}
                </label>
                <div className="relative">
                  <Phone size={15} className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400`} />
                  <input
                    type="tel"
                    readOnly={isViewingAsTeacher}
                    disabled={isViewingAsTeacher}
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder={tr('regWhatsappPlaceholder')}
                    className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white disabled:opacity-75`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {tr('regCityLabel')}
                </label>
                <div className="relative">
                  <MapPin size={15} className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400`} />
                  <input
                    type="text"
                    readOnly={isViewingAsTeacher}
                    disabled={isViewingAsTeacher}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={tr('regCityPlaceholder')}
                    className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white disabled:opacity-75`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {tr('regCountryLabel')}
                </label>
                <div className="relative">
                  <Globe size={15} className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400`} />
                  <select
                    disabled={isViewingAsTeacher}
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white disabled:opacity-75`}
                  >
                    {COUNTRY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {tr('profileRoleReadOnly')}
                </label>
                <input
                  type="text"
                  readOnly
                  disabled
                  value={getRoleLabel(roleValue)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {tr('profileStatusLabel')}
                </label>
                <input
                  type="text"
                  readOnly
                  disabled
                  value={badge.label}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed"
                />
              </div>
            </div>

            {!isViewingAsTeacher && firebaseUser && (
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-sm font-bold shadow-sm transition min-h-[44px] disabled:opacity-60"
                >
                  {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                  <span>{saving ? tr('profileSavingBtn') : tr('profileSaveBtn')}</span>
                </button>
              </div>
            )}
          </form>
        )}
      </section>

      {/* Student Only: Choose Guiding Teacher (Pilih Guru Pembimbing) */}
      {!isViewingAsTeacher && !canViewTeacherFeatures && (
        <section className="bg-white dark:bg-dark-blue-card rounded-3xl border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <GraduationCap size={20} className="text-emerald-dark dark:text-emerald-light" />
              <span>{tr('profileChooseTeacherTitle')}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {tr('profileChooseTeacherDesc')}
            </p>
          </div>

          {teachersLoading ? (
            <div className="py-8 flex items-center justify-center">
              <Loader2 size={20} className="animate-spin text-emerald-dark" />
            </div>
          ) : teachers.length === 0 ? (
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 py-4 px-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-300 dark:border-slate-700">
              {tr('profileNoTeachersAvailable')}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {teachers.map((tc) => {
                const rel = relationByTeacher.get(tc.uid);
                const busy = requestingTeacherUid === tc.uid;
                return (
                  <div
                    key={tc.uid}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-emerald-dark/15 text-emerald-dark dark:text-emerald-light flex items-center justify-center font-extrabold text-sm shrink-0">
                        {(tc.username || tc.displayName || 'G')[0].toUpperCase()}
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                          {formatUsernameHandle(tc.username) || tc.displayName}
                        </p>
                        {tc.gender && (
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            {tc.gender === 'Laki-laki' ? tr('regGenderMale') : tr('regGenderFemale')}
                          </p>
                        )}
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate">
                          <MapPin size={12} className="shrink-0" />
                          <span className="truncate">
                            {[tc.city, tc.country].filter(Boolean).join(', ') || '-'}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      {rel?.status === 'active' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 text-xs font-bold">
                          <CheckCircle2 size={13} />
                          <span>{tr('profileRequestActiveBadge')}</span>
                        </span>
                      ) : rel?.status === 'pending' ? (
                        <div className="flex items-center justify-between gap-2 w-full">
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 text-xs font-bold">
                            <Clock size={13} />
                            <span>{tr('profileRequestPendingBadge')}</span>
                          </span>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleCancelRequest(tc.uid)}
                            className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline disabled:opacity-50"
                          >
                            {tr('profileCancelRequestBtn')}
                          </button>
                        </div>
                      ) : rel?.status === 'rejected' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-200 text-xs font-bold">
                          <X size={13} />
                          <span>{tr('profileRequestRejectedBadge')}</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={busy || !firebaseUser?.uid}
                          onClick={() => void handleRequestGuidance(tc.uid)}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-xs font-bold transition min-h-[40px] disabled:opacity-60"
                        >
                          {busy ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <UserPlus size={14} />
                          )}
                          <span>{tr('profileRequestGuidanceBtn')}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default Profile;
