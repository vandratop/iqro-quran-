import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  Crown,
  ExternalLink,
  Eye,
  EyeOff,
  GraduationCap,
  HardDrive,
  Loader2,
  LogOut,
  MessageSquare,
  Pencil,
  Play,
  Plus,
  Presentation,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
  UploadCloud,
  User as UserIcon,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { useFirebase } from '../contexts/FirebaseContext';
import { useUserAccount } from '../contexts/UserAccountContext';
import {
  googleWorkspaceLogout,
  googleWorkspaceSignIn,
  initGoogleWorkspaceAuth,
  isWorkspaceAuthCancelled,
  sanitizeWorkspaceAuthMessage,
} from '../services/googleWorkspaceAuth';
import {
  buildClassroomDisplayInfo,
  buildGoogleCalendarTemplateUrl,
  buildGoogleFormsEmbedUrl,
  buildGoogleSlidesEmbedUrl,
  deleteGuruNgajiRecord,
  deleteTeacherSharedLink,
  discoverAssignedTeacherUids,
  GuruNgajiRecord,
  GuruNgajiSharedLink,
  GuruNgajiSharedLinkKind,
  listTeacherSharedLinks,
  listUserGuruNgajiRecords,
  removeStudentTeacherUid,
  saveGuruNgajiRecord,
  saveStudentTeacherUid,
  saveTeacherSharedLink,
  validateHttpsUrl,
} from '../services/guruNgajiDbService';
import {
  approveStudentRequest,
  getUserProfile,
  listTeacherStudentRelations,
  rejectStudentRequest,
  TeacherStudentRelation,
} from '../services/userProfileService';
import { getProfileStrings } from '../i18n/profileTeacherI18n';
import {
  checkIsActiveTeacher,
  TEACHER_ROLES,
  TeacherCheckResult,
} from '../utils/teacherAuth';
import TeacherDirectory from '../components/TeacherDirectory';
import {
  AssignedStudentLink,
  deleteTeachingSchedule,
  fetchStudentSubmissionsForTeacher,
  fetchSubmissionTeacherFeedback,
  fetchTeacherAssignedStudents,
  fetchTeachingSchedules,
  getSubmissionAudioUrl,
  listenStudentSubmissions,
  RecitationSubmissionRecord,
  saveTeachingSchedule,
  submitTeacherFeedback,
  TeacherFeedbackRecord,
  TeachingScheduleRecord,
} from '../services/submissionService';

type WorkspaceTab =
  | 'classroom'
  | 'meet'
  | 'forms'
  | 'calendar'
  | 'slides'
  | 'drive'
  | 'teachers'
  | 'class_monitoring';

interface PendingConfirm {
  title: string;
  description: string;
  confirmLabel: string;
  isDestructive?: boolean;
  onConfirm: () => Promise<void>;
}

const GoogleSignInButton: React.FC<{
  label: string;
  disabled?: boolean;
  loading?: boolean;
  onClick: () => void;
}> = ({ label, disabled, loading, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled || loading}
    className="gsi-material-button inline-flex items-center justify-center gap-2.5 px-4 sm:px-5 py-3 min-h-[46px] w-full sm:w-auto rounded-xl bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 active:bg-slate-100 shadow-sm font-semibold text-sm whitespace-nowrap shrink-0 transition disabled:opacity-60 disabled:cursor-not-allowed"
  >
    <span className="gsi-material-button-icon w-5 h-5 shrink-0 block" aria-hidden="true">
      {loading ? (
        <Loader2 size={18} className="animate-spin text-emerald-dark" />
      ) : (
        <svg
          version="1.1"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 48 48"
          style={{ display: 'block', width: '20px', height: '20px' }}
        >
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
          <path fill="none" d="M0 0h48v48H0z" />
        </svg>
      )}
    </span>
    <span className="gsi-material-button-contents whitespace-nowrap">{label}</span>
  </button>
);

const LINK_TAB_KINDS: ReadonlySet<string> = new Set([
  'classroom',
  'meet',
  'forms',
  'calendar',
  'slides',
  'drive',
]);

function mapSharedLinkKindToHistoryKind(
  kind: GuruNgajiSharedLinkKind
): GuruNgajiRecord['kind'] | null {
  switch (kind) {
    case 'classroom':
      return 'classroom';
    case 'meet':
      return 'meet';
    case 'forms':
      return 'form';
    case 'calendar':
      return 'schedule';
    case 'slides':
      return 'slides';
    case 'drive':
      return null;
  }
}

