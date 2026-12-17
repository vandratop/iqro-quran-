export class GoogleWorkspaceApiError extends Error {
  status: number;
  apiStatus?: string;
  reason?: string;

  constructor(message: string, status: number, apiStatus?: string, reason?: string) {
    super(message);
    this.name = 'GoogleWorkspaceApiError';
    this.status = status;
    this.apiStatus = apiStatus;
    this.reason = reason;
  }
}

function extractGoogleErrorMeta(parsed: Record<string, unknown>, fallbackStatus: number): {
  message: string;
  apiStatus?: string;
  reason?: string;
} {
  const errObj = parsed.error as
    | {
        message?: string;
        status?: string;
        errors?: Array<{ reason?: string }>;
        details?: Array<{ reason?: string }>;
      }
    | undefined;
  const reason =
    errObj?.details?.find((d) => typeof d?.reason === 'string')?.reason ||
    errObj?.errors?.find((e) => typeof e?.reason === 'string')?.reason ||
    undefined;
  return {
    message:
      errObj?.message || `Google Workspace request failed with status ${fallbackStatus}`,
    apiStatus: errObj?.status,
    reason,
  };
}

export interface ClassroomCourse {
  id: string;
  name: string;
  section?: string;
  descriptionHeading?: string;
  description?: string;
  room?: string;
  ownerId?: string;
  courseState?: string;
  alternateLink?: string;
  enrollmentCode?: string;
  updateTime?: string;
}

export interface ClassroomAnnouncement {
  id: string;
  courseId: string;
  text?: string;
  state?: string;
  alternateLink?: string;
  creationTime?: string;
  updateTime?: string;
}

export interface ClassroomCourseWork {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  state?: string;
  workType?: string;
  maxPoints?: number;
  alternateLink?: string;
  creationTime?: string;
  updateTime?: string;
}

export interface ClassroomStudent {
  courseId: string;
  userId: string;
  profile?: {
    id?: string;
    name?: {
      fullName?: string;
      givenName?: string;
      familyName?: string;
    };
    emailAddress?: string;
    photoUrl?: string;
  };
}

export interface ClassroomStudentSubmission {
  id: string;
  courseId: string;
  courseWorkId: string;
  userId: string;
  state?: string;
  assignedGrade?: number;
  draftGrade?: number;
  late?: boolean;
  alternateLink?: string;
  updateTime?: string;
}

export type MeetAccessType = 'OPEN' | 'TRUSTED' | 'RESTRICTED';

export interface MeetSpace {
  name: string;
  meetingUri?: string;
  meetingCode?: string;
  config?: {
    accessType?: MeetAccessType | string;
    entryPointAccess?: string;
  };
}

