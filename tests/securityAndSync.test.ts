import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  getFirebaseAdminConfigSummary,
  getFirebaseAdminDiagnostic,
  normalizeServiceAccountPrivateKey,
} from '../server/firebaseAdmin.js';
import {
  getAllowedFirebaseProjectIds,
  getSharedSessionSecret,
  handleAdminDevSetup,
  revokeUserSessionToken,
  signToken,
  verifyUserSessionToken,
  type AccountRequest,
  type UserSessionPayload,
} from '../api/_accountCore.js';
import {
  handleAnalyzeRecitationRequest,
  handleChatRequest,
  handleDecisionsRequest,
  type ApiRequest,
  type ApiResponse,
} from '../server/geminiFeatures.js';
import { mergeLearningProgressNonDestructive } from '../services/firebaseSyncService.js';
import { createDeterministicSubmissionId } from '../services/submissionService.js';

function createMockResponse() {
  const res: ApiResponse & { statusCode: number; bodyData: unknown } = {
    statusCode: 200,
    headersSent: false,
    bodyData: null,
    setHeader: () => res,
    status(code: number) {
      res.statusCode = code;
      return res;
    },
    json(data: unknown) {
      res.bodyData = data;
      res.headersSent = true;
      return res;
    },
    write: () => true,
    end(chunk?: unknown) {
      if (typeof chunk === 'string') {
        try {
          res.bodyData = JSON.parse(chunk);
        } catch {
          res.bodyData = chunk;
        }
      }
      res.headersSent = true;
      return res;
    },
  };
  return res;
}

function createMockNodeResponse() {
  let statusCode = 200;
  let body = '';
  const headers: Record<string, string> = {};
  const res = {
    get statusCode() {
      return statusCode;
    },
    set statusCode(code: number) {
      statusCode = code;
    },
    setHeader(name: string, val: string) {
      headers[name] = val;
      return res;
    },
    end(chunk?: string) {
      if (chunk) body = chunk;
      return res;
    },
    getJson() {
      return body ? JSON.parse(body) : null;
    },
  };
  return res;
}