function getTodayDateString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const GuruNgaji: React.FC = () => {
  const { t, currentLanguage, isRTL } = useTranslation();
  const pt = getProfileStrings(currentLanguage);
  const { firebaseUser, effectiveRole } = useFirebase();
  const { currentAccount, refreshAccount, logoutAccount } = useUserAccount();

  // Basic Google Sign-In state (strictly openid, email, profile — no sensitive Workspace scopes)
  const [workspaceUser, setWorkspaceUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [teacherCheck, setTeacherCheck] = useState<TeacherCheckResult | null>(null);
  const [isRefreshingRole, setIsRefreshingRole] = useState(false);
  const [viewerGender, setViewerGender] = useState<string>('');

  const activeGoogleUser = workspaceUser || firebaseUser;
  const activeEmail =
    activeGoogleUser?.email ||
    activeGoogleUser?.providerData?.[0]?.email ||
    (currentAccount?.email ? currentAccount.email : null);
  const activeDisplayName =
    activeGoogleUser?.displayName ||
    currentAccount?.displayName ||
    currentAccount?.username ||
    activeEmail ||
    null;
  const activeTeacherUid =
    activeGoogleUser?.uid || currentAccount?.firebaseUid || currentAccount?.id || null;
  // Allow ALL logged-in users (Google Sign-In AND Email/Password accounts created by Admin)
  const isAppUserLoggedIn = Boolean(activeGoogleUser || currentAccount || activeEmail);

  useEffect(() => {
    setAvatarError(false);
  }, [activeGoogleUser?.photoURL]);

  // Navigation & feedback state
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('classroom');
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);
  const [isConfirmExecuting, setIsConfirmExecuting] = useState(false);

  // Activity History state
  const [savedRecords, setSavedRecords] = useState<GuruNgajiRecord[]>([]);
  const [savedRecordsSource, setSavedRecordsSource] = useState<'firestore' | 'local'>('local');
  const [savedRecordsLoading, setSavedRecordsLoading] = useState(false);

  // Role resolution (matches firestore.rules isActiveTeacher checking both userRoles and users)
  const resolvedRole = String(
    currentAccount?.role && currentAccount.role !== 'siswa'
      ? currentAccount.role
      : effectiveRole || ''
  )
    .trim()
    .toLowerCase();
  const isTeacherOrPrincipal =
    TEACHER_ROLES.has(resolvedRole) ||
    Boolean(teacherCheck?.isActiveTeacher) ||
    (Boolean(teacherCheck?.role) &&
      TEACHER_ROLES.has(teacherCheck.role) &&
      (teacherCheck.status === 'active' || teacherCheck.status === 'aktif'));

  // Firestore-backed Shared Links State (Tabs 1–6)
  const [sharedLinks, setSharedLinks] = useState<GuruNgajiSharedLink[]>([]);
  const [sharedLinksSource, setSharedLinksSource] = useState<'firestore' | 'local'>('local');
  const [sharedLinksLoading, setSharedLinksLoading] = useState(false);
  const [assignedTeacherUids, setAssignedTeacherUids] = useState<string[]>([]);
  const [teacherCodeInput, setTeacherCodeInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedEmbedIds, setExpandedEmbedIds] = useState<Record<string, boolean>>({});

  // Shared Link Form State (Teacher CRUD)
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [linkTitle, setLinkTitle] = useState('');
  const [linkDescription, setLinkDescription] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkClassCode, setLinkClassCode] = useState('');
  const [linkScheduleLabel, setLinkScheduleLabel] = useState('');
  const [linkEventDate, setLinkEventDate] = useState<string>(() => getTodayDateString());
  const [linkStartTime, setLinkStartTime] = useState('18:30');
  const [linkEndTime, setLinkEndTime] = useState('19:30');
  const [linkSaving, setLinkSaving] = useState(false);

  // Kelas Guru-Murid (Tab 7 — Firebase Classroom Monitoring & Evaluation)
  const [assignedStudents, setAssignedStudents] = useState<AssignedStudentLink[]>([]);
  const [pendingStudentRequests, setPendingStudentRequests] = useState<TeacherStudentRelation[]>([]);
  const [requestActionUid, setRequestActionUid] = useState<string | null>(null);
  const [selectedStudentUid, setSelectedStudentUid] = useState<string | null>(null);
  const [monitoringLoading, setMonitoringLoading] = useState(false);
  const [monitoringSubmissions, setMonitoringSubmissions] = useState<RecitationSubmissionRecord[]>([]);
  const [selectedSubmission, setSelectedSubmission] =
    useState<RecitationSubmissionRecord | null>(null);
  const [submissionAudioUrls, setSubmissionAudioUrls] = useState<Record<string, string>>({});
  const [feedbackMap, setFeedbackMap] = useState<Record<string, TeacherFeedbackRecord[]>>({});
  const [fbRating, setFbRating] = useState<number>(5);
  const [fbNotes, setFbNotes] = useState<string>('');
  const [fbCorrection, setFbCorrection] = useState<string>('');
  const [fbStatus, setFbStatus] = useState<'reviewed' | 'revision_required'>('reviewed');
  const [fbSaving, setFbSaving] = useState(false);
  const [teachingSchedules, setTeachingSchedules] = useState<TeachingScheduleRecord[]>([]);
  const [schedTitle, setSchedTitle] = useState('');
  const [schedDay, setSchedDay] = useState('');
  const [schedTime, setSchedTime] = useState('');
  const [schedMeetLink, setSchedMeetLink] = useState('');
  const [schedSaving, setSchedSaving] = useState(false);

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

  const activeLinkKind: GuruNgajiSharedLinkKind | null = LINK_TAB_KINDS.has(activeTab)
    ? (activeTab as GuruNgajiSharedLinkKind)
    : null;

  const resetLinkForm = useCallback(() => {
    setEditingLinkId(null);
    setLinkTitle('');
    setLinkDescription('');
    setLinkUrl('');
    setLinkClassCode('');
    setLinkScheduleLabel('');
    setLinkEventDate(getTodayDateString());
    setLinkStartTime('18:30');
    setLinkEndTime('19:30');
  }, []);

  useEffect(() => {
    resetLinkForm();
  }, [activeTab, resetLinkForm]);

  const refreshSavedRecords = useCallback(
    async (uidOverride?: string | null) => {
      setSavedRecordsLoading(true);
      try {
        const res = await listUserGuruNgajiRecords(uidOverride || activeGoogleUser?.uid || null);
        setSavedRecords(res.records);
        setSavedRecordsSource(res.source);
      } finally {
        setSavedRecordsLoading(false);
      }
    },
    [activeGoogleUser?.uid]
  );

  useEffect(() => {
    void refreshSavedRecords(activeGoogleUser?.uid || null);
  }, [activeGoogleUser?.uid, refreshSavedRecords]);

  // Auth listener (no sensitive OAuth tokens required for Guru Ngaji)
  useEffect(() => {
    void refreshAccount();
  }, [refreshAccount]);

  useEffect(() => {
    let active = true;
    const fbUser = activeGoogleUser || null;
    if (!fbUser) {
      setTeacherCheck(null);
      return;
    }
    void checkIsActiveTeacher(fbUser, false).then((res) => {
      if (active) setTeacherCheck(res);
    });
    return () => {
      active = false;
    };
  }, [activeGoogleUser]);

  useEffect(() => {
    let active = true;
    const uid = activeGoogleUser?.uid || null;
    if (!uid) {
      setViewerGender('');
      return;
    }
    void getUserProfile(uid)
      .then((prof) => {
        if (active) setViewerGender(prof?.gender || '');
      })
      .catch(() => {
        if (active) setViewerGender('');
      });
    return () => {
      active = false;
    };
  }, [activeGoogleUser?.uid]);

  const handleRefreshRoleStatus = useCallback(async () => {
    setIsRefreshingRole(true);
    setStatusError(null);
    setStatusSuccess(null);
    try {
      await refreshAccount();
      const fbUser = activeGoogleUser || null;
      if (fbUser) {
        await fbUser.getIdToken(true).catch(() => null);
        const [freshCheck, freshProfile] = await Promise.all([
          checkIsActiveTeacher(fbUser, true),
          getUserProfile(fbUser.uid, true).catch(() => null),
        ]);
        setTeacherCheck(freshCheck);
        if (freshProfile) {
          setViewerGender(freshProfile.gender || '');
        }
        const dbActiveTeacher =
          freshCheck.isActiveTeacher ||
          (TEACHER_ROLES.has(freshCheck.role) &&
            (freshCheck.status === 'active' || freshCheck.status === 'aktif'));
        if (dbActiveTeacher) {
          setStatusSuccess(pt.statusRefreshedActive);
        } else if (freshCheck.reason === 'EMAIL_NOT_VERIFIED') {
          setStatusError(pt.emailNotVerifiedTeacher);
        } else {
          setStatusSuccess(pt.statusRefreshedPending);
        }
      } else {
        setStatusSuccess(pt.statusRefreshedPending);
      }
    } finally {
      setIsRefreshingRole(false);
    }
  }, [
    activeGoogleUser,
    pt.emailNotVerifiedTeacher,
    pt.statusRefreshedActive,
    pt.statusRefreshedPending,
    refreshAccount,
  ]);

  useEffect(() => {
    const unsubscribe = initGoogleWorkspaceAuth(
      (user) => setWorkspaceUser(user),
      (user) => setWorkspaceUser(user)
    );
    return unsubscribe;
  }, []);

  const loadSharedLinks = useCallback(async () => {
    const uid = activeTeacherUid;
    if (!uid) {
      setSharedLinks([]);
      return;
    }
    setSharedLinksLoading(true);
    try {
      if (isTeacherOrPrincipal) {
        const res = await listTeacherSharedLinks(uid);
        setSharedLinks(res.links);
        setSharedLinksSource(res.source);
        return;
      }

      const teacherUids = await discoverAssignedTeacherUids(uid);
      setAssignedTeacherUids(teacherUids);
      if (teacherUids.length === 0) {
        setSharedLinks([]);
        setSharedLinksSource('firestore');
        return;
      }

      const results = await Promise.all(
        teacherUids.map((tUid) => listTeacherSharedLinks(tUid))
      );
      const merged = results
        .flatMap((r) => r.links)
        .sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso));
      setSharedLinks(merged);
      setSharedLinksSource(
        results.some((r) => r.source === 'firestore') ? 'firestore' : 'local'
      );
    } catch {
      setStatusError(tr('gnErrorLoadFailed'));
    } finally {
      setSharedLinksLoading(false);
    }
  }, [activeTeacherUid, isTeacherOrPrincipal, tr]);

  useEffect(() => {
    if (isAppUserLoggedIn && activeTeacherUid) {
      void loadSharedLinks();
    }
  }, [isAppUserLoggedIn, activeTeacherUid, loadSharedLinks]);

  const activeKindLinks = useMemo(() => {
    if (!activeLinkKind) return [];
    return sharedLinks.filter((item) => item.kind === activeLinkKind);
  }, [sharedLinks, activeLinkKind]);

  const handleCopyText = useCallback(async (text: string, idKey: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(idKey);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === idKey ? null : prev));
      }, 1800);
    } catch {
      // Ignore clipboard failures
    }
  }, []);

  // Strictly basic Google Sign-In (openid, email, profile ONLY)
  const handleGoogleLogin = async () => {
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    setStatusError(null);
    setStatusSuccess(null);
    try {
      const { user } = await googleWorkspaceSignIn(activeEmail, {
        scopeMode: 'basic',
        returnRoute: '/guru-ngaji',
      });
      setWorkspaceUser(user);
      setStatusSuccess(tr('gnBasicLoginSuccess'));
    } catch (err) {
      if (isWorkspaceAuthCancelled(err)) {
        setStatusError(tr('gnPopupCancelled'));
      } else {
        setStatusError(
          sanitizeWorkspaceAuthMessage(err, tr('gnPopupFailed')) || tr('gnPopupFailed')
        );
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleLogout = async () => {
    await googleWorkspaceLogout().catch(() => undefined);
    logoutAccount();
    setWorkspaceUser(null);
    setSharedLinks([]);
    setAssignedStudents([]);
    setPendingStudentRequests([]);
    setTeachingSchedules([]);
    setMonitoringSubmissions([]);
    setSelectedSubmission(null);
    setStatusSuccess(null);
    setStatusError(null);
  };

  const handleStudentConnectTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser?.uid || !teacherCodeInput.trim()) return;
    saveStudentTeacherUid(firebaseUser.uid, teacherCodeInput.trim());
    setTeacherCodeInput('');
    await loadSharedLinks();
  };

  const handleStudentRemoveTeacher = async (teacherUid: string) => {
    if (!firebaseUser?.uid) return;
    removeStudentTeacherUid(firebaseUser.uid, teacherUid);
    await loadSharedLinks();
  };

  const handleStartEditLink = (item: GuruNgajiSharedLink) => {
    setEditingLinkId(item.linkId);
    setLinkTitle(item.title);
    setLinkDescription(item.description);
    setLinkUrl(item.externalUrl);
    setLinkClassCode(item.classCode);
    setLinkScheduleLabel(item.scheduleLabel);
    setLinkEventDate(item.eventDate || getTodayDateString());
    setLinkStartTime(item.startTime || '18:30');
    setLinkEndTime(item.endTime || '19:30');
    setStatusError(null);
    setStatusSuccess(null);
  };

  const handleSaveSharedLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLinkKind || !isTeacherOrPrincipal) {
      setStatusError(tr('gnErrorPermissionDenied'));
      return;
    }
    const writerUid = firebaseUser?.uid || activeTeacherUid;
    if (!writerUid) {
      setStatusError(tr('gnErrorPermissionDenied'));
      return;
    }

    setStatusError(null);
    setStatusSuccess(null);

    const trimmedTitle = linkTitle.trim();
    if (!trimmedTitle) {
      setStatusError(tr('gnTitleRequired'));
      return;
    }

    const trimmedUrl = linkUrl.trim();
    if (activeLinkKind !== 'calendar' && trimmedUrl && !validateHttpsUrl(trimmedUrl)) {
      setStatusError(tr('gnInvalidHttpsUrl'));
      return;
    }

    if (
      (activeLinkKind === 'meet' ||
        activeLinkKind === 'forms' ||
        activeLinkKind === 'slides' ||
        activeLinkKind === 'drive') &&
      !trimmedUrl
    ) {
      setStatusError(tr('gnInvalidHttpsUrl'));
      return;
    }

    if (activeLinkKind === 'classroom' && !trimmedUrl && !linkClassCode.trim()) {
      setStatusError(tr('gnInvalidHttpsUrl'));
      return;
    }

    if (activeLinkKind === 'calendar' && linkStartTime && linkEndTime && linkEndTime <= linkStartTime) {
      setStatusError(tr('gnInvalidTimeRange'));
      return;
    }

    let finalUrl = trimmedUrl;
    if (activeLinkKind === 'calendar') {
      finalUrl = buildGoogleCalendarTemplateUrl({
        title: trimmedTitle,
        eventDate: linkEventDate,
        startTime: linkStartTime,
        endTime: linkEndTime,
        description: linkDescription.trim(),
      });
    }

    setLinkSaving(true);
    try {
      const linkPayload = {
        teacherUid: writerUid,
        linkId: editingLinkId || undefined,
        kind: activeLinkKind,
        title: trimmedTitle,
        description: linkDescription.trim(),
        externalUrl: finalUrl,
        classCode: activeLinkKind === 'classroom' ? linkClassCode.trim() : '',
        scheduleLabel: activeLinkKind === 'meet' ? linkScheduleLabel.trim() : '',
        eventDate: activeLinkKind === 'calendar' ? linkEventDate : '',
        startTime: activeLinkKind === 'calendar' ? linkStartTime : '',
        endTime: activeLinkKind === 'calendar' ? linkEndTime : '',
      };

      let saved: GuruNgajiSharedLink;
      try {
        saved = await saveTeacherSharedLink(linkPayload);
      } catch (firstErr) {
        const firstMsg = firstErr instanceof Error ? firstErr.message : '';
        if ((firstMsg === 'PERMISSION_DENIED' || /permission/i.test(firstMsg)) && firebaseUser) {
          await firebaseUser.getIdToken(true).catch(() => null);
          saved = await saveTeacherSharedLink(linkPayload);
        } else {
          throw firstErr;
        }
      }

      const historyKind = mapSharedLinkKindToHistoryKind(activeLinkKind);
      if (historyKind) {
        void saveGuruNgajiRecord({
          kind: historyKind,
          title: saved.title,
          subtitle:
            saved.scheduleLabel ||
            saved.classCode ||
            (saved.eventDate ? `${saved.eventDate} · ${saved.startTime}-${saved.endTime}` : saved.description),
          externalId: saved.linkId,
          externalUrl: saved.externalUrl,
          dayLabel: saved.eventDate || undefined,
          timeRange:
            saved.startTime && saved.endTime ? `${saved.startTime} - ${saved.endTime}` : undefined,
        }).then(() => refreshSavedRecords(writerUid));
      }

      resetLinkForm();
      setStatusSuccess(tr('gnLinkSavedSuccess'));
      await loadSharedLinks();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg === 'INVALID_HTTPS_URL') {
        setStatusError(tr('gnInvalidHttpsUrl'));
      } else if (msg === 'TITLE_REQUIRED') {
        setStatusError(tr('gnTitleRequired'));
      } else if (msg === 'PERMISSION_DENIED' || /permission/i.test(msg)) {
        const activeInDb =
          TEACHER_ROLES.has(teacherCheck?.role || '') &&
          (teacherCheck?.status === 'active' || teacherCheck?.status === 'aktif');
        setStatusError(
          !activeInDb && teacherCheck?.reason === 'EMAIL_NOT_VERIFIED'
            ? pt.emailNotVerifiedTeacher
            : pt.onlyActiveTeacher
        );
      } else {
        setStatusError(tr('gnErrorSaveFailed'));
      }
    } finally {
      setLinkSaving(false);
    }
  };

  const requestDeleteSharedLink = (item: GuruNgajiSharedLink) => {
    setPendingConfirm({
      title: tr('gnConfirmDeleteLinkTitle'),
      description: `${tr('gnConfirmDeleteLinkDesc')} ("${item.title}")`,
      confirmLabel: tr('gnDeleteLinkBtn'),
      isDestructive: true,
      onConfirm: async () => {
        const writerUid = firebaseUser?.uid || activeTeacherUid;
        if (!writerUid || !isTeacherOrPrincipal) {
          throw new Error('PERMISSION_DENIED');
        }
        await deleteTeacherSharedLink(writerUid, item.linkId);
        if (editingLinkId === item.linkId) {
          resetLinkForm();
        }
        setStatusSuccess(tr('gnLinkDeletedSuccess'));
        await loadSharedLinks();
      },
    });
  };

  const executeConfirmedAction = async () => {
    if (!pendingConfirm) return;
    setIsConfirmExecuting(true);
    setStatusError(null);
    setStatusSuccess(null);
    try {
      await pendingConfirm.onConfirm();
      setPendingConfirm(null);
    } catch (err) {
      setPendingConfirm(null);
      const msg = err instanceof Error ? err.message : '';
      setStatusError(
        msg === 'PERMISSION_DENIED' || /permission/i.test(msg)
          ? teacherCheck?.reason === 'EMAIL_NOT_VERIFIED'
            ? pt.emailNotVerifiedTeacher
            : pt.onlyActiveTeacher
          : tr('gnErrorSaveFailed')
      );
    } finally {
      setIsConfirmExecuting(false);
    }
  };

  // Tab 7: Kelas Guru-Murid Monitoring & Evaluation + Pending Student Approvals
  const loadTeacherMonitoring = useCallback(async () => {
    const tUid = firebaseUser?.uid || activeTeacherUid;
    if (!tUid || !isTeacherOrPrincipal) {
      return;
    }
    setMonitoringLoading(true);
    try {
      const [allRels, studsFallback, scheds] = await Promise.all([
        listTeacherStudentRelations(tUid).catch(() => []),
        fetchTeacherAssignedStudents(tUid).catch(() => []),
        fetchTeachingSchedules(tUid).catch(() => []),
      ]);
      const pending = allRels.filter((r) => r.status === 'pending');
      const activeFromRels: AssignedStudentLink[] = allRels
        .filter((r) => r.status === 'active')
        .map((r) => ({
          teacherUid: r.teacherUid,
          studentUid: r.studentUid,
          studentName: r.studentName,
          studentEmail: r.studentEmail,
          studentUsername: r.studentUsername,
          status: 'active' as const,
        }));
      const mergedActive = activeFromRels.length > 0 ? activeFromRels : studsFallback;
      setPendingStudentRequests(pending);
      setAssignedStudents(mergedActive);
      setTeachingSchedules(scheds);
      setSelectedStudentUid((prev) => {
        if (prev && mergedActive.some((s) => s.studentUid === prev)) return prev;
        return mergedActive[0]?.studentUid || null;
      });
    } finally {
      setMonitoringLoading(false);
    }
  }, [firebaseUser?.uid, activeTeacherUid, isTeacherOrPrincipal]);

  const handleApproveRequest = async (studentUid: string) => {
    if (!firebaseUser?.uid) return;
    setRequestActionUid(studentUid);
    setStatusError(null);
    setStatusSuccess(null);
    try {
      await approveStudentRequest(firebaseUser.uid, studentUid);
      setStatusSuccess(tr('gnRequestApprovedMsg'));
      await loadTeacherMonitoring();
    } catch {
      setStatusError(tr('gnErrorSaveFailed'));
    } finally {
      setRequestActionUid(null);
    }
  };

  const handleRejectRequest = async (studentUid: string) => {
    if (!firebaseUser?.uid) return;
    setRequestActionUid(studentUid);
    setStatusError(null);
    setStatusSuccess(null);
    try {
      await rejectStudentRequest(firebaseUser.uid, studentUid);
      setStatusSuccess(tr('gnRequestRejectedMsg'));
      await loadTeacherMonitoring();
    } catch {
      setStatusError(tr('gnErrorSaveFailed'));
    } finally {
      setRequestActionUid(null);
    }
  };

  useEffect(() => {
    if (activeTab !== 'class_monitoring' || !activeTeacherUid) {
      return;
    }
    if (isTeacherOrPrincipal) {
      void loadTeacherMonitoring();
      return;
    }
    if (!firebaseUser?.uid || !firebaseUser.emailVerified) return;
    const unsub = listenStudentSubmissions(firebaseUser.uid, (items) => {
      setMonitoringSubmissions(items);
      items.forEach((item) => {
        if (item.status === 'reviewed' || item.status === 'revision_required') {
          void fetchSubmissionTeacherFeedback(firebaseUser.uid, item.submissionId).then((fb) => {
            if (fb.length > 0) {
              setFeedbackMap((prev) => ({ ...prev, [item.submissionId]: fb }));
            }
          });
        }
      });
    });
    return () => unsub();
  }, [activeTab, activeTeacherUid, firebaseUser?.uid, firebaseUser?.emailVerified, isTeacherOrPrincipal, loadTeacherMonitoring]);

  useEffect(() => {
    if (
      activeTab !== 'class_monitoring' ||
      !isTeacherOrPrincipal ||
      !selectedStudentUid ||
      !firebaseUser?.emailVerified
    ) {
      if (isTeacherOrPrincipal) {
        setMonitoringSubmissions([]);
        setSelectedSubmission(null);
      }
      return;
    }
    let cancelled = false;
    setMonitoringLoading(true);
    void fetchStudentSubmissionsForTeacher(selectedStudentUid)
      .then((subs) => {
        if (cancelled) return;
        setMonitoringSubmissions(subs);
        setSelectedSubmission(subs[0] || null);
      })
      .catch((err) => {
        if (!cancelled) {
          setStatusError(err instanceof Error ? err.message : tr('guruMuridTeacherLinkRequired'));
          setMonitoringSubmissions([]);
          setSelectedSubmission(null);
        }
      })
      .finally(() => {
        if (!cancelled) setMonitoringLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, isTeacherOrPrincipal, selectedStudentUid, firebaseUser?.emailVerified, tr]);

  useEffect(() => {
    if (!selectedSubmission) return;
    void fetchSubmissionTeacherFeedback(
      selectedSubmission.studentUid,
      selectedSubmission.submissionId
    ).then((fb) => {
      setFeedbackMap((prev) => ({ ...prev, [selectedSubmission.submissionId]: fb }));
      const mine = fb.find((f) => f.teacherUid === firebaseUser?.uid);
      if (mine) {
        setFbRating(mine.rating || 5);
        setFbNotes(mine.notes || '');
        setFbCorrection(mine.correction || '');
        setFbStatus(mine.status || 'reviewed');
      } else {
        setFbRating(5);
        setFbNotes('');
        setFbCorrection('');
        setFbStatus('reviewed');
      }
    });
  }, [selectedSubmission, firebaseUser?.uid]);

  const handleLoadMonitoringAudio = async (sub: RecitationSubmissionRecord) => {
    if (submissionAudioUrls[sub.submissionId]) return;
    try {
      const url = await getSubmissionAudioUrl(sub.audioPath);
      setSubmissionAudioUrls((prev) => ({ ...prev, [sub.submissionId]: url }));
    } catch {
      setStatusError('Unable to load recitation audio URL.');
    }
  };

  const handleSaveTeacherFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser?.uid || !selectedSubmission || !isTeacherOrPrincipal) return;
    setFbSaving(true);
    setStatusError(null);
    setStatusSuccess(null);
    try {
      await submitTeacherFeedback({
        teacherUid: firebaseUser.uid,
        teacherName: activeDisplayName || firebaseUser.email || 'Guru Ngaji',
        studentUid: selectedSubmission.studentUid,
        submissionId: selectedSubmission.submissionId,
        rating: fbRating,
        notes: fbNotes,
        correction: fbCorrection,
        status: fbStatus,
      });
      setStatusSuccess(tr('guruMuridFeedbackSavedMsg'));
      const [subs, fb] = await Promise.all([
        fetchStudentSubmissionsForTeacher(selectedSubmission.studentUid),
        fetchSubmissionTeacherFeedback(
          selectedSubmission.studentUid,
          selectedSubmission.submissionId
        ),
      ]);
      setMonitoringSubmissions(subs);
      setFeedbackMap((prev) => ({ ...prev, [selectedSubmission.submissionId]: fb }));
      const updated = subs.find((s) => s.submissionId === selectedSubmission.submissionId);
      if (updated) setSelectedSubmission(updated);
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : tr('gnErrorSaveFailed'));
    } finally {
      setFbSaving(false);
    }
  };

  const handleAddTeachingSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser?.uid || !isTeacherOrPrincipal || !schedTitle.trim()) return;
    const trimmedMeet = schedMeetLink.trim();
    if (trimmedMeet && !validateHttpsUrl(trimmedMeet)) {
      setStatusError(tr('gnInvalidHttpsUrl'));
      return;
    }
    setSchedSaving(true);
    try {
      await saveTeachingSchedule({
        teacherUid: firebaseUser.uid,
        title: schedTitle.trim(),
        dayLabel: schedDay.trim() || 'Monday',
        timeRange: schedTime.trim() || '18:30 - 19:30',
        meetLink: trimmedMeet ? validateHttpsUrl(trimmedMeet) : '',
      });
      setSchedTitle('');
      setSchedDay('');
      setSchedTime('');
      setSchedMeetLink('');
      const updated = await fetchTeachingSchedules(firebaseUser.uid);
      setTeachingSchedules(updated);
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : tr('gnErrorSaveFailed'));
    } finally {
      setSchedSaving(false);
    }
  };

  const handleRemoveTeachingSchedule = async (scheduleId: string) => {
    if (!firebaseUser?.uid || !isTeacherOrPrincipal) return;
    await deleteTeachingSchedule(firebaseUser.uid, scheduleId);
    setTeachingSchedules((prev) => prev.filter((s) => s.scheduleId !== scheduleId));
  };

  const getTabMeta = (kind: GuruNgajiSharedLinkKind) => {
    switch (kind) {
      case 'classroom':
        return {
          title: tr('wsTabClassroom'),
          hint: tr('gnClassroomHint'),
          icon: GraduationCap,
          urlPlaceholder: 'https://classroom.google.com/c/...',
        };
      case 'meet':
        return {
          title: tr('wsTabMeet'),
          hint: tr('gnMeetHint'),
          icon: Video,
          urlPlaceholder: 'https://meet.google.com/abc-defg-hij',
        };
      case 'forms':
        return {
          title: tr('wsTabForms'),
          hint: tr('gnFormsHint'),
          icon: ClipboardList,
          urlPlaceholder: 'https://docs.google.com/forms/d/e/.../viewform',
        };
      case 'calendar':
        return {
          title: tr('wsTabCalendar'),
          hint: tr('gnCalendarHint'),
          icon: Calendar,
          urlPlaceholder: '',
        };
      case 'slides':
        return {
          title: tr('wsTabSlides'),
          hint: tr('gnSlidesHint'),
          icon: Presentation,
          urlPlaceholder: 'https://docs.google.com/presentation/d/.../pub',
        };
      case 'drive':
        return {
          title: tr('wsTabDrive'),
          hint: tr('gnDriveHint'),
          icon: HardDrive,
          urlPlaceholder: 'https://drive.google.com/drive/folders/...',
        };
    }
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="max-w-6xl mx-auto py-4 sm:py-6 pb-24 space-y-5">
      {/* Header Banner */}
      <div className="bg-white dark:bg-dark-blue-card rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="bg-gradient-to-br from-emerald-dark to-emerald-light px-5 py-6 sm:px-7 sm:py-7 text-white flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div className="flex items-start gap-3.5 sm:gap-4 min-w-0 flex-1">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <GraduationCap size={26} className="text-white" />
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight">
                  {tr('guruNgajiTitle')}
                </h1>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black uppercase tracking-wider shadow-sm shrink-0">
                  <Clock size={12} className="shrink-0" />
                  <span>{tr('guruNgajiComingSoonBadge')}</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm text-emerald-50/95 max-w-2xl leading-relaxed">
                {tr('guruNgajiSubtitle')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-bold transition min-h-[44px] whitespace-nowrap"
            >
              <ArrowLeft size={15} className={isRTL ? 'rotate-180' : ''} />
              <span>{tr('backToDashboard')}</span>
            </Link>
            <Link
              to="/iqro"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-emerald-dark hover:bg-emerald-50 text-xs sm:text-sm font-bold shadow-sm transition min-h-[44px] whitespace-nowrap"
            >
              <BookOpen size={15} />
              <span>{tr('learnIqro')}</span>
            </Link>
          </div>
        </div>

        {/* Coming Soon Notice Strip */}
        <div className="px-5 py-3 sm:px-7 bg-amber-50/90 dark:bg-amber-950/30 border-t border-amber-200 dark:border-amber-800/60 flex items-start sm:items-center gap-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200 font-medium">
          <Clock size={16} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
          <p className="leading-snug">{tr('guruNgajiComingSoonNote')}</p>
        </div>

        {/* Active IQRO QURAN Role Strip */}
        {currentAccount && (
          <div className="px-5 py-3 sm:px-7 bg-emerald-50/70 dark:bg-emerald-950/30 border-t border-emerald-200/70 dark:border-emerald-800/60 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border shrink-0 ${
                  currentAccount.role === 'kepala_sekolah'
                    ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-600'
                    : currentAccount.role === 'guru_admin'
                    ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-600'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600'
                }`}
              >
                {currentAccount.role === 'kepala_sekolah' ? (
                  <Crown size={13} className="shrink-0" />
                ) : currentAccount.role === 'guru_admin' ? (
                  <ShieldCheck size={13} className="shrink-0" />
                ) : (
                  <Users size={13} className="shrink-0" />
                )}
                <span>
                  {currentAccount.role === 'kepala_sekolah'
                    ? tr('roleKepalaSekolahLabel')
                    : currentAccount.role === 'guru_admin'
                    ? tr('roleGuruAdminLabel')
                    : tr('roleSiswaLabel')}
                </span>
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                  {tr('guruNgajiYourRoleLabel')}: @{currentAccount.username}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                  {currentAccount.role === 'kepala_sekolah'
                    ? tr('guruNgajiPrincipalBadgeDesc')
                    : currentAccount.role === 'guru_admin'
                    ? tr('guruNgajiTeacherBadgeDesc')
                    : tr('guruNgajiStudentBadgeDesc')}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isRefreshingRole}
              onClick={() => void handleRefreshRoleStatus()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-dark-blue-card border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0 self-start sm:self-auto disabled:opacity-60"
            >
              <RefreshCw size={13} className={isRefreshingRole ? 'animate-spin' : ''} />
              <span>{pt.refreshRole || tr('wsRefreshBtn')}</span>
            </button>
          </div>
        )}

        {/* Account Status Strip */}
        <div className="px-5 py-3.5 sm:px-7 bg-slate-50/80 dark:bg-slate-900/40 border-t border-slate-200 dark:border-slate-700 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {isAppUserLoggedIn ? (
            <>
              <div className="flex items-center gap-3 min-w-0">
                {activeGoogleUser?.photoURL && !avatarError ? (
                  <img
                    src={activeGoogleUser.photoURL}
                    alt={activeDisplayName || 'Google'}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-emerald-dark/15 text-emerald-dark dark:text-emerald-light flex items-center justify-center font-bold text-sm shrink-0">
                    {(activeDisplayName || activeEmail || 'G')[0].toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {tr('wsConnectedAs')}
                  </p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {activeDisplayName || activeEmail}{' '}
                    {activeEmail && activeDisplayName && activeDisplayName !== activeEmail && (
                      <span className="font-normal text-slate-500 dark:text-slate-400">
                        · {activeEmail}
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  to="/profil"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-emerald-dark/30 dark:border-emerald-light/40 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-dark dark:text-emerald-light hover:bg-emerald-100/80 dark:hover:bg-emerald-900/40 text-xs sm:text-sm font-bold transition min-h-[44px] shrink-0"
                >
                  <UserIcon size={15} />
                  <span>{tr('gnMyProfileBtn')}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => void handleGoogleLogout()}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-dark-blue-card text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold transition min-h-[44px] shrink-0"
                >
                  <LogOut size={15} />
                  <span>{tr('gnLogoutBtn')}</span>
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 w-full">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed min-w-0">
                {tr('wsScopeNote')}
              </p>
              <GoogleSignInButton
                label={tr('wsSignInGoogleBtn')}
                loading={isLoggingIn}
                onClick={() => void handleGoogleLogin()}
              />
            </div>
          )}
        </div>
      </div>

      {/* Feedback Alerts */}
      {statusError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-sm overflow-hidden"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <ShieldAlert size={18} className="shrink-0 mt-0.5" />
            <p className="break-words leading-relaxed">{statusError}</p>
          </div>
          <button
            type="button"
            onClick={() => setStatusError(null)}
            aria-label={tr('close')}
            className="p-1.5 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/40 shrink-0"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {statusSuccess && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-sm"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
            <p className="break-words">{statusSuccess}</p>
          </div>
          <button
            type="button"
            onClick={() => setStatusSuccess(null)}
            aria-label={tr('close')}
            className="p-1.5 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/40 shrink-0"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Access Control Gate: Unauthenticated guests only (ALL signed-in Firebase/Email users allowed) */}
      {!isAppUserLoggedIn ? (
        <div className="bg-white dark:bg-dark-blue-card rounded-3xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
          <div className="px-6 py-4 bg-slate-50/80 dark:bg-slate-900/40 border-b border-slate-200/80 dark:border-slate-700 flex items-center justify-center gap-2.5">
            <img
              src="/assets/aistudio/IQRO_Quran_logo_1848fd23.jpg"
              alt="IQRO QURAN"
              onError={(e) => {
                e.currentTarget.src = '/assets/iqro-quran-icon.svg';
              }}
              className="w-8 h-8 rounded-full object-cover border border-emerald-dark/25 dark:border-emerald-light/30 shadow-xs shrink-0"
            />
            <span className="text-sm font-extrabold tracking-wide uppercase text-emerald-dark dark:text-emerald-light">
              IQRO QURAN
            </span>
          </div>
          <div className="p-6 sm:p-10 text-center space-y-5">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-dark/10 dark:bg-emerald-light/15 text-emerald-dark dark:text-emerald-light flex items-center justify-center">
              <GraduationCap size={28} />
            </div>
            <div className="space-y-2 max-w-lg mx-auto">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                {tr('wsConnectHeading')}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {tr('wsConnectDesc')}
              </p>
            </div>
            <div className="flex justify-center pt-1">
              <GoogleSignInButton
                label={tr('wsSignInGoogleBtn')}
                loading={isLoggingIn}
                onClick={() => void handleGoogleLogin()}
              />
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Workspace Segmented Tabs — 7 Existing Tabs Preserved + Teacher Directory */}
          <div className="bg-white dark:bg-dark-blue-card rounded-2xl p-1.5 border border-slate-200 dark:border-slate-700 grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-1.5 shadow-sm">
            {[
              { id: 'classroom' as WorkspaceTab, icon: GraduationCap, label: tr('wsTabClassroom') },
              { id: 'meet' as WorkspaceTab, icon: Video, label: tr('wsTabMeet') },
              { id: 'forms' as WorkspaceTab, icon: ClipboardList, label: tr('wsTabForms') },
              { id: 'calendar' as WorkspaceTab, icon: Calendar, label: tr('wsTabCalendar') },
              { id: 'slides' as WorkspaceTab, icon: Presentation, label: tr('wsTabSlides') },
              { id: 'drive' as WorkspaceTab, icon: HardDrive, label: tr('wsTabDrive') },
              { id: 'teachers' as WorkspaceTab, icon: BookOpen, label: pt.directoryTabLabel },
              { id: 'class_monitoring' as WorkspaceTab, icon: Users, label: tr('guruMuridTabLabel') },
            ].map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition min-h-[44px] ${
                    selected
                      ? 'bg-emerald-dark text-white shadow-sm'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon size={16} className="shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TABS 1–6: DIRECT HTTPS LINKS & EMBEDS (FIRESTORE-BACKED, ZERO OAUTH WARNINGS) */}
          {activeLinkKind && (() => {
            const meta = getTabMeta(activeLinkKind);
            const TabIcon = meta.icon;
            return (
              <div className="space-y-4">
                {!isAppUserLoggedIn ? (
                  <div className="bg-white dark:bg-dark-blue-card rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 text-center space-y-4 shadow-sm">
                    <div className="mx-auto w-12 h-12 rounded-2xl bg-emerald-dark/10 text-emerald-dark dark:text-emerald-light flex items-center justify-center">
                      <TabIcon size={24} />
                    </div>
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {meta.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
                      {meta.hint}
                    </p>
                    <Link
                      to="/login"
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-dark text-white text-sm font-bold min-h-[44px]"
                    >
                      <span>{tr('profileGoToLoginBtn')}</span>
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Left Column: Teacher Editor Form OR Student Teacher-Link Selector */}
                    <div className="lg:col-span-5 space-y-4">
                      {isTeacherOrPrincipal ? (
                        <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-4 shadow-sm">
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-1">
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 text-[11px] font-bold">
                                <ShieldCheck size={12} />
                                <span>{tr('gnLinksRoleTeacherBadge')}</span>
                              </div>
                              <h2 className="text-base font-extrabold text-slate-900 dark:text-white pt-1">
                                {editingLinkId ? tr('gnEditLinkTitle') : tr('gnAddLinkTitle')}
                              </h2>
                            </div>
                            <button
                              type="button"
                              onClick={() => void loadSharedLinks()}
                              disabled={sharedLinksLoading}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0"
                            >
                              <RefreshCw size={12} className={sharedLinksLoading ? 'animate-spin' : ''} />
                              <span>{tr('wsRefreshBtn')}</span>
                            </button>
                          </div>

                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {meta.hint}
                          </p>

                          {activeLinkKind === 'drive' && (
                            <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200">
                              {tr('gnDriveAnyoneHint')}
                            </div>
                          )}

                          {/* Teacher UID Share Strip */}
                          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                {tr('gnTeacherUidShareLabel')}
                              </p>
                              <p className="text-xs font-mono font-bold text-slate-800 dark:text-slate-100 truncate">
                                {activeTeacherUid || '-'}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleCopyText(activeTeacherUid || '', 'teacher_uid')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                            >
                              <Copy size={12} />
                              <span>{copiedId === 'teacher_uid' ? tr('gnCopiedBtn') : tr('gnCopyCodeBtn')}</span>
                            </button>
                          </div>

                          <form onSubmit={handleSaveSharedLink} className="space-y-3">
                            <div>
                              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                {tr('gnFieldTitle')} *
                              </label>
                              <input
                                type="text"
                                required
                                maxLength={200}
                                value={linkTitle}
                                onChange={(e) => setLinkTitle(e.target.value)}
                                placeholder={meta.title}
                                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                              />
                            </div>

                            {activeLinkKind === 'classroom' && (
                              <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                  {tr('gnFieldClassCode')}
                                </label>
                                <input
                                  type="text"
                                  maxLength={64}
                                  value={linkClassCode}
                                  onChange={(e) => setLinkClassCode(e.target.value)}
                                  placeholder="abc123d"
                                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono text-slate-900 dark:text-white"
                                />
                              </div>
                            )}

                            {activeLinkKind === 'meet' && (
                              <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                  {tr('gnFieldScheduleLabel')}
                                </label>
                                <input
                                  type="text"
                                  maxLength={120}
                                  value={linkScheduleLabel}
                                  onChange={(e) => setLinkScheduleLabel(e.target.value)}
                                  placeholder="Senin & Kamis, 18:30 WIB"
                                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                                />
                              </div>
                            )}

                            {activeLinkKind === 'calendar' ? (
                              <div className="space-y-2.5">
                                <div>
                                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                    {tr('gnFieldScheduleDate')} *
                                  </label>
                                  <input
                                    type="date"
                                    required
                                    value={linkEventDate}
                                    onChange={(e) => setLinkEventDate(e.target.value)}
                                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                                  />
                                </div>
                                <div className="grid grid-cols-2 gap-2.5">
                                  <div>
                                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                      {tr('gnFieldStartTime')} *
                                    </label>
                                    <input
                                      type="time"
                                      required
                                      value={linkStartTime}
                                      onChange={(e) => setLinkStartTime(e.target.value)}
                                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                      {tr('gnFieldEndTime')} *
                                    </label>
                                    <input
                                      type="time"
                                      required
                                      value={linkEndTime}
                                      onChange={(e) => setLinkEndTime(e.target.value)}
                                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                                    />
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                  {tr('gnFieldUrl')}
                                  {activeLinkKind === 'classroom' ? '' : ' *'}
                                </label>
                                <input
                                  type="url"
                                  required={activeLinkKind !== 'classroom'}
                                  maxLength={1000}
                                  value={linkUrl}
                                  onChange={(e) => setLinkUrl(e.target.value)}
                                  placeholder={meta.urlPlaceholder}
                                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                                />
                              </div>
                            )}

                            <div>
                              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                {tr('gnFieldDescription')}
                              </label>
                              <textarea
                                rows={2}
                                maxLength={600}
                                value={linkDescription}
                                onChange={(e) => setLinkDescription(e.target.value)}
                                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                              />
                            </div>

                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <button
                                type="submit"
                                disabled={linkSaving}
                                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-sm font-bold transition min-h-[44px] disabled:opacity-60"
                              >
                                {linkSaving ? (
                                  <Loader2 size={15} className="animate-spin" />
                                ) : editingLinkId ? (
                                  <Pencil size={15} />
                                ) : (
                                  <Plus size={15} />
                                )}
                                <span>
                                  {editingLinkId ? tr('gnUpdateLinkBtn') : tr('gnSaveLinkBtn')}
                                </span>
                              </button>
                              {editingLinkId && (
                                <button
                                  type="button"
                                  onClick={resetLinkForm}
                                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[44px]"
                                >
                                  {tr('gnCancelEditBtn')}
                                </button>
                              )}
                            </div>
                          </form>
                        </div>
                      ) : (
                        /* Student View: Read-Only Info & Teacher UID Loader */
                        <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-4 shadow-sm">
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-1">
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-bold">
                                <Users size={12} />
                                <span>{tr('gnLinksRoleStudentBadge')}</span>
                              </div>
                              <h2 className="text-base font-extrabold text-slate-900 dark:text-white pt-1 flex items-center gap-2">
                                <TabIcon size={17} className="text-emerald-dark dark:text-emerald-light" />
                                <span>{meta.title}</span>
                              </h2>
                            </div>
                            <button
                              type="button"
                              onClick={() => void loadSharedLinks()}
                              disabled={sharedLinksLoading}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0"
                            >
                              <RefreshCw size={12} className={sharedLinksLoading ? 'animate-spin' : ''} />
                              <span>{tr('wsRefreshBtn')}</span>
                            </button>
                          </div>

                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {meta.hint}
                          </p>

                          <form onSubmit={handleStudentConnectTeacher} className="space-y-2">
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                              {tr('gnStudentTeacherCodeLabel')}
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                maxLength={128}
                                value={teacherCodeInput}
                                onChange={(e) => setTeacherCodeInput(e.target.value)}
                                placeholder={tr('gnStudentTeacherCodePlaceholder')}
                                className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm font-mono text-slate-900 dark:text-white"
                              />
                              <button
                                type="submit"
                                className="px-3.5 py-2 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-xs font-bold transition min-h-[40px] shrink-0"
                              >
                                {tr('gnStudentConnectTeacherBtn')}
                              </button>
                            </div>
                          </form>

                          {assignedTeacherUids.length > 0 ? (
                            <div className="space-y-1.5">
                              {assignedTeacherUids.map((uid) => (
                                <div
                                  key={uid}
                                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs"
                                >
                                  <span className="font-mono truncate text-slate-700 dark:text-slate-200">
                                    {uid}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => void handleStudentRemoveTeacher(uid)}
                                    className="text-red-600 dark:text-red-400 font-semibold hover:underline shrink-0"
                                  >
                                    {tr('gnStudentRemoveTeacherBtn')}
                                  </button>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                              {tr('gnStudentNoTeacherLinked')}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Right Column: Shared Links List & Responsive Embed Viewers */}
                    <div className="lg:col-span-7 space-y-3">
                      <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-4 shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <TabIcon size={18} className="text-emerald-dark dark:text-emerald-light shrink-0" />
                            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                              {meta.title}
                            </h3>
                            <span className="text-xs font-semibold text-slate-500 tabular-nums">
                              · {activeKindLinks.length}
                            </span>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              sharedLinksSource === 'firestore'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'
                            }`}
                          >
                            {sharedLinksSource === 'firestore'
                              ? tr('gnSourceFirestore')
                              : tr('gnSourceLocal')}
                          </span>
                        </div>

                        {sharedLinksLoading && activeKindLinks.length === 0 ? (
                          <div className="py-10 flex items-center justify-center text-slate-500 gap-2 text-sm">
                            <Loader2 size={18} className="animate-spin text-emerald-dark" />
                            <span>...</span>
                          </div>
                        ) : activeKindLinks.length === 0 ? (
                          <div className="py-8 px-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-1.5">
                            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                              {tr('gnSharedLinksEmpty')}
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {activeKindLinks.map((item) => {
                              const safeUrl = validateHttpsUrl(item.externalUrl);
                              const classroomInfo =
                                item.kind === 'classroom'
                                  ? buildClassroomDisplayInfo(item.externalUrl, item.classCode)
                                  : null;
                              const calendarUrl =
                                item.kind === 'calendar'
                                  ? buildGoogleCalendarTemplateUrl({
                                      title: item.title,
                                      eventDate: item.eventDate,
                                      startTime: item.startTime,
                                      endTime: item.endTime,
                                      description: item.description,
                                    }) || safeUrl
                                  : '';
                              const formsEmbedUrl =
                                item.kind === 'forms' ? buildGoogleFormsEmbedUrl(item.externalUrl) : '';
                              const slidesEmbedUrl =
                                item.kind === 'slides' ? buildGoogleSlidesEmbedUrl(item.externalUrl) : '';
                              const embedUrl = formsEmbedUrl || slidesEmbedUrl;
                              const isPreviewOpen = Boolean(expandedEmbedIds[item.linkId]);

                              return (
                                <div
                                  key={item.linkId}
                                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3"
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0 space-y-1">
                                      <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white break-words">
                                        {item.title}
                                      </h4>
                                      {item.scheduleLabel && (
                                        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                                          <Clock size={12} />
                                          <span>{item.scheduleLabel}</span>
                                        </p>
                                      )}
                                      {item.kind === 'calendar' && item.eventDate && (
                                        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1 tabular-nums">
                                          <Calendar size={12} />
                                          <span>
                                            {item.eventDate} · {item.startTime} – {item.endTime}
                                          </span>
                                        </p>
                                      )}
                                      {classroomInfo?.classCode && (
                                        <p className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200">
                                          {classroomInfo.classCode}
                                        </p>
                                      )}
                                      {item.description && (
                                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                                          {item.description}
                                        </p>
                                      )}
                                    </div>

                                    {isTeacherOrPrincipal && item.teacherUid === activeTeacherUid && (
                                      <div className="flex items-center gap-1 shrink-0">
                                        <button
                                          type="button"
                                          onClick={() => handleStartEditLink(item)}
                                          aria-label={tr('gnEditLinkTitle')}
                                          className="p-2 rounded-lg text-slate-500 hover:text-emerald-dark dark:hover:text-emerald-light hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition"
                                        >
                                          <Pencil size={14} />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => requestDeleteSharedLink(item)}
                                          aria-label={tr('gnDeleteLinkBtn')}
                                          className="p-2 rounded-lg text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition"
                                        >
                                          <Trash2 size={14} />
                                        </button>
                                      </div>
                                    )}
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2">
                                    {item.kind === 'classroom' && classroomInfo && (
                                      <>
                                        <a
                                          href={classroomInfo.openUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-xs font-bold transition min-h-[38px]"
                                        >
                                          <ExternalLink size={13} />
                                          <span>{tr('gnOpenClassroomBtn')}</span>
                                        </a>
                                        {classroomInfo.classCode && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              void handleCopyText(
                                                classroomInfo.classCode,
                                                `code_${item.linkId}`
                                              )
                                            }
                                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition min-h-[38px]"
                                          >
                                            <Copy size={13} />
                                            <span>
                                              {copiedId === `code_${item.linkId}`
                                                ? tr('gnCopiedBtn')
                                                : tr('gnCopyCodeBtn')}
                                            </span>
                                          </button>
                                        )}
                                      </>
                                    )}

                                    {item.kind === 'meet' && safeUrl && (
                                      <a
                                        href={safeUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-xs font-bold transition min-h-[38px]"
                                      >
                                        <Video size={13} />
                                        <span>{tr('gnJoinMeetBtn')}</span>
                                      </a>
                                    )}

                                    {item.kind === 'forms' && safeUrl && (
                                      <>
                                        <a
                                          href={safeUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-xs font-bold transition min-h-[38px]"
                                        >
                                          <ExternalLink size={13} />
                                          <span>{tr('gnOpenFormBtn')}</span>
                                        </a>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setExpandedEmbedIds((prev) => ({
                                              ...prev,
                                              [item.linkId]: !prev[item.linkId],
                                            }))
                                          }
                                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition min-h-[38px]"
                                        >
                                          {isPreviewOpen ? <EyeOff size={13} /> : <Eye size={13} />}
                                          <span>
                                            {isPreviewOpen
                                              ? tr('gnHideEmbedPreview')
                                              : tr('gnToggleEmbedPreview')}
                                          </span>
                                        </button>
                                      </>
                                    )}

                                    {item.kind === 'calendar' && calendarUrl && (
                                      <a
                                        href={calendarUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-xs font-bold transition min-h-[38px]"
                                      >
                                        <Calendar size={13} />
                                        <span>{tr('gnAddToGoogleCalendarBtn')}</span>
                                      </a>
                                    )}

                                    {item.kind === 'slides' && safeUrl && (
                                      <>
                                        <a
                                          href={safeUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-xs font-bold transition min-h-[38px]"
                                        >
                                          <ExternalLink size={13} />
                                          <span>{tr('gnOpenSlidesBtn')}</span>
                                        </a>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setExpandedEmbedIds((prev) => ({
                                              ...prev,
                                              [item.linkId]: !prev[item.linkId],
                                            }))
                                          }
                                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition min-h-[38px]"
                                        >
                                          {isPreviewOpen ? <EyeOff size={13} /> : <Eye size={13} />}
                                          <span>
                                            {isPreviewOpen
                                              ? tr('gnHideEmbedPreview')
                                              : tr('gnToggleEmbedPreview')}
                                          </span>
                                        </button>
                                      </>
                                    )}

                                    {item.kind === 'drive' && safeUrl && (
                                      <a
                                        href={safeUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-xs font-bold transition min-h-[38px]"
                                      >
                                        <HardDrive size={13} />
                                        <span>{tr('gnOpenDriveLinkBtn')}</span>
                                      </a>
                                    )}
                                  </div>

                                  {isPreviewOpen && (item.kind === 'forms' || item.kind === 'slides') && (
                                    embedUrl ? (
                                      <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white">
                                        <iframe
                                          title={item.title}
                                          src={embedUrl}
                                          loading="lazy"
                                          referrerPolicy="no-referrer-when-downgrade"
                                          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                                          allowFullScreen
                                          className={`w-full border-0 ${
                                            item.kind === 'forms' ? 'h-[480px]' : 'aspect-video min-h-[280px]'
                                          }`}
                                        />
                                      </div>
                                    ) : (
                                      <p className="text-xs text-slate-500 dark:text-slate-400 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                                        {tr('gnNoPreviewUrl')}
                                      </p>
                                    )
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* NEW TAB: DAFTAR PROFIL SINGKAT GURU NGAJI (PROTECTED FEMALE PHOTO + GENDER MATCH + RATING) */}
          {activeTab === 'teachers' && (
            <section className="bg-white dark:bg-dark-blue-card rounded-3xl border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-sm">
              <TeacherDirectory
                currentUserUid={activeTeacherUid}
                currentUserName={activeDisplayName || ''}
                currentUserEmail={activeEmail || ''}
                currentUserUsername={currentAccount?.username || ''}
                currentUserGender={viewerGender}
                isStudent={!isTeacherOrPrincipal}
                canInteractFirestore={Boolean(activeGoogleUser?.uid)}
              />
            </section>
          )}

          {/* TAB 7: KELAS GURU-MURID (FIREBASE VERIFIED CLASSROOM & EVALUATION) */}
          {activeTab === 'class_monitoring' && (
            <div className="space-y-5">
              {!isAppUserLoggedIn ? (
                <div className="bg-white dark:bg-dark-blue-card rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 text-center space-y-4 shadow-sm">
                  <div className="mx-auto w-12 h-12 rounded-2xl bg-emerald-dark/10 text-emerald-dark dark:text-emerald-light flex items-center justify-center">
                    <ShieldAlert size={24} />
                  </div>
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {tr('guruMuridTitle')}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
                    {tr('profileSignInRequiredDesc')}
                  </p>
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-dark text-white text-sm font-bold min-h-[44px]"
                  >
                    <span>{tr('profileGoToLoginBtn')}</span>
                  </Link>
                </div>
              ) : isTeacherOrPrincipal ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  {/* Left Column: Pending Requests + Active Students & Teaching Schedule */}
                  <div className="lg:col-span-5 space-y-4">
                    {/* 1. Permintaan Santri Baru (pending) */}
                    <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-amber-200 dark:border-amber-800/70 p-4 space-y-3 shadow-sm">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-sm font-extrabold text-amber-900 dark:text-amber-200 flex items-center gap-2">
                          <Clock size={16} className="text-amber-600 dark:text-amber-400" />
                          <span>{tr('gnPendingRequestsTitle')}</span>
                          <span className="text-xs font-semibold tabular-nums">
                            · {pendingStudentRequests.length}
                          </span>
                        </h2>
                        <button
                          type="button"
                          onClick={() => void loadTeacherMonitoring()}
                          disabled={monitoringLoading}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        >
                          <RefreshCw size={12} className={monitoringLoading ? 'animate-spin' : ''} />
                        </button>
                      </div>

                      {pendingStudentRequests.length === 0 ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {tr('gnPendingRequestsEmpty')}
                        </p>
                      ) : (
                        <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                          {pendingStudentRequests.map((req) => {
                            const busy = requestActionUid === req.studentUid;
                            return (
                              <div
                                key={req.studentUid}
                                className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/60 space-y-2"
                              >
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                    {req.studentName || req.studentUsername || req.studentUid}
                                  </p>
                                  <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                                    {req.studentEmail}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => void handleApproveRequest(req.studentUid)}
                                    className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-dark hover:bg-opacity-90 text-white text-xs font-bold transition min-h-[36px] disabled:opacity-60"
                                  >
                                    <CheckCircle2 size={13} />
                                    <span>{tr('gnApproveBtn')}</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => void handleRejectRequest(req.studentUid)}
                                    className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg border border-red-300 dark:border-red-700 bg-white dark:bg-slate-900 text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 text-xs font-bold transition min-h-[36px] disabled:opacity-60"
                                  >
                                    <X size={13} />
                                    <span>{tr('gnRejectBtn')}</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* 2. Daftar Santri Aktif (active) */}
                    <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 shadow-sm">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                          <Users size={16} className="text-emerald-dark dark:text-emerald-light" />
                          <span>{tr('gnActiveStudentsTitle')}</span>
                          <span className="text-xs font-semibold text-slate-500 tabular-nums">
                            · {assignedStudents.length}
                          </span>
                        </h2>
                        <button
                          type="button"
                          onClick={() => void loadTeacherMonitoring()}
                          disabled={monitoringLoading}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[36px]"
                        >
                          <RefreshCw size={13} className={monitoringLoading ? 'animate-spin' : ''} />
                          <span>{tr('wsRefreshBtn')}</span>
                        </button>
                      </div>

                      {assignedStudents.length === 0 ? (
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                          <p className="font-bold">{tr('guruMuridNoStudents')}</p>
                          <p>{tr('guruMuridTeacherLinkRequired')}</p>
                        </div>
                      ) : (
                        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                          {assignedStudents.map((stu) => {
                            const selected = selectedStudentUid === stu.studentUid;
                            return (
                              <div
                                key={stu.studentUid}
                                className={`p-3 rounded-xl border transition space-y-2 ${
                                  selected
                                    ? 'border-emerald-dark bg-emerald-50/70 dark:bg-emerald-900/25 dark:border-emerald-light'
                                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => setSelectedStudentUid(stu.studentUid)}
                                  className="w-full text-start"
                                >
                                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                    {stu.studentName || stu.studentUsername || stu.studentUid}
                                  </p>
                                  {stu.studentEmail && (
                                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                      {stu.studentEmail}
                                    </p>
                                  )}
                                </button>
                                <div className="flex justify-end">
                                  <Link
                                    to={`/profil?studentUid=${encodeURIComponent(stu.studentUid)}`}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-[11px] font-bold text-emerald-dark dark:text-emerald-light hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition"
                                  >
                                    <UserIcon size={12} />
                                    <span>{tr('gnViewProfileBtn')}</span>
                                  </Link>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Teaching Schedule Card */}
                    <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 shadow-sm">
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                        <Calendar size={16} className="text-emerald-dark dark:text-emerald-light" />
                        <span>{tr('guruMuridScheduleTitle')}</span>
                      </h3>

                      <form onSubmit={handleAddTeachingSchedule} className="space-y-2">
                        <input
                          type="text"
                          required
                          value={schedTitle}
                          onChange={(e) => setSchedTitle(e.target.value)}
                          placeholder={tr('guruMuridScheduleTopicLabel')}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={schedDay}
                            onChange={(e) => setSchedDay(e.target.value)}
                            placeholder={tr('guruMuridScheduleDayLabel')}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white"
                          />
                          <input
                            type="text"
                            value={schedTime}
                            onChange={(e) => setSchedTime(e.target.value)}
                            placeholder={tr('guruMuridScheduleTimeLabel')}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white"
                          />
                        </div>
                        <input
                          type="url"
                          value={schedMeetLink}
                          onChange={(e) => setSchedMeetLink(e.target.value)}
                          placeholder="https://meet.google.com/..."
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white"
                        />
                        <button
                          type="submit"
                          disabled={schedSaving}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-xs sm:text-sm font-bold transition min-h-[42px] disabled:opacity-60"
                        >
                          <Plus size={15} />
                          <span>{tr('guruMuridAddScheduleBtn')}</span>
                        </button>
                      </form>

                      {teachingSchedules.length === 0 ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {tr('guruMuridNoSchedule')}
                        </p>
                      ) : (
                        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                          {teachingSchedules.map((sched) => {
                            const safeMeet = validateHttpsUrl(sched.meetLink);
                            return (
                              <div
                                key={sched.scheduleId}
                                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-2"
                              >
                                <div className="min-w-0 space-y-0.5">
                                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                    {sched.title}
                                  </p>
                                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">
                                    {sched.dayLabel} · {sched.timeRange}
                                  </p>
                                  {safeMeet && (
                                    <a
                                      href={safeMeet}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                                    >
                                      <ExternalLink size={11} />
                                      <span>Google Meet</span>
                                    </a>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => void handleRemoveTeachingSchedule(sched.scheduleId)}
                                  className="p-1.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 shrink-0"
                                  aria-label={tr('wsDeleteBtn')}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Student Submissions & Teacher Evaluation */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4 shadow-sm">
                      <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                        <UploadCloud size={18} className="text-emerald-dark dark:text-emerald-light" />
                        <span>{tr('guruMuridSubmissionsTitle')}</span>
                        <span className="text-xs font-semibold text-slate-500 tabular-nums">
                          · {monitoringSubmissions.length}
                        </span>
                      </h2>

                      {monitoringSubmissions.length === 0 ? (
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 py-4">
                          {tr('guruMuridNoSubmissions')}
                        </p>
                      ) : (
                        <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                          {monitoringSubmissions.map((sub) => {
                            const isSelected =
                              selectedSubmission?.submissionId === sub.submissionId;
                            return (
                              <button
                                key={sub.submissionId}
                                type="button"
                                onClick={() => setSelectedSubmission(sub)}
                                className={`w-full text-left p-3.5 rounded-xl border transition flex flex-wrap items-center justify-between gap-2 ${
                                  isSelected
                                    ? 'border-emerald-dark bg-emerald-50/70 dark:bg-emerald-900/25 dark:border-emerald-light'
                                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                                }`}
                              >
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                    {sub.ayahReference}
                                  </p>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                                    {tr('guruMuridAiAnalysisLabel')}: {sub.aiAnalysis?.score ?? 0}%
                                  </p>
                                </div>
                                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                                  {sub.status === 'reviewed'
                                    ? tr('guruMuridStatusReviewed')
                                    : sub.status === 'revision_required'
                                    ? tr('guruMuridStatusRevision')
                                    : sub.status === 'processing'
                                    ? tr('guruMuridStatusProcessing')
                                    : tr('guruMuridStatusUploaded')}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {selectedSubmission && (
                      <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4 shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                          <div>
                            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                              {selectedSubmission.ayahReference}
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {selectedSubmission.studentName}
                            </p>
                          </div>
                          {submissionAudioUrls[selectedSubmission.submissionId] ? (
                            <audio
                              controls
                              src={submissionAudioUrls[selectedSubmission.submissionId]}
                              className="h-9 max-w-full"
                            />
                          ) : (
                            <button
                              type="button"
                              onClick={() => void handleLoadMonitoringAudio(selectedSubmission)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 dark:bg-slate-700 text-white text-xs font-bold min-h-[38px]"
                            >
                              <Play size={14} />
                              <span>{tr('listenToCorrectPronunciation')}</span>
                            </button>
                          )}
                        </div>

                        {/* Immutable AI Analysis Summary */}
                        <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 space-y-1.5">
                          <p className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300 uppercase">
                            {tr('guruMuridAiAnalysisLabel')} · {selectedSubmission.aiAnalysis?.score ?? 0}%
                          </p>
                          {selectedSubmission.aiAnalysis?.feedback && (
                            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                              {selectedSubmission.aiAnalysis.feedback}
                            </p>
                          )}
                        </div>

                        {/* Teacher Feedback Evaluation Form */}
                        <form onSubmit={handleSaveTeacherFeedback} className="space-y-3">
                          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                            <MessageSquare size={15} className="text-emerald-dark dark:text-emerald-light" />
                            <span>{tr('guruMuridWriteFeedbackTitle')}</span>
                          </h4>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                                {tr('guruMuridRatingLabel')}
                              </label>
                              <select
                                value={fbRating}
                                onChange={(e) => setFbRating(Number(e.target.value))}
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                              >
                                {[5, 4, 3, 2, 1].map((r) => (
                                  <option key={r} value={r}>
                                    {r} / 5
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                                {tr('guruMuridStatusLabel')}
                              </label>
                              <select
                                value={fbStatus}
                                onChange={(e) =>
                                  setFbStatus(
                                    e.target.value === 'revision_required'
                                      ? 'revision_required'
                                      : 'reviewed'
                                  )
                                }
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                              >
                                <option value="reviewed">{tr('guruMuridStatusReviewed')}</option>
                                <option value="revision_required">
                                  {tr('guruMuridStatusRevision')}
                                </option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                              {tr('guruMuridNotesLabel')}
                            </label>
                            <textarea
                              rows={2}
                              value={fbNotes}
                              onChange={(e) => setFbNotes(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                              {tr('guruMuridCorrectionLabel')}
                            </label>
                            <textarea
                              rows={2}
                              value={fbCorrection}
                              onChange={(e) => setFbCorrection(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={fbSaving}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-sm font-bold transition min-h-[44px] disabled:opacity-60"
                          >
                            <Send size={15} />
                            <span>{tr('guruMuridSaveFeedbackBtn')}</span>
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* Student View: My Cloud Submissions & Teacher Feedback */
                <div className="bg-white dark:bg-dark-blue-card rounded-3xl border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-4 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div>
                      <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                        <UploadCloud size={18} className="text-emerald-dark dark:text-emerald-light" />
                        <span>{tr('guruMuridMySubmissionsTitle')}</span>
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {tr('guruMuridSubtitle')}
                      </p>
                    </div>
                    <Link
                      to="/setoran-berhadiah"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-dark text-white text-xs font-bold hover:bg-opacity-90 transition min-h-[40px]"
                    >
                      <UploadCloud size={14} />
                      <span>{tr('guruMuridSubmitCloudBtn')}</span>
                    </Link>
                  </div>

                  {monitoringSubmissions.length === 0 ? (
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 py-4">
                      {tr('guruMuridNoSubmissions')}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {monitoringSubmissions.map((sub) => {
                        const fbList = feedbackMap[sub.submissionId] || [];
                        return (
                          <div
                            key={sub.submissionId}
                            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="text-sm font-bold text-slate-900 dark:text-white">
                                  {sub.ayahReference}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                                  {tr('guruMuridAiAnalysisLabel')}: {sub.aiAnalysis?.score ?? 0}%
                                </p>
                              </div>
                              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200">
                                {sub.status === 'reviewed'
                                  ? tr('guruMuridStatusReviewed')
                                  : sub.status === 'revision_required'
                                  ? tr('guruMuridStatusRevision')
                                  : sub.status === 'processing'
                                  ? tr('guruMuridStatusProcessing')
                                  : tr('guruMuridStatusUploaded')}
                              </span>
                            </div>

                            {submissionAudioUrls[sub.submissionId] ? (
                              <audio
                                controls
                                src={submissionAudioUrls[sub.submissionId]}
                                className="w-full h-9"
                              />
                            ) : (
                              <button
                                type="button"
                                onClick={() => void handleLoadMonitoringAudio(sub)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200"
                              >
                                <Play size={14} />
                                <span>{tr('listenToCorrectPronunciation')}</span>
                              </button>
                            )}

                            {fbList.length > 0 && (
                              <div className="p-3 rounded-xl bg-white dark:bg-slate-900/70 border border-emerald-200 dark:border-emerald-800/60 space-y-1.5">
                                <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                                  <MessageSquare size={14} />
                                  <span>{tr('guruMuridTeacherFeedbackLabel')}</span>
                                </p>
                                {fbList.map((fb) => (
                                  <div
                                    key={fb.teacherUid}
                                    className="space-y-1 text-xs text-slate-700 dark:text-slate-200"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-bold">{fb.teacherName}</span>
                                      <span className="inline-flex items-center gap-1 text-amber-500 font-bold tabular-nums">
                                        <Star size={12} fill="currentColor" />
                                        {fb.rating}/5
                                      </span>
                                    </div>
                                    {fb.notes && <p>{fb.notes}</p>}
                                    {fb.correction && (
                                      <p className="text-emerald-800 dark:text-emerald-200 font-semibold">
                                        {tr('guruMuridCorrectionLabel')}: {fb.correction}
                                      </p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Persisted Guru Ngaji Activity History (Firestore + Local Cache) */}
      <section className="bg-white dark:bg-dark-blue-card rounded-3xl border border-slate-200 dark:border-slate-700 p-4 sm:p-6 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen size={17} className="text-emerald-dark dark:text-emerald-light shrink-0" />
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
              {tr('gnSavedHistoryTitle')}
            </h2>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                savedRecordsSource === 'firestore'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
                  : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'
              }`}
            >
              {savedRecordsSource === 'firestore'
                ? tr('gnSourceFirestore')
                : tr('gnSourceLocal')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => void refreshSavedRecords()}
            disabled={savedRecordsLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <RefreshCw size={12} className={savedRecordsLoading ? 'animate-spin' : ''} />
            <span>{tr('wsRefreshBtn')}</span>
          </button>
        </div>

        {savedRecords.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {tr('gnSavedHistoryEmpty')}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {savedRecords.slice(0, 12).map((rec) => {
              const safeUrl = validateHttpsUrl(rec.externalUrl);
              return (
                <div
                  key={rec.recordId}
                  className="flex items-start justify-between gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-xs"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-1.5 py-0.5 rounded bg-emerald-dark/10 dark:bg-emerald-light/15 text-emerald-dark dark:text-emerald-light text-[10px] font-bold uppercase">
                        {rec.kind}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white truncate">
                        {rec.title}
                      </span>
                    </div>
                    {rec.subtitle && (
                      <p className="text-slate-500 dark:text-slate-400 truncate">{rec.subtitle}</p>
                    )}
                    <p className="text-[10px] text-slate-400 tabular-nums">
                      {new Date(rec.createdAtIso).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg text-emerald-dark dark:text-emerald-light hover:bg-emerald-100/70 dark:hover:bg-emerald-900/40"
                        aria-label={tr('wsOpenExternal')}
                      >
                        <ExternalLink size={13} />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        void deleteGuruNgajiRecord(rec.recordId).then(() => refreshSavedRecords());
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                      aria-label={tr('wsDeleteBtn')}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Mandatory User Confirmation Dialog for Deletions */}
      {pendingConfirm && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ws-confirm-dialog-title"
          onClick={() => !isConfirmExecuting && setPendingConfirm(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-dark-blue-card rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  pendingConfirm.isDestructive
                    ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                    : 'bg-emerald-dark/10 text-emerald-dark dark:bg-emerald-light/15 dark:text-emerald-light'
                }`}
              >
                <ShieldAlert size={20} />
              </div>
              <div className="min-w-0">
                <h3
                  id="ws-confirm-dialog-title"
                  className="text-base font-extrabold text-slate-900 dark:text-white"
                >
                  {pendingConfirm.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {pendingConfirm.description}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isConfirmExecuting}
                onClick={() => setPendingConfirm(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[44px]"
              >
                {tr('wsCancelBtn')}
              </button>
              <button
                type="button"
                disabled={isConfirmExecuting}
                onClick={() => void executeConfirmedAction()}
                className={`px-5 py-2.5 rounded-xl text-white text-sm font-bold transition min-h-[44px] ${
                  pendingConfirm.isDestructive
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-emerald-dark hover:bg-opacity-90'
                }`}
              >
                {isConfirmExecuting ? '...' : pendingConfirm.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GuruNgaji;