export interface DriveFormFile {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface GoogleFormItem {
  itemId?: string;
  title?: string;
  description?: string;
  questionItem?: {
    question?: {
      questionId?: string;
      required?: boolean;
      textQuestion?: { paragraph?: boolean };
      choiceQuestion?: {
        type?: string;
        options?: Array<{ value?: string }>;
      };
    };
  };
}

export interface GoogleFormDetail {
  formId: string;
  info?: {
    title?: string;
    documentTitle?: string;
    description?: string;
  };
  responderUri?: string;
  linkedSheetId?: string;
  items?: GoogleFormItem[];
}

export interface GoogleFormResponseItem {
  responseId: string;
  createTime?: string;
  lastSubmittedTime?: string;
  respondentEmail?: string;
  totalScore?: number;
  answers?: Record<
    string,
    {
      questionId?: string;
      textAnswers?: {
        answers?: Array<{ value?: string }>;
      };
    }
  >;
}

async function requestGoogleApi<T>(
  url: string,
  accessToken: string,
  init: RequestInit = {}
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${accessToken}`);
  headers.set('Accept', 'application/json');
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, {
    ...init,
    headers,
  });

  if (response.status === 204) {
    return {} as T;
  }

  const rawText = await response.text();
  let parsed: Record<string, unknown> = {};
  if (rawText) {
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      parsed = { rawText };
    }
  }

  if (!response.ok) {
    const meta = extractGoogleErrorMeta(parsed, response.status);
    throw new GoogleWorkspaceApiError(meta.message, response.status, meta.apiStatus, meta.reason);
  }

  return parsed as T;
}

function encodeId(value: string): string {
  return encodeURIComponent(value.trim());
}

// ==========================================
// GOOGLE CLASSROOM API (v1)
// ==========================================

export async function listClassroomCourses(
  accessToken: string
): Promise<ClassroomCourse[]> {
  const data = await requestGoogleApi<{ courses?: ClassroomCourse[] }>(
    'https://classroom.googleapis.com/v1/courses?pageSize=25',
    accessToken
  );
  return data.courses || [];
}

export async function createClassroomCourse(
  accessToken: string,
  payload: {
    name: string;
    section?: string;
    descriptionHeading?: string;
    description?: string;
    room?: string;
  }
): Promise<ClassroomCourse> {
  return requestGoogleApi<ClassroomCourse>(
    'https://classroom.googleapis.com/v1/courses',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        name: payload.name.trim(),
        section: payload.section?.trim() || undefined,
        descriptionHeading: payload.descriptionHeading?.trim() || undefined,
        description: payload.description?.trim() || undefined,
        room: payload.room?.trim() || undefined,
        ownerId: 'me',
        courseState: 'ACTIVE',
      }),
    }
  );
}

export async function deleteClassroomCourse(
  accessToken: string,
  courseId: string
): Promise<void> {
  const safeCourseId = encodeId(courseId);
  await requestGoogleApi<Record<string, unknown>>(
    `https://classroom.googleapis.com/v1/courses/${safeCourseId}`,
    accessToken,
    { method: 'DELETE' }
  );
}

export async function listCourseAnnouncements(
  accessToken: string,
  courseId: string
): Promise<ClassroomAnnouncement[]> {
  const safeCourseId = encodeId(courseId);
  const data = await requestGoogleApi<{ announcements?: ClassroomAnnouncement[] }>(
    `https://classroom.googleapis.com/v1/courses/${safeCourseId}/announcements?pageSize=20`,
    accessToken
  );
  return data.announcements || [];
}

export async function createCourseAnnouncement(
  accessToken: string,
  courseId: string,
  text: string
): Promise<ClassroomAnnouncement> {
  const safeCourseId = encodeId(courseId);
  return requestGoogleApi<ClassroomAnnouncement>(
    `https://classroom.googleapis.com/v1/courses/${safeCourseId}/announcements`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        text: text.trim(),
        state: 'PUBLISHED',
      }),
    }
  );
}

export async function listCourseWork(
  accessToken: string,
  courseId: string
): Promise<ClassroomCourseWork[]> {
  const safeCourseId = encodeId(courseId);
  const data = await requestGoogleApi<{ courseWork?: ClassroomCourseWork[] }>(
    `https://classroom.googleapis.com/v1/courses/${safeCourseId}/courseWork?pageSize=25`,
    accessToken
  );
  return data.courseWork || [];
}

export async function createCourseWork(
  accessToken: string,
  courseId: string,
  payload: {
    title: string;
    description?: string;
    maxPoints?: number;
  }
): Promise<ClassroomCourseWork> {
  const safeCourseId = encodeId(courseId);
  const body: Record<string, unknown> = {
    title: payload.title.trim(),
    description: payload.description?.trim() || undefined,
    workType: 'ASSIGNMENT',
    state: 'PUBLISHED',
  };
  if (typeof payload.maxPoints === 'number' && !Number.isNaN(payload.maxPoints)) {
    body.maxPoints = payload.maxPoints;
  }

  return requestGoogleApi<ClassroomCourseWork>(
    `https://classroom.googleapis.com/v1/courses/${safeCourseId}/courseWork`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify(body),
    }
  );
}

export async function listCourseStudents(
  accessToken: string,
  courseId: string
): Promise<ClassroomStudent[]> {
  const safeCourseId = encodeId(courseId);
  const data = await requestGoogleApi<{ students?: ClassroomStudent[] }>(
    `https://classroom.googleapis.com/v1/courses/${safeCourseId}/students?pageSize=50`,
    accessToken
  );
  return data.students || [];
}

