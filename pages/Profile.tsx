import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock,
  Crown,
  Globe,
  GraduationCap,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Save,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { useFirebase } from '../contexts/FirebaseContext';
import { useUserAccount } from '../contexts/UserAccountContext';
import { getProfileStrings } from '../i18n/profileTeacherI18n';
import TeacherDirectory from '../components/TeacherDirectory';
import {
  getInMemoryUserToken,
  syncUserProfileViaBackend,
} from '../services/accountAuthService';
import {
  compressAvatarFileToDataUrl,
  COUNTRY_OPTIONS,
  createUserProfile,
  formatUsernameHandle,
  getUserProfile,
  isTeacherRoleValue,
  MAX_TEACHING_EXPERIENCES,
  MAX_TEACHING_SCHEDULES,
  SCHEDULE_DAYS,
  SCHEDULE_TIME_SLOTS,
  ScheduleDay,
  TeachingExperienceItem,
  TeachingModeOption,
  TeachingPlaceType,
  TeachingScheduleSlot,
  updateOwnUserProfile,
  UserDirectoryProfile,
  UserGender,
} from '../services/userProfileService';

const PLACE_TYPES: readonly TeachingPlaceType[] = ['Private', 'TPA', 'School', 'University'];

const Profile: React.FC = () => {
  const { t, currentLanguage, isRTL } = useTranslation();
  const pt = getProfileStrings(currentLanguage);
  const [searchParams] = useSearchParams();
  const targetStudentUid = searchParams.get('studentUid')?.trim() || null;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { firebaseUser, effectiveRole } = useFirebase();
  const { currentAccount } = useUserAccount();

  const tr = useCallback((key: string) => t(key as TranslationKeys), [t]);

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

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [profile, setProfile] = useState<UserDirectoryProfile | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Editable owner fields (Student & Teacher)
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [gender, setGender] = useState<UserGender>('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Indonesia');
  const [whatsapp, setWhatsapp] = useState('');

  // Teacher-only extra biodata fields
  const [lastEducation, setLastEducation] = useState('');
  const [hasCertificate, setHasCertificate] = useState<'yes' | 'no' | ''>('');
  const [certificateInstitution, setCertificateInstitution] = useState('');
  const [teachingExperiences, setTeachingExperiences] = useState<TeachingExperienceItem[]>([
    { placeType: 'Private', institution: '' },
  ]);
  const [teachingMode, setTeachingMode] = useState<TeachingModeOption>('');
  const [teachingSchedules, setTeachingSchedules] = useState<TeachingScheduleSlot[]>([]);

  const hydrateForm = useCallback(
    (p: UserDirectoryProfile | null) => {
      setDisplayName(p?.displayName || authDisplayName || currentAccount?.username || '');
      setUsername(p?.username || currentAccount?.username || authDisplayName || '');
      setPhotoURL(p?.photoURL || (!isViewingAsTeacher ? authPhotoUrl : ''));
      setGender(p?.gender || '');
      setCity(p?.city || '');
      setCountry(p?.country || 'Indonesia');
      setWhatsapp(p?.whatsapp || '');
      setLastEducation(p?.lastEducation || '');
      setHasCertificate(p?.hasCertificate || '');
      setCertificateInstitution(p?.certificateInstitution || '');
      setTeachingExperiences(
        p?.teachingExperiences && p.teachingExperiences.length > 0
          ? p.teachingExperiences
          : [{ placeType: 'Private', institution: '' }]
      );
      setTeachingMode(p?.teachingMode || '');
      setTeachingSchedules(
        p?.teachingSchedules && p.teachingSchedules.length > 0 ? p.teachingSchedules : []
      );
    },
    [authDisplayName, authPhotoUrl, currentAccount?.username, isViewingAsTeacher]
  );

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
      hydrateForm(null);
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn, authUid, isViewingAsTeacher, targetStudentUid, firebaseUser, hydrateForm]);

  useEffect(() => {
    void loadProfileData();
  }, [loadProfileData]);

  const roleValue = profile?.role || effectiveAccountRole || 'siswa';
  const statusValue = profile?.status || currentAccount?.status || 'active';
  const isTeacherProfile = isTeacherRoleValue(roleValue);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type || !file.type.startsWith('image/')) {
      setErrorMsg(pt.photoInvalidType);
      return;
    }
    setUploadingPhoto(true);
    setErrorMsg(null);
    try {
      const compressed = await compressAvatarFileToDataUrl(file);
      setPhotoURL(compressed);
    } catch {
      setErrorMsg(pt.photoInvalidType);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleAddExperience = () => {
    if (teachingExperiences.length >= MAX_TEACHING_EXPERIENCES) return;
    setTeachingExperiences((prev) => [...prev, { placeType: 'Private', institution: '' }]);
  };

  const handleUpdateExperience = (
    idx: number,
    patch: Partial<TeachingExperienceItem>
  ) => {
    setTeachingExperiences((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, ...patch } : row))
    );
  };

  const handleRemoveExperience = (idx: number) => {
    setTeachingExperiences((prev) => {
      if (prev.length <= 1) return [{ placeType: 'Private', institution: '' }];
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleAddSchedule = () => {
    if (teachingSchedules.length >= MAX_TEACHING_SCHEDULES) return;
    setTeachingSchedules((prev) => [
      ...prev,
      { mode: 'Online', day: 'Monday', timeSlot: SCHEDULE_TIME_SLOTS[5] || SCHEDULE_TIME_SLOTS[0] },
    ]);
  };

  const handleUpdateSchedule = (idx: number, patch: Partial<TeachingScheduleSlot>) => {
    setTeachingSchedules((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, ...patch } : row))
    );
  };

  const handleRemoveSchedule = (idx: number) => {
    setTeachingSchedules((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUid || isViewingAsTeacher) return;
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

      const cleanDisplayName = displayName.trim() || authDisplayName || cleanUsername;
      const cleanCity = city.trim();
      const cleanCountry = country.trim() || 'Indonesia';
      const cleanWhatsapp = whatsapp.trim();
      const cleanExperiences = teachingExperiences
        .map((exp) => ({
          placeType: exp.placeType,
          institution: exp.institution.trim(),
        }))
        .filter((exp) => exp.institution.length > 0)
        .slice(0, MAX_TEACHING_EXPERIENCES);

      const teacherPatch = isTeacherProfile
        ? {
            lastEducation: lastEducation.trim(),
            hasCertificate,
            certificateInstitution:
              hasCertificate === 'yes' ? certificateInstitution.trim() : '',
            teachingExperiences: cleanExperiences,
            teachingMode,
            teachingSchedules: teachingSchedules.slice(0, MAX_TEACHING_SCHEDULES),
          }
        : {};

      let saved = false;
      let firestoreErr: unknown = null;
      const basePatch = {
        username: cleanUsername,
        displayName: cleanDisplayName,
        photoURL: photoURL || '',
        gender: gender || '',
        city: cleanCity,
        country: cleanCountry,
        whatsapp: cleanWhatsapp,
        ...teacherPatch,
      };

      const saveDirectToFirestore = async () => {
        if (!firebaseUser?.uid) return;
        if (profile) {
          await updateOwnUserProfile(firebaseUser.uid, basePatch);
        } else {
          const safeRole =
            effectiveAccountRole === 'guru_admin' ||
            (effectiveAccountRole as string) === 'guru' ||
            (effectiveAccountRole as string) === 'ustadz' ||
            (effectiveAccountRole as string) === 'ustadzah' ||
            (effectiveAccountRole as string) === 'teacher' ||
            (effectiveAccountRole as string) === 'kepala_sekolah' ||
            (effectiveAccountRole as string) === 'admin'
              ? 'guru_admin'
              : 'siswa';
          try {
            const created = await createUserProfile({
              uid: firebaseUser.uid,
              username: cleanUsername,
              email: authEmail || '',
              displayName: cleanDisplayName,
              photoURL: photoURL || '',
              gender: gender || '',
              city: cleanCity,
              country: cleanCountry,
              whatsapp: cleanWhatsapp,
              role: safeRole,
            });
            if (isTeacherProfile) {
              await updateOwnUserProfile(firebaseUser.uid, teacherPatch);
            }
            setProfile(created);
          } catch (createErr) {
            console.warn('[Profile] createUserProfile failed, retrying merge update:', createErr);
            await updateOwnUserProfile(firebaseUser.uid, basePatch);
          }
        }
      };

      if (firebaseUser?.uid) {
        try {
          await saveDirectToFirestore();
          saved = true;
        } catch (err) {
          firestoreErr = err;
          console.error('[Profile] Direct Firestore save failed:', err);
          const errCode = (err as { code?: string })?.code || '';
          if (errCode === 'permission-denied') {
            try {
              await firebaseUser.getIdToken(true);
              await saveDirectToFirestore();
              saved = true;
              firestoreErr = null;
            } catch (retryErr) {
              firestoreErr = retryErr;
              console.error('[Profile] Firestore retry after token refresh failed:', retryErr);
            }
          }
        }
      }

      if (!saved) {
        const fbToken = firebaseUser
          ? await firebaseUser.getIdToken().catch(() => null)
          : null;
        const backendToken = fbToken || getInMemoryUserToken();
        if (backendToken) {
          try {
            await syncUserProfileViaBackend(
              {
                ...basePatch,
                role: isTeacherProfile ? 'guru_admin' : 'siswa',
                firebaseIdToken: fbToken,
              },
              backendToken
            );
            saved = true;
          } catch (backendErr) {
            console.error('[Profile] Backend syncUserProfile failed:', backendErr);
            if (!firestoreErr) {
              throw backendErr;
            }
          }
        }
        if (!saved) {
          throw firestoreErr || new Error('AUTH_REQUIRED');
        }
      }

      await loadProfileData();
      setSuccessMsg(pt.saveSuccess);
    } catch (err) {
      console.error('[Profile] handleSaveProfile failed:', err);
      const fbErr = err as { code?: string; message?: string };
      const detail = fbErr?.code
        ? `${fbErr.code}${fbErr.message ? `: ${fbErr.message}` : ''}`
        : fbErr?.message || '';
      setErrorMsg(detail ? `${pt.saveError} (${detail})` : pt.saveError);
    } finally {
      setSaving(false);
    }
  };

  const getRoleLabel = (r: string) => {
    if (r === 'kepala_sekolah') return tr('roleKepalaSekolahLabel');
    if (isTeacherRoleValue(r)) return tr('roleGuruAdminLabel');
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

  const getPlaceLabel = (place: TeachingPlaceType) => {
    if (place === 'TPA') return pt.placeTPA;
    if (place === 'School') return pt.placeSchool;
    if (place === 'University') return pt.placeUniversity;
    return pt.placePrivate;
  };

  if (!isLoggedIn) {
    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="max-w-xl mx-auto py-10 px-4">
        <div className="bg-white dark:bg-dark-blue-card rounded-3xl border border-slate-200 dark:border-slate-700 p-8 text-center space-y-4 shadow-sm">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[#036666]/10 text-[#036666] dark:text-emerald-light flex items-center justify-center">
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
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#036666] text-white font-bold text-sm hover:opacity-90 transition min-h-[44px]"
          >
            <span>{tr('profileGoToLoginBtn')}</span>
          </Link>
        </div>
      </div>
    );
  }

  const badge = getStatusBadge(statusValue);
  const avatarLetter = (
    username ||
    displayName ||
    authDisplayName ||
    authEmail ||
    'U'
  )[0].toUpperCase();
  const previewPhoto = photoURL || profile?.photoURL || (!isViewingAsTeacher ? authPhotoUrl : '');

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="max-w-4xl mx-auto py-4 sm:py-6 pb-24 space-y-5">
      {/* Banner Header with Avatar Preview & Upload Trigger */}
      <div className="bg-white dark:bg-dark-blue-card rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="bg-gradient-to-br from-[#036666] to-emerald-light px-5 py-6 sm:px-7 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative shrink-0">
              {previewPhoto ? (
                <img
                  src={previewPhoto}
                  alt={displayName || authDisplayName || 'User'}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-full object-cover border-2 border-white/70 shadow-md"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-white/20 border-2 border-white/50 flex items-center justify-center text-2xl font-extrabold text-white">
                  {avatarLetter}
                </div>
              )}
              {!isViewingAsTeacher && (
                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  title={previewPhoto ? pt.changePhoto : pt.uploadPhoto}
                  className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-white text-[#036666] border border-[#036666]/20 shadow flex items-center justify-center hover:bg-slate-100 transition disabled:opacity-60"
                >
                  {uploadingPhoto ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Camera size={14} />
                  )}
                </button>
              )}
            </div>

            <div className="min-w-0 space-y-1">
              <h1 className="text-xl sm:text-2xl font-extrabold truncate">
                {isViewingAsTeacher ? tr('profileStudentReadOnlyTitle') : pt.profileTitle}
              </h1>
              <p className="text-xs sm:text-sm text-emerald-50/90 truncate">
                {formatUsernameHandle(profile?.username || username) || authEmail}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold">
                  {roleValue === 'kepala_sekolah' ? (
                    <Crown size={12} />
                  ) : isTeacherProfile ? (
                    <ShieldCheck size={12} />
                  ) : (
                    <Users size={12} />
                  )}
                  <span>{getRoleLabel(roleValue)}</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${badge.cls}`}
                >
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

      {/* Hidden File Input for Avatar Upload */}
      {!isViewingAsTeacher && (
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => void handlePhotoChange(e)}
          className="hidden"
        />
      )}

      {/* Alerts */}
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-sm"
        >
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
        <div
          role="status"
          className="flex items-start justify-between gap-3 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-sm"
        >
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
            <Loader2 size={22} className="animate-spin text-[#036666]" />
          </div>
        ) : (
          <form onSubmit={handleSaveProfile} className="space-y-6">
            {/* Photo upload button bar */}
            {!isViewingAsTeacher && (
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full overflow-hidden bg-[#036666]/10 text-[#036666] dark:text-emerald-light flex items-center justify-center font-bold shrink-0">
                    {previewPhoto ? (
                      <img
                        src={previewPhoto}
                        alt="Avatar"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      avatarLetter
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 dark:text-white">
                      {previewPhoto ? pt.changePhoto : pt.uploadPhoto}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {pt.photoHint}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#036666] hover:opacity-90 text-white text-xs font-bold transition min-h-[40px] disabled:opacity-60"
                >
                  {uploadingPhoto ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Camera size={14} />
                  )}
                  <span>{previewPhoto ? pt.changePhoto : pt.uploadPhoto}</span>
                </button>
              </div>
            )}

            {/* Base biodata fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {pt.fullName}
                </label>
                <div className="relative">
                  <UserIcon
                    size={15}
                    className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400`}
                  />
                  <input
                    type="text"
                    readOnly={isViewingAsTeacher}
                    disabled={isViewingAsTeacher}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white disabled:opacity-75`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {pt.username}
                </label>
                <div className="relative">
                  <UserIcon
                    size={15}
                    className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400`}
                  />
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
                  <Mail
                    size={15}
                    className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400`}
                  />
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
                  {pt.gender}
                </label>
                <select
                  disabled={isViewingAsTeacher}
                  value={gender === 'male' ? 'Laki-laki' : gender === 'female' ? 'Perempuan' : gender}
                  onChange={(e) => setGender(e.target.value as UserGender)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white disabled:opacity-75"
                >
                  <option value="">-</option>
                  <option value="Laki-laki">{pt.male}</option>
                  <option value="Perempuan">{pt.female}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {tr('regWhatsappLabel')}
                </label>
                <div className="relative">
                  <Phone
                    size={15}
                    className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400`}
                  />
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
                  {pt.city}
                </label>
                <div className="relative">
                  <MapPin
                    size={15}
                    className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400`}
                  />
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
                  {pt.country}
                </label>
                <div className="relative">
                  <Globe
                    size={15}
                    className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400`}
                  />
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
                  {pt.roleLabel}
                </label>
                <input
                  type="text"
                  readOnly
                  disabled
                  value={getRoleLabel(roleValue)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed"
                />
              </div>

              <div className="sm:col-span-2">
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

            {/* Teacher-only Qualifications & Schedule Section */}
            {isTeacherProfile && (
              <div className="pt-5 border-t border-slate-200 dark:border-slate-700 space-y-5">
                <div className="flex items-center gap-2">
                  <GraduationCap size={20} className="text-[#036666] dark:text-emerald-light shrink-0" />
                  <h2 className="text-base font-extrabold text-[#036666] dark:text-emerald-light">
                    {pt.teacherDetails}
                  </h2>
                </div>

                {/* 1. Latest Education */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {pt.lastEducation}
                  </label>
                  <input
                    type="text"
                    readOnly={isViewingAsTeacher}
                    disabled={isViewingAsTeacher}
                    value={lastEducation}
                    onChange={(e) => setLastEducation(e.target.value)}
                    placeholder={pt.lastEducationPlaceholder}
                    maxLength={200}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white disabled:opacity-75"
                  />
                </div>

                {/* 2. Quran Teacher Certificate */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {pt.hasCertificate}
                    </label>
                    <select
                      disabled={isViewingAsTeacher}
                      value={hasCertificate}
                      onChange={(e) => setHasCertificate(e.target.value as 'yes' | 'no' | '')}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white disabled:opacity-75"
                    >
                      <option value="">-</option>
                      <option value="yes">{pt.yes}</option>
                      <option value="no">{pt.no}</option>
                    </select>
                  </div>

                  {hasCertificate === 'yes' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {pt.certificateInstitution}
                      </label>
                      <input
                        type="text"
                        readOnly={isViewingAsTeacher}
                        disabled={isViewingAsTeacher}
                        value={certificateInstitution}
                        onChange={(e) => setCertificateInstitution(e.target.value)}
                        placeholder={pt.certificateInstitutionPlaceholder}
                        maxLength={200}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white disabled:opacity-75"
                      />
                    </div>
                  )}
                </div>

                {/* 3. Teaching Experience (Dynamic, max 20 rows) */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {pt.teachingExperience}{' '}
                      <span className="font-normal text-slate-400">
                        ({teachingExperiences.length}/{MAX_TEACHING_EXPERIENCES} · {pt.maxExperienceNote})
                      </span>
                    </label>
                    {!isViewingAsTeacher && teachingExperiences.length < MAX_TEACHING_EXPERIENCES && (
                      <button
                        type="button"
                        onClick={handleAddExperience}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#036666]/10 hover:bg-[#036666]/20 text-[#036666] dark:text-emerald-light text-xs font-bold transition"
                      >
                        <Plus size={13} />
                        <span>{pt.addExperience.replace(/^\+\s*/, '')}</span>
                      </button>
                    )}
                  </div>
                  <div className="space-y-2">
                    {teachingExperiences.map((exp, idx) => (
                      <div key={idx} className="flex flex-col sm:flex-row gap-2">
                        <select
                          disabled={isViewingAsTeacher}
                          value={exp.placeType}
                          onChange={(e) =>
                            handleUpdateExperience(idx, {
                              placeType: e.target.value as TeachingPlaceType,
                            })
                          }
                          className="sm:w-44 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white disabled:opacity-75"
                        >
                          {PLACE_TYPES.map((place) => (
                            <option key={place} value={place}>
                              {getPlaceLabel(place)}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          readOnly={isViewingAsTeacher}
                          disabled={isViewingAsTeacher}
                          value={exp.institution}
                          onChange={(e) =>
                            handleUpdateExperience(idx, { institution: e.target.value })
                          }
                          placeholder={pt.experienceInstitutionPlaceholder}
                          maxLength={160}
                          className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white disabled:opacity-75"
                        />
                        {!isViewingAsTeacher && teachingExperiences.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveExperience(idx)}
                            aria-label={pt.remove}
                            className="inline-flex items-center justify-center px-3 py-2.5 rounded-xl border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 text-xs font-semibold transition shrink-0"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. Willing to Teach (online / offline / both) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {pt.willingToTeach}
                  </label>
                  <select
                    disabled={isViewingAsTeacher}
                    value={teachingMode}
                    onChange={(e) => setTeachingMode(e.target.value as TeachingModeOption)}
                    className="w-full sm:w-80 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white disabled:opacity-75"
                  >
                    <option value="">-</option>
                    <option value="online">{pt.modeOnline}</option>
                    <option value="offline">{pt.modeOffline}</option>
                    <option value="both">{pt.modeBoth}</option>
                  </select>
                </div>

                {/* 5. Teaching Schedule Dropdown Rows */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {pt.teachingSchedule}{' '}
                      <span className="font-normal text-slate-400">
                        ({teachingSchedules.length}/{MAX_TEACHING_SCHEDULES})
                      </span>
                    </label>
                    {!isViewingAsTeacher && teachingSchedules.length < MAX_TEACHING_SCHEDULES && (
                      <button
                        type="button"
                        onClick={handleAddSchedule}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#036666]/10 hover:bg-[#036666]/20 text-[#036666] dark:text-emerald-light text-xs font-bold transition"
                      >
                        <Plus size={13} />
                        <span>{pt.addSchedule.replace(/^\+\s*/, '')}</span>
                      </button>
                    )}
                  </div>
                  {teachingSchedules.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                      {pt.addSchedule}
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {teachingSchedules.map((sch, idx) => (
                        <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                          <select
                            disabled={isViewingAsTeacher}
                            value={sch.mode}
                            onChange={(e) =>
                              handleUpdateSchedule(idx, {
                                mode: e.target.value as 'Online' | 'Offline',
                              })
                            }
                            className="sm:col-span-3 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white disabled:opacity-75"
                          >
                            <option value="Online">{pt.modeOnline}</option>
                            <option value="Offline">{pt.modeOffline}</option>
                          </select>
                          <select
                            disabled={isViewingAsTeacher}
                            value={sch.day}
                            onChange={(e) =>
                              handleUpdateSchedule(idx, {
                                day: e.target.value as ScheduleDay,
                              })
                            }
                            className="sm:col-span-4 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white disabled:opacity-75"
                          >
                            {SCHEDULE_DAYS.map((day) => (
                              <option key={day} value={day}>
                                {pt.days[day]}
                              </option>
                            ))}
                          </select>
                          <select
                            disabled={isViewingAsTeacher}
                            value={sch.timeSlot}
                            onChange={(e) =>
                              handleUpdateSchedule(idx, { timeSlot: e.target.value })
                            }
                            className="sm:col-span-4 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white disabled:opacity-75"
                          >
                            {SCHEDULE_TIME_SLOTS.map((slot) => (
                              <option key={slot} value={slot}>
                                {slot}
                              </option>
                            ))}
                          </select>
                          {!isViewingAsTeacher && (
                            <button
                              type="button"
                              onClick={() => handleRemoveSchedule(idx)}
                              aria-label={pt.remove}
                              className="sm:col-span-1 inline-flex items-center justify-center px-3 py-2.5 rounded-xl border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Save Changes Button (always shown for profile owner, including backend-auth teachers) */}
            {!isViewingAsTeacher && (
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#036666] hover:opacity-90 text-white text-sm font-bold shadow-sm transition min-h-[44px] disabled:opacity-60"
                >
                  {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  <span>{saving ? pt.saving : pt.saveChanges}</span>
                </button>
              </div>
            )}
          </form>
        )}
      </section>

      {/* Student Only: Teacher Directory with Female Photo Protection, Gender Match & Ratings */}
      {!isViewingAsTeacher && !isTeacherProfile && (
        <section className="bg-white dark:bg-dark-blue-card rounded-3xl border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-sm">
          <TeacherDirectory
            currentUserUid={firebaseUser?.uid || authUid}
            currentUserName={displayName || authDisplayName}
            currentUserEmail={profile?.email || authEmail}
            currentUserUsername={username || currentAccount?.username || ''}
            currentUserGender={gender || profile?.gender || ''}
            isStudent={true}
            canInteractFirestore={Boolean(firebaseUser?.uid)}
          />
        </section>
      )}
    </div>
  );
};

export default Profile;
