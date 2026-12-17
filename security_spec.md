# Firestore & Storage Security Specification

## 1. Data Invariants
1. **Default Deny Catch-All**: Every unmatched document path under `/databases/{database}/documents` and every unmatched Storage object path under `/b/{bucket}/o` is denied for both read and write.
2. **Verified Owner Isolation**: Private user documents live under `/users/{userId}/...` and require `request.auth != null`, `request.auth.token.email_verified == true`, `request.auth.uid == userId`, and `incoming().uid == request.auth.uid`.
3. **Trusted Role System (`/userRoles/{userId}`)**:
   - Roles are `siswa`, `guru_admin`, `kepala_sekolah`, and `admin` with account `status` in `['active', 'suspended']`.
   - New verified users may only self-initialize their own `userRoles/{userId}` with `role == 'siswa'` and `status == 'active'`.
   - Clients can NEVER update or escalate roles (`allow update, delete: if false;` on `userRoles` unless `isAdmin()` or Admin SDK). Role changes happen strictly via `/api/admin-dev` using Firebase Admin SDK.
4. **Teacher–Student Scoping (`/teachers/{teacherUid}/students/{studentUid}`)**:
   - Teachers (`guru_admin` / `kepala_sekolah` with `status == 'active'`) only access submissions, audio files, and progress of students who have an **active** relationship document at `/teachers/{teacherUid}/students/{studentUid}`.
   - Cross-teacher and cross-student reads/lists are rejected (`PERMISSION_DENIED`).
5. **Separated Immutable AI Analysis & Teacher Feedback**:
   - `/users/{studentUid}/submissions/{submissionId}` stores metadata + `audioPath` (never Base64 audio) + immutable `aiAnalysis`.
   - Neither students nor teachers may alter `aiAnalysis`, `audioPath`, `studentUid`, or `createdAt` after creation.
   - Teacher evaluations are written to `/users/{studentUid}/submissions/{submissionId}/teacherFeedback/{teacherUid}`.
6. **Firebase Storage Audio Isolation (`/storage.rules`)**:
   - `/users/{studentUid}/submissions/{submissionId}/{fileName}` accepts only `audio/*` uploads up to 15 MB strictly from `request.auth.uid == studentUid`.
   - Only `studentUid` or a teacher with an active relationship document in Cloud Firestore may download/listen to the audio object.
7. **P0 Credential Protection**:
   - `/registration_emails/{emailId}` is write-only (`get/list/update/delete: if false`) and **strictly rejects** any `password` field (`!data.keys().hasAny(['password'])`).
8. **Immutable Ownership & Timestamps**:
   - `uid`/`studentUid` and `createdAt` are immutable across updates (`updatedAt == request.time`).

## 2. Adversarial Scenarios (Must Return `PERMISSION_DENIED`)
1. Unauthenticated read/write to any `/users/...`, `/teachers/...`, or `/userRoles/...` path.
2. Unverified email user attempting to read or write `/users/{userId}/...`.
3. Student A attempting to read, list, or write Student B's profile, bookmarks, learning progress, or submissions.
4. Teacher A attempting to read Student B's submissions when Student B is only assigned to Teacher B.
5. Student or Teacher attempting to write `role: 'admin'` or `role: 'guru_admin'` in `/userRoles/{uid}`.
6. Teacher attempting to modify `aiAnalysis` or `audioPath` on a student's submission.
7. User A attempting to upload an audio file or non-audio file (>15 MB) under `/users/B/submissions/...` in Firebase Storage.
8. Client attempting to queue a `/registration_emails/{emailId}` document containing a `password` key.
9. Client attempting to tamper with `createdAt`, `uid`, or add shadow fields rejected by `hasOnly(...)`.
10. Public review scrape (`get/list/update/delete` on `/reviews/{reviewId}`) or star-rating inflation on `/appMeta/reviewStats`.