export async function listStudentSubmissions(
  accessToken: string,
  courseId: string,
  courseWorkId: string
): Promise<ClassroomStudentSubmission[]> {
  const safeCourseId = encodeId(courseId);
  const safeWorkId = encodeId(courseWorkId);
  const data = await requestGoogleApi<{
    studentSubmissions?: ClassroomStudentSubmission[];
  }>(
    `https://classroom.googleapis.com/v1/courses/${safeCourseId}/courseWork/${safeWorkId}/studentSubmissions?pageSize=30`,
    accessToken
  );
  return data.studentSubmissions || [];
}

// ==========================================
// GOOGLE MEET API (v2)
// ==========================================

export async function createMeetSpace(
  accessToken: string,
  accessType: MeetAccessType = 'OPEN'
): Promise<MeetSpace> {
  return requestGoogleApi<MeetSpace>(
    'https://meet.googleapis.com/v2/spaces',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        config: {
          accessType,
        },
      }),
    }
  );
}

export function normalizeMeetIdentifier(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  const withoutDomain = trimmed
    .replace(/^https?:\/\/meet\.google\.com\//i, '')
    .split('?')[0]
    .replace(/^\/+/, '');
  return withoutDomain.replace(/^spaces\//i, '').trim();
}

export async function getMeetSpace(
  accessToken: string,
  spaceOrCode: string
): Promise<MeetSpace> {
  const cleanId = normalizeMeetIdentifier(spaceOrCode);
  const safeId = encodeURIComponent(cleanId);
  return requestGoogleApi<MeetSpace>(
    `https://meet.googleapis.com/v2/spaces/${safeId}`,
    accessToken
  );
}

export async function updateMeetSpaceConfig(
  accessToken: string,
  spaceNameOrCode: string,
  accessType: MeetAccessType
): Promise<MeetSpace> {
  const cleanId = normalizeMeetIdentifier(spaceNameOrCode);
  const safeId = encodeURIComponent(cleanId);
  return requestGoogleApi<MeetSpace>(
    `https://meet.googleapis.com/v2/spaces/${safeId}?updateMask=config.accessType`,
    accessToken,
    {
      method: 'PATCH',
      body: JSON.stringify({
        config: {
          accessType,
        },
      }),
    }
  );
}

// ==========================================
// GOOGLE FORMS & DRIVE API (v1 / v3)
// ==========================================

export async function listDriveForms(
  accessToken: string
): Promise<DriveFormFile[]> {
  const q = encodeURIComponent(
    "mimeType='application/vnd.google-apps.form' and trashed=false"
  );
  const fields = encodeURIComponent('files(id,name,modifiedTime,webViewLink)');
  const orderBy = encodeURIComponent('modifiedTime desc');
  const data = await requestGoogleApi<{ files?: DriveFormFile[] }>(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&orderBy=${orderBy}&pageSize=20`,
    accessToken
  );
  return data.files || [];
}

export async function getGoogleForm(
  accessToken: string,
  formId: string
): Promise<GoogleFormDetail> {
  const safeFormId = encodeId(formId);
  return requestGoogleApi<GoogleFormDetail>(
    `https://forms.googleapis.com/v1/forms/${safeFormId}`,
    accessToken
  );
}

export async function createGoogleForm(
  accessToken: string,
  title: string,
  documentTitle?: string
): Promise<GoogleFormDetail> {
  const cleanTitle = title.trim();
  return requestGoogleApi<GoogleFormDetail>(
    'https://forms.googleapis.com/v1/forms',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        info: {
          title: cleanTitle,
          documentTitle: (documentTitle || cleanTitle).trim(),
        },
      }),
    }
  );
}

