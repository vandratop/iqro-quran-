# Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny Catch-All**: Every unmatched document path under `/databases/{database}/documents` is denied for both read and write.
2. **Verified Owner Isolation**: Every user document lives under `/users/{userId}/...` and requires `request.auth != null`, `request.auth.token.email_verified == true`, `request.auth.uid == userId`, and `incoming().uid == request.auth.uid`.
3. **PII Isolation**: User email, displayName, and photoURL are isolated in `/users/{userId}/private/profile` and can only be read/written by the verified owner (`isOwner(userId)`).
4. **Immutable Ownership & Timestamps**: `uid` and `createdAt` cannot be modified after creation (`incoming().uid == existing().uid && incoming().createdAt == existing().createdAt`). `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
5. **Strict Schema & Boundary Enforcement**: All writes use `isValid*` helpers checking exact key sets (`hasAll` + `hasOnly`), type checks, string `.size()` limits, bounded list sizes, and ID regex (`^[a-zA-Z0-9_\\-]+$`).
6. **Public Review Write-Only Privacy & Atomic Aggregate Stats**: `/reviews/{reviewId}` is write-once create-only (`get/list/update/delete` denied to protect reviewer feedback/names from scraping). `/appMeta/reviewStats` holds zero PII and only allows incrementing `reviewCount` by `+1` and `totalStars` by `+1..+5` per submission with `updatedAt == request.time`.

## 2. "Dirty Dozen" Adversarial Payloads (Must Return `PERMISSION_DENIED`)
1. **Unauthenticated Write**: Create `/users/u1/private/profile` with `auth = null`.
2. **Unverified Email Spoof**: Create `/users/u1/private/profile` with `auth = { uid: 'u1', token: { email_verified: false } }`.
3. **Cross-User Read (PII Leak)**: Get `/users/u1/private/profile` signed in as `u2`.
4. **Cross-User Ownership Spoof**: Create `/users/u1/bookmarks/255` with `uid: 'u1'` while signed in as `u2`, or `uid: 'u2'` under `/users/u1/bookmarks/255`.
5. **Shadow / Ghost Field Injection**: Create `/users/u1/private/profile` with extra `isAdmin: true` or `role: 'admin'` key.
6. **Client-Forged Timestamp**: Create `/users/u1/learningProgress/summary` with a client-supplied past/future timestamp instead of `request.time`.
7. **Immutable `createdAt` Tampering**: Update `/users/u1/learningProgress/summary` modifying `createdAt`.
8. **Immutable `uid` Hijack**: Update `/users/u1/bookmarks/255` changing `uid` to another UID.
9. **Resource Exhaustion (1MB String)**: Create `/users/u1/bookmarks/255` with `text` > 4000 chars or `surahName` > 100 chars.
10. **ID Poisoning**: Create `/users/u1/bookmarks/invalid$id..` failing `^[a-zA-Z0-9_\\-]+$` or length > 128.
11. **Array Element Type Poisoning**: Create `/users/u1/learningProgress/summary` with `readSurahs: ["not-an-int"]` or `readSurahs.size() > 114`.
12. **Blanket List Query Scraping**: List `/users/u1/bookmarks` when signed in as `u2` or without matching `resource.data.uid == request.auth.uid`.
13. **Review Scrape / Tamper**: Read, list, update, or delete `/reviews/{reviewId}` from any client.
14. **Star Rating Inflation**: Update `/appMeta/reviewStats` incrementing `reviewCount` by more than `1` or setting `totalStars` outside `existing().totalStars + 1 .. existing().totalStars + 5`.

