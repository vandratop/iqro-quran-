import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  FileText,
  GraduationCap,
  HardDrive,
  Loader2,
  LogOut,
  MessageSquare,
  Play,
  Plus,
  Presentation,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
  UploadCloud,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { useFirebase } from '../contexts/FirebaseContext';
import { useUserAccount } from '../contexts/UserAccountContext';
import {
  ClassifiedWorkspaceApiError,
  classifyWorkspaceApiError,
  getWorkspaceAccessToken,
  getWorkspaceAuthErrorCode,
  googleWorkspaceLogout,
  googleWorkspaceRedirectSignIn,
  googleWorkspaceSignIn,
  hasWorkspaceFeatureScope,
  initGoogleWorkspaceAuth,
  invalidateWorkspaceAccessToken,
  isWorkspaceAuthCancelled,
  requestWorkspaceFeatureAccess,
  sanitizeWorkspaceAuthMessage,
  WorkspaceFeature,
} from '../services/googleWorkspaceAuth';
import {
  deleteGuruNgajiRecord,
  GuruNgajiRecord,
  listUserGuruNgajiRecords,
  saveGuruNgajiRecord,
} from '../services/guruNgajiDbService';
import {
  addGoogleFormQuestion,
  addSlideWithText,
  CalendarEvent,
  CalendarSummary,
  ClassroomAnnouncement,
  ClassroomCourse,
  ClassroomCourseWork,
  ClassroomStudent,
  ClassroomStudentSubmission,
  createCalendarEvent,
  createClassroomCourse,
  createCourseAnnouncement,
  createCourseWork,
  createGoogleForm,
  createMeetSpace,
  createPresentation,
  deleteCalendarEvent,
  deleteClassroomCourse,
  DriveFormFile,
  DrivePresentationFile,
  extractMeetUriFromEvent,
  getGoogleForm,
  getMeetSpace,
  getPresentation,
  GoogleFormDetail,
  GoogleFormResponseItem,
  GooglePresentation,
  GoogleWorkspaceApiError,
  listCalendarEvents,
  listCalendars,
  listClassroomCourses,
  listCourseAnnouncements,
  listCourseStudents,
  listCourseWork,
  listDriveForms,
  listDrivePresentations,
  listFormResponses,
  listStudentSubmissions,
  MeetAccessType,
  MeetSpace,
  safeHttpsUrl,
  updateMeetSpaceConfig,
} from '../services/googleWorkspaceApi';
import GoogleDriveSyncPanel from '../components/drive/GoogleDriveSyncPanel';
import { isGoogleOrGmailUser } from '../utils/authHelpers';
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

