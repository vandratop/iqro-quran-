import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Loader2,
  Lock,
  MapPin,
  Star,
  UserPlus,
  X,
} from 'lucide-react';
import { useTranslation } from '../contexts/LanguageContext';
import { useFirebase } from '../contexts/FirebaseContext';
import { getProfileStrings } from '../i18n/profileTeacherI18n';
import {
  fetchActiveTeachersViaBackend,
  getInMemoryUserToken,
} from '../services/accountAuthService';
import {
  cancelPendingStudentRequest,
  canStudentSelectTeacher,
  canViewerSeeTeacherPhoto,
  formatUsernameHandle,
  listActiveTeachers,
  listStudentTeacherRelations,
  listTeacherRatingSummaries,
  normalizeGenderCategory,
  requestTeacherGuidance,
  sanitizePhotoUrlValue,
  sanitizeTeachingExperiences,
  sanitizeTeachingSchedules,
  submitTeacherRating,
  TeacherRatingSummary,
  TeacherStudentRelation,
  TeachingModeOption,
  UserDirectoryProfile,
  UserDirectoryRole,
  UserDirectoryStatus,
  UserGender,
} from '../services/userProfileService';

interface TeacherDirectoryProps {
  currentUserUid?: string | null;
  currentUserName?: string;
  currentUserEmail?: string;
  currentUserUsername?: string;
  currentUserGender?: string;
  isStudent?: boolean;
  canInteractFirestore?: boolean;
}