export async function addGoogleFormQuestion(
  accessToken: string,
  formId: string,
  payload: {
    title: string;
    required?: boolean;
    questionType: 'TEXT' | 'PARAGRAPH' | 'MULTIPLE_CHOICE';
    options?: string[];
    insertIndex?: number;
  }
): Promise<{ form?: GoogleFormDetail }> {
  const safeFormId = encodeId(formId);
  const question: Record<string, unknown> = {
    required: Boolean(payload.required),
  };

  if (payload.questionType === 'MULTIPLE_CHOICE') {
    const cleanOptions = (payload.options || [])
      .map((opt) => opt.trim())
      .filter(Boolean);
    question.choiceQuestion = {
      type: 'RADIO',
      options: (cleanOptions.length > 0 ? cleanOptions : ['Option 1', 'Option 2']).map(
        (value) => ({ value })
      ),
    };
  } else {
    question.textQuestion = {
      paragraph: payload.questionType === 'PARAGRAPH',
    };
  }

  return requestGoogleApi<{ form?: GoogleFormDetail }>(
    `https://forms.googleapis.com/v1/forms/${safeFormId}:batchUpdate`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        includeFormInResponse: true,
        requests: [
          {
            createItem: {
              item: {
                title: payload.title.trim(),
                questionItem: {
                  question,
                },
              },
              location: {
                index: payload.insertIndex ?? 0,
              },
            },
          },
        ],
      }),
    }
  );
}

export async function listFormResponses(
  accessToken: string,
  formId: string
): Promise<GoogleFormResponseItem[]> {
  const safeFormId = encodeId(formId);
  const data = await requestGoogleApi<{ responses?: GoogleFormResponseItem[] }>(
    `https://forms.googleapis.com/v1/forms/${safeFormId}/responses?pageSize=25`,
    accessToken
  );
  return data.responses || [];
}

// ==========================================
// GOOGLE CALENDAR API (v3) & MEET SCHEDULING
// ==========================================

export function safeHttpsUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export interface CalendarSummary {
  id: string;
  summary: string;
  description?: string;
  timeZone?: string;
  primary?: boolean;
  accessRole?: string;
}

export interface CalendarConferenceEntryPoint {
  entryPointType?: string;
  uri?: string;
  label?: string;
}

export interface CalendarEvent {
  id: string;
  summary?: string;
  description?: string;
  location?: string;
  htmlLink?: string;
  hangoutLink?: string;
  status?: string;
  conferenceData?: {
    conferenceId?: string;
    conferenceSolution?: {
      name?: string;
      iconUri?: string;
    };
    entryPoints?: CalendarConferenceEntryPoint[];
  };
  attendees?: Array<{
    email: string;
    displayName?: string;
    responseStatus?: string;
  }>;
  start?: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  end?: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
}

export function extractMeetUriFromEvent(ev: CalendarEvent): string | null {
  const direct = safeHttpsUrl(ev.hangoutLink);
  if (direct) return direct;
  const videoEntry = ev.conferenceData?.entryPoints?.find(
    (ep) => ep.entryPointType === 'video' && ep.uri
  );
  return safeHttpsUrl(videoEntry?.uri);
}

export async function listCalendars(
  accessToken: string
): Promise<CalendarSummary[]> {
  const data = await requestGoogleApi<{ items?: CalendarSummary[] }>(
    'https://www.googleapis.com/calendar/v3/users/me/calendarList?maxResults=25',
    accessToken
  );
  return data.items || [];
}

export async function listCalendarEvents(
  accessToken: string,
  calendarId = 'primary'
): Promise<CalendarEvent[]> {
  const safeCalendarId = encodeId(calendarId || 'primary');
  const lookback = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const params = new URLSearchParams({
    timeMin: lookback,
    singleEvents: 'true',
    orderBy: 'startTime',
    maxResults: '40',
  });
  const data = await requestGoogleApi<{ items?: CalendarEvent[] }>(
    `https://www.googleapis.com/calendar/v3/calendars/${safeCalendarId}/events?${params.toString()}`,
    accessToken
  );
  return data.items || [];
}