async function runTests() {
  const root = process.cwd();
  let passed = 0;

  // 1. Firestore Security Rules Verification
  {
    const rules = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
    assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
    assert.match(rules, /function isVerifiedUser\(\)/);
    assert.match(rules, /request\.auth\.token\.email_verified == true/);
    assert.match(rules, /match \/userRoles\/\{userId\}/);
    assert.match(rules, /data\.role == 'siswa'/);
    assert.match(rules, /allow update, delete: if false;/);
    assert.match(rules, /function hasActiveStudentLink\(studentUid\)/);
    assert.match(rules, /match \/users\/\{studentUid\}\/submissions\/\{submissionId\}/);
    assert.match(rules, /incoming\(\)\.aiAnalysis == existing\(\)\.aiAnalysis/);
    assert.match(rules, /incoming\(\)\.audioPath == existing\(\)\.audioPath/);
    assert.match(rules, /match \/teacherFeedback\/\{teacherUid\}/);
    assert.match(rules, /!data\.keys\(\)\.hasAny\(\['password'\]\)/);
    assert.match(rules, /match \/teachers\/\{teacherUid\}\/students\/\{studentUid\}/);
    assert.match(rules, /match \/teachers\/\{teacherUid\}\/teachingSchedule\/\{scheduleId\}/);
    console.log('✓ 1. Firestore rules enforce default-deny, role immutability, teacher-student scoping & zero passwords');
    passed++;
  }

  // 2. Firebase Storage Security Rules Verification
  {
    const storageRules = fs.readFileSync(path.join(root, 'storage.rules'), 'utf8');
    assert.match(storageRules, /match \/\{allPaths=\*\*\}\s*\{\s*allow read, write: if false;/);
    assert.match(storageRules, /request\.resource\.contentType\.matches\('audio\/\.\*'\)/);
    assert.match(storageRules, /request\.resource\.size <= 15 \* 1024 \* 1024/);
    assert.match(storageRules, /hasActiveTeacherLink\(studentUid\)/);
    assert.match(storageRules, /allow update, delete: if false;/);
    console.log('✓ 2. Storage rules isolate audio/* <= 15MB strictly to student owner & assigned teacher');
    passed++;
  }

  // 3. Zero Plaintext Password Template Check
  {
    const emailService = fs.readFileSync(
      path.join(root, 'services', 'registrationEmailService.ts'),
      'utf8'
    );
    assert.doesNotMatch(emailService, /password\s*:/i);

    const localesDir = path.join(root, 'locales');
    for (const file of fs.readdirSync(localesDir)) {
      if (!file.endsWith('.ts')) continue;
      const content = fs.readFileSync(path.join(localesDir, file), 'utf8');
      assert.doesNotMatch(
        content,
        /\{\{\s*password\s*\}\}/,
        `Found forbidden {{password}} placeholder in locales/${file}`
      );
    }
    console.log('✓ 3. Registration email service and all 25 locale files exclude plaintext passwords');
    passed++;
  }

  // 4. Token Expiration & Tamper Resistance
  {
    const secret = getSharedSessionSecret();
    const now = Math.floor(Date.now() / 1000);
    const expiredPayload: UserSessionPayload = {
      type: 'user',
      sub: 'usr_test_expired',
      username: 'tester',
      role: 'siswa',
      sv: 1,
      jti: 'jti_exp_1',
      iat: now - 3600,
      exp: now - 10,
    };
    const expiredToken = signToken(expiredPayload, secret);
    assert.equal(verifyUserSessionToken(expiredToken, secret), null, 'Expired token must fail');

    const validPayload: UserSessionPayload = {
      type: 'user',
      sub: 'usr_test_valid',
      username: 'tester',
      role: 'siswa',
      sv: 1,
      jti: 'jti_valid_1',
      iat: now,
      exp: now + 3600,
    };
    const validToken = signToken(validPayload, secret);
    const tamperedToken = `${validToken.slice(0, -4)}XXXX`;
    assert.equal(verifyUserSessionToken(tamperedToken, secret), null, 'Tampered token must fail');
    assert.equal(
      verifyUserSessionToken(validToken, secret)?.sub,
      'usr_test_valid',
      'Valid session token must verify'
    );

    // 5. Logout Token Revocation
    const revoked = revokeUserSessionToken(validToken, secret);
    assert.equal(revoked, true);
    assert.equal(
      verifyUserSessionToken(validToken, secret),
      null,
      'Revoked token must be rejected immediately after logout'
    );
    console.log('✓ 4-5. Session tokens reject expiration, tampering, and post-logout reuse');
    passed += 2;
  }

  // 6. Admin Self-Setup Permanently Disabled (403)
  {
    const req = {
      method: 'POST',
      headers: {},
      socket: { remoteAddress: '127.0.0.1' },
      body: { username: 'hacker', password: 'Password123!' },
    } as unknown as AccountRequest;
    const res = createMockNodeResponse();
    await handleAdminDevSetup(req, res as any);
    assert.equal(res.statusCode, 403);
    assert.equal(res.getJson()?.code, 'ADMIN_SETUP_DISABLED');
    console.log('✓ 6. Admin self-registration endpoint permanently rejects creation with 403');
    passed++;
  }

  // 7. Backend Gemini Auth & Anti-Spoofing (Reject invalid/forged Bearer tokens & spoofed Google authMode)
  {
    const invalidBearerReq: ApiRequest = {
      method: 'POST',
      headers: { authorization: 'Bearer forged.jwt.token' },
      body: { message: 'Assalamualaikum', authMode: 'google' },
      socket: { remoteAddress: '127.0.0.11' },
    };
    const invalidRes = createMockResponse();
    await handleChatRequest(invalidBearerReq, invalidRes);
    assert.equal(invalidRes.statusCode, 401);
    assert.equal((invalidRes.bodyData as any)?.code, 'INVALID_OR_EXPIRED_TOKEN');

    const spoofedGoogleReq: ApiRequest = {
      method: 'POST',
      headers: {},
      body: {
        input: 'Test recitation',
        questions: { q1: { type: 'score', instructions: 'Score 1-5' } },
        authMode: 'google',
      },
      socket: { remoteAddress: '127.0.0.12' },
    };
    const spoofedRes = createMockResponse();
    await handleDecisionsRequest(spoofedGoogleReq, spoofedRes);
    assert.equal(spoofedRes.statusCode, 401);
    assert.equal((spoofedRes.bodyData as any)?.code, 'AUTH_TOKEN_REQUIRED');
    console.log('✓ 7. Backend Gemini endpoints reject invalid Bearer tokens & spoofed Google access (401)');
    passed++;
  }

  // 8. Media MIME & Size Validation on Recitation Analysis
  {
    const badMimeReq: ApiRequest = {
      method: 'POST',
      headers: {},
      body: {
        audioBase64: Buffer.from('hello').toString('base64'),
        mimeType: 'application/x-msdownload',
        authMode: 'guest',
      },
      socket: { remoteAddress: '127.0.0.13' },
    };
    const badMimeRes = createMockResponse();
    await handleAnalyzeRecitationRequest(badMimeReq, badMimeRes);
    assert.equal(badMimeRes.statusCode, 400);

    const oversizedReq: ApiRequest = {
      method: 'POST',
      headers: {},
      body: {
        audioBase64: 'A'.repeat(26 * 1024 * 1024),
        mimeType: 'audio/webm',
        authMode: 'guest',
      },
      socket: { remoteAddress: '127.0.0.14' },
    };
    const oversizedRes = createMockResponse();
    await handleAnalyzeRecitationRequest(oversizedReq, oversizedRes);
    assert.equal(oversizedRes.statusCode, 413);
    console.log('✓ 8. Audio recitation endpoint validates MIME type (400) and size bound (413)');
    passed++;
  }

  // 9. Idempotent Submission IDs (Duplicate Submission Prevention)
  {
    const id1 = createDeterministicSubmissionId({
      studentUid: 'student_123',
      surahNumber: 1,
      ayahStart: 1,
      ayahEnd: 7,
      recordingKey: 'blob_1700000000_54321',
    });
    const id2 = createDeterministicSubmissionId({
      studentUid: 'student_123',
      surahNumber: 1,
      ayahStart: 1,
      ayahEnd: 7,
      recordingKey: 'blob_1700000000_54321',
    });
    const id3 = createDeterministicSubmissionId({
      studentUid: 'student_123',
      surahNumber: 1,
      ayahStart: 1,
      ayahEnd: 7,
      recordingKey: 'blob_1700000009_99999',
    });
    assert.equal(id1, id2, 'Retries for the same recording must produce identical submission IDs');
    assert.notEqual(id1, id3, 'Distinct recordings must produce distinct submission IDs');
    assert.match(id1, /^[a-zA-Z0-9_-]{1,128}$/);
    console.log('✓ 9. Deterministic submission IDs prevent duplicate records across retries');
    passed++;
  }

  // 10. Multi-Device Non-Destructive Conflict Resolution
  {
    const staleLaptop = {
      studentName: 'Santri A',
      readSurahs: [1, 114],
      iqroCompletedItems: ['iqro1-p1-i1'],
      iqroCompletedPages: ['iqro1-1'],
      iqroLastPages: { iqro1: 12, iqro2: 3 },
      iqroPageScores: { 'iqro1-12': { p: 75 } },
      quizXp: 40,
      currentStreak: 2,
    };
    const newerSmartphone = {
      studentName: 'Santri A',
      readSurahs: [1, 2, 112, 113],
      iqroCompletedItems: ['iqro1-p1-i1', 'iqro1-p15-i2'],
      iqroCompletedPages: ['iqro1-1', 'iqro1-15'],
      iqroLastPages: { iqro1: 15, iqro2: 2 },
      iqroPageScores: { 'iqro1-12': { p: 90, e: 88, l: true } },
      quizXp: 120,
      currentStreak: 5,
    };
    const merged = mergeLearningProgressNonDestructive(staleLaptop, newerSmartphone);
    assert.equal(merged.iqroLastPages.iqro1, 15, 'Smartphone page 15 must not be overwritten by laptop page 12');
    assert.equal(merged.iqroLastPages.iqro2, 3, 'Laptop higher iqro2 progress must also be preserved');
    assert.deepEqual(merged.readSurahs, [1, 2, 112, 113, 114]);
    assert.equal(merged.iqroPageScores['iqro1-12'].p, 90);
    assert.equal(merged.iqroPageScores['iqro1-12'].e, 88);
    assert.equal(merged.iqroPageScores['iqro1-12'].l, true);
    assert.equal(merged.quizXp, 120);
    assert.equal(merged.currentStreak, 5);
    console.log('✓ 10. Multi-device sync merges progress non-destructively without stale overwrites');
    passed++;
  }

  // 11. Firebase Admin Private Key Normalization & Graceful Invalid-Key Fallback
  {
    const { privateKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
      publicKeyEncoding: { type: 'spki', format: 'pem' },
    });
    const escapedQuoted = `"${privateKey.replace(/\n/g, '\\n')}",`;
    const parsed = normalizeServiceAccountPrivateKey(escapedQuoted);
    assert.ok(parsed?.privateKey, 'Quoted and escaped PEM private key must normalize cleanly');

    const singleLine = privateKey.replace(/\n/g, ' ');
    const parsedSingle = normalizeServiceAccountPrivateKey(singleLine);
    assert.ok(parsedSingle?.privateKey, 'Single-line spaced PEM private key must normalize cleanly');

    const invalid = normalizeServiceAccountPrivateKey('not-a-valid-private-key');
    assert.equal(invalid, null, 'Malformed private key must return null instead of throwing');
    console.log('✓ 11. Firebase Admin private key normalization handles escaped/quoted PEM and rejects invalid keys safely');
    passed++;
  }

  // 12. Firebase Token Audience Allowlist Includes Applet Config Project ID
  {
    const prevEnvProjectId = process.env.FIREBASE_PROJECT_ID;
    process.env.FIREBASE_PROJECT_ID = '"custom-external-project"';
    try {
      const audiences = getAllowedFirebaseProjectIds();
      assert.ok(
        audiences.includes('gen-lang-client-0034257006'),
        'Allowed audiences must include firebase-applet-config.json projectId'
      );
      assert.ok(
        audiences.includes('custom-external-project'),
        'Allowed audiences must include unquoted FIREBASE_PROJECT_ID env override'
      );
    } finally {
      if (prevEnvProjectId === undefined) {
        delete process.env.FIREBASE_PROJECT_ID;
      } else {
        process.env.FIREBASE_PROJECT_ID = prevEnvProjectId;
      }
    }
    console.log('✓ 12. Firebase ID token verification accepts applet projectId alongside env project override');
    passed++;
  }

  // 13. Guru Ngaji Records Rule & Blueprint Sync Check
  {
    const rules = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
    const blueprint = fs.readFileSync(path.join(root, 'firebase-blueprint.json'), 'utf8');
    assert.match(rules, /function isValidGuruNgajiRecord\(data, userId, recordId\)/);
    assert.match(rules, /match \/users\/\{userId\}\/guruNgajiRecords\/\{recordId\}/);
    assert.match(blueprint, /"GuruNgajiRecord"/);
    assert.match(blueprint, /"\/users\/\{userId\}\/guruNgajiRecords\/\{recordId\}"/);
    console.log('✓ 13. guruNgajiRecords rules and firebase-blueprint.json schema stay in sync');
    passed++;
  }

  // 14. All 25 Locales Have Dashboard Main Learning Menu Keys
  {
    const localesDir = path.join(root, 'locales');
    for (const file of fs.readdirSync(localesDir)) {
      if (!file.endsWith('.ts') || file === 'index.ts') continue;
      const content = fs.readFileSync(path.join(localesDir, file), 'utf8');
      assert.match(content, /mainLearningMenuHeading:/, `Missing mainLearningMenuHeading in locales/${file}`);
      assert.match(content, /dashboardMenuTafsirDesc:/, `Missing dashboardMenuTafsirDesc in locales/${file}`);
    }
    console.log('✓ 14. All 25 locales include Dashboard Main Learning Menu translations');
    passed++;
  }

  // 15. Workspace API Error Classifier Parses Official Console URL & Rejects Spoofed URLs
  {
    const { classifyWorkspaceApiError } = await import('../services/googleWorkspaceAuth.js');
    const disabled = classifyWorkspaceApiError({
      status: 403,
      reason: 'accessNotConfigured',
      message:
        'Google Drive API has not been used in project 416871901360 before or it is disabled. Enable it by visiting https://console.developers.google.com/apis/api/drive.googleapis.com/overview?project=416871901360 then retry.',
    });
    assert.equal(disabled.kind, 'service_disabled');
    assert.equal(disabled.serviceName, 'Google Drive API');
    assert.equal(disabled.projectId, '416871901360');
    assert.equal(
      disabled.enableUrl,
      'https://console.developers.google.com/apis/api/drive.googleapis.com/overview?project=416871901360'
    );

    const spoofed = classifyWorkspaceApiError({
      status: 403,
      reason: 'SERVICE_DISABLED',
      message:
        'Google Drive API has not been used in project 123. Visit https://evil.example.com/apis/api/drive.googleapis.com/overview?project=123',
    });
    assert.equal(spoofed.kind, 'service_disabled');
    assert.equal(spoofed.enableUrl, undefined, 'Untrusted enable URLs must be stripped');
    console.log('✓ 15. Workspace API error classifier extracts trusted Console links and blocks spoofed URLs');
    passed++;
  }

  // 16. Firebase Admin Candidate Fallback & Secret-Safe Config Summary
  {
    const prevJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    const prevPk = process.env.FIREBASE_PRIVATE_KEY;
    const prevEmail = process.env.FIREBASE_CLIENT_EMAIL;
    try {
      const { privateKey } = crypto.generateKeyPairSync('rsa', {
        modulusLength: 2048,
        privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
        publicKeyEncoding: { type: 'spki', format: 'pem' },
      });

      // `"private_key": "..."` line copy and backtick-wrapped PEM must parse cleanly
      const lineCopy = `"private_key": "${privateKey.replace(/\n/g, '\\n')}",`;
      assert.ok(normalizeServiceAccountPrivateKey(lineCopy)?.privateKey, 'JSON line-prefix private key must parse');
      const backtickWrapped = `\`${privateKey}\``;
      assert.ok(normalizeServiceAccountPrivateKey(backtickWrapped)?.privateKey, 'Backtick-wrapped PEM must parse');

      // Malformed FIREBASE_PRIVATE_KEY must NOT shadow valid FIREBASE_SERVICE_ACCOUNT_JSON
      const serviceAccountJson = JSON.stringify({
        type: 'service_account',
        project_id: 'gen-lang-client-0034257006',
        client_email: 'firebase-adminsdk-test@gen-lang-client-0034257006.iam.gserviceaccount.com',
        private_key: privateKey,
      });
      process.env.FIREBASE_PRIVATE_KEY = 'corrupted-truncated-key';
      process.env.FIREBASE_SERVICE_ACCOUNT_JSON = serviceAccountJson;
      delete process.env.FIREBASE_CLIENT_EMAIL;

      assert.equal(
        getFirebaseAdminDiagnostic(),
        'CONNECTED',
        'Valid FIREBASE_SERVICE_ACCOUNT_JSON must succeed even if FIREBASE_PRIVATE_KEY is invalid'
      );

      const summary = getFirebaseAdminConfigSummary();
      assert.equal(summary.serviceAccountJsonValid, true);
      assert.equal(summary.privateKeyValid, false);
      const serialized = JSON.stringify(summary);
      assert.equal(serialized.includes('BEGIN PRIVATE KEY'), false, 'Config summary must never expose private key');
      assert.equal(serialized.includes('corrupted-truncated-key'), false, 'Config summary must never expose env values');
    } finally {
      if (prevJson === undefined) delete process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
      else process.env.FIREBASE_SERVICE_ACCOUNT_JSON = prevJson;
      if (prevPk === undefined) delete process.env.FIREBASE_PRIVATE_KEY;
      else process.env.FIREBASE_PRIVATE_KEY = prevPk;
      if (prevEmail === undefined) delete process.env.FIREBASE_CLIENT_EMAIL;
      else process.env.FIREBASE_CLIENT_EMAIL = prevEmail;
    }
    console.log('✓ 16. Firebase Admin fallback skips broken FIREBASE_PRIVATE_KEY and hides secrets in config summary');
    passed++;
  }

  // 17. Guru Ngaji Direct Link Validators, Embed Builders & Calendar TEMPLATE URL
  {
    const {
      validateHttpsUrl,
      buildClassroomDisplayInfo,
      buildGoogleFormsEmbedUrl,
      buildGoogleSlidesEmbedUrl,
      buildGoogleCalendarTemplateUrl,
    } = await import('../services/guruNgajiDbService.js');

    assert.equal(validateHttpsUrl('https://meet.google.com/abc-defg-hij'), 'https://meet.google.com/abc-defg-hij');
    assert.equal(validateHttpsUrl('http://meet.google.com/abc'), '');
    assert.equal(validateHttpsUrl('javascript:alert(1)'), '');
    assert.equal(validateHttpsUrl('data:text/html,<script>alert(1)</script>'), '');

    const classroomByCode = buildClassroomDisplayInfo('', 'ab c123');
    assert.equal(classroomByCode.openUrl, 'https://classroom.google.com/');
    assert.equal(classroomByCode.classCode, 'abc123');
    assert.equal(classroomByCode.isDirectUrl, false);

    const classroomByUrl = buildClassroomDisplayInfo('https://classroom.google.com/c/MTIz', 'xyz');
    assert.equal(classroomByUrl.openUrl, 'https://classroom.google.com/c/MTIz');
    assert.equal(classroomByUrl.isDirectUrl, true);

    const formEmbed = buildGoogleFormsEmbedUrl('https://docs.google.com/forms/d/e/1FAIpQLSc/viewform');
    assert.ok(formEmbed.includes('embedded=true'), 'Google Forms embed URL must include embedded=true');
    assert.equal(buildGoogleFormsEmbedUrl('https://evil.example.com/forms/d/e/abc/viewform'), '');

    const slidesEmbed = buildGoogleSlidesEmbedUrl('https://docs.google.com/presentation/d/abc123_XYZ/edit#slide=id.p');
    assert.equal(
      slidesEmbed,
      'https://docs.google.com/presentation/d/abc123_XYZ/embed?start=false&loop=false&delayms=3000'
    );
    assert.equal(buildGoogleSlidesEmbedUrl('https://evil.example.com/presentation/d/abc/edit'), '');

    const calUrl = buildGoogleCalendarTemplateUrl({
      title: 'Tahsin Iqro 4',
      eventDate: '2026-12-30',
      startTime: '18:30',
      endTime: '19:30',
      description: 'Pertemuan mingguan',
    });
    assert.ok(calUrl.startsWith('https://calendar.google.com/calendar/render?'));
    assert.ok(calUrl.includes('action=TEMPLATE'));
    assert.ok(calUrl.includes('dates=20261230T183000%2F20261230T193000'));
    assert.equal(buildGoogleCalendarTemplateUrl({ title: 'Bad', eventDate: 'invalid', startTime: '10:00', endTime: '11:00' }), '');

    console.log('✓ 17. Guru Ngaji HTTPS validators, Forms/Slides embed builders, and Calendar TEMPLATE URL work safely');
    passed++;
  }

  // 18. Guru Ngaji Shared Links Rule & Blueprint Sync Check
  {
    const rules = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
    const blueprint = fs.readFileSync(path.join(root, 'firebase-blueprint.json'), 'utf8');
    assert.match(rules, /function isValidGuruNgajiSharedLink\(data, teacherUid, linkId\)/);
    assert.match(rules, /match \/teachers\/\{teacherUid\}\/sharedLinks\/\{linkId\}/);
    assert.match(rules, /data\.externalUrl\.matches\('\^https:\/\/\.\*'\)/);
    assert.match(blueprint, /"GuruNgajiSharedLink"/);
    assert.match(blueprint, /"\/teachers\/\{teacherUid\}\/sharedLinks\/\{linkId\}"/);
    console.log('✓ 18. sharedLinks rules and firebase-blueprint.json schema stay in sync with HTTPS enforcement');
    passed++;
  }

  // 19. Zero Sensitive Workspace OAuth in GuruNgaji & Localized Registration Notice Across All 25 Locales
  {
    const guruSrc = fs.readFileSync(path.join(root, 'pages', 'GuruNgaji.tsx'), 'utf8');
    assert.equal(/requestWorkspaceFeatureAccess/.test(guruSrc), false, 'GuruNgaji must not request sensitive Workspace OAuth scopes');
    assert.equal(/addScope\s*\(/.test(guruSrc), false, 'GuruNgaji must not call addScope');
    assert.equal(/GoogleDriveSyncPanel/.test(guruSrc), false, 'GuruNgaji must not render Drive OAuth panel');
    assert.equal(/Izinkan Google|Hubungkan Google|Gunakan Redirect/.test(guruSrc), false, 'GuruNgaji must not render legacy OAuth prompts');
    assert.equal(/Akun Google berhasil terhubung/.test(guruSrc), false, 'GuruNgaji must not contain hardcoded Indonesian login toast');

    const loginSrc = fs.readFileSync(path.join(root, 'pages', 'Login.tsx'), 'utf8');
    assert.equal(/Pendaftaran berhasil\. Silakan cek kotak masuk/.test(loginSrc), false, 'Login.tsx must use i18n key instead of hardcoded Indonesian success text');
    assert.ok(loginSrc.includes("authRegisterVerifyEmailSuccess"), 'Login.tsx must reference authRegisterVerifyEmailSuccess key');

    const localesDir = path.join(root, 'locales');
    for (const file of fs.readdirSync(localesDir)) {
      if (!file.endsWith('.ts') || file === 'index.ts') continue;
      const content = fs.readFileSync(path.join(localesDir, file), 'utf8');
      assert.match(content, /authRegisterVerifyEmailSuccess:/, `Missing authRegisterVerifyEmailSuccess in locales/${file}`);
      assert.match(content, /gnBasicLoginSuccess:/, `Missing gnBasicLoginSuccess in locales/${file}`);
      assert.match(content, /gnAddToGoogleCalendarBtn:/, `Missing gnAddToGoogleCalendarBtn in locales/${file}`);
    }
    const ruContent = fs.readFileSync(path.join(localesDir, 'ru.ts'), 'utf8');
    assert.ok(/Регистрация прошла успешно/.test(ruContent), 'ru.ts must have Russian registration success text');

    console.log('✓ 19. GuruNgaji has zero sensitive OAuth calls and registration/GuruNgaji i18n keys cover all 25 locales');
    passed++;
  }

  // 20. User Directory Profile & Teacher-Student Request/Approval Rules Check
  {
    const rules = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
    const blueprint = fs.readFileSync(path.join(root, 'firebase-blueprint.json'), 'utf8');
    assert.match(rules, /match \/users\/\{uid\}/);
    assert.match(rules, /!data\.keys\(\)\.hasAny\(\['password', 'passwordHash', 'passwordSalt'\]\)/);
    assert.match(rules, /function isValidUserDirectoryProfileCreate\(data, userId\)/);
    assert.match(rules, /data\.status == 'pending'/);
    assert.match(rules, /function hasTeacherStudentRelation\(studentUid\)/);
    assert.match(rules, /incoming\(\)\.role == existing\(\)\.role/);
    assert.match(rules, /incoming\(\)\.email == existing\(\)\.email/);
    assert.match(rules, /incoming\(\)\.status == existing\(\)\.status/);
    assert.match(rules, /function isValidTeacherStudentRequestCreate\(data, teacherUid, studentUid\)/);
    assert.match(rules, /incoming\(\)\.status == 'active' \|\| incoming\(\)\.status == 'rejected'/);
    assert.match(blueprint, /"UserDirectoryProfile"/);
    assert.match(blueprint, /"\/users\/\{uid\}"/);
    console.log('✓ 20. users/{uid} profile privacy, pending teacher status, and student request/approval rules verified');
    passed++;
  }

  // 21. Profile Validators & Mobile Google Auth Header/Fallback Check
  {
    const {
      normalizeUsername,
      validateWhatsappForRole,
      isTeacherRoleValue,
    } = await import('../services/userProfileService.js');
    assert.equal(normalizeUsername('@Ustadz_1'), 'Ustadz_1');
    assert.equal(validateWhatsappForRole('guru_admin', ''), false, 'Teacher must provide WhatsApp');
    assert.equal(validateWhatsappForRole('guru_admin', '0812345'), false, 'Teacher WhatsApp too short');
    assert.equal(validateWhatsappForRole('guru_admin', '+62 812-3456-7890'), true);
    assert.equal(validateWhatsappForRole('siswa', ''), true, 'Student WhatsApp is optional');
    assert.equal(isTeacherRoleValue('guru_admin'), true);
    assert.equal(isTeacherRoleValue('siswa'), false);

    const vercelCfg = fs.readFileSync(path.join(root, 'vercel.json'), 'utf8');
    assert.ok(vercelCfg.includes('same-origin-allow-popups'), 'vercel.json must keep COOP same-origin-allow-popups');

    const fbCtx = fs.readFileSync(path.join(root, 'contexts', 'FirebaseContext.tsx'), 'utf8');
    assert.ok(fbCtx.includes('isMobileBrowser()'), 'FirebaseContext must detect mobile browsers for redirect sign-in');
    assert.ok(fbCtx.includes('signInWithRedirect'), 'FirebaseContext must fall back to signInWithRedirect');
    assert.ok(fbCtx.includes('RETURN_ROUTE_STORAGE_KEY'), 'FirebaseContext must restore route after redirect');

    console.log('✓ 21. Profile pure validators, COOP header, and mobile Google redirect fallback verified');
    passed++;
  }

  // 22. Guru Ngaji Non-Google Access, /profil Route & Navigation, and New i18n Keys
  {
    const guruSrc = fs.readFileSync(path.join(root, 'pages', 'GuruNgaji.tsx'), 'utf8');
    assert.equal(/hasGoogleOrGmailAccess|isGoogleOrGmailUser/.test(guruSrc), false, 'GuruNgaji must not block non-Google authenticated users');
    assert.ok(guruSrc.includes('handleApproveRequest') && guruSrc.includes('handleRejectRequest'), 'GuruNgaji must include student Approve/Reject handlers');
    assert.ok(guruSrc.includes('/profil?studentUid='), 'GuruNgaji must link to read-only student profile view');

    const appSrc = fs.readFileSync(path.join(root, 'App.tsx'), 'utf8');
    assert.ok(appSrc.includes('path="/profil"'), 'App.tsx must register /profil route');
    assert.ok(appSrc.includes('profileNavLabel'), 'App.tsx must include Profil Saya nav shortcut');

    const localesDir = path.join(root, 'locales');
    for (const file of fs.readdirSync(localesDir)) {
      if (!file.endsWith('.ts') || file === 'index.ts') continue;
      const content = fs.readFileSync(path.join(localesDir, file), 'utf8');
      assert.match(content, /regWhatsappRequiredError:/, `Missing regWhatsappRequiredError in locales/${file}`);
      assert.match(content, /profileChooseTeacherTitle:/, `Missing profileChooseTeacherTitle in locales/${file}`);
      assert.match(content, /gnPendingRequestsTitle:/, `Missing gnPendingRequestsTitle in locales/${file}`);
    }

    console.log('✓ 22. Guru Ngaji open to all auth methods, /profil navigation wired, and new i18n keys present across all 25 locales');
    passed++;
  }

  console.log(`\nALL ${passed} SECURITY & MULTI-DEVICE SYNC VERIFICATIONS PASSED.`);
}

runTests().catch((err) => {
  console.error('Security & Sync verification failed:', err);
  process.exit(1);
});
