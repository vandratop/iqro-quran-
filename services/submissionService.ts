import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';
import { db, handleFirestoreError, OperationType, storage } from './firebase';

const ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;
const MAX_AUDIO_BYTES = 15 * 1024 * 1024;

export type SubmissionStatus =
  | 'draft'
  | 'uploaded'
  | 'processing'
  | 'reviewed'
  | 'revision_required';

export interface SubmissionAiAnalysis {
  score?: number;
  makhrajScore?: number;
  intonationScore?: number;
  fluencyScore?: number;
  feedback?: string;
  isFallback?: boolean;
  transcriptMatchPct?: number | null;
}

export interface RecitationSubmissionRecord {
  submissionId: string;
  studentUid: string;
  studentName: string;
  ayahReference: string;
  surahNumber: number;
  ayahStart: number;
  ayahEnd: number;
  audioPath: string;
  audioDuration: number;
  status: SubmissionStatus;
  aiAnalysis: SubmissionAiAnalysis;
  schemaVersion: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TeacherFeedbackRecord {
  teacherUid: string;
  studentUid: string;
  submissionId: string;
  teacherName: string;
  rating: number;
  notes: string;
  correction: string;
  status: 'reviewed' | 'revision_required';
  reviewedAt?: unknown;
  updatedAt?: unknown;
}

export interface AssignedStudentLink {
  teacherUid: string;
  studentUid: string;
  studentName: string;
  studentEmail: string;
  studentUsername: string;
  status: 'pending' | 'active' | 'rejected' | 'inactive';
  createdAt?: unknown;
}

export interface TeachingScheduleRecord {
  scheduleId: string;
  teacherUid: string;
  title: string;
  dayLabel: string;
  timeRange: string;
  meetLink: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

function sanitizeStr(val: unknown, maxLen: number, fallback = ''): string {
  const s = typeof val === 'string' ? val.trim() : fallback;
  return s.slice(0, maxLen);
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function sanitizeSafeAudioFilename(mimeType: string): { fileName: string; contentType: string } {
  const baseMime = (mimeType || 'audio/webm').split(';')[0].trim().toLowerCase();
  if (baseMime === 'audio/mp4' || baseMime === 'audio/m4a' || baseMime === 'audio/x-m4a') {
    return { fileName: 'audio.m4a', contentType: 'audio/mp4' };
  }
  if (baseMime === 'audio/wav' || baseMime === 'audio/x-wav') {
    return { fileName: 'audio.wav', contentType: 'audio/wav' };
  }
  if (baseMime === 'audio/ogg') {
    return { fileName: 'audio.ogg', contentType: 'audio/ogg' };
  }
  if (baseMime === 'audio/mpeg' || baseMime === 'audio/mp3') {
    return { fileName: 'audio.mp3', contentType: 'audio/mpeg' };
  }
  return { fileName: 'audio.webm', contentType: 'audio/webm' };
}

/**
 * Generates a deterministic submission ID from recitation parameters and a client session/blob key
 * so retrying or double-clicking the submit action writes to the exact same document without duplicates.
 */
export function createDeterministicSubmissionId(params: {
  studentUid: string;
  surahNumber: number;
  ayahStart: number;
  ayahEnd: number;
  recordingKey: string;
}): string {
  const raw = `${params.studentUid}_${params.surahNumber}_${params.ayahStart}_${params.ayahEnd}_${params.recordingKey}`;
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).padStart(8, '0');
  return `sub_s${params.surahNumber}_a${params.ayahStart}_${hex}`.slice(0, 64);
}

export async function uploadRecitationAndSubmit(params: {
  user: User;
  audioBlob: Blob;
  surahNumber: number;
  ayahStart: number;
  ayahEnd: number;
  ayahReference: string;
  audioDuration?: number;
  aiAnalysis: SubmissionAiAnalysis;
  submissionId: string;
}): Promise<RecitationSubmissionRecord> {
  const { user, audioBlob, submissionId } = params;
  if (!user?.uid || !ID_PATTERN.test(user.uid) || !user.emailVerified) {
    throw new Error('Verified Google / Gmail sign-in is required to submit to cloud.');
  }
  if (!ID_PATTERN.test(submissionId)) {
    throw new Error('Invalid submission identifier.');
  }
  if (!audioBlob || audioBlob.size <= 0) {
    throw new Error('Audio recording is empty.');
  }
  if (audioBlob.size > MAX_AUDIO_BYTES) {
    throw new Error('Audio recording exceeds the 15 MB cloud limit.');
  }

  const { fileName, contentType } = sanitizeSafeAudioFilename(audioBlob.type || 'audio/webm');
  const audioPath = `users/${user.uid}/submissions/${submissionId}/${fileName}`;
  const fileRef = storageRef(storage, audioPath);

  await uploadBytes(fileRef, audioBlob, {
    contentType,
    customMetadata: {
      studentUid: user.uid,
      submissionId,
    },
  });

  const surahNumber = clampInt(params.surahNumber, 1, 114, 1);
  const ayahStart = clampInt(params.ayahStart, 1, 286, 1);
  const ayahEnd = Math.max(ayahStart, clampInt(params.ayahEnd, ayahStart, 286, ayahStart));
  const studentName =
    sanitizeStr(user.displayName, 120) ||
    sanitizeStr(user.email?.split('@')[0], 120) ||
    'Santri IQRO';
  const ayahReference = sanitizeStr(params.ayahReference, 160) || `Surah ${surahNumber}:${ayahStart}`;
  const audioDuration = Math.max(
    0,
    Math.min(3600, Number(params.audioDuration) || 0)
  );

  const safeAiAnalysis: SubmissionAiAnalysis = {
    ...(typeof params.aiAnalysis.score === 'number'
      ? { score: clampInt(params.aiAnalysis.score, 0, 100, 0) }
      : {}),
    ...(typeof params.aiAnalysis.makhrajScore === 'number'
      ? { makhrajScore: clampInt(params.aiAnalysis.makhrajScore, 0, 100, 0) }
      : {}),
    ...(typeof params.aiAnalysis.intonationScore === 'number'
      ? { intonationScore: clampInt(params.aiAnalysis.intonationScore, 0, 100, 0) }
      : {}),
    ...(typeof params.aiAnalysis.fluencyScore === 'number'
      ? { fluencyScore: clampInt(params.aiAnalysis.fluencyScore, 0, 100, 0) }
      : {}),
    ...(params.aiAnalysis.feedback
      ? { feedback: sanitizeStr(params.aiAnalysis.feedback, 600) }
      : {}),
    ...(typeof params.aiAnalysis.isFallback === 'boolean'
      ? { isFallback: params.aiAnalysis.isFallback }
      : {}),
  };

  const docPath = `users/${user.uid}/submissions/${submissionId}`;
  const docRef = doc(db, 'users', user.uid, 'submissions', submissionId);
  const existing = await getDoc(docRef).catch(() => null);
  if (existing?.exists()) {
    return existing.data() as RecitationSubmissionRecord;
  }

  const record: RecitationSubmissionRecord = {
    submissionId,
    studentUid: user.uid,
    studentName,
    ayahReference,
    surahNumber,
    ayahStart,
    ayahEnd,
    audioPath,
    audioDuration,
    status: 'uploaded',
    aiAnalysis: safeAiAnalysis,
    schemaVersion: 1,
  };

  try {
    await setDoc(docRef, {
      ...record,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, docPath);
  }

  // Record idempotent learning history event
  const eventId = `setoran_${submissionId}`.slice(0, 128);
  const historyRef = doc(db, 'users', user.uid, 'learningHistory', eventId);
  void setDoc(historyRef, {
    uid: user.uid,
    eventId,
    kind: 'setoran',
    label: ayahReference.slice(0, 200),
    score: clampInt(safeAiAnalysis.score ?? 0, 0, 100, 0),
    createdAt: serverTimestamp(),
  }).catch(() => undefined);

  return record;
}

export async function getSubmissionAudioUrl(audioPath: string): Promise<string> {
  if (!audioPath || !audioPath.startsWith('users/')) {
    throw new Error('Invalid submission audio path.');
  }
  return getDownloadURL(storageRef(storage, audioPath));
}

export function listenStudentSubmissions(
  studentUid: string,
  onUpdate: (items: RecitationSubmissionRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  if (!studentUid || !ID_PATTERN.test(studentUid)) {
    onUpdate([]);
    return () => {};
  }
  const q = query(
    collection(db, 'users', studentUid, 'submissions'),
    where('studentUid', '==', studentUid),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snap) => {
      onUpdate(snap.docs.map((d) => d.data() as RecitationSubmissionRecord));
    },
    (err) => {
      onError?.(err);
    }
  );
}

export async function fetchStudentSubmissionsForTeacher(
  studentUid: string
): Promise<RecitationSubmissionRecord[]> {
  if (!studentUid || !ID_PATTERN.test(studentUid)) return [];
  const colPath = `users/${studentUid}/submissions`;
  try {
    const q = query(
      collection(db, 'users', studentUid, 'submissions'),
      where('studentUid', '==', studentUid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as RecitationSubmissionRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, colPath);
  }
}

export async function fetchTeacherAssignedStudents(
  teacherUid: string
): Promise<AssignedStudentLink[]> {
  if (!teacherUid || !ID_PATTERN.test(teacherUid)) return [];
  const colPath = `teachers/${teacherUid}/students`;
  try {
    const q = query(
      collection(db, 'teachers', teacherUid, 'students'),
      where('teacherUid', '==', teacherUid),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as AssignedStudentLink)
      .filter((row) => row.status === 'active');
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, colPath);
  }
}

export function listenSubmissionTeacherFeedback(
  studentUid: string,
  submissionId: string,
  onUpdate: (items: TeacherFeedbackRecord[]) => void
): Unsubscribe {
  if (!studentUid || !ID_PATTERN.test(studentUid) || !ID_PATTERN.test(submissionId)) {
    onUpdate([]);
    return () => {};
  }
  const q = query(
    collection(db, 'users', studentUid, 'submissions', submissionId, 'teacherFeedback'),
    where('studentUid', '==', studentUid),
    limit(20)
  );
  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snap) => {
      onUpdate(snap.docs.map((d) => d.data() as TeacherFeedbackRecord));
    },
    () => {
      onUpdate([]);
    }
  );
}

export async function fetchSubmissionTeacherFeedback(
  studentUid: string,
  submissionId: string
): Promise<TeacherFeedbackRecord[]> {
  if (!studentUid || !ID_PATTERN.test(studentUid) || !ID_PATTERN.test(submissionId)) {
    return [];
  }
  try {
    const q = query(
      collection(db, 'users', studentUid, 'submissions', submissionId, 'teacherFeedback'),
      where('studentUid', '==', studentUid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as TeacherFeedbackRecord);
  } catch {
    return [];
  }
}

export async function submitTeacherFeedback(params: {
  teacherUid: string;
  teacherName: string;
  studentUid: string;
  submissionId: string;
  rating: number;
  notes: string;
  correction: string;
  status: 'reviewed' | 'revision_required';
}): Promise<void> {
  const { teacherUid, studentUid, submissionId } = params;
  if (
    !ID_PATTERN.test(teacherUid) ||
    !ID_PATTERN.test(studentUid) ||
    !ID_PATTERN.test(submissionId)
  ) {
    throw new Error('Invalid identifiers for teacher feedback.');
  }

  const feedbackPath = `users/${studentUid}/submissions/${submissionId}/teacherFeedback/${teacherUid}`;
  const feedbackRef = doc(
    db,
    'users',
    studentUid,
    'submissions',
    submissionId,
    'teacherFeedback',
    teacherUid
  );
  const submissionRef = doc(db, 'users', studentUid, 'submissions', submissionId);

  const safeTeacherName = sanitizeStr(params.teacherName, 120, 'Guru Ngaji') || 'Guru Ngaji';
  const safeRating = clampInt(params.rating, 1, 5, 5);
  const safeNotes = sanitizeStr(params.notes, 2000);
  const safeCorrection = sanitizeStr(params.correction, 2000);
  const safeStatus: 'reviewed' | 'revision_required' =
    params.status === 'revision_required' ? 'revision_required' : 'reviewed';

  const existing = await getDoc(feedbackRef).catch(() => null);
  try {
    if (!existing?.exists()) {
      await setDoc(feedbackRef, {
        teacherUid,
        studentUid,
        submissionId,
        teacherName: safeTeacherName,
        rating: safeRating,
        notes: safeNotes,
        correction: safeCorrection,
        status: safeStatus,
        reviewedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(feedbackRef, {
        teacherName: safeTeacherName,
        rating: safeRating,
        notes: safeNotes,
        correction: safeCorrection,
        status: safeStatus,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, feedbackPath);
  }

  // Update ONLY submission status & updatedAt — never mutate immutable aiAnalysis!
  try {
    await updateDoc(submissionRef, {
      status: safeStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${studentUid}/submissions/${submissionId}`);
  }
}

export async function fetchTeachingSchedules(
  teacherUid: string
): Promise<TeachingScheduleRecord[]> {
  if (!teacherUid || !ID_PATTERN.test(teacherUid)) return [];
  try {
    const q = query(
      collection(db, 'teachers', teacherUid, 'teachingSchedule'),
      where('teacherUid', '==', teacherUid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      scheduleId: d.id,
      ...(d.data() as Omit<TeachingScheduleRecord, 'scheduleId'>),
    }));
  } catch {
    return [];
  }
}

export async function saveTeachingSchedule(params: {
  teacherUid: string;
  scheduleId?: string;
  title: string;
  dayLabel: string;
  timeRange: string;
  meetLink?: string;
}): Promise<TeachingScheduleRecord> {
  const { teacherUid } = params;
  if (!ID_PATTERN.test(teacherUid)) {
    throw new Error('Invalid teacher UID.');
  }
  const scheduleId =
    params.scheduleId && ID_PATTERN.test(params.scheduleId)
      ? params.scheduleId
      : `sched_${Date.now().toString(36)}`;
  const path = `teachers/${teacherUid}/teachingSchedule/${scheduleId}`;
  const ref = doc(db, 'teachers', teacherUid, 'teachingSchedule', scheduleId);

  const payload = {
    teacherUid,
    title: sanitizeStr(params.title, 160, 'Halaqah Al-Qur’an') || 'Halaqah Al-Qur’an',
    dayLabel: sanitizeStr(params.dayLabel, 60, 'Monday') || 'Monday',
    timeRange: sanitizeStr(params.timeRange, 60, '18:30 - 19:30') || '18:30 - 19:30',
    meetLink: sanitizeStr(params.meetLink, 300, ''),
  };

  try {
    await setDoc(ref, {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }

  return { scheduleId, ...payload };
}

export async function deleteTeachingSchedule(
  teacherUid: string,
  scheduleId: string
): Promise<void> {
  if (!ID_PATTERN.test(teacherUid) || !ID_PATTERN.test(scheduleId)) return;
  const path = `teachers/${teacherUid}/teachingSchedule/${scheduleId}`;
  try {
    await deleteDoc(doc(db, 'teachers', teacherUid, 'teachingSchedule', scheduleId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