export async function createCalendarEvent(
  accessToken: string,
  calendarId: string,
  payload: {
    summary: string;
    description?: string;
    location?: string;
    startDateTime: string;
    endDateTime: string;
    attachGoogleMeet?: boolean;
    attendees?: string[];
  }
): Promise<CalendarEvent> {
  const safeCalendarId = encodeId(calendarId || 'primary');
  const timeZone =
    Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  const body: Record<string, unknown> = {
    summary: payload.summary.trim(),
    description: payload.description?.trim() || undefined,
    location: payload.location?.trim() || undefined,
    start: {
      dateTime: new Date(payload.startDateTime).toISOString(),
      timeZone,
    },
    end: {
      dateTime: new Date(payload.endDateTime).toISOString(),
      timeZone,
    },
  };

  if (payload.attendees && payload.attendees.length > 0) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const validAttendees = payload.attendees
      .map((email) => email.trim().toLowerCase())
      .filter((email) => emailPattern.test(email))
      .slice(0, 30)
      .map((email) => ({ email }));
    if (validAttendees.length > 0) {
      body.attendees = validAttendees;
    }
  }

  if (payload.attachGoogleMeet) {
    body.conferenceData = {
      createRequest: {
        requestId: `iqro-meet-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        conferenceSolutionKey: {
          type: 'hangoutsMeet',
        },
      },
    };
  }

  const queryStr = payload.attachGoogleMeet ? '?conferenceDataVersion=1' : '';
  return requestGoogleApi<CalendarEvent>(
    `https://www.googleapis.com/calendar/v3/calendars/${safeCalendarId}/events${queryStr}`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify(body),
    }
  );
}

export async function deleteCalendarEvent(
  accessToken: string,
  calendarId: string,
  eventId: string
): Promise<void> {
  const safeCalendarId = encodeId(calendarId || 'primary');
  const safeEventId = encodeId(eventId);
  await requestGoogleApi<Record<string, unknown>>(
    `https://www.googleapis.com/calendar/v3/calendars/${safeCalendarId}/events/${safeEventId}`,
    accessToken,
    { method: 'DELETE' }
  );
}

// ==========================================
// GOOGLE DRIVE SYNC API (v3)
// ==========================================

export interface DriveSyncFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  webViewLink?: string;
  appProperties?: Record<string, string>;
}

function escapeDriveQueryString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export async function findOrCreateDriveFolder(
  accessToken: string,
  folderName: string,
  parentId?: string
): Promise<DriveSyncFile> {
  const safeName = escapeDriveQueryString(folderName.trim());
  const parentClause = parentId
    ? ` and '${escapeDriveQueryString(parentId)}' in parents`
    : " and 'root' in parents";
  const q = encodeURIComponent(
    `name='${safeName}' and mimeType='application/vnd.google-apps.folder' and trashed=false${parentClause}`
  );
  const fields = encodeURIComponent('files(id,name,mimeType,modifiedTime,webViewLink)');
  const existing = await requestGoogleApi<{ files?: DriveSyncFile[] }>(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&pageSize=5`,
    accessToken
  );

  if (existing.files && existing.files.length > 0) {
    return existing.files[0];
  }

  const metadata: Record<string, unknown> = {
    name: folderName.trim(),
    mimeType: 'application/vnd.google-apps.folder',
  };
  if (parentId) {
    metadata.parents = [parentId];
  }

  return requestGoogleApi<DriveSyncFile>(
    'https://www.googleapis.com/drive/v3/files?fields=id,name,mimeType,modifiedTime,webViewLink',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify(metadata),
    }
  );
}

export async function listDriveFilesInFolder(
  accessToken: string,
  folderId: string,
  pageSize = 50
): Promise<DriveSyncFile[]> {
  const safeFolder = escapeDriveQueryString(folderId.trim());
  const q = encodeURIComponent(`'${safeFolder}' in parents and trashed=false`);
  const fields = encodeURIComponent(
    'files(id,name,mimeType,size,modifiedTime,webViewLink,appProperties)'
  );
  const orderBy = encodeURIComponent('modifiedTime desc');
  const data = await requestGoogleApi<{ files?: DriveSyncFile[] }>(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&orderBy=${orderBy}&pageSize=${Math.min(Math.max(1, pageSize), 100)}`,
    accessToken
  );
  return data.files || [];
}