const TeacherDirectory: React.FC<TeacherDirectoryProps> = ({
  currentUserUid,
  currentUserName = '',
  currentUserEmail = '',
  currentUserUsername = '',
  currentUserGender = '',
  isStudent = true,
  canInteractFirestore = false,
}) => {
  const { currentLanguage, isRTL } = useTranslation();
  const { firebaseUser } = useFirebase();
  const pt = getProfileStrings(currentLanguage);

  const [teachers, setTeachers] = useState<UserDirectoryProfile[]>([]);
  const [relations, setRelations] = useState<TeacherStudentRelation[]>([]);
  const [ratings, setRatings] = useState<Record<string, TeacherRatingSummary>>({});
  const [loading, setLoading] = useState(true);
  const [busyTeacherUid, setBusyTeacherUid] = useState<string | null>(null);
  const [ratingBusyUid, setRatingBusyUid] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null);

  const relationByTeacher = useMemo(() => {
    const map = new Map<string, TeacherStudentRelation>();
    relations.forEach((r) => map.set(r.teacherUid, r));
    return map;
  }, [relations]);

  const hasActiveTeacher = useMemo(
    () => relations.find((r) => r.status === 'active') || null,
    [relations]
  );

  const loadData = useCallback(async () => {
    const hasBackendSession = Boolean(getInMemoryUserToken() || firebaseUser);
    if (!canInteractFirestore && !hasBackendSession) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const fbToken = firebaseUser
        ? await firebaseUser.getIdToken().catch(() => null)
        : null;
      const [teacherList, backendTeachers, relList, ratingMap] = await Promise.all([
        canInteractFirestore
          ? listActiveTeachers().catch((err) => {
              console.warn('[TeacherDirectory] listActiveTeachers error:', err);
              return [];
            })
          : Promise.resolve([]),
        fetchActiveTeachersViaBackend(fbToken).catch((err) => {
          console.warn('[TeacherDirectory] backend active-teachers fallback error:', err);
          return [];
        }),
        canInteractFirestore && currentUserUid && isStudent
          ? listStudentTeacherRelations(currentUserUid).catch(() => [])
          : Promise.resolve([]),
        canInteractFirestore
          ? listTeacherRatingSummaries(currentUserUid).catch(() => ({}))
          : Promise.resolve({}),
      ]);

      const mergedByUid = new Map<string, UserDirectoryProfile>();
      for (const raw of backendTeachers) {
        const uid = String(raw.uid || '').trim();
        if (!uid) continue;
        const rawGender = String(raw.gender || '');
        const gender: UserGender =
          rawGender === 'Laki-laki' ||
          rawGender === 'Perempuan' ||
          rawGender === 'male' ||
          rawGender === 'female'
            ? rawGender
            : '';
        const rawMode = String(raw.teachingMode || '');
        const teachingMode: TeachingModeOption =
          rawMode === 'online' || rawMode === 'offline' || rawMode === 'both' ? rawMode : '';
        mergedByUid.set(uid, {
          uid,
          username: String(raw.username || ''),
          email: '',
          displayName: String(raw.displayName || raw.username || ''),
          photoURL: sanitizePhotoUrlValue(String(raw.photoURL || '')),
          gender,
          city: String(raw.city || ''),
          country: String(raw.country || ''),
          whatsapp: '',
          role: String(raw.role || 'guru_admin') as UserDirectoryRole,
          status: String(raw.status || 'active') as UserDirectoryStatus,
          lastEducation: typeof raw.lastEducation === 'string' ? raw.lastEducation : '',
          hasCertificate:
            raw.hasCertificate === 'yes' || raw.hasCertificate === 'no'
              ? raw.hasCertificate
              : '',
          certificateInstitution:
            typeof raw.certificateInstitution === 'string' ? raw.certificateInstitution : '',
          teachingExperiences: sanitizeTeachingExperiences(raw.teachingExperiences),
          teachingMode,
          teachingSchedules: sanitizeTeachingSchedules(raw.teachingSchedules),
          createdAtIso: String(raw.createdAtIso || new Date().toISOString()),
          updatedAtIso: String(raw.updatedAtIso || new Date().toISOString()),
        });
      }
      for (const tc of teacherList) {
        mergedByUid.set(tc.uid, tc);
      }
      const mergedList = Array.from(mergedByUid.values())
        .filter((tc) => tc.uid !== currentUserUid)
        .sort((a, b) => (a.displayName || a.username).localeCompare(b.displayName || b.username));

      setTeachers(mergedList);
      setRelations(relList);
      setRatings(ratingMap);
    } finally {
      setLoading(false);
    }
  }, [canInteractFirestore, currentUserUid, firebaseUser, isStudent]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSelectTeacher = async (teacher: UserDirectoryProfile) => {
    if (!currentUserUid) return;
    const check = canStudentSelectTeacher(currentUserGender, teacher.gender);
    if (!check.allowed) {
      if (check.reason === 'MISMATCH_MALE') {
        setNotice({ type: 'warn', text: pt.genderMismatchMale });
      } else if (check.reason === 'MISMATCH_FEMALE') {
        setNotice({ type: 'warn', text: pt.genderMismatchFemale });
      } else {
        setNotice({ type: 'warn', text: pt.selectGenderFirstHint });
      }
      return;
    }

    setBusyTeacherUid(teacher.uid);
    setNotice(null);
    try {
      await requestTeacherGuidance({
        studentUid: currentUserUid,
        studentName: currentUserName || currentUserUsername || currentUserEmail || 'Santri',
        studentEmail: currentUserEmail,
        studentUsername: currentUserUsername,
        teacherUid: teacher.uid,
      });
      setNotice({ type: 'ok', text: pt.requestPending });
      await loadData();
    } catch {
      setNotice({ type: 'warn', text: pt.requestError });
    } finally {
      setBusyTeacherUid(null);
    }
  };

  const handleCancelRequest = async (teacherUid: string) => {
    if (!currentUserUid) return;
    setBusyTeacherUid(teacherUid);
    setNotice(null);
    try {
      await cancelPendingStudentRequest(teacherUid, currentUserUid);
      setNotice({ type: 'ok', text: pt.requestCancelled });
      await loadData();
    } catch {
      setNotice({ type: 'warn', text: pt.requestError });
    } finally {
      setBusyTeacherUid(null);
    }
  };

  const handleRateTeacher = async (teacherUid: string, stars: number) => {
    if (!currentUserUid) return;
    setRatingBusyUid(teacherUid);
    setNotice(null);
    try {
      await submitTeacherRating({
        teacherUid,
        studentUid: currentUserUid,
        stars,
      });
      setNotice({ type: 'ok', text: pt.ratingSaved });
      const updated = await listTeacherRatingSummaries(currentUserUid).catch(() => ratings);
      setRatings(updated);
    } catch {
      setNotice({ type: 'warn', text: pt.ratingError });
    } finally {
      setRatingBusyUid(null);
    }
  };

  const getModeLabel = (mode?: string) => {
    if (mode === 'online') return pt.modeOnline;
    if (mode === 'offline') return pt.modeOffline;
    if (mode === 'both') return pt.modeBoth;
    return '';
  };

  const getPlaceLabel = (placeType: string) => {
    if (placeType === 'TPA') return pt.placeTPA;
    if (placeType === 'School') return pt.placeSchool;
    if (placeType === 'University') return pt.placeUniversity;
    return pt.placePrivate;
  };

  const viewerCategory = normalizeGenderCategory(currentUserGender);

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-base sm:text-lg font-extrabold text-[#036666] dark:text-emerald-light flex items-center gap-2">
          <GraduationCap size={20} className="shrink-0" />
          <span>{pt.directoryTitle}</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          {pt.directorySubtitle}
        </p>
      </div>

      {isStudent && !viewerCategory && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
          {pt.selectGenderFirstHint}
        </div>
      )}

      {notice && (
        <div
          role={notice.type === 'ok' ? 'status' : 'alert'}
          className={`flex items-start justify-between gap-2 rounded-2xl px-4 py-3 text-xs sm:text-sm border ${
            notice.type === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
          }`}
        >
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} className="p-0.5 shrink-0">
            <X size={15} />
          </button>
        </div>
      )}

      {loading ? (
        <div className="py-10 flex items-center justify-center">
          <Loader2 size={22} className="animate-spin text-[#036666]" />
        </div>
      ) : teachers.length === 0 ? (
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          {pt.directoryEmpty}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {teachers.map((teacher) => {
            const teacherCategory = normalizeGenderCategory(teacher.gender);
            const showPhoto = canViewerSeeTeacherPhoto(currentUserGender, teacher.gender);
            const isFemaleProtected = teacherCategory === 'female' && !showPhoto;
            const rel = relationByTeacher.get(teacher.uid);
            const isActiveAssigned = rel?.status === 'active';
            const isPending = rel?.status === 'pending';
            const isRejected = rel?.status === 'rejected';
            const ratingInfo = ratings[teacher.uid] || { average: 0, count: 0, myRating: 0 };
            const genderCheck = canStudentSelectTeacher(currentUserGender, teacher.gender);
            const busy = busyTeacherUid === teacher.uid;
            const rateBusy = ratingBusyUid === teacher.uid;
            const otherActiveExists = Boolean(hasActiveTeacher && hasActiveTeacher.teacherUid !== teacher.uid);

            return (
              <div
                key={teacher.uid}
                className="bg-white dark:bg-dark-blue-card border border-slate-200 dark:border-slate-700 rounded-2xl p-4 shadow-sm flex flex-col gap-3"
              >
                {/* Header */}
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-16 h-16 rounded-full bg-[#036666]/10 border-2 border-[#036666]/30 overflow-hidden flex items-center justify-center text-[#036666] dark:text-emerald-light shrink-0">
                    {showPhoto && teacher.photoURL ? (
                      <img
                        src={teacher.photoURL}
                        alt={teacher.displayName || teacher.username || 'Teacher'}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : isFemaleProtected ? (
                      <div className="flex flex-col items-center justify-center p-1 text-center">
                        <Lock size={16} />
                        <span className="text-[9px] font-bold leading-tight mt-0.5">
                          {pt.protectedBadgeLabel}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xl font-extrabold">
                        {(teacher.displayName || teacher.username || 'U')[0].toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                        {teacher.displayName || formatUsernameHandle(teacher.username)}
                      </h3>
                      {ratingInfo.count > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600 dark:text-amber-400 shrink-0">
                          <Star size={12} className="fill-amber-400 text-amber-400" />
                          {ratingInfo.average.toFixed(1)}
                          <span className="text-[10px] font-normal text-slate-500">
                            ({ratingInfo.count})
                          </span>
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-semibold text-[#036666] dark:text-emerald-light truncate">
                      {formatUsernameHandle(teacher.username)} ·{' '}
                      {teacherCategory === 'female' ? pt.female : teacherCategory === 'male' ? pt.male : '-'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate">
                      <MapPin size={12} className="shrink-0" />
                      <span className="truncate">
                        {[teacher.city, teacher.country].filter(Boolean).join(', ') || '-'}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Protected Photo Notice */}
                {isFemaleProtected && (
                  <p className="text-xs bg-amber-50 dark:bg-amber-900/20 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2 flex items-center gap-2">
                    <Lock size={13} className="shrink-0" />
                    <span>{pt.protectedFemalePhoto}</span>
                  </p>
                )}

                {/* Qualification Badges */}
                <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {teacher.lastEducation && (
                    <p className="flex items-start gap-1.5">
                      <GraduationCap size={13} className="shrink-0 mt-0.5 text-[#036666] dark:text-emerald-light" />
                      <span>{teacher.lastEducation}</span>
                    </p>
                  )}
                  {teacher.hasCertificate === 'yes' && (
                    <p className="flex items-start gap-1.5">
                      <Award size={13} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                      <span>
                        {pt.certifiedLabel}
                        {teacher.certificateInstitution ? ` · ${teacher.certificateInstitution}` : ''}
                      </span>
                    </p>
                  )}
                  {teacher.teachingMode && (
                    <p className="flex items-center gap-1.5">
                      <Clock size={13} className="shrink-0 text-[#036666] dark:text-emerald-light" />
                      <span>{getModeLabel(teacher.teachingMode)}</span>
                    </p>
                  )}
                  {teacher.teachingExperiences &&
                    teacher.teachingExperiences.some((e) => e.institution.trim()) && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {teacher.teachingExperiences
                          .filter((e) => e.institution.trim())
                          .slice(0, 3)
                          .map((exp, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-200"
                            >
                              {getPlaceLabel(exp.placeType)}: {exp.institution}
                            </span>
                          ))}
                      </div>
                    )}
                  {teacher.teachingSchedules && teacher.teachingSchedules.length > 0 && (
                    <div className="flex items-start gap-1.5 pt-0.5">
                      <Calendar size={13} className="shrink-0 mt-0.5 text-[#036666] dark:text-emerald-light" />
                      <div className="flex flex-wrap gap-1">
                        {teacher.teachingSchedules.slice(0, 3).map((sch, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-[#036666]/10 text-[#036666] dark:text-emerald-light text-[10px] font-semibold"
                          >
                            {sch.mode === 'Offline' ? pt.modeOffline : pt.modeOnline} ·{' '}
                            {pt.days[sch.day] || sch.day} · {sch.timeSlot}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions (Student selection + Rating) */}
                {isStudent && (
                  <div className="pt-2 mt-auto border-t border-slate-100 dark:border-slate-700/60 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      {isActiveAssigned ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 text-xs font-bold">
                          <CheckCircle2 size={13} />
                          <span>{pt.selectedTeacher}</span>
                        </span>
                      ) : isPending ? (
                        <div className="flex items-center justify-between gap-2 w-full">
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 text-xs font-bold">
                            <Clock size={13} />
                            <span>{pt.requestPending}</span>
                          </span>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleCancelRequest(teacher.uid)}
                            className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline disabled:opacity-50"
                          >
                            {pt.cancelRequest}
                          </button>
                        </div>
                      ) : isRejected ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-200 text-xs font-bold">
                          <X size={13} />
                          <span>Rejected</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={busy || !currentUserUid || otherActiveExists || !genderCheck.allowed}
                          onClick={() => void handleSelectTeacher(teacher)}
                          title={
                            !genderCheck.allowed
                              ? genderCheck.reason === 'MISMATCH_MALE'
                                ? pt.genderMismatchMale
                                : genderCheck.reason === 'MISMATCH_FEMALE'
                                ? pt.genderMismatchFemale
                                : pt.selectGenderFirstHint
                              : undefined
                          }
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#036666] hover:opacity-90 text-white text-xs font-bold transition min-h-[40px] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {busy ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />}
                          <span>{pt.selectTeacher}</span>
                        </button>
                      )}
                    </div>

                    {/* Interactive 1–5 Star Rating for active assigned teacher */}
                    {isActiveAssigned && (
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          {pt.rateTeacher}:
                        </span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              disabled={rateBusy}
                              onClick={() => void handleRateTeacher(teacher.uid, star)}
                              aria-label={`${star} star`}
                              className="p-0.5 transition hover:scale-110 disabled:opacity-50"
                            >
                              <Star
                                size={18}
                                className={
                                  ratingInfo.myRating >= star
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-slate-300 dark:text-slate-600'
                                }
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Helpful gender mismatch hint */}
                    {!isActiveAssigned && !isPending && !genderCheck.allowed && viewerCategory && (
                      <p className="text-[11px] text-amber-700 dark:text-amber-300">
                        {genderCheck.reason === 'MISMATCH_MALE'
                          ? pt.genderMismatchMale
                          : pt.genderMismatchFemale}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TeacherDirectory;