const GuruNgaji: React.FC = () => {
  const { t, isRTL, currentLanguage } = useTranslation();
  const { firebaseUser, effectiveRole } = useFirebase();
  const { currentAccount, refreshAccount } = useUserAccount();

  // Google Auth State (in-memory access token only)
  const [workspaceUser, setWorkspaceUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    getWorkspaceAccessToken()
  );
  const [needsAuth, setNeedsAuth] = useState<boolean>(() => !getWorkspaceAccessToken());
  const [isLoggingIn, setIsLoggingIn] = useState(false);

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
  const hasGoogleOrGmailAccess = isGoogleOrGmailUser(activeGoogleUser, currentAccount);
  const isAppUserLoggedIn = Boolean(activeGoogleUser || activeEmail);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
  }, [activeGoogleUser?.photoURL]);

  // Navigation & Feedback State
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('classroom');
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusErrorMeta, setStatusErrorMeta] = useState<ClassifiedWorkspaceApiError | null>(null);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);
  const [authErrorCode, setAuthErrorCode] = useState<string | null>(null);
  const [failedAuthFeature, setFailedAuthFeature] = useState<WorkspaceFeature | null>(null);
  const [grantedFeatureVersion, setGrantedFeatureVersion] = useState(0);
  const [savedRecords, setSavedRecords] = useState<GuruNgajiRecord[]>([]);
  const [savedRecordsSource, setSavedRecordsSource] = useState<'firestore' | 'local'>('local');
  const [savedRecordsLoading, setSavedRecordsLoading] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);
  const [isConfirmExecuting, setIsConfirmExecuting] = useState(false);
  const attemptedTabsRef = useRef<Set<WorkspaceTab>>(new Set());

  // Classroom State
  const [courses, setCourses] = useState<ClassroomCourse[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [courseDetailLoading, setCourseDetailLoading] = useState(false);
  const [announcements, setAnnouncements] = useState<ClassroomAnnouncement[]>([]);
  const [courseWorkList, setCourseWorkList] = useState<ClassroomCourseWork[]>([]);
  const [students, setStudents] = useState<ClassroomStudent[]>([]);
  const [submissionsByWork, setSubmissionsByWork] = useState<
    Record<string, ClassroomStudentSubmission[]>
  >({});

  // Classroom Forms
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseSection, setNewCourseSection] = useState('');
  const [newAnnouncementText, setNewAnnouncementText] = useState('');
  const [newAssignmentTitle, setNewAssignmentTitle] = useState('');
  const [newAssignmentDesc, setNewAssignmentDesc] = useState('');

  // Meet & Live Mentoring Scheduler State
  const [meetAccessType, setMeetAccessType] = useState<MeetAccessType>('OPEN');
  const [activeMeetSpace, setActiveMeetSpace] = useState<MeetSpace | null>(null);
  const [meetLookupInput, setMeetLookupInput] = useState('');
  const [meetEditAccess, setMeetEditAccess] = useState<MeetAccessType>('OPEN');
  const [meetLoading, setMeetLoading] = useState(false);
  const [copiedMeetUrl, setCopiedMeetUrl] = useState(false);
  const [meetScheduleTitle, setMeetScheduleTitle] = useState('');
  const [meetScheduleNotes, setMeetScheduleNotes] = useState('');
  const [meetScheduleStart, setMeetScheduleStart] = useState(() => {
    const d = new Date(Date.now() + 60 * 60 * 1000);
    d.setMinutes(0, 0, 0);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  });
  const [meetScheduleDuration, setMeetScheduleDuration] = useState<number>(45);
  const [meetScheduleAttendees, setMeetScheduleAttendees] = useState('');
  const [lastScheduledMeetEvent, setLastScheduledMeetEvent] =
    useState<CalendarEvent | null>(null);
  const [meetScheduleFilter, setMeetScheduleFilter] = useState<'meet' | 'all'>('meet');
  const [copiedInviteId, setCopiedInviteId] = useState<string | null>(null);

  // Forms State
  const [driveForms, setDriveForms] = useState<DriveFormFile[]>([]);
  const [formsLoading, setFormsLoading] = useState(false);
  const [formIdInput, setFormIdInput] = useState('');
  const [selectedForm, setSelectedForm] = useState<GoogleFormDetail | null>(null);
  const [formResponses, setFormResponses] = useState<GoogleFormResponseItem[]>([]);
  const [formDetailLoading, setFormDetailLoading] = useState(false);
  const [newFormTitle, setNewFormTitle] = useState('');
  const [newQuestionTitle, setNewQuestionTitle] = useState('');
  const [newQuestionType, setNewQuestionType] = useState<
    'TEXT' | 'PARAGRAPH' | 'MULTIPLE_CHOICE'
  >('MULTIPLE_CHOICE');
  const [newQuestionOptions, setNewQuestionOptions] = useState('Ba, Mim, Nun');

  // Calendar State
  const [calendars, setCalendars] = useState<CalendarSummary[]>([]);
  const [selectedCalendarId, setSelectedCalendarId] = useState<string>('primary');
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [newEventSummary, setNewEventSummary] = useState('');
  const [newEventDescription, setNewEventDescription] = useState('');
  const [newEventLocation, setNewEventLocation] = useState('');
  const [newEventAttachMeet, setNewEventAttachMeet] = useState(false);
  const [newEventStart, setNewEventStart] = useState(() => {
    const d = new Date(Date.now() + 60 * 60 * 1000);
    d.setMinutes(0, 0, 0);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  });
  const [newEventEnd, setNewEventEnd] = useState(() => {
    const d = new Date(Date.now() + 2 * 60 * 60 * 1000);
    d.setMinutes(0, 0, 0);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  });

  // Slides State
  const [drivePresentations, setDrivePresentations] = useState<DrivePresentationFile[]>([]);
  const [slidesLoading, setSlidesLoading] = useState(false);
  const [presentationIdInput, setPresentationIdInput] = useState('');
  const [selectedPresentation, setSelectedPresentation] =
    useState<GooglePresentation | null>(null);
  const [presentationDetailLoading, setPresentationDetailLoading] = useState(false);
  const [newPresentationTitle, setNewPresentationTitle] = useState('');
  const [newSlideHeading, setNewSlideHeading] = useState('');
  const [newSlideBody, setNewSlideBody] = useState('');

  // Kelas Guru-Murid (Firebase Classroom Monitoring & Evaluation)
  const resolvedRole =
    currentAccount?.role && currentAccount.role !== 'siswa'
      ? currentAccount.role
      : effectiveRole;
  const isTeacherOrPrincipal =
    resolvedRole === 'guru_admin' || resolvedRole === 'kepala_sekolah';
  const [assignedStudents, setAssignedStudents] = useState<AssignedStudentLink[]>([]);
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

  const isId = currentLanguage === 'id';

  const refreshSavedRecords = useCallback(async (uidOverride?: string | null) => {
    setSavedRecordsLoading(true);
    try {
      const res = await listUserGuruNgajiRecords(uidOverride || activeGoogleUser?.uid || null);
      setSavedRecords(res.records);
      setSavedRecordsSource(res.source);
    } finally {
      setSavedRecordsLoading(false);
    }
  }, [activeGoogleUser?.uid]);

  useEffect(() => {
    void refreshSavedRecords(activeGoogleUser?.uid || null);
  }, [activeGoogleUser?.uid, refreshSavedRecords]);

  const handleApiError = useCallback(
    (err: unknown) => {
      const classified = classifyWorkspaceApiError(err);
      if (classified.kind === 'auth_expired') {
        attemptedTabsRef.current.clear();
        invalidateWorkspaceAccessToken();
        setAccessToken(null);
        setNeedsAuth(true);
        setStatusErrorMeta(null);
        setStatusError(tr('wsReconnectPrompt'));
        return;
      }
      if (classified.kind === 'insufficient_scope') {
        setStatusErrorMeta(classified);
        setStatusError(
          isId
            ? `Izin Google Workspace pada sesi ini belum lengkap. Silakan hubungkan ulang akun Google (${tr('wsTabDrive')} & ${tr('guruMuridTabLabel')} tetap tersedia).`
            : `${tr('wsReconnectPrompt')} (${tr('wsTabDrive')} & ${tr('guruMuridTabLabel')} remain available.)`
        );
        return;
      }
      if (classified.kind === 'service_disabled') {
        const svc = classified.serviceName || 'Google Workspace API';
        setStatusErrorMeta(classified);
        setStatusError(
          isId
            ? `${svc} belum diaktifkan di Google Cloud Console (atau membutuhkan akun Google Workspace yang memenuhi syarat). Aktifkan API tersebut lalu coba lagi. Tab lain dan riwayat Cloud Firestore tetap dapat diakses.`
            : `${svc} is not enabled in Google Cloud Console yet (or requires an eligible Google Workspace account). Enable it and retry. Other tabs and Cloud Firestore history remain accessible.`
        );
        return;
      }
      if (err instanceof GoogleWorkspaceApiError && err.status === 403) {
        setStatusErrorMeta(classified);
        setStatusError(
          sanitizeWorkspaceAuthMessage(err.message, tr('wsReconnectPrompt')) ||
            tr('wsReconnectPrompt')
        );
        return;
      }
      setStatusErrorMeta(null);
      const msg = sanitizeWorkspaceAuthMessage(err, tr('wsAuthFailed'));
      if (msg) {
        setStatusError(msg);
      }
    },
    [isId, tr]
  );

  // Auth listener
  useEffect(() => {
    void refreshAccount();
  }, [refreshAccount]);

  useEffect(() => {
    const unsubscribe = initGoogleWorkspaceAuth(
      (user, token) => {
        setWorkspaceUser(user);
        setAccessToken(token);
        setNeedsAuth(false);
      },
      (user) => {
        setWorkspaceUser(user);
        setAccessToken(null);
        setNeedsAuth(true);
      }
    );
    return unsubscribe;
  }, []);

  const loadCourses = useCallback(
    async (tokenOverride?: string) => {
      const token = tokenOverride || accessToken || getWorkspaceAccessToken();
      if (!token) {
        setNeedsAuth(true);
        return;
      }
      setCoursesLoading(true);
      setStatusError(null);
      try {
        const list = await listClassroomCourses(token);
        setCourses(list);
        setSelectedCourseId((prev) => {
          if (prev && list.some((c) => c.id === prev)) return prev;
          return list[0]?.id || null;
        });
      } catch (err) {
        handleApiError(err);
      } finally {
        setCoursesLoading(false);
      }
    },
    [accessToken, handleApiError]
  );

  const loadCourseDetails = useCallback(
    async (courseId: string) => {
      const token = accessToken || getWorkspaceAccessToken();
      if (!token) {
        setNeedsAuth(true);
        return;
      }
      setCourseDetailLoading(true);
      setStatusError(null);
      try {
        const [ann, work, stu] = await Promise.all([
          listCourseAnnouncements(token, courseId).catch(() => []),
          listCourseWork(token, courseId).catch(() => []),
          listCourseStudents(token, courseId).catch(() => []),
        ]);
        setAnnouncements(ann);
        setCourseWorkList(work);
        setStudents(stu);
        setSubmissionsByWork({});
      } catch (err) {
        handleApiError(err);
      } finally {
        setCourseDetailLoading(false);
      }
    },
    [accessToken, handleApiError]
  );

  const loadDriveForms = useCallback(
    async (tokenOverride?: string) => {
      const token = tokenOverride || accessToken || getWorkspaceAccessToken();
      if (!token) {
        setNeedsAuth(true);
        return;
      }
      setFormsLoading(true);
      setStatusError(null);
      try {
        const files = await listDriveForms(token);
        setDriveForms(files);
      } catch (err) {
        handleApiError(err);
      } finally {
        setFormsLoading(false);
      }
    },
    [accessToken, handleApiError]
  );

  const loadFormDetail = useCallback(
    async (formId: string) => {
      const token = accessToken || getWorkspaceAccessToken();
      if (!token || !formId.trim()) return;
      setFormDetailLoading(true);
      setStatusError(null);
      try {
        const [detail, responses] = await Promise.all([
          getGoogleForm(token, formId),
          listFormResponses(token, formId).catch(() => []),
        ]);
        setSelectedForm(detail);
        setFormResponses(responses);
      } catch (err) {
        handleApiError(err);
      } finally {
        setFormDetailLoading(false);
      }
    },
    [accessToken, handleApiError]
  );

  const loadCalendarWorkspace = useCallback(
    async (tokenOverride?: string, calendarIdOverride?: string) => {
      const token = tokenOverride || accessToken || getWorkspaceAccessToken();
      if (!token) {
        setNeedsAuth(true);
        return;
      }
      setCalendarLoading(true);
      setStatusError(null);
      try {
        const calList = await listCalendars(token);
        setCalendars(calList);
        const targetCal =
          calendarIdOverride ||
          selectedCalendarId ||
          calList.find((c) => c.primary)?.id ||
          'primary';
        if (targetCal !== selectedCalendarId) {
          setSelectedCalendarId(targetCal);
        }
        const events = await listCalendarEvents(token, targetCal);
        setCalendarEvents(events);
      } catch (err) {
        handleApiError(err);
      } finally {
        setCalendarLoading(false);
      }
    },
    [accessToken, selectedCalendarId, handleApiError]
  );

  const loadDrivePresentations = useCallback(
    async (tokenOverride?: string) => {
      const token = tokenOverride || accessToken || getWorkspaceAccessToken();
      if (!token) {
        setNeedsAuth(true);
        return;
      }
      setSlidesLoading(true);
      setStatusError(null);
      try {
        const files = await listDrivePresentations(token);
        setDrivePresentations(files);
      } catch (err) {
        handleApiError(err);
      } finally {
        setSlidesLoading(false);
      }
    },
    [accessToken, handleApiError]
  );

  const loadPresentationDetail = useCallback(
    async (presentationId: string) => {
      const token = accessToken || getWorkspaceAccessToken();
      if (!token || !presentationId.trim()) return;
      setPresentationDetailLoading(true);
      setStatusError(null);
      try {
        const deck = await getPresentation(token, presentationId);
        setSelectedPresentation(deck);
      } catch (err) {
        handleApiError(err);
      } finally {
        setPresentationDetailLoading(false);
      }
    },
    [accessToken, handleApiError]
  );

  // Automatically fetch initial data once per tab only after that feature's incremental scope is granted
  useEffect(() => {
    if (!accessToken || needsAuth) return;
    if (attemptedTabsRef.current.has(activeTab)) return;

    if (activeTab === 'classroom' && hasWorkspaceFeatureScope('classroom') && !coursesLoading) {
      attemptedTabsRef.current.add('classroom');
      void loadCourses(accessToken);
    } else if (activeTab === 'forms' && hasWorkspaceFeatureScope('forms') && !formsLoading) {
      attemptedTabsRef.current.add('forms');
      void loadDriveForms(accessToken);
    } else if (
      (activeTab === 'calendar' || activeTab === 'meet') &&
      hasWorkspaceFeatureScope('calendar') &&
      !calendarLoading
    ) {
      attemptedTabsRef.current.add('calendar');
      void loadCalendarWorkspace(accessToken);
    } else if (activeTab === 'slides' && hasWorkspaceFeatureScope('slides') && !slidesLoading) {
      attemptedTabsRef.current.add('slides');
      void loadDrivePresentations(accessToken);
    }
  }, [
    accessToken,
    needsAuth,
    activeTab,
    grantedFeatureVersion,
    coursesLoading,
    formsLoading,
    calendarLoading,
    slidesLoading,
    loadCourses,
    loadDriveForms,
    loadCalendarWorkspace,
    loadDrivePresentations,
  ]);

  useEffect(() => {
    if (selectedCourseId && accessToken && !needsAuth) {
      loadCourseDetails(selectedCourseId);
    }
  }, [selectedCourseId, accessToken, needsAuth, loadCourseDetails]);

  const activeTabFeature: WorkspaceFeature | null =
    activeTab === 'classroom' ||
    activeTab === 'meet' ||
    activeTab === 'forms' ||
    activeTab === 'calendar' ||
    activeTab === 'slides' ||
    activeTab === 'drive'
      ? activeTab
      : null;

  const isActiveTabFeatureAuthorized =
    !activeTabFeature || activeTabFeature === 'drive'
      ? true
      : hasWorkspaceFeatureScope(activeTabFeature);

  const featureDisplayName = (feature: WorkspaceFeature): string => {
    switch (feature) {
      case 'classroom':
        return 'Google Classroom';
      case 'meet':
        return 'Google Meet';
      case 'forms':
        return 'Google Forms';
      case 'calendar':
        return 'Google Calendar';
      case 'slides':
        return 'Google Slides';
      case 'drive':
        return 'Google Drive';
    }
  };

  const handleGoogleLogin = async () => {
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    setStatusError(null);
    setStatusErrorMeta(null);
    setAuthErrorCode(null);
    setFailedAuthFeature(null);
    setStatusSuccess(null);
    try {
      // Request ONLY basic scopes (openid, email, profile) with clean root URL
      const { user, accessToken: freshToken } = await googleWorkspaceSignIn(activeEmail, {
        scopeMode: 'basic',
        returnRoute: '/guru-ngaji',
      });
      attemptedTabsRef.current.clear();
      setWorkspaceUser(user);
      setAccessToken(freshToken);
      setNeedsAuth(false);
      setStatusSuccess(
        'Akun Google berhasil terhubung. Klik tab fitur (Classroom, Meet, Forms, Calendar, Slides, atau Drive) untuk memberi izin sesuai kebutuhan.'
      );
    } catch (err) {
      const code = getWorkspaceAuthErrorCode(err);
      setAuthErrorCode(code || null);
      setFailedAuthFeature(null);
      if (isWorkspaceAuthCancelled(err)) {
        setStatusError(
          'Popup login Google ditutup sebelum selesai. Silakan klik "Masuk dengan Google" untuk mencoba lagi.'
        );
      } else {
        setStatusError(
          sanitizeWorkspaceAuthMessage(
            err,
            'Gagal menghubungkan akun Google. Pastikan popup diizinkan atau gunakan tombol login redirect di bawah.'
          ) ||
            'Gagal menghubungkan akun Google. Pastikan popup diizinkan atau gunakan tombol login redirect di bawah.'
        );
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleConnectFeature = async (feature: WorkspaceFeature) => {
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    setStatusError(null);
    setStatusErrorMeta(null);
    setAuthErrorCode(null);
    setFailedAuthFeature(null);
    setStatusSuccess(null);
    try {
      const { user, accessToken: freshToken } = await requestWorkspaceFeatureAccess(
        feature,
        activeEmail,
        '/guru-ngaji'
      );
      attemptedTabsRef.current.delete(feature);
      setWorkspaceUser(user);
      setAccessToken(freshToken);
      setNeedsAuth(false);
      setGrantedFeatureVersion((v) => v + 1);
      setStatusSuccess(`Izin ${featureDisplayName(feature)} berhasil dihubungkan.`);
    } catch (err) {
      const code = getWorkspaceAuthErrorCode(err);
      setAuthErrorCode(code || null);
      setFailedAuthFeature(feature);
      if (isWorkspaceAuthCancelled(err)) {
        setStatusError(
          `Popup otorisasi ${featureDisplayName(feature)} ditutup sebelum selesai. Silakan coba lagi.`
        );
      } else {
        setStatusError(
          sanitizeWorkspaceAuthMessage(
            err,
            `Gagal menghubungkan ${featureDisplayName(feature)}. Silakan izinkan popup atau coba login redirect.`
          ) ||
            `Gagal menghubungkan ${featureDisplayName(feature)}. Silakan izinkan popup atau coba login redirect.`
        );
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRedirectFallback = async (feature?: WorkspaceFeature) => {
    setIsLoggingIn(true);
    setStatusError(null);
    setAuthErrorCode(null);
    setFailedAuthFeature(null);
    try {
      await googleWorkspaceRedirectSignIn(activeEmail, {
        scopeMode: feature ? undefined : 'basic',
        feature,
        returnRoute: '/guru-ngaji',
      });
    } catch (err) {
      setStatusError(
        sanitizeWorkspaceAuthMessage(
          err,
          'Gagal membuka halaman login Google. Silakan coba lagi.'
        ) || 'Gagal membuka halaman login Google. Silakan coba lagi.'
      );
      setIsLoggingIn(false);
    }
  };

  const handleGoogleLogout = async () => {
    await googleWorkspaceLogout();
    attemptedTabsRef.current.clear();
    setWorkspaceUser(null);
    setAccessToken(null);
    setNeedsAuth(true);
    setCourses([]);
    setSelectedCourseId(null);
    setAnnouncements([]);
    setCourseWorkList([]);
    setStudents([]);
    setActiveMeetSpace(null);
    setLastScheduledMeetEvent(null);
    setDriveForms([]);
    setSelectedForm(null);
    setFormResponses([]);
    setCalendars([]);
    setCalendarEvents([]);
    setDrivePresentations([]);
    setSelectedPresentation(null);
    setStatusSuccess(null);
    setStatusError(null);
  };

  const executeConfirmedAction = async () => {
    if (!pendingConfirm) return;
    setIsConfirmExecuting(true);
    setStatusError(null);
    setStatusSuccess(null);
    try {
      await pendingConfirm.onConfirm();
      setPendingConfirm(null);
      setStatusSuccess(tr('wsActionSuccess'));
    } catch (err) {
      setPendingConfirm(null);
      handleApiError(err);
    } finally {
      setIsConfirmExecuting(false);
    }
  };

  // Classroom confirmed mutations
  const requestCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newCourseName.trim();
    if (!name) return;
    setPendingConfirm({
      title: tr('wsConfirmActionTitle'),
      description: tr('wsConfirmCreateCourse', { name }),
      confirmLabel: tr('wsCreateCourseBtn'),
      onConfirm: async () => {
        const token = accessToken || getWorkspaceAccessToken();
        if (!token) {
          setNeedsAuth(true);
          return;
        }
        const created = await createClassroomCourse(token, {
          name,
          section: newCourseSection.trim() || undefined,
          descriptionHeading: 'IQRO QURAN',
        });
        await saveGuruNgajiRecord({
          kind: 'classroom',
          title: created.name || name,
          subtitle: created.section || newCourseSection.trim() || 'Google Classroom',
          externalId: created.id,
          externalUrl: created.alternateLink,
          status: 'active',
        });
        await refreshSavedRecords();
        setNewCourseName('');
        setNewCourseSection('');
        await loadCourses(token);
        if (created.id) setSelectedCourseId(created.id);
      },
    });
  };

  const requestDeleteCourse = (course: ClassroomCourse) => {
    setPendingConfirm({
      title: tr('wsConfirmActionTitle'),
      description: tr('wsConfirmDeleteCourse', { name: course.name }),
      confirmLabel: tr('wsDeleteBtn'),
      isDestructive: true,
      onConfirm: async () => {
        const token = accessToken || getWorkspaceAccessToken();
        if (!token) {
          setNeedsAuth(true);
          return;
        }
        await deleteClassroomCourse(token, course.id);
        await loadCourses(token);
      },
    });
  };

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) || null;

  const requestPostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newAnnouncementText.trim();
    if (!text || !selectedCourse) return;
    setPendingConfirm({
      title: tr('wsConfirmActionTitle'),
      description: tr('wsConfirmPostAnnouncement', { course: selectedCourse.name }),
      confirmLabel: tr('wsPostAnnouncementBtn'),
      onConfirm: async () => {
        const token = accessToken || getWorkspaceAccessToken();
        if (!token) {
          setNeedsAuth(true);
          return;
        }
        await createCourseAnnouncement(token, selectedCourse.id, text);
        setNewAnnouncementText('');
        await loadCourseDetails(selectedCourse.id);
      },
    });
  };

  const requestCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newAssignmentTitle.trim();
    if (!title || !selectedCourse) return;
    setPendingConfirm({
      title: tr('wsConfirmActionTitle'),
      description: tr('wsConfirmCreateAssignment', {
        title,
        course: selectedCourse.name,
      }),
      confirmLabel: tr('wsCreateAssignmentBtn'),
      onConfirm: async () => {
        const token = accessToken || getWorkspaceAccessToken();
        if (!token) {
          setNeedsAuth(true);
          return;
        }
        await createCourseWork(token, selectedCourse.id, {
          title,
          description: newAssignmentDesc.trim() || undefined,
          maxPoints: 100,
        });
        setNewAssignmentTitle('');
        setNewAssignmentDesc('');
        await loadCourseDetails(selectedCourse.id);
      },
    });
  };

  const handleLoadSubmissions = async (courseWorkId: string) => {
    if (!selectedCourseId) return;
    const token = accessToken || getWorkspaceAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    try {
      const subs = await listStudentSubmissions(token, selectedCourseId, courseWorkId);
      setSubmissionsByWork((prev) => ({ ...prev, [courseWorkId]: subs }));
    } catch (err) {
      handleApiError(err);
    }
  };

  // Meet actions
  const accessLabel = (level: MeetAccessType) => {
    if (level === 'OPEN') return tr('wsMeetAccessOpen');
    if (level === 'TRUSTED') return tr('wsMeetAccessTrusted');
    return tr('wsMeetAccessRestricted');
  };

  const requestCreateMeetSpace = () => {
    setPendingConfirm({
      title: tr('wsConfirmActionTitle'),
      description: tr('wsConfirmCreateMeet', {
        access: accessLabel(meetAccessType),
      }),
      confirmLabel: tr('wsCreateMeetBtn'),
      onConfirm: async () => {
        const token = accessToken || getWorkspaceAccessToken();
        if (!token) {
          setNeedsAuth(true);
          return;
        }
        const created = await createMeetSpace(token, meetAccessType);
        await saveGuruNgajiRecord({
          kind: 'meet',
          title: created.meetingCode ? `Meet · ${created.meetingCode}` : 'Google Meet Session',
          subtitle: `Access: ${meetAccessType}`,
          externalId: created.meetingCode || created.name,
          externalUrl: created.meetingUri,
          status: 'active',
        });
        await refreshSavedRecords();
        setActiveMeetSpace(created);
        if (created.config?.accessType) {
          setMeetEditAccess(created.config.accessType as MeetAccessType);
        }
      },
    });
  };

  const handleLookupMeetSpace = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = accessToken || getWorkspaceAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    if (!meetLookupInput.trim()) return;
    setMeetLoading(true);
    setStatusError(null);
    try {
      const space = await getMeetSpace(token, meetLookupInput);
      setActiveMeetSpace(space);
      const currentAccess = space.config?.accessType as MeetAccessType | undefined;
      if (currentAccess) setMeetEditAccess(currentAccess);
    } catch (err) {
      handleApiError(err);
    } finally {
      setMeetLoading(false);
    }
  };

  const requestUpdateMeetAccess = () => {
    if (!activeMeetSpace) return;
    const code = activeMeetSpace.meetingCode || activeMeetSpace.name;
    setPendingConfirm({
      title: tr('wsConfirmActionTitle'),
      description: tr('wsConfirmUpdateMeet', {
        code,
        access: accessLabel(meetEditAccess),
      }),
      confirmLabel: tr('wsMeetUpdateAccessBtn'),
      onConfirm: async () => {
        const token = accessToken || getWorkspaceAccessToken();
        if (!token) {
          setNeedsAuth(true);
          return;
        }
        const updated = await updateMeetSpaceConfig(
          token,
          activeMeetSpace.name,
          meetEditAccess
        );
        setActiveMeetSpace(updated);
      },
    });
  };

  const handleCopyMeetLink = async (uri: string) => {
    try {
      await navigator.clipboard.writeText(uri);
      setCopiedMeetUrl(true);
      setTimeout(() => setCopiedMeetUrl(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const applyMeetPreset = (preset: 'tahsin' | 'iqro' | 'setoran') => {
    if (preset === 'tahsin') {
      setMeetScheduleTitle(tr('wsMeetPresetTahsin'));
      setMeetScheduleNotes('Fokus makhraj huruf, sifat huruf, dan hukum tajwid.');
    } else if (preset === 'iqro') {
      setMeetScheduleTitle(tr('wsMeetPresetIqro'));
      setMeetScheduleNotes('Simak bacaan Iqro Jilid 1–6 dan evaluasi halaman.');
    } else {
      setMeetScheduleTitle(tr('wsMeetPresetSetoran'));
      setMeetScheduleNotes('Setoran hafalan Al-Qur’an langsung via Google Meet.');
    }
  };

  const requestScheduleMeetSession = (e: React.FormEvent) => {
    e.preventDefault();
    const summary = meetScheduleTitle.trim();
    if (!summary || !meetScheduleStart) return;

    const startDate = new Date(meetScheduleStart);
    if (Number.isNaN(startDate.getTime())) return;
    const endDate = new Date(startDate.getTime() + meetScheduleDuration * 60 * 1000);
    const attendees = meetScheduleAttendees
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    setPendingConfirm({
      title: tr('wsConfirmActionTitle'),
      description: tr('wsConfirmScheduleMeet', { summary }),
      confirmLabel: tr('wsMeetScheduleBtn'),
      onConfirm: async () => {
        const token = accessToken || getWorkspaceAccessToken();
        if (!token) {
          setNeedsAuth(true);
          return;
        }
        const created = await createCalendarEvent(token, selectedCalendarId, {
          summary,
          description: meetScheduleNotes.trim() || undefined,
          startDateTime: startDate.toISOString(),
          endDateTime: endDate.toISOString(),
          attachGoogleMeet: true,
          attendees,
        });
        const meetUri = extractMeetUriFromEvent(created);
        await saveGuruNgajiRecord({
          kind: 'meet',
          title: summary,
          subtitle: `${startDate.toLocaleString()} (${meetScheduleDuration} min)`,
          externalId: created.id,
          externalUrl: meetUri || created.htmlLink,
          status: 'scheduled',
          dayLabel: startDate.toLocaleDateString(),
          timeRange: `${startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – ${endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
        });
        await refreshSavedRecords();
        setLastScheduledMeetEvent(created);
        setMeetScheduleTitle('');
        setMeetScheduleNotes('');
        setMeetScheduleAttendees('');
        await loadCalendarWorkspace(token, selectedCalendarId);
      },
    });
  };

  const handleCopyMeetInvitation = async (ev: CalendarEvent) => {
    const meetUri = extractMeetUriFromEvent(ev);
    const when = formatEventDateTime(ev.start, ev.end);
    const parts = [
      `IQRO QURAN · ${ev.summary || tr('wsMeetHeading')}`,
      when ? `Time: ${when}` : '',
      meetUri ? `Google Meet: ${meetUri}` : '',
      ev.description ? `Notes: ${ev.description}` : '',
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(parts.join('\n'));
      setCopiedInviteId(ev.id);
      setTimeout(() => setCopiedInviteId(null), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  // Forms actions
  const requestCreateGoogleForm = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newFormTitle.trim();
    if (!title) return;
    setPendingConfirm({
      title: tr('wsConfirmActionTitle'),
      description: tr('wsConfirmCreateForm', { title }),
      confirmLabel: tr('wsCreateFormBtn'),
      onConfirm: async () => {
        const token = accessToken || getWorkspaceAccessToken();
        if (!token) {
          setNeedsAuth(true);
          return;
        }
        const created = await createGoogleForm(token, title, title);
        await saveGuruNgajiRecord({
          kind: 'form',
          title: created.info?.title || title,
          subtitle: 'Google Forms',
          externalId: created.formId,
          externalUrl: created.responderUri,
          status: 'active',
        });
        await refreshSavedRecords();
        setNewFormTitle('');
        setSelectedForm(created);
        setFormResponses([]);
        await loadDriveForms(token);
      },
    });
  };

  const requestAddFormQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const qTitle = newQuestionTitle.trim();
    if (!qTitle || !selectedForm) return;
    setPendingConfirm({
      title: tr('wsConfirmActionTitle'),
      description: tr('wsConfirmAddQuestion', {
        form: selectedForm.info?.title || selectedForm.formId,
        question: qTitle,
      }),
      confirmLabel: tr('wsAddQuestionBtn'),
      onConfirm: async () => {
        const token = accessToken || getWorkspaceAccessToken();
        if (!token) {
          setNeedsAuth(true);
          return;
        }
        const options = newQuestionOptions
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        const res = await addGoogleFormQuestion(token, selectedForm.formId, {
          title: qTitle,
          questionType: newQuestionType,
          options,
          required: true,
          insertIndex: selectedForm.items?.length || 0,
        });
        setNewQuestionTitle('');
        if (res.form) {
          setSelectedForm(res.form);
        } else {
          await loadFormDetail(selectedForm.formId);
        }
      },
    });
  };

  // Calendar actions
  const requestCreateCalendarEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const summary = newEventSummary.trim();
    if (!summary || !newEventStart || !newEventEnd) return;
    setPendingConfirm({
      title: tr('wsConfirmActionTitle'),
      description: tr('wsConfirmCreateEvent', { summary }),
      confirmLabel: tr('wsCreateEventBtn'),
      onConfirm: async () => {
        const token = accessToken || getWorkspaceAccessToken();
        if (!token) {
          setNeedsAuth(true);
          return;
        }
        const createdEvent = await createCalendarEvent(token, selectedCalendarId, {
          summary,
          description: newEventDescription.trim() || undefined,
          location: newEventLocation.trim() || undefined,
          startDateTime: newEventStart,
          endDateTime: newEventEnd,
          attachGoogleMeet: newEventAttachMeet,
        });
        await saveGuruNgajiRecord({
          kind: 'schedule',
          title: summary,
          subtitle: [newEventLocation.trim(), newEventStart].filter(Boolean).join(' · '),
          externalId: createdEvent.id,
          externalUrl: extractMeetUriFromEvent(createdEvent) || createdEvent.htmlLink,
          status: 'scheduled',
          dayLabel: newEventStart.slice(0, 10),
          timeRange: `${newEventStart.slice(11, 16) || '00:00'} – ${newEventEnd.slice(11, 16) || '01:00'}`,
        });
        await refreshSavedRecords();
        setNewEventSummary('');
        setNewEventDescription('');
        setNewEventLocation('');
        setNewEventAttachMeet(false);
        await loadCalendarWorkspace(token, selectedCalendarId);
      },
    });
  };

  const requestDeleteCalendarEvent = (ev: CalendarEvent) => {
    const label = ev.summary || ev.id;
    setPendingConfirm({
      title: tr('wsConfirmActionTitle'),
      description: tr('wsConfirmDeleteEvent', { summary: label }),
      confirmLabel: tr('wsDeleteBtn'),
      isDestructive: true,
      onConfirm: async () => {
        const token = accessToken || getWorkspaceAccessToken();
        if (!token) {
          setNeedsAuth(true);
          return;
        }
        await deleteCalendarEvent(token, selectedCalendarId, ev.id);
        await loadCalendarWorkspace(token, selectedCalendarId);
      },
    });
  };

  // Slides actions
  const requestCreatePresentation = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newPresentationTitle.trim();
    if (!title) return;
    setPendingConfirm({
      title: tr('wsConfirmActionTitle'),
      description: tr('wsConfirmCreatePresentation', { title }),
      confirmLabel: tr('wsCreatePresentationBtn'),
      onConfirm: async () => {
        const token = accessToken || getWorkspaceAccessToken();
        if (!token) {
          setNeedsAuth(true);
          return;
        }
        const created = await createPresentation(token, title);
        await saveGuruNgajiRecord({
          kind: 'slides',
          title: created.title || title,
          subtitle: 'Google Slides',
          externalId: created.presentationId,
          externalUrl: `https://docs.google.com/presentation/d/${encodeURIComponent(created.presentationId)}/edit`,
          status: 'active',
        });
        await refreshSavedRecords();
        setNewPresentationTitle('');
        setSelectedPresentation(created);
        await loadDrivePresentations(token);
      },
    });
  };

  const requestAddSlide = (e: React.FormEvent) => {
    e.preventDefault();
    const heading = newSlideHeading.trim();
    if (!heading || !selectedPresentation) return;
    setPendingConfirm({
      title: tr('wsConfirmActionTitle'),
      description: tr('wsConfirmAddSlide', {
        deck: selectedPresentation.title || selectedPresentation.presentationId,
        heading,
      }),
      confirmLabel: tr('wsAddSlideBtn'),
      onConfirm: async () => {
        const token = accessToken || getWorkspaceAccessToken();
        if (!token) {
          setNeedsAuth(true);
          return;
        }
        await addSlideWithText(
          token,
          selectedPresentation.presentationId,
          heading,
          newSlideBody.trim() || undefined
        );
        setNewSlideHeading('');
        setNewSlideBody('');
        await loadPresentationDetail(selectedPresentation.presentationId);
      },
    });
  };

  const formatDate = (iso?: string) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return iso;
    }
  };

  const formatEventDateTime = (start?: CalendarEvent['start'], end?: CalendarEvent['end']) => {
    const s = start?.dateTime || start?.date;
    const e = end?.dateTime || end?.date;
    if (!s) return '';
    try {
      const sDate = new Date(s);
      const dateStr = sDate.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
      if (!start?.dateTime) return dateStr;
      const sTime = sDate.toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
      });
      const eTime = e
        ? new Date(e).toLocaleTimeString(undefined, {
            hour: '2-digit',
            minute: '2-digit',
          })
        : '';
      return eTime ? `${dateStr} · ${sTime} – ${eTime}` : `${dateStr} · ${sTime}`;
    } catch {
      return s;
    }
  };

  const loadTeacherMonitoring = useCallback(async () => {
    if (!firebaseUser?.uid || !firebaseUser.emailVerified || !isTeacherOrPrincipal) {
      return;
    }
    setMonitoringLoading(true);
    try {
      const [studs, scheds] = await Promise.all([
        fetchTeacherAssignedStudents(firebaseUser.uid).catch(() => []),
        fetchTeachingSchedules(firebaseUser.uid).catch(() => []),
      ]);
      setAssignedStudents(studs);
      setTeachingSchedules(scheds);
      setSelectedStudentUid((prev) => {
        if (prev && studs.some((s) => s.studentUid === prev)) return prev;
        return studs[0]?.studentUid || null;
      });
    } finally {
      setMonitoringLoading(false);
    }
  }, [firebaseUser?.uid, firebaseUser?.emailVerified, isTeacherOrPrincipal]);

  useEffect(() => {
    if (activeTab !== 'class_monitoring' || !firebaseUser?.uid || !firebaseUser.emailVerified) {
      return;
    }
    if (isTeacherOrPrincipal) {
      void loadTeacherMonitoring();
      return;
    }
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
  }, [activeTab, firebaseUser?.uid, firebaseUser?.emailVerified, isTeacherOrPrincipal, loadTeacherMonitoring]);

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
      setStatusError(err instanceof Error ? err.message : 'Failed to save feedback.');
    } finally {
      setFbSaving(false);
    }
  };

  const handleAddTeachingSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser?.uid || !isTeacherOrPrincipal || !schedTitle.trim()) return;
    setSchedSaving(true);
    try {
      await saveTeachingSchedule({
        teacherUid: firebaseUser.uid,
        title: schedTitle.trim(),
        dayLabel: schedDay.trim() || 'Monday',
        timeRange: schedTime.trim() || '18:30 - 19:30',
        meetLink: schedMeetLink.trim(),
      });
      setSchedTitle('');
      setSchedDay('');
      setSchedTime('');
      setSchedMeetLink('');
      const updated = await fetchTeachingSchedules(firebaseUser.uid);
      setTeachingSchedules(updated);
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Failed to save schedule.');
    } finally {
      setSchedSaving(false);
    }
  };

  const handleRemoveTeachingSchedule = async (scheduleId: string) => {
    if (!firebaseUser?.uid || !isTeacherOrPrincipal) return;
    await deleteTeachingSchedule(firebaseUser.uid, scheduleId);
    setTeachingSchedules((prev) => prev.filter((s) => s.scheduleId !== scheduleId));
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

        {/* Active IQRO QURAN Role Strip (managed by Admin Developer) */}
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
              onClick={() => void refreshAccount()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-dark-blue-card border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0 self-start sm:self-auto"
            >
              <RefreshCw size={13} />
              <span>{tr('wsRefreshBtn')}</span>
            </button>
          </div>
        )}

        {/* Account Status Strip */}
        <div className="px-5 py-3.5 sm:px-7 bg-slate-50/80 dark:bg-slate-900/40 border-t border-slate-200 dark:border-slate-700 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {isAppUserLoggedIn || (workspaceUser && !needsAuth && accessToken) ? (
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
              {accessToken && !needsAuth ? (
                <button
                  type="button"
                  onClick={handleGoogleLogout}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-dark-blue-card text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold transition min-h-[44px] w-full sm:w-auto shrink-0"
                >
                  <LogOut size={15} />
                  <span>{tr('wsSignOutBtn')}</span>
                </button>
              ) : (
                <GoogleSignInButton
                  label={tr('wsSignInGoogleBtn')}
                  loading={isLoggingIn}
                  onClick={handleGoogleLogin}
                />
              )}
            </>
          ) : (
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 w-full">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed min-w-0">
                {tr('wsScopeNote')}
              </p>
              <GoogleSignInButton
                label={tr('wsSignInGoogleBtn')}
                loading={isLoggingIn}
                onClick={handleGoogleLogin}
              />
            </div>
          )}
        </div>
      </div>

      {/* Feedback Alerts */}
      {statusError && (
        <div
          role="alert"
          className="flex flex-col gap-2.5 p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-sm overflow-hidden"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <ShieldAlert size={18} className="shrink-0 mt-0.5" />
              <p className="break-words leading-relaxed">{statusError}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setStatusError(null);
                setStatusErrorMeta(null);
                setAuthErrorCode(null);
              }}
              aria-label={tr('close')}
              className="p-1.5 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/40 shrink-0"
            >
              <X size={16} />
            </button>
          </div>
          {(authErrorCode === 'auth/popup-blocked' ||
            authErrorCode === 'auth/internal-error' ||
            authErrorCode === 'auth/popup-closed-by-user') && (
            <div className="flex flex-wrap items-center gap-2 pl-7">
              <button
                type="button"
                disabled={isLoggingIn}
                onClick={() => void handleRedirectFallback(failedAuthFeature ?? undefined)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-dark hover:bg-opacity-90 text-white text-xs font-bold transition min-h-[34px] disabled:opacity-60"
              >
                <RefreshCw size={13} className={isLoggingIn ? 'animate-spin' : ''} />
                <span>Coba Login Google (Redirect)</span>
              </button>
            </div>
          )}
          {statusErrorMeta?.kind === 'insufficient_scope' &&
            activeTabFeature &&
            activeTabFeature !== 'drive' && (
              <div className="flex flex-wrap items-center gap-2 pl-7">
                <button
                  type="button"
                  disabled={isLoggingIn}
                  onClick={() => void handleConnectFeature(activeTabFeature)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-dark hover:bg-opacity-90 text-white text-xs font-bold transition min-h-[34px] disabled:opacity-60"
                >
                  <ShieldCheck size={13} />
                  <span>Izinkan {featureDisplayName(activeTabFeature)}</span>
                </button>
              </div>
            )}
          {statusErrorMeta?.enableUrl && (
            <div className="flex flex-wrap items-center gap-2 pl-7">
              <a
                href={statusErrorMeta.enableUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition min-h-[34px]"
              >
                <ExternalLink size={13} />
                <span>{isId ? 'Aktifkan API di Google Cloud' : 'Enable API in Google Cloud'}</span>
              </a>
            </div>
          )}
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

      {/* Access Control Gate: Guest & Non-Gmail users cannot access Guru Ngaji */}
      {!hasGoogleOrGmailAccess ? (
        <div className="bg-white dark:bg-dark-blue-card rounded-3xl border border-amber-200 dark:border-amber-800/70 overflow-hidden shadow-sm">
          <div className="px-6 py-4 bg-amber-50/70 dark:bg-amber-900/20 border-b border-amber-200/70 dark:border-amber-800/60 flex items-center justify-center gap-2.5">
            <ShieldAlert size={18} className="text-amber-700 dark:text-amber-300 shrink-0" />
            <span className="text-sm font-extrabold tracking-wide uppercase text-amber-800 dark:text-amber-200">
              {tr('wsGoogleGmailOnlyTitle')}
            </span>
          </div>
          <div className="p-6 sm:p-10 text-center space-y-5">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 flex items-center justify-center">
              <GraduationCap size={28} />
            </div>
            <div className="space-y-2 max-w-lg mx-auto">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                {tr('wsGoogleGmailOnlyTitle')}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {tr('wsGoogleGmailOnlyDesc')}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <GoogleSignInButton
                label={tr('wsSignInGoogleBtn')}
                loading={isLoggingIn}
                onClick={handleGoogleLogin}
              />
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-dark-blue-card text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold transition min-h-[46px]"
              >
                <ArrowLeft size={16} />
                <span>{tr('wsBackToLoginBtn')}</span>
              </Link>
            </div>
          </div>
        </div>
      ) : !isAppUserLoggedIn && (needsAuth || !accessToken) ? (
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
                onClick={handleGoogleLogin}
              />
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Workspace Segmented Tabs */}
          <div className="bg-white dark:bg-dark-blue-card rounded-2xl p-1.5 border border-slate-200 dark:border-slate-700 grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-1.5 shadow-sm">
            {[
              { id: 'classroom' as WorkspaceTab, icon: GraduationCap, label: tr('wsTabClassroom') },
              { id: 'meet' as WorkspaceTab, icon: Video, label: tr('wsTabMeet') },
              { id: 'forms' as WorkspaceTab, icon: ClipboardList, label: tr('wsTabForms') },
              { id: 'calendar' as WorkspaceTab, icon: Calendar, label: tr('wsTabCalendar') },
              { id: 'slides' as WorkspaceTab, icon: Presentation, label: tr('wsTabSlides') },
              { id: 'drive' as WorkspaceTab, icon: HardDrive, label: tr('wsTabDrive') },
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

          {activeTab !== 'drive' && activeTab !== 'class_monitoring' && (needsAuth || !accessToken) && (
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
              <div className="p-6 sm:p-9 text-center space-y-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200/80 dark:border-emerald-700/60 text-xs font-semibold text-emerald-dark dark:text-emerald-light">
                  <CheckCircle2 size={14} className="shrink-0" />
                  <span>
                    {tr('wsConnectedAs')}: {activeDisplayName}
                    {activeEmail && activeDisplayName !== activeEmail ? ` (${activeEmail})` : ''}
                  </span>
                </div>
                <div className="space-y-2 max-w-lg mx-auto">
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                    {tr('wsConnectHeading')}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {tr('wsConnectDesc')}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <GoogleSignInButton
                    label={tr('wsSignInGoogleBtn')}
                    loading={isLoggingIn}
                    onClick={handleGoogleLogin}
                  />
                  <button
                    type="button"
                    onClick={() => setActiveTab('drive')}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-dark-blue-card text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold transition min-h-[46px]"
                  >
                    <HardDrive size={16} className="text-emerald-dark dark:text-emerald-light shrink-0" />
                    <span>{tr('wsTabDrive')}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {!needsAuth &&
            accessToken &&
            activeTabFeature &&
            activeTabFeature !== 'drive' &&
            !isActiveTabFeatureAuthorized && (
              <div className="bg-white dark:bg-dark-blue-card rounded-3xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
                <div className="p-6 sm:p-9 text-center space-y-4">
                  <div className="mx-auto w-12 h-12 rounded-2xl bg-emerald-dark/10 dark:bg-emerald-light/15 text-emerald-dark dark:text-emerald-light flex items-center justify-center">
                    <ShieldCheck size={24} />
                  </div>
                  <div className="space-y-1.5 max-w-lg mx-auto">
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      Hubungkan {featureDisplayName(activeTabFeature)}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Demi kenyamanan dan menghindari layar kosong saat login, izin Google Workspace diminta bertahap hanya saat Anda membuka fitur ini.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <GoogleSignInButton
                      label={`Izinkan ${featureDisplayName(activeTabFeature)}`}
                      loading={isLoggingIn}
                      onClick={() => void handleConnectFeature(activeTabFeature)}
                    />
                    <button
                      type="button"
                      disabled={isLoggingIn}
                      onClick={() => void handleRedirectFallback(activeTabFeature)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-dark-blue-card text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold transition min-h-[46px] disabled:opacity-60"
                    >
                      <RefreshCw size={15} />
                      <span>Gunakan Redirect</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

          {!needsAuth && accessToken && isActiveTabFeatureAuthorized && (
            <>
              {/* TAB 1: GOOGLE CLASSROOM */}
              {activeTab === 'classroom' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column: Courses List & Create Class */}
              <div className="lg:col-span-4 space-y-4">
                <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <GraduationCap size={16} className="text-emerald-dark dark:text-emerald-light" />
                      <span>{tr('wsCoursesHeading')}</span>
                      <span className="text-xs font-semibold text-slate-500 tabular-nums">
                        · {courses.length}
                      </span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => loadCourses()}
                      disabled={coursesLoading}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[36px]"
                    >
                      <RefreshCw size={13} className={coursesLoading ? 'animate-spin' : ''} />
                      <span>{tr('wsRefreshBtn')}</span>
                    </button>
                  </div>

                  {coursesLoading && courses.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-500">
                      {tr('wsRefreshBtn')}...
                    </div>
                  ) : courses.length === 0 ? (
                    <p className="py-4 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {tr('wsNoCourses')}
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                      {courses.map((course) => {
                        const isSelected = course.id === selectedCourseId;
                        return (
                          <div
                            key={course.id}
                            className={`rounded-xl border p-3 transition ${
                              isSelected
                                ? 'border-emerald-dark bg-emerald-50/70 dark:bg-emerald-900/20 dark:border-emerald-light'
                                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedCourseId(course.id)}
                              className="w-full text-left"
                            >
                              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                {course.name}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                                {[course.section, course.courseState].filter(Boolean).join(' · ') ||
                                  course.id}
                              </p>
                            </button>
                            <div className="mt-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-2 text-xs">
                              {course.alternateLink ? (
                                <a
                                  href={course.alternateLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-emerald-dark dark:text-emerald-light font-semibold hover:underline"
                                >
                                  <ExternalLink size={12} />
                                  <span>{tr('wsOpenExternal')}</span>
                                </a>
                              ) : (
                                <span />
                              )}
                              <button
                                type="button"
                                onClick={() => requestDeleteCourse(course)}
                                className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:underline font-semibold"
                              >
                                <Trash2 size={12} />
                                <span>{tr('wsDeleteBtn')}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Create Course Form */}
                <form
                  onSubmit={requestCreateCourse}
                  className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 shadow-sm"
                >
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <Plus size={16} className="text-emerald-dark dark:text-emerald-light" />
                    <span>{tr('wsCreateCourseTitle')}</span>
                  </h3>
                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {tr('wsCourseNameLabel')}
                      </label>
                      <input
                        type="text"
                        required
                        value={newCourseName}
                        onChange={(e) => setNewCourseName(e.target.value)}
                        placeholder={tr('wsCourseNamePlaceholder')}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {tr('wsCourseSectionLabel')}
                      </label>
                      <input
                        type="text"
                        value={newCourseSection}
                        onChange={(e) => setNewCourseSection(e.target.value)}
                        placeholder={tr('wsCourseSectionPlaceholder')}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-sm font-bold transition min-h-[44px]"
                    >
                      <Plus size={16} />
                      <span>{tr('wsCreateCourseBtn')}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Column: Selected Course Stream, Assignments & Roster */}
              <div className="lg:col-span-8 space-y-4">
                {!selectedCourse ? (
                  <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    {tr('wsSelectCoursePrompt')}
                  </div>
                ) : (
                  <>
                    {/* Announcements */}
                    <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                          <MessageSquare size={17} className="text-emerald-dark dark:text-emerald-light" />
                          <span>{tr('wsAnnouncementsHeading')}</span>
                          <span className="text-xs font-semibold text-slate-500 tabular-nums">
                            · {announcements.length}
                          </span>
                        </h3>
                        {selectedCourse.enrollmentCode && (
                          <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
                            {selectedCourse.enrollmentCode}
                          </span>
                        )}
                      </div>

                      <form onSubmit={requestPostAnnouncement} className="flex flex-col sm:flex-row gap-2.5">
                        <input
                          type="text"
                          required
                          value={newAnnouncementText}
                          onChange={(e) => setNewAnnouncementText(e.target.value)}
                          placeholder={tr('wsAnnouncementPlaceholder')}
                          className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-sm font-bold transition min-h-[44px] shrink-0"
                        >
                          <Send size={15} />
                          <span>{tr('wsPostAnnouncementBtn')}</span>
                        </button>
                      </form>

                      {courseDetailLoading ? (
                        <p className="text-xs text-slate-500">{tr('wsRefreshBtn')}...</p>
                      ) : announcements.length === 0 ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {tr('wsNoAnnouncements')}
                        </p>
                      ) : (
                        <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                          {announcements.map((item) => (
                            <div
                              key={item.id}
                              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200 space-y-1"
                            >
                              <p className="whitespace-pre-wrap leading-relaxed">{item.text}</p>
                              <p className="text-xs text-slate-500">
                                {formatDate(item.creationTime)}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* CourseWork Assignments */}
                    <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4 shadow-sm">
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                        <FileText size={17} className="text-emerald-dark dark:text-emerald-light" />
                        <span>{tr('wsCourseWorkHeading')}</span>
                        <span className="text-xs font-semibold text-slate-500 tabular-nums">
                          · {courseWorkList.length}
                        </span>
                      </h3>

                      <form
                        onSubmit={requestCreateAssignment}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-2.5"
                      >
                        <input
                          type="text"
                          required
                          value={newAssignmentTitle}
                          onChange={(e) => setNewAssignmentTitle(e.target.value)}
                          placeholder={tr('wsCourseWorkTitlePlaceholder')}
                          className="sm:col-span-5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark"
                        />
                        <input
                          type="text"
                          value={newAssignmentDesc}
                          onChange={(e) => setNewAssignmentDesc(e.target.value)}
                          placeholder={tr('wsCourseWorkDescPlaceholder')}
                          className="sm:col-span-5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark"
                        />
                        <button
                          type="submit"
                          className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-xs sm:text-sm font-bold transition min-h-[44px]"
                        >
                          <Plus size={15} />
                          <span className="truncate">{tr('wsCreateAssignmentBtn')}</span>
                        </button>
                      </form>

                      {courseWorkList.length === 0 ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {tr('wsNoCourseWork')}
                        </p>
                      ) : (
                        <div className="space-y-2.5">
                          {courseWorkList.map((work) => {
                            const subs = submissionsByWork[work.id];
                            return (
                              <div
                                key={work.id}
                                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2"
                              >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                                      {work.title}
                                    </p>
                                    {work.description && (
                                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                                        {work.description}
                                      </p>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0 text-xs">
                                    <button
                                      type="button"
                                      onClick={() => handleLoadSubmissions(work.id)}
                                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-blue-card font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition min-h-[34px]"
                                    >
                                      {tr('wsLoadSubmissionsBtn')}
                                    </button>
                                    {work.alternateLink && (
                                      <a
                                        href={work.alternateLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-emerald-dark dark:text-emerald-light font-semibold hover:underline"
                                      >
                                        <ExternalLink size={12} />
                                        <span>{tr('wsOpenExternal')}</span>
                                      </a>
                                    )}
                                  </div>
                                </div>
                                {subs && (
                                  <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                                    {tr('wsSubmissionsLabel')}: {subs.length}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Enrolled Students */}
                    <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-3 shadow-sm">
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                        <Users size={17} className="text-emerald-dark dark:text-emerald-light" />
                        <span>{tr('wsStudentsHeading')}</span>
                        <span className="text-xs font-semibold text-slate-500 tabular-nums">
                          · {students.length}
                        </span>
                      </h3>
                      {students.length === 0 ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {tr('wsNoStudents')}
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {students.map((stu) => (
                            <div
                              key={stu.userId}
                              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-xs space-y-0.5"
                            >
                              <p className="font-bold text-slate-900 dark:text-white truncate">
                                {stu.profile?.name?.fullName || stu.userId}
                              </p>
                              {stu.profile?.emailAddress && (
                                <p className="text-slate-500 dark:text-slate-400 truncate">
                                  {stu.profile.emailAddress}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: GOOGLE MEET & LIVE QURAN MENTORING SCHEDULER */}
          {activeTab === 'meet' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column: Mentoring Scheduler + Instant Meet Room */}
              <div className="lg:col-span-5 space-y-4">
                <form
                  onSubmit={requestScheduleMeetSession}
                  className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-3.5 shadow-sm"
                >
                  <div className="space-y-1">
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <Video size={18} className="text-emerald-dark dark:text-emerald-light shrink-0" />
                      <span>{tr('wsMeetSchedulerTitle')}</span>
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {tr('wsMeetSchedulerDesc')}
                    </p>
                  </div>

                  {/* Quick Mentoring Presets */}
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'tahsin', label: tr('wsMeetPresetTahsin') },
                        { id: 'iqro', label: tr('wsMeetPresetIqro') },
                        { id: 'setoran', label: tr('wsMeetPresetSetoran') },
                      ] as const
                    ).map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyMeetPreset(preset.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-emerald-dark dark:hover:border-emerald-light text-xs font-semibold text-slate-700 dark:text-slate-200 transition"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {tr('wsEventTitleLabel')}
                      </label>
                      <input
                        type="text"
                        required
                        value={meetScheduleTitle}
                        onChange={(e) => setMeetScheduleTitle(e.target.value)}
                        placeholder={tr('wsEventTitlePlaceholder')}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark"
                      />
                    </div>

                    {calendars.length > 0 && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                          {tr('wsCalendarsHeading')}
                        </label>
                        <select
                          value={selectedCalendarId}
                          onChange={(e) => {
                            const calId = e.target.value;
                            setSelectedCalendarId(calId);
                            loadCalendarWorkspace(undefined, calId);
                          }}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white min-h-[42px]"
                        >
                          {calendars.map((cal) => (
                            <option key={cal.id} value={cal.id}>
                              {cal.summary}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <div className="sm:col-span-7">
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                          {tr('wsEventStartLabel')}
                        </label>
                        <input
                          type="datetime-local"
                          required
                          value={meetScheduleStart}
                          onChange={(e) => setMeetScheduleStart(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white min-h-[42px]"
                        />
                      </div>
                      <div className="sm:col-span-5">
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                          {tr('wsMeetDurationLabel')}
                        </label>
                        <select
                          value={meetScheduleDuration}
                          onChange={(e) => setMeetScheduleDuration(Number(e.target.value))}
                          className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white min-h-[42px] tabular-nums"
                        >
                          {[15, 30, 45, 60, 90].map((mins) => (
                            <option key={mins} value={mins}>
                              {mins} {tr('wsMeetMinutesSuffix')}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {tr('wsMeetAttendeesLabel')}
                      </label>
                      <input
                        type="text"
                        value={meetScheduleAttendees}
                        onChange={(e) => setMeetScheduleAttendees(e.target.value)}
                        placeholder={tr('wsMeetAttendeesPlaceholder')}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {tr('wsEventDescLabel')}
                      </label>
                      <input
                        type="text"
                        value={meetScheduleNotes}
                        onChange={(e) => setMeetScheduleNotes(e.target.value)}
                        placeholder={tr('wsEventDescPlaceholder')}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-sm font-bold shadow-sm transition min-h-[46px]"
                    >
                      <Calendar size={16} />
                      <span>{tr('wsMeetScheduleBtn')}</span>
                    </button>
                  </div>

                  {lastScheduledMeetEvent && (() => {
                    const quickUri = extractMeetUriFromEvent(lastScheduledMeetEvent);
                    return (
                      <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 space-y-2.5">
                        <p className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                          {tr('wsMeetScheduledSuccess')}
                        </p>
                        <p className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                          {lastScheduledMeetEvent.summary} ·{' '}
                          {formatEventDateTime(
                            lastScheduledMeetEvent.start,
                            lastScheduledMeetEvent.end
                          )}
                        </p>
                        {quickUri && (
                          <div className="flex flex-wrap gap-2">
                            <a
                              href={quickUri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-dark text-white text-xs font-bold hover:bg-opacity-90 transition min-h-[38px]"
                            >
                              <Video size={14} />
                              <span>{tr('wsMeetLaunchBtn')}</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => void handleCopyMeetInvitation(lastScheduledMeetEvent)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-dark-blue-card text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[38px]"
                            >
                              <Copy size={13} />
                              <span>
                                {copiedInviteId === lastScheduledMeetEvent.id
                                  ? tr('wsMeetInviteCopied')
                                  : tr('wsMeetCopyInviteBtn')}
                              </span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </form>

                {/* Instant Meet Room (Meet API v2) */}
                <details className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm group">
                  <summary className="cursor-pointer list-none flex items-center justify-between gap-2 text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100 min-h-[36px]">
                    <span className="flex items-center gap-2">
                      <Video size={16} className="text-emerald-dark dark:text-emerald-light" />
                      <span>{tr('wsMeetInstantRoomToggle')}</span>
                    </span>
                  </summary>
                  <div className="pt-4 space-y-4">
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {tr('wsMeetAccessLabel')}
                      </label>
                      <select
                        value={meetAccessType}
                        onChange={(e) => setMeetAccessType(e.target.value as MeetAccessType)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark min-h-[44px]"
                      >
                        <option value="OPEN">{tr('wsMeetAccessOpen')}</option>
                        <option value="TRUSTED">{tr('wsMeetAccessTrusted')}</option>
                        <option value="RESTRICTED">{tr('wsMeetAccessRestricted')}</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={requestCreateMeetSpace}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-sm font-bold shadow-sm transition min-h-[44px]"
                    >
                      <Video size={16} />
                      <span>{tr('wsCreateMeetBtn')}</span>
                    </button>

                    <form
                      onSubmit={handleLookupMeetSpace}
                      className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2"
                    >
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                        {tr('wsMeetLookupTitle')}
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={meetLookupInput}
                          onChange={(e) => setMeetLookupInput(e.target.value)}
                          placeholder={tr('wsMeetLookupPlaceholder')}
                          className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark"
                        />
                        <button
                          type="submit"
                          disabled={meetLoading}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 dark:bg-slate-700 text-white text-xs font-bold hover:opacity-90 transition min-h-[42px] shrink-0"
                        >
                          <Search size={14} />
                          <span>{tr('wsMeetLookupBtn')}</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </details>
              </div>

              {/* Right Column: Scheduled Meet Sessions & Active Instant Room */}
              <div className="lg:col-span-7 space-y-4">
                {activeMeetSpace && (() => {
                  const safeSpaceUri = safeHttpsUrl(activeMeetSpace.meetingUri);
                  return (
                    <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4 shadow-sm">
                      <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                        {tr('wsMeetHeading')}
                      </h2>
                      <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 space-y-1.5">
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {tr('wsMeetCodeLabel')}
                        </p>
                        <p className="text-lg font-mono font-extrabold text-emerald-dark dark:text-emerald-light">
                          {activeMeetSpace.meetingCode || activeMeetSpace.name}
                        </p>
                        {safeSpaceUri && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 break-all">
                            {safeSpaceUri}
                          </p>
                        )}
                      </div>

                      {safeSpaceUri && (
                        <div className="flex flex-wrap gap-2.5">
                          <a
                            href={safeSpaceUri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-sm font-bold transition min-h-[44px]"
                          >
                            <ExternalLink size={16} />
                            <span>{tr('wsJoinMeetBtn')}</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopyMeetLink(safeSpaceUri)}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[44px]"
                          >
                            <Copy size={15} />
                            <span>{copiedMeetUrl ? tr('wsCopiedLabel') : tr('wsCopyMeetLinkBtn')}</span>
                          </button>
                        </div>
                      )}

                      <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2.5">
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                          {tr('wsMeetAccessLabel')}
                        </label>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <select
                            value={meetEditAccess}
                            onChange={(e) => setMeetEditAccess(e.target.value as MeetAccessType)}
                            className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white min-h-[44px]"
                          >
                            <option value="OPEN">{tr('wsMeetAccessOpen')}</option>
                            <option value="TRUSTED">{tr('wsMeetAccessTrusted')}</option>
                            <option value="RESTRICTED">{tr('wsMeetAccessRestricted')}</option>
                          </select>
                          <button
                            type="button"
                            onClick={requestUpdateMeetAccess}
                            className="px-4 py-2.5 rounded-xl bg-slate-800 dark:bg-slate-700 text-white text-xs sm:text-sm font-bold hover:opacity-90 transition min-h-[44px]"
                          >
                            {tr('wsMeetUpdateAccessBtn')}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Scheduled Live Mentoring Sessions List */}
                <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <Clock size={17} className="text-emerald-dark dark:text-emerald-light shrink-0" />
                      <span>{tr('wsMeetScheduledListTitle')}</span>
                    </h2>

                    <div className="flex items-center gap-1.5">
                      <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => setMeetScheduleFilter('meet')}
                          className={`px-2.5 py-1.5 rounded-lg transition ${
                            meetScheduleFilter === 'meet'
                              ? 'bg-emerald-dark text-white'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {tr('wsMeetFilterMeetOnly')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setMeetScheduleFilter('all')}
                          className={`px-2.5 py-1.5 rounded-lg transition ${
                            meetScheduleFilter === 'all'
                              ? 'bg-emerald-dark text-white'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {tr('wsMeetFilterAllEvents')}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => loadCalendarWorkspace()}
                        disabled={calendarLoading}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[36px]"
                      >
                        <RefreshCw size={13} className={calendarLoading ? 'animate-spin' : ''} />
                      </button>
                    </div>
                  </div>

                  {(() => {
                    const filteredEvents =
                      meetScheduleFilter === 'meet'
                        ? calendarEvents.filter((ev) => Boolean(extractMeetUriFromEvent(ev)))
                        : calendarEvents;

                    if (calendarLoading && calendarEvents.length === 0) {
                      return <p className="text-xs text-slate-500">{tr('wsRefreshBtn')}...</p>;
                    }
                    if (filteredEvents.length === 0) {
                      return (
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 py-4 leading-relaxed">
                          {tr('wsMeetNoScheduledSessions')}
                        </p>
                      );
                    }
                    return (
                      <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                        {filteredEvents.map((ev) => {
                          const meetUri = extractMeetUriFromEvent(ev);
                          const calHtmlLink = safeHttpsUrl(ev.htmlLink);
                          const attendeesCount = ev.attendees?.length || 0;
                          return (
                            <div
                              key={ev.id}
                              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2.5"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="min-w-0 space-y-0.5">
                                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                                    {ev.summary || '(Untitled Session)'}
                                  </p>
                                  <p className="text-xs text-emerald-dark dark:text-emerald-light font-semibold tabular-nums">
                                    {formatEventDateTime(ev.start, ev.end)}
                                    {attendeesCount > 0
                                      ? ` · ${tr('wsMeetAttendeeCount', {
                                          count: String(attendeesCount),
                                        })}`
                                      : ''}
                                  </p>
                                  {ev.description && (
                                    <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                                      {ev.description}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200/70 dark:border-slate-700/70 text-xs">
                                {meetUri && (
                                  <>
                                    <a
                                      href={meetUri}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white font-bold transition min-h-[38px]"
                                    >
                                      <Video size={14} />
                                      <span>{tr('wsMeetLaunchBtn')}</span>
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() => void handleCopyMeetInvitation(ev)}
                                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-dark-blue-card font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition min-h-[38px]"
                                    >
                                      <Copy size={13} />
                                      <span>
                                        {copiedInviteId === ev.id
                                          ? tr('wsMeetInviteCopied')
                                          : tr('wsMeetCopyInviteBtn')}
                                      </span>
                                    </button>
                                  </>
                                )}
                                {calHtmlLink && (
                                  <a
                                    href={calHtmlLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-emerald-dark dark:text-emerald-light font-semibold hover:underline"
                                  >
                                    <ExternalLink size={12} />
                                    <span>{tr('wsOpenExternal')}</span>
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => requestDeleteCalendarEvent(ev)}
                                  className="ml-auto inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:underline font-semibold px-2 py-1.5"
                                >
                                  <Trash2 size={12} />
                                  <span>{tr('wsDeleteBtn')}</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: GOOGLE FORMS */}
          {activeTab === 'forms' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column: Browse Forms & Create Form */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <ClipboardList size={16} className="text-emerald-dark dark:text-emerald-light" />
                      <span>{tr('wsFormsDriveListTitle')}</span>
                      <span className="text-xs font-semibold text-slate-500 tabular-nums">
                        · {driveForms.length}
                      </span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => loadDriveForms()}
                      disabled={formsLoading}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[36px]"
                    >
                      <RefreshCw size={13} className={formsLoading ? 'animate-spin' : ''} />
                      <span>{tr('wsRefreshBtn')}</span>
                    </button>
                  </div>

                  {/* Direct Form ID Lookup */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      loadFormDetail(formIdInput);
                    }}
                    className="flex flex-col sm:flex-row gap-2"
                  >
                    <input
                      type="text"
                      value={formIdInput}
                      onChange={(e) => setFormIdInput(e.target.value)}
                      placeholder={tr('wsFormIdPlaceholder')}
                      className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-xl bg-slate-800 dark:bg-slate-700 text-white text-xs font-bold min-h-[40px] shrink-0"
                    >
                      {tr('wsLoadFormBtn')}
                    </button>
                  </form>

                  {driveForms.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                      {tr('wsNoFormsFound')}
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                      {driveForms.map((file) => {
                        const isSelected = selectedForm?.formId === file.id;
                        return (
                          <button
                            key={file.id}
                            type="button"
                            onClick={() => loadFormDetail(file.id)}
                            className={`w-full text-left p-3 rounded-xl border transition ${
                              isSelected
                                ? 'border-emerald-dark bg-emerald-50/70 dark:bg-emerald-900/20 dark:border-emerald-light'
                                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                            }`}
                          >
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                              {file.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {formatDate(file.modifiedTime)}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Create New Google Form */}
                <form
                  onSubmit={requestCreateGoogleForm}
                  className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 shadow-sm"
                >
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <Plus size={16} className="text-emerald-dark dark:text-emerald-light" />
                    <span>{tr('wsCreateFormTitle')}</span>
                  </h3>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {tr('wsFormTitleLabel')}
                    </label>
                    <input
                      type="text"
                      required
                      value={newFormTitle}
                      onChange={(e) => setNewFormTitle(e.target.value)}
                      placeholder={tr('wsFormTitlePlaceholder')}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-sm font-bold transition min-h-[44px]"
                  >
                    <Plus size={16} />
                    <span>{tr('wsCreateFormBtn')}</span>
                  </button>
                </form>
              </div>

              {/* Right Column: Form Questions, Add Question & Responses */}
              <div className="lg:col-span-7 space-y-4">
                {!selectedForm ? (
                  <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    {tr('wsFormsHeading')}
                  </div>
                ) : (
                  <>
                    {/* Form Header & Add Question */}
                    <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4 shadow-sm">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                            {selectedForm.info?.title || selectedForm.formId}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                            {selectedForm.formId}
                          </p>
                        </div>
                        {selectedForm.responderUri && (
                          <a
                            href={selectedForm.responderUri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-dark text-white text-xs sm:text-sm font-bold hover:bg-opacity-90 transition min-h-[40px]"
                          >
                            <ExternalLink size={14} />
                            <span>{tr('wsOpenResponderBtn')}</span>
                          </a>
                        )}
                      </div>

                      {/* Add Question Form */}
                      <form
                        onSubmit={requestAddFormQuestion}
                        className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3"
                      >
                        <h4 className="text-xs font-extrabold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                          {tr('wsAddQuestionTitle')}
                        </h4>
                        <input
                          type="text"
                          required
                          value={newQuestionTitle}
                          onChange={(e) => setNewQuestionTitle(e.target.value)}
                          placeholder={tr('wsQuestionTextPlaceholder')}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-dark-blue-card text-sm text-slate-900 dark:text-white"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <select
                            value={newQuestionType}
                            onChange={(e) =>
                              setNewQuestionType(
                                e.target.value as 'TEXT' | 'PARAGRAPH' | 'MULTIPLE_CHOICE'
                              )
                            }
                            className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-dark-blue-card text-sm text-slate-900 dark:text-white min-h-[44px]"
                          >
                            <option value="MULTIPLE_CHOICE">{tr('wsQuestionTypeChoice')}</option>
                            <option value="TEXT">{tr('wsQuestionTypeShort')}</option>
                            <option value="PARAGRAPH">{tr('wsQuestionTypeParagraph')}</option>
                          </select>
                          {newQuestionType === 'MULTIPLE_CHOICE' && (
                            <input
                              type="text"
                              value={newQuestionOptions}
                              onChange={(e) => setNewQuestionOptions(e.target.value)}
                              placeholder={tr('wsQuestionOptionsPlaceholder')}
                              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-dark-blue-card text-sm text-slate-900 dark:text-white"
                            />
                          )}
                        </div>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-xs sm:text-sm font-bold transition min-h-[42px]"
                        >
                          <Plus size={15} />
                          <span>{tr('wsAddQuestionBtn')}</span>
                        </button>
                      </form>

                      {/* Existing Questions */}
                      <div className="space-y-2">
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {tr('wsFormQuestionsHeading')} · {selectedForm.items?.length || 0}
                        </h4>
                        {formDetailLoading ? (
                          <p className="text-xs text-slate-500">{tr('wsRefreshBtn')}...</p>
                        ) : !selectedForm.items || selectedForm.items.length === 0 ? (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {tr('wsNoFormQuestions')}
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {selectedForm.items.map((item, idx) => (
                              <div
                                key={item.itemId || idx}
                                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-sm"
                              >
                                <p className="font-semibold text-slate-900 dark:text-white">
                                  <span className="tabular-nums text-emerald-dark dark:text-emerald-light mr-1.5">
                                    {idx + 1}.
                                  </span>
                                  {item.title}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Responses */}
                    <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-3 shadow-sm">
                      <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {tr('wsFormResponsesHeading')} · {formResponses.length}
                      </h4>
                      {formResponses.length === 0 ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {tr('wsNoFormResponses')}
                        </p>
                      ) : (
                        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                          {formResponses.map((resp) => (
                            <div
                              key={resp.responseId}
                              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-xs space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2 font-bold text-slate-800 dark:text-slate-200">
                                <span>{resp.respondentEmail || resp.responseId}</span>
                                <span className="text-slate-500 font-normal">
                                  {formatDate(resp.lastSubmittedTime || resp.createTime)}
                                </span>
                              </div>
                              {resp.answers && (
                                <p className="text-slate-600 dark:text-slate-300">
                                  {(
                                    Object.values(resp.answers) as Array<{
                                      textAnswers?: { answers?: Array<{ value?: string }> };
                                    }>
                                  )
                                    .flatMap((a) => a.textAnswers?.answers || [])
                                    .map((x) => x.value)
                                    .filter(Boolean)
                                    .join(' · ')}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: GOOGLE CALENDAR */}
          {activeTab === 'calendar' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column: Calendar Selector & Create Event */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <Calendar size={16} className="text-emerald-dark dark:text-emerald-light" />
                      <span>{tr('wsCalendarsHeading')}</span>
                      <span className="text-xs font-semibold text-slate-500 tabular-nums">
                        · {calendars.length}
                      </span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => loadCalendarWorkspace()}
                      disabled={calendarLoading}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[36px]"
                    >
                      <RefreshCw size={13} className={calendarLoading ? 'animate-spin' : ''} />
                      <span>{tr('wsRefreshBtn')}</span>
                    </button>
                  </div>

                  <select
                    value={selectedCalendarId}
                    onChange={(e) => {
                      const calId = e.target.value;
                      setSelectedCalendarId(calId);
                      loadCalendarWorkspace(undefined, calId);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white min-h-[44px]"
                  >
                    {calendars.length === 0 ? (
                      <option value="primary">Primary Calendar</option>
                    ) : (
                      calendars.map((cal) => (
                        <option key={cal.id} value={cal.id}>
                          {cal.summary}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* Create Event Form */}
                <form
                  onSubmit={requestCreateCalendarEvent}
                  className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 shadow-sm"
                >
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <Plus size={16} className="text-emerald-dark dark:text-emerald-light" />
                    <span>{tr('wsCreateEventTitle')}</span>
                  </h3>
                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {tr('wsEventTitleLabel')}
                      </label>
                      <input
                        type="text"
                        required
                        value={newEventSummary}
                        onChange={(e) => setNewEventSummary(e.target.value)}
                        placeholder={tr('wsEventTitlePlaceholder')}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                          {tr('wsEventStartLabel')}
                        </label>
                        <input
                          type="datetime-local"
                          required
                          value={newEventStart}
                          onChange={(e) => setNewEventStart(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                          {tr('wsEventEndLabel')}
                        </label>
                        <input
                          type="datetime-local"
                          required
                          value={newEventEnd}
                          onChange={(e) => setNewEventEnd(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {tr('wsEventLocationLabel')}
                      </label>
                      <input
                        type="text"
                        value={newEventLocation}
                        onChange={(e) => setNewEventLocation(e.target.value)}
                        placeholder={tr('wsEventLocationPlaceholder')}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {tr('wsEventDescLabel')}
                      </label>
                      <input
                        type="text"
                        value={newEventDescription}
                        onChange={(e) => setNewEventDescription(e.target.value)}
                        placeholder={tr('wsEventDescPlaceholder')}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                      />
                    </div>
                    <label className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-200">
                      <input
                        type="checkbox"
                        checked={newEventAttachMeet}
                        onChange={(e) => setNewEventAttachMeet(e.target.checked)}
                        className="w-4 h-4 accent-emerald-dark rounded"
                      />
                      <Video size={14} className="text-emerald-dark dark:text-emerald-light shrink-0" />
                      <span>{tr('wsCalendarAttachMeetLabel')}</span>
                    </label>
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-sm font-bold transition min-h-[44px]"
                    >
                      <Calendar size={16} />
                      <span>{tr('wsCreateEventBtn')}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Column: Upcoming Study Events */}
              <div className="lg:col-span-7">
                <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4 shadow-sm">
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <Calendar size={17} className="text-emerald-dark dark:text-emerald-light" />
                    <span>{tr('wsCalendarEventsHeading')}</span>
                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                      · {calendarEvents.length}
                    </span>
                  </h3>

                  {calendarLoading && calendarEvents.length === 0 ? (
                    <p className="text-xs text-slate-500">{tr('wsRefreshBtn')}...</p>
                  ) : calendarEvents.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
                      {tr('wsNoCalendarEvents')}
                    </p>
                  ) : (
                    <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                      {calendarEvents.map((ev) => {
                        const meetUri = extractMeetUriFromEvent(ev);
                        const calHtmlLink = safeHttpsUrl(ev.htmlLink);
                        return (
                          <div
                            key={ev.id}
                            className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="min-w-0 space-y-0.5">
                                <p className="text-sm font-bold text-slate-900 dark:text-white">
                                  {ev.summary || '(Untitled Event)'}
                                </p>
                                <p className="text-xs text-emerald-dark dark:text-emerald-light font-semibold tabular-nums">
                                  {formatEventDateTime(ev.start, ev.end)}
                                </p>
                                {ev.location && (
                                  <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {ev.location}
                                  </p>
                                )}
                                {ev.description && (
                                  <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                                    {ev.description}
                                  </p>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
                                {meetUri && (
                                  <a
                                    href={meetUri}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-dark text-white font-bold hover:bg-opacity-90 transition min-h-[34px]"
                                  >
                                    <Video size={12} />
                                    <span>{tr('wsMeetLaunchBtn')}</span>
                                  </a>
                                )}
                                {calHtmlLink && (
                                  <a
                                    href={calHtmlLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-emerald-dark dark:text-emerald-light font-semibold hover:underline"
                                  >
                                    <ExternalLink size={12} />
                                    <span>{tr('wsOpenExternal')}</span>
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => requestDeleteCalendarEvent(ev)}
                                  className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:underline font-semibold px-2 py-1.5"
                                >
                                  <Trash2 size={12} />
                                  <span>{tr('wsDeleteBtn')}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: GOOGLE SLIDES */}
          {activeTab === 'slides' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column: Browse Presentations & Create Deck */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <Presentation size={16} className="text-emerald-dark dark:text-emerald-light" />
                      <span>{tr('wsSlidesDriveListTitle')}</span>
                      <span className="text-xs font-semibold text-slate-500 tabular-nums">
                        · {drivePresentations.length}
                      </span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => loadDrivePresentations()}
                      disabled={slidesLoading}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[36px]"
                    >
                      <RefreshCw size={13} className={slidesLoading ? 'animate-spin' : ''} />
                      <span>{tr('wsRefreshBtn')}</span>
                    </button>
                  </div>

                  {/* Direct Presentation ID Lookup */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      loadPresentationDetail(presentationIdInput);
                    }}
                    className="flex flex-col sm:flex-row gap-2"
                  >
                    <input
                      type="text"
                      value={presentationIdInput}
                      onChange={(e) => setPresentationIdInput(e.target.value)}
                      placeholder={tr('wsPresentationIdPlaceholder')}
                      className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-xl bg-slate-800 dark:bg-slate-700 text-white text-xs font-bold min-h-[40px] shrink-0"
                    >
                      {tr('wsLoadPresentationBtn')}
                    </button>
                  </form>

                  {drivePresentations.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                      {tr('wsNoPresentationsFound')}
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                      {drivePresentations.map((file) => {
                        const isSelected = selectedPresentation?.presentationId === file.id;
                        return (
                          <button
                            key={file.id}
                            type="button"
                            onClick={() => loadPresentationDetail(file.id)}
                            className={`w-full text-left p-3 rounded-xl border transition ${
                              isSelected
                                ? 'border-emerald-dark bg-emerald-50/70 dark:bg-emerald-900/20 dark:border-emerald-light'
                                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                            }`}
                          >
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                              {file.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {formatDate(file.modifiedTime)}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Create New Google Slides Presentation */}
                <form
                  onSubmit={requestCreatePresentation}
                  className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 shadow-sm"
                >
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <Plus size={16} className="text-emerald-dark dark:text-emerald-light" />
                    <span>{tr('wsCreatePresentationTitle')}</span>
                  </h3>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {tr('wsPresentationTitleLabel')}
                    </label>
                    <input
                      type="text"
                      required
                      value={newPresentationTitle}
                      onChange={(e) => setNewPresentationTitle(e.target.value)}
                      placeholder={tr('wsPresentationTitlePlaceholder')}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-sm font-bold transition min-h-[44px]"
                  >
                    <Plus size={16} />
                    <span>{tr('wsCreatePresentationBtn')}</span>
                  </button>
                </form>
              </div>

              {/* Right Column: Slides Preview & Add Teaching Slide */}
              <div className="lg:col-span-7 space-y-4">
                {!selectedPresentation ? (
                  <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    {tr('wsSlidesHeading')}
                  </div>
                ) : (
                  <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                          {selectedPresentation.title || selectedPresentation.presentationId}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                          {selectedPresentation.presentationId}
                        </p>
                      </div>
                      <a
                        href={`https://docs.google.com/presentation/d/${encodeURIComponent(
                          selectedPresentation.presentationId
                        )}/edit`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-dark text-white text-xs sm:text-sm font-bold hover:bg-opacity-90 transition min-h-[40px]"
                      >
                        <ExternalLink size={14} />
                        <span>{tr('wsOpenSlidesBtn')}</span>
                      </a>
                    </div>

                    {/* Add Slide Form */}
                    <form
                      onSubmit={requestAddSlide}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3"
                    >
                      <h4 className="text-xs font-extrabold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                        {tr('wsAddSlideTitle')}
                      </h4>
                      <input
                        type="text"
                        required
                        value={newSlideHeading}
                        onChange={(e) => setNewSlideHeading(e.target.value)}
                        placeholder={tr('wsSlideHeadingPlaceholder')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-dark-blue-card text-sm text-slate-900 dark:text-white"
                      />
                      <textarea
                        rows={3}
                        value={newSlideBody}
                        onChange={(e) => setNewSlideBody(e.target.value)}
                        placeholder={tr('wsSlideBodyPlaceholder')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-dark-blue-card text-sm text-slate-900 dark:text-white"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-xs sm:text-sm font-bold transition min-h-[42px]"
                      >
                        <Plus size={15} />
                        <span>{tr('wsAddSlideBtn')}</span>
                      </button>
                    </form>

                    {/* Slides List */}
                    <div className="space-y-2.5">
                      <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {tr('wsSlidesListHeading')} · {selectedPresentation.slides?.length || 0}
                      </h4>
                      {presentationDetailLoading ? (
                        <p className="text-xs text-slate-500">{tr('wsRefreshBtn')}...</p>
                      ) : !selectedPresentation.slides || selectedPresentation.slides.length === 0 ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {tr('wsNoSlides')}
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {selectedPresentation.slides.map((slide, idx) => {
                            const extractedText = (slide.pageElements || [])
                              .flatMap((el) => el.shape?.text?.textElements || [])
                              .map((te) => te.textRun?.content || '')
                              .join('')
                              .trim();
                            return (
                              <div
                                key={slide.objectId || idx}
                                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-1.5"
                              >
                                <p className="text-xs font-extrabold text-emerald-dark dark:text-emerald-light tabular-nums">
                                  Slide {idx + 1}
                                </p>
                                <p className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-wrap line-clamp-4 leading-relaxed">
                                  {extractedText || '—'}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
              )}
            </>
          )}
          {/* TAB 6: GOOGLE DRIVE SYNC (READING PROGRESS & VOICE RECORDINGS) */}
          {activeTab === 'drive' && (
            <GoogleDriveSyncPanel
              externalAccessToken={accessToken}
              externalUser={activeGoogleUser}
              onRequireAuth={() => {
                setAccessToken(null);
                setNeedsAuth(true);
              }}
              onApiError={handleApiError}
              onConfirmAction={(req) => setPendingConfirm(req)}
            />
          )}

          {/* TAB 7: KELAS GURU-MURID (FIREBASE VERIFIED CLASSROOM & EVALUATION) */}
          {activeTab === 'class_monitoring' && (
            <div className="space-y-5">
              {!firebaseUser?.uid || !firebaseUser.emailVerified ? (
                <div className="bg-white dark:bg-dark-blue-card rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 text-center space-y-4 shadow-sm">
                  <div className="mx-auto w-12 h-12 rounded-2xl bg-emerald-dark/10 text-emerald-dark dark:text-emerald-light flex items-center justify-center">
                    <ShieldAlert size={24} />
                  </div>
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {tr('guruMuridTitle')}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
                    {tr('wsGoogleGmailOnlyDesc')}
                  </p>
                  <div className="flex justify-center">
                    <GoogleSignInButton
                      label={tr('wsSignInGoogleBtn')}
                      loading={isLoggingIn}
                      onClick={handleGoogleLogin}
                    />
                  </div>
                </div>
              ) : isTeacherOrPrincipal ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  {/* Left Column: Assigned Students & Teaching Schedule */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 shadow-sm">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                          <Users size={16} className="text-emerald-dark dark:text-emerald-light" />
                          <span>{tr('guruMuridAssignedStudentsTitle')}</span>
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
                              <button
                                key={stu.studentUid}
                                type="button"
                                onClick={() => setSelectedStudentUid(stu.studentUid)}
                                className={`w-full text-left p-3 rounded-xl border transition ${
                                  selected
                                    ? 'border-emerald-dark bg-emerald-50/70 dark:bg-emerald-900/25 dark:border-emerald-light'
                                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                                }`}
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
                            const safeMeet = safeHttpsUrl(sched.meetLink);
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
                                  <div key={fb.teacherUid} className="space-y-1 text-xs text-slate-700 dark:text-slate-200">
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
              {isId ? 'Riwayat Kelas & Aktivitas Tersimpan' : 'Saved Classes & Activity History'}
            </h2>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                savedRecordsSource === 'firestore'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
                  : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'
              }`}
            >
              {savedRecordsSource === 'firestore'
                ? 'Cloud Firestore'
                : isId
                ? 'Cache Lokal'
                : 'Local Cache'}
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
            {isId
              ? 'Kelas Classroom, sesi Google Meet, slide materi, form, dan jadwal belajar yang Anda buat akan otomatis tersimpan di sini.'
              : 'Classroom courses, Google Meet sessions, Slides decks, Forms, and learning schedules you create will be saved here automatically.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {savedRecords.slice(0, 12).map((rec) => (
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
                  {rec.externalUrl && safeHttpsUrl(rec.externalUrl) && (
                    <a
                      href={safeHttpsUrl(rec.externalUrl)!}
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
            ))}
          </div>
        )}
      </section>

      {/* Mandatory User Confirmation Dialog for Mutations/Deletions */}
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
                onClick={executeConfirmedAction}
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