export async function findDriveFileByNameInFolder(
  accessToken: string,
  folderId: string,
  fileName: string
): Promise<DriveSyncFile | null> {
  const safeFolder = escapeDriveQueryString(folderId.trim());
  const safeName = escapeDriveQueryString(fileName.trim());
  const q = encodeURIComponent(
    `name='${safeName}' and '${safeFolder}' in parents and trashed=false`
  );
  const fields = encodeURIComponent(
    'files(id,name,mimeType,size,modifiedTime,webViewLink,appProperties)'
  );
  const data = await requestGoogleApi<{ files?: DriveSyncFile[] }>(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&pageSize=5`,
    accessToken
  );
  return data.files && data.files.length > 0 ? data.files[0] : null;
}

export async function uploadDriveMultipartFile(
  accessToken: string,
  params: {
    name: string;
    mimeType: string;
    data: Blob | string;
    folderId?: string;
    existingFileId?: string;
    description?: string;
    appProperties?: Record<string, string>;
  }
): Promise<DriveSyncFile> {
  const boundary = `iqro_drive_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  const metadata: Record<string, unknown> = {
    name: params.name.trim(),
    mimeType: params.mimeType,
  };
  if (!params.existingFileId && params.folderId) {
    metadata.parents = [params.folderId];
  }
  if (params.description) {
    metadata.description = params.description;
  }
  if (params.appProperties) {
    metadata.appProperties = params.appProperties;
  }

  const contentBlob =
    typeof params.data === 'string'
      ? new Blob([params.data], { type: params.mimeType })
      : params.data;

  const preamble =
    `--${boundary}\r\n` +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: ${params.mimeType}\r\n\r\n`;
  const closing = `\r\n--${boundary}--`;

  const multipartBody = new Blob([preamble, contentBlob, closing], {
    type: `multipart/related; boundary=${boundary}`,
  });

  const fields = encodeURIComponent('id,name,mimeType,size,modifiedTime,webViewLink,appProperties');
  const url = params.existingFileId
    ? `https://www.googleapis.com/upload/drive/v3/files/${encodeId(params.existingFileId)}?uploadType=multipart&fields=${fields}`
    : `https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=${fields}`;

  const response = await fetch(url, {
    method: params.existingFileId ? 'PATCH' : 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipartBody,
  });

  const rawText = await response.text();
  let parsed: Record<string, unknown> = {};
  if (rawText) {
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      parsed = { rawText };
    }
  }

  if (!response.ok) {
    const meta = extractGoogleErrorMeta(parsed, response.status);
    throw new GoogleWorkspaceApiError(
      meta.message || `Google Drive upload failed with status ${response.status}`,
      response.status,
      meta.apiStatus,
      meta.reason
    );
  }

  return parsed as unknown as DriveSyncFile;
}

export async function downloadDriveFileBlob(
  accessToken: string,
  fileId: string
): Promise<Blob> {
  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeId(fileId)}?alt=media`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    let message = `Google Drive download failed with status ${response.status}`;
    let apiStatus: string | undefined;
    let reason: string | undefined;
    try {
      const errJson = (await response.json()) as Record<string, unknown>;
      const meta = extractGoogleErrorMeta(errJson, response.status);
      message = meta.message || message;
      apiStatus = meta.apiStatus;
      reason = meta.reason;
    } catch {
      // Ignore parse error
    }
    throw new GoogleWorkspaceApiError(message, response.status, apiStatus, reason);
  }

  return response.blob();
}

export async function downloadDriveFileJson<T>(
  accessToken: string,
  fileId: string
): Promise<T> {
  const blob = await downloadDriveFileBlob(accessToken, fileId);
  const text = await blob.text();
  return JSON.parse(text) as T;
}

export async function deleteDriveFile(
  accessToken: string,
  fileId: string
): Promise<void> {
  await requestGoogleApi<Record<string, unknown>>(
    `https://www.googleapis.com/drive/v3/files/${encodeId(fileId)}`,
    accessToken,
    { method: 'DELETE' }
  );
}

// ==========================================
// GOOGLE SLIDES & DRIVE API (v1 / v3)
// ==========================================

export interface DrivePresentationFile {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface SlideTextElement {
  textRun?: {
    content?: string;
  };
}

export interface SlidePageElement {
  objectId: string;
  shape?: {
    shapeType?: string;
    text?: {
      textElements?: SlideTextElement[];
    };
  };
}

export interface SlidePage {
  objectId: string;
  pageElements?: SlidePageElement[];
}

export interface GooglePresentation {
  presentationId: string;
  title?: string;
  slides?: SlidePage[];
}

export async function listDrivePresentations(
  accessToken: string
): Promise<DrivePresentationFile[]> {
  const q = encodeURIComponent(
    "mimeType='application/vnd.google-apps.presentation' and trashed=false"
  );
  const fields = encodeURIComponent('files(id,name,modifiedTime,webViewLink)');
  const orderBy = encodeURIComponent('modifiedTime desc');
  const data = await requestGoogleApi<{ files?: DrivePresentationFile[] }>(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&orderBy=${orderBy}&pageSize=20`,
    accessToken
  );
  return data.files || [];
}

export async function getPresentation(
  accessToken: string,
  presentationId: string
): Promise<GooglePresentation> {
  const safeId = encodeId(presentationId);
  return requestGoogleApi<GooglePresentation>(
    `https://slides.googleapis.com/v1/presentations/${safeId}`,
    accessToken
  );
}

export async function createPresentation(
  accessToken: string,
  title: string
): Promise<GooglePresentation> {
  return requestGoogleApi<GooglePresentation>(
    'https://slides.googleapis.com/v1/presentations',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        title: title.trim(),
      }),
    }
  );
}

export async function addSlideWithText(
  accessToken: string,
  presentationId: string,
  heading: string,
  body?: string
): Promise<void> {
  const safeId = encodeId(presentationId);
  const suffix = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const slideObjectId = `iqro_slide_${suffix}`;
  const titleObjectId = `iqro_title_${suffix}`;
  const bodyObjectId = `iqro_body_${suffix}`;

  const requests: Array<Record<string, unknown>> = [
    {
      createSlide: {
        objectId: slideObjectId,
        slideLayoutReference: {
          predefinedLayout: 'TITLE_AND_BODY',
        },
        placeholderIdMappings: [
          {
            layoutPlaceholder: { type: 'TITLE', index: 0 },
            objectId: titleObjectId,
          },
          {
            layoutPlaceholder: { type: 'BODY', index: 0 },
            objectId: bodyObjectId,
          },
        ],
      },
    },
    {
      insertText: {
        objectId: titleObjectId,
        insertionIndex: 0,
        text: heading.trim(),
      },
    },
  ];

  if (body && body.trim()) {
    requests.push({
      insertText: {
        objectId: bodyObjectId,
        insertionIndex: 0,
        text: body.trim(),
      },
    });
  }

  await requestGoogleApi<Record<string, unknown>>(
    `https://slides.googleapis.com/v1/presentations/${safeId}:batchUpdate`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({ requests }),
    }
  );
}

// ==========================================
// GOOGLE SHEETS & DRIVE API (v4 / v3)
// ==========================================

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  properties?: { title?: string };
  sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
}

export async function getSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<SpreadsheetMetadata> {
  const safeId = encodeId(spreadsheetId);
  return requestGoogleApi<SpreadsheetMetadata>(
    `https://sheets.googleapis.com/v4/spreadsheets/${safeId}?fields=spreadsheetId,properties.title,sheets.properties`,
    accessToken
  );
}

export async function readSpreadsheetValues(
  accessToken: string,
  spreadsheetId: string,
  range: string
): Promise<{ range?: string; values?: string[][] }> {
  const safeId = encodeId(spreadsheetId);
  const safeRange = encodeURIComponent(range.trim());
  return requestGoogleApi<{ range?: string; values?: string[][] }>(
    `https://sheets.googleapis.com/v4/spreadsheets/${safeId}/values/${safeRange}`,
    accessToken
  );
}

