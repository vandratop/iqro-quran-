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

  // 23. Same-Origin Firebase Proxy Rewrites & Runtime authDomain Override
  {
    const vercelParsed = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8')) as {
      rewrites?: { source: string; destination: string }[];
    };
    const rewrites = vercelParsed.rewrites || [];
    const authRewrite = rewrites.find((r) => r.source === '/__/auth/:path*');
    const fbRewrite = rewrites.find((r) => r.source === '/__/firebase/:path*');
    assert.ok(authRewrite, 'vercel.json must rewrite /__/auth/:path*');
    assert.equal(
      authRewrite?.destination,
      'https://gen-lang-client-0034257006.firebaseapp.com/__/auth/:path*'
    );
    assert.ok(fbRewrite, 'vercel.json must rewrite /__/firebase/:path*');
    assert.equal(
      fbRewrite?.destination,
      'https://gen-lang-client-0034257006.firebaseapp.com/__/firebase/:path*'
    );

    const { resolveRuntimeFirebaseConfig } = await import('../services/firebase.js');
    const baseCfg = { authDomain: 'gen-lang-client-0034257006.firebaseapp.com', projectId: 'test' };
    assert.equal(
      resolveRuntimeFirebaseConfig(baseCfg, 'www.iqroquran.online').authDomain,
      'www.iqroquran.online'
    );
    assert.equal(
      resolveRuntimeFirebaseConfig(baseCfg, 'iqroquran.online').authDomain,
      'iqroquran.online'
    );
    assert.equal(
      resolveRuntimeFirebaseConfig(baseCfg, 'ais-dev-example.run.app').authDomain,
      'gen-lang-client-0034257006.firebaseapp.com'
    );

    console.log('✓ 23. Same-origin /__/auth and /__/firebase rewrites + runtime authDomain override verified');
    passed++;
  }

  // 24. EN Locale Strings & Dynamic Translation Key State in Login.tsx
  {
    const { enStrings } = await import('../locales/en.js');
    assert.match(enStrings.regProfileSaveError, /Account created/i);
    assert.match(enStrings.regTeacherPendingSuccess, /Registration submitted/i);
    assert.match(enStrings.gnErrorPermissionDenied, /Only active verified teachers/i);

    const loginSrc = fs.readFileSync(path.join(root, 'pages', 'Login.tsx'), 'utf8');
    assert.ok(loginSrc.includes('authSuccessKey'), 'Login.tsx must track authSuccessKey for live language switching');
    assert.ok(loginSrc.includes('syncUserProfileViaBackend'), 'Login.tsx must fall back to verified backend profile sync');
    console.log('✓ 24. EN strings verified and Login.tsx re-translates status alerts dynamically');
    passed++;
  }

  // 25. Backend Shared Links Authorization & Validation + Unauth/Forbidden HTTP Checks
  {
    const {
      canManageSharedLinksRole,
      validateSharedLinkPayload,
      normalizeProfileSyncPayload,
      handleAuthSharedLinks,
      handleAuthSyncProfile,
    } = await import('../api/_accountCore.js');

    assert.equal(canManageSharedLinksRole('guru_admin', 'active'), true);
    assert.equal(canManageSharedLinksRole('kepala_sekolah', 'active'), true);
    assert.equal(canManageSharedLinksRole('siswa', 'active'), false);
    assert.equal(canManageSharedLinksRole('guru_admin', 'suspended'), false);

    assert.equal(
      validateSharedLinkPayload({ kind: 'classroom', title: 'Kelas A', externalUrl: 'https://classroom.google.com/c/123' }).ok,
      true
    );
    assert.equal(
      validateSharedLinkPayload({ kind: 'classroom', title: 'Kelas A', externalUrl: 'javascript:alert(1)' }).ok,
      false
    );
    assert.equal(
      validateSharedLinkPayload({ kind: 'classroom', title: 'Kelas A', externalUrl: 'http://insecure.example' }).ok,
      false
    );
    assert.equal(
      validateSharedLinkPayload({ kind: 'invalid', title: 'Kelas A', externalUrl: '' }).ok,
      false
    );
    assert.equal(
      validateSharedLinkPayload({ kind: 'meet', title: '   ', externalUrl: 'https://meet.google.com/abc' }).ok,
      false
    );

    const teacherCreate = normalizeProfileSyncPayload(
      {
        username: 'Ustadz_Baru',
        gender: 'Laki-laki',
        city: 'Bandung',
        country: 'Indonesia',
        whatsapp: '+628123456789',
        role: 'guru_admin',
        status: 'active', // attempt to self-escalate must be ignored!
        password: 'should-never-be-stored',
      },
      { uid: 'u1', username: 'Ustadz_Baru', email: 'u1@example.com' },
      false
    );
    assert.equal(teacherCreate.ok, true);
    if (teacherCreate.ok) {
      assert.equal(teacherCreate.data.role, 'guru_admin');
      assert.equal(teacherCreate.data.status, 'pending', 'Self-registered teachers must always start pending');
      assert.equal('password' in teacherCreate.data, false, 'No plaintext password allowed');
    }

    const teacherUpdate = normalizeProfileSyncPayload(
      {
        username: 'Ustadz_Baru',
        gender: 'Laki-laki',
        city: 'Jakarta',
        country: 'Indonesia',
        role: 'kepala_sekolah', // attempt to escalate on update must be dropped!
        status: 'active',
      },
      { uid: 'u1', username: 'Ustadz_Baru', email: 'u1@example.com' },
      true
    );
    assert.equal(teacherUpdate.ok, true);
    if (teacherUpdate.ok) {
      assert.equal('role' in teacherUpdate.data, false, 'Role must remain immutable on update');
      assert.equal('status' in teacherUpdate.data, false, 'Status must remain immutable on update');
      assert.equal('email' in teacherUpdate.data, false, 'Email must remain immutable on update');
    }

    // Unauthenticated HTTP calls must return 401
    const unauthLinksRes = createMockResponse();
    await handleAuthSharedLinks(
      { method: 'POST', url: '/api/auth/shared-links', headers: {}, body: {}, socket: { remoteAddress: '127.0.0.91' } },
      unauthLinksRes
    );
    assert.equal(unauthLinksRes.statusCode, 401);

    const unauthProfileRes = createMockResponse();
    await handleAuthSyncProfile(
      { method: 'POST', url: '/api/auth/sync-profile', headers: {}, body: {}, socket: { remoteAddress: '127.0.0.92' } },
      unauthProfileRes
    );
    assert.equal(unauthProfileRes.statusCode, 401);

    console.log('✓ 25. Backend shared-links & profile-sync RBAC, URL validation, immutability, and 401 guards verified');
    passed++;
  }

  // 26. Teacher Active Status Evaluation & Unverified Email Reason
  {
    const { evaluateTeacherStatus } = await import('../utils/teacherAuth.js');
    assert.equal(
      evaluateTeacherStatus({ role: 'guru', status: 'aktif', emailVerified: true }).isActiveTeacher,
      true
    );
    assert.equal(
      evaluateTeacherStatus({ role: 'guru_admin', status: 'active', emailVerified: true }).isActiveTeacher,
      true
    );
    assert.equal(
      evaluateTeacherStatus({ role: 'ustadz', status: 'active', emailVerified: true }).isActiveTeacher,
      true
    );
    const unverified = evaluateTeacherStatus({
      role: 'guru_admin',
      status: 'active',
      emailVerified: false,
    });
    assert.equal(unverified.isActiveTeacher, false);
    assert.equal(unverified.reason, 'EMAIL_NOT_VERIFIED');
    assert.equal(
      evaluateTeacherStatus({ role: 'siswa', status: 'active', emailVerified: true }).reason,
      'NOT_TEACHER'
    );
    assert.equal(
      evaluateTeacherStatus({ role: 'guru', status: 'pending', emailVerified: true }).reason,
      'INACTIVE'
    );

    console.log('✓ 26. evaluateTeacherStatus handles dual roles/statuses and EMAIL_NOT_VERIFIED');
    passed++;
  }

  // 27. Female Photo Protection, Gender Matching, Photo Sanitizer & i18n
  {
    const {
      canViewerSeeTeacherPhoto,
      canStudentSelectTeacher,
      sanitizePhotoUrlValue,
    } = await import('../services/userProfileService.js');
    const { getProfileStrings } = await import('../i18n/profileTeacherI18n.js');

    // Photo protection: female teacher photo hidden from male & unset viewers
    assert.equal(canViewerSeeTeacherPhoto('Laki-laki', 'Perempuan'), false);
    assert.equal(canViewerSeeTeacherPhoto('male', 'female'), false);
    assert.equal(canViewerSeeTeacherPhoto('', 'Perempuan'), false);
    assert.equal(canViewerSeeTeacherPhoto('Perempuan', 'Perempuan'), true);
    assert.equal(canViewerSeeTeacherPhoto('Laki-laki', 'Laki-laki'), true);
    assert.equal(canViewerSeeTeacherPhoto('Perempuan', 'Laki-laki'), true);

    // Gender matching: male->male only, female->female only
    assert.equal(canStudentSelectTeacher('Laki-laki', 'Laki-laki').allowed, true);
    assert.equal(canStudentSelectTeacher('Laki-laki', 'Perempuan').reason, 'MISMATCH_MALE');
    assert.equal(canStudentSelectTeacher('Perempuan', 'Perempuan').allowed, true);
    assert.equal(canStudentSelectTeacher('Perempuan', 'Laki-laki').reason, 'MISMATCH_FEMALE');
    assert.equal(canStudentSelectTeacher('', 'Laki-laki').reason, 'GENDER_REQUIRED');

    // Photo sanitizer: allow https & JPEG/PNG/WebP data URLs, block SVG/javascript
    assert.equal(
      sanitizePhotoUrlValue('https://example.com/avatar.jpg'),
      'https://example.com/avatar.jpg'
    );
    const jpegData = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
    assert.equal(sanitizePhotoUrlValue(jpegData), jpegData);
    assert.equal(sanitizePhotoUrlValue('data:image/svg+xml;base64,PHN2Zz4='), '');
    assert.equal(sanitizePhotoUrlValue('javascript:alert(1)'), '');

    // i18n default EN & exact ID protected photo string
    assert.equal(getProfileStrings('zz').saveChanges, 'Save Changes');
    assert.equal(
      getProfileStrings('id').protectedFemalePhoto,
      'Mohon maaf foto profil di proteksi untuk kaum Adam (pria)'
    );

    console.log('✓ 27. Female photo protection, gender matching, photo sanitizer, and profile i18n verified');
    passed++;
  }

  // 28. Updated firestore.rules & Backend Profile Sync Teacher Fields + Photo XSS Guard
  {
    const rules = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
    assert.ok(
      rules.includes('get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in'),
      'isActiveTeacher must check users/{uid} fallback alongside userRoles/{uid}'
    );
    assert.ok(
      rules.includes('function isValidPhotoUrl(url)'),
      'firestore.rules must validate photoURL format strictly'
    );
    assert.ok(
      rules.includes('match /teacherRatings/{ratingId}'),
      'firestore.rules must protect teacherRatings collection'
    );
    assert.ok(
      rules.includes('incoming().studentUid == request.auth.uid'),
      'teacherRatings must enforce studentUid == request.auth.uid'
    );

    const { normalizeProfileSyncPayload } = await import('../api/_accountCore.js');
    const safeJpeg = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
    const updated = normalizeProfileSyncPayload(
      {
        username: 'Ustadz_A',
        gender: 'male',
        photoURL: safeJpeg,
        city: 'Jakarta',
        country: 'Indonesia',
        lastEducation: 'S1 Pendidikan Agama',
        hasCertificate: 'yes',
        certificateInstitution: 'LPTQ',
        teachingExperiences: Array.from({ length: 25 }, (_, i) => ({
          placeType: 'TPA',
          institution: `Inst ${i}`,
        })),
        teachingMode: 'both',
        teachingSchedules: [{ mode: 'Online', day: 'Monday', timeSlot: '18:30 - 20:00' }],
        role: 'admin',
        status: 'active',
      },
      { uid: 't1', username: 'Ustadz_A', email: 't1@example.com' },
      true
    );
    assert.equal(updated.ok, true);
    if (updated.ok) {
      assert.equal(updated.data.photoURL, safeJpeg);
      assert.equal((updated.data.teachingExperiences as unknown[]).length, 20, 'Max 20 teaching experience rows');
      assert.equal('role' in updated.data, false, 'Role must remain immutable');
      assert.equal('status' in updated.data, false, 'Status must remain immutable');
    }

    const svgBlocked = normalizeProfileSyncPayload(
      {
        username: 'Ustadz_A',
        photoURL: 'data:image/svg+xml;base64,PHN2Zz4=',
      },
      { uid: 't1', username: 'Ustadz_A', email: 't1@example.com' },
      true
    );
    assert.equal(svgBlocked.ok, true);
    if (svgBlocked.ok) {
      assert.equal(svgBlocked.data.photoURL, '', 'SVG data URLs must be rejected');
    }

    console.log('✓ 28. Updated firestore.rules (dual teacher lookup, teacherRatings, photo guard) & backend sync verified');
    passed++;
  }

  // 29. Vercel authDomain, SettingsDropdown Profile move, single-in teacher query, rules & active-teachers 401 guard
  {
    const { resolveRuntimeFirebaseConfig } = await import('../services/firebase.js');
    const baseCfg = { authDomain: 'gen-lang-client-0034257006.firebaseapp.com', projectId: 'test' };
    assert.equal(
      resolveRuntimeFirebaseConfig(baseCfg, 'iqroalquran.vercel.app').authDomain,
      'iqroalquran.vercel.app'
    );
    assert.equal(
      resolveRuntimeFirebaseConfig(baseCfg, 'preview-123.vercel.app').authDomain,
      'preview-123.vercel.app'
    );

    const vercelCfg = fs.readFileSync(path.join(root, 'vercel.json'), 'utf8');
    assert.ok(vercelCfg.includes('https://iqroalquran.vercel.app'), 'vercel.json CSP must allow iqroalquran.vercel.app');

    const appSrc = fs.readFileSync(path.join(root, 'App.tsx'), 'utf8');
    assert.equal(/navItems\s*=\s*\[[\s\S]*?path:\s*'\/profil'/.test(appSrc), false, 'Sidebar navItems must not contain /profil');

    const settingsSrc = fs.readFileSync(path.join(root, 'components', 'SettingsDropdown.tsx'), 'utf8');
    const profileLinkIdx = settingsSrc.indexOf('to="/profil"');
    const langSelectorIdx = settingsSrc.indexOf('Compact Collapsible Language Selector');
    assert.ok(profileLinkIdx > 0 && langSelectorIdx > profileLinkIdx, 'SettingsDropdown must place /profil link directly above language selector');

    const profileSvcSrc = fs.readFileSync(path.join(root, 'services', 'userProfileService.ts'), 'utf8');
    assert.ok(profileSvcSrc.includes("canvas.toDataURL('image/jpeg', 0.7)"), 'Avatar compression quality must be 0.7');
    assert.equal(/where\('status',\s*'in',\s*\['active',\s*'aktif'\]\)/.test(profileSvcSrc), false, 'listActiveTeachers must not combine two in filters');

    const rules = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
    assert.match(rules, /function isActiveTeacher\(\)\s*\{\s*return isSignedIn\(\)/, 'isActiveTeacher must use isSignedIn() plus trusted DB check');
    assert.match(rules, /function isOwnerSignedIn\(userId\)/, 'isOwnerSignedIn helper must be defined');

    const { handleAuthActiveTeachers } = await import('../api/_accountCore.js');
    const unauthTeachersRes = createMockResponse();
    await handleAuthActiveTeachers(
      { method: 'GET', url: '/api/auth/active-teachers', headers: {}, body: {}, socket: { remoteAddress: '127.0.0.93' } },
      unauthTeachersRes
    );
    assert.equal(unauthTeachersRes.statusCode, 401, '/api/auth/active-teachers must reject unauthenticated calls');

    console.log('✓ 29. Vercel authDomain, SettingsDropdown profile move, single-in query, rules & active-teachers 401 guard verified');
    passed++;
  }

  // 30. React.lazy + Suspense, Admin Backup API & Secret Stripping, CSV Injection Guard, Theme Switcher & Expanded Admin DB View
  {
    const appSrc = fs.readFileSync(path.join(root, 'App.tsx'), 'utf8');
    assert.ok(appSrc.includes('Suspense'), 'App.tsx must use Suspense');
    assert.ok(appSrc.includes('PageLoader'), 'App.tsx must render PageLoader fallback');
    assert.ok(/const\s+Makhraj3D\s*=\s*React\.lazy/.test(appSrc), 'Makhraj3D must be React.lazy');
    assert.ok(/const\s+GuruNgaji\s*=\s*React\.lazy/.test(appSrc), 'GuruNgaji must be React.lazy');
    assert.ok(/const\s+Profile\s*=\s*React\.lazy/.test(appSrc), 'Profile must be React.lazy');
    assert.ok(/const\s+IqroAdminUsers\s*=\s*React\.lazy/.test(appSrc), 'IqroAdminUsers must be React.lazy');
    assert.ok(appSrc.includes('path="/admin"'), 'App.tsx must route /admin to /iqro-admin-users');

    const {
      buildBackupFileName,
      stripBackupSecrets,
      escapeCsvCell,
      buildUsersSummaryCsv,
      ADMIN_THEME_STORAGE_KEY,
      LAST_BACKUP_STORAGE_KEY,
    } = await import('../utils/adminBackup.js');
    assert.equal(ADMIN_THEME_STORAGE_KEY, 'iqro_admin_theme');
    assert.equal(LAST_BACKUP_STORAGE_KEY, 'iqro_admin_last_backup');
    assert.match(
      buildBackupFileName('2026-12-30T10:05:00.000Z', 'json'),
      /^iqroquran-backup-\d{4}-\d{2}-\d{2}-\d{4}\.json$/
    );

    const stripped = stripBackupSecrets({
      id: 'u1',
      password: 'plain',
      passwordHash: 'hash',
      passwordSalt: 'salt',
      nested: { passwordHash: 'nested-hash', city: 'Jakarta' },
    }) as Record<string, unknown>;
    assert.equal('password' in stripped, false);
    assert.equal('passwordHash' in stripped, false);
    assert.equal('passwordSalt' in stripped, false);
    assert.equal('passwordHash' in (stripped.nested as Record<string, unknown>), false);
    assert.equal((stripped.nested as Record<string, unknown>).city, 'Jakarta');

    assert.equal(escapeCsvCell('=SUM(A1:A2)'), '"\'=SUM(A1:A2)"');
    assert.equal(escapeCsvCell('+628123'), '"\'+628123"');
    assert.equal(escapeCsvCell('@evil'), '"\'@evil"');

    const csv = buildUsersSummaryCsv([
      {
        id: 'u1',
        username: 'ustadz',
        email: 'u@example.com',
        authProvider: 'local',
        role: 'guru_admin',
        status: 'active',
        gender: 'Laki-laki',
        city: 'Bandung',
        country: 'Indonesia',
        lastEducation: 'S1 PAI',
        hasCertificate: 'yes',
        certificateInstitution: 'LPTQ',
        teachingExperiences: [{ placeType: 'TPA', institution: 'TPA Al-Ikhlas' }],
        teachingMode: 'both',
        teachingSchedules: [{ mode: 'Online', day: 'Monday', timeSlot: '18:30 - 20:00' }],
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ]);
    assert.ok(csv.includes('Bandung') && csv.includes('LPTQ') && csv.includes('TPA Al-Ikhlas'));

    const { handleAdminDevBackup } = await import('../api/_accountCore.js');
    const unauthBackupRes = createMockResponse();
    await handleAdminDevBackup(
      { method: 'GET', url: '/api/admin-dev/backup', headers: {}, body: {}, socket: { remoteAddress: '127.0.0.94' } },
      unauthBackupRes
    );
    assert.equal(unauthBackupRes.statusCode, 401, '/api/admin-dev/backup must reject unauthenticated calls');

    const apiAdminSrc = fs.readFileSync(path.join(root, 'api', 'admin-dev.ts'), 'utf8');
    const serverAuthSrc = fs.readFileSync(path.join(root, 'server', 'accountAuth.ts'), 'utf8');
    assert.ok(apiAdminSrc.includes("case 'backup':"), 'api/admin-dev.ts must route /backup');
    assert.ok(serverAuthSrc.includes("'/api/admin-dev/backup'"), 'server/accountAuth.ts must route /api/admin-dev/backup');

    const adminUiSrc = fs.readFileSync(path.join(root, 'pages', 'IqroAdminUsers.tsx'), 'utf8');
    assert.ok(adminUiSrc.includes('ADMIN_THEME_STORAGE_KEY'), 'Admin UI must persist theme preference');
    assert.ok(adminUiSrc.includes('adminDevSession && (') && adminUiSrc.includes('Backup ke JSON'), 'Backup panel must be gated behind adminDevSession');
    assert.ok(adminUiSrc.includes('genderFilter'), 'Admin UI must provide Gender filter');
    assert.ok(adminUiSrc.includes('lastEducation') && adminUiSrc.includes('certificateInstitution') && adminUiSrc.includes('teachingExperiences') && adminUiSrc.includes('teachingMode') && adminUiSrc.includes('teachingSchedules'), 'Admin UI must display teacher qualifications');
    assert.ok(adminUiSrc.includes('isSafeAvatarUrl'), 'Admin UI must sanitize avatar URLs');

    console.log('✓ 30. Lazy routes, Admin backup 401 guard, secret stripping, CSV safety, theme switcher & expanded DB view verified');
    passed++;
  }

  // 31. Clean BrowserRouter URLs, Dynamic SEO + Sitemap/Robots, and Facebook Login Support
  {
    const appSrc = fs.readFileSync(path.join(root, 'App.tsx'), 'utf8');
    assert.ok(appSrc.includes('BrowserRouter'), 'App.tsx must use BrowserRouter for clean URLs');
    assert.equal(appSrc.includes('HashRouter'), false, 'App.tsx must not use HashRouter');
    assert.ok(appSrc.includes('LegacyHashRedirect'), 'App.tsx must redirect legacy #/ links cleanly');
    assert.ok(appSrc.includes('<RouteSEO />'), 'App.tsx must mount RouteSEO');

    const vercelParsed = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8')) as {
      rewrites?: { source: string; destination: string }[];
      headers?: { headers?: { key: string; value: string }[] }[];
    };
    const rewrites = vercelParsed.rewrites || [];
    assert.ok(
      rewrites.some((r) => r.destination === '/index.html'),
      'vercel.json must include SPA rewrite to /index.html'
    );
    const cspValue = (vercelParsed.headers || [])
      .flatMap((h) => h.headers || [])
      .find((h) => h.key.toLowerCase() === 'content-security-policy')?.value || '';
    assert.ok(
      cspValue.includes('https://www.facebook.com') &&
        cspValue.includes('https://graph.facebook.com') &&
        cspValue.includes('https://connect.facebook.net'),
      'vercel.json CSP connect-src must allow Facebook domains including connect.facebook.net'
    );

    const pageSeoSrc = fs.readFileSync(path.join(root, 'components', 'PageSEO.tsx'), 'utf8');
    assert.ok(pageSeoSrc.includes('https://www.iqroquran.online'), 'PageSEO must use canonical iqroquran.online origin');
    const routeSeoSrc = fs.readFileSync(path.join(root, 'components', 'RouteSEO.tsx'), 'utf8');
    assert.ok(routeSeoSrc.includes('/mushaf') && routeSeoSrc.includes('/guru-ngaji') && routeSeoSrc.includes('/doa'), 'RouteSEO must cover core clean routes');

    const robotsTxt = fs.readFileSync(path.join(root, 'public', 'robots.txt'), 'utf8');
    assert.ok(robotsTxt.includes('https://www.iqroquran.online/sitemap.xml'), 'robots.txt must point to sitemap.xml');
    const sitemapXml = fs.readFileSync(path.join(root, 'public', 'sitemap.xml'), 'utf8');
    assert.ok(sitemapXml.includes('<loc>https://www.iqroquran.online/mushaf</loc>'), 'sitemap.xml must list clean /mushaf URL');
    assert.equal(sitemapXml.includes('/#/'), false, 'sitemap.xml must not contain hash URLs');

    const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    assert.ok(indexHtml.includes('rel="canonical"') && indexHtml.includes('https://www.iqroquran.online/'), 'index.html must include canonical URL');
    assert.ok(indexHtml.includes("appId      : '1700073458524781'"), 'index.html must initialize Facebook SDK with App ID 1700073458524781');
    assert.ok(indexHtml.includes("version    : 'v21.0'"), 'index.html must use Facebook Graph API version v21.0');
    assert.ok(indexHtml.includes('https://connect.facebook.net/en_US/sdk.js'), 'index.html must load Facebook JS SDK asynchronously');

    const fbSvcSrc = fs.readFileSync(path.join(root, 'services', 'firebase.ts'), 'utf8');
    assert.ok(fbSvcSrc.includes('FacebookAuthProvider'), 'services/firebase.ts must import FacebookAuthProvider');
    assert.ok(fbSvcSrc.includes('signInWithCredential'), 'services/firebase.ts must import signInWithCredential');
    assert.ok(fbSvcSrc.includes("provider.addScope('email')") && fbSvcSrc.includes("provider.addScope('public_profile')"), 'services/firebase.ts must request email and public_profile scopes');
    assert.ok(fbSvcSrc.includes('export async function signInWithFacebook'), 'services/firebase.ts must export signInWithFacebook');
    assert.ok(fbSvcSrc.includes('signInWithPopup(auth, provider)'), 'services/firebase.ts must use signInWithPopup for Facebook');
    assert.equal(fbSvcSrc.includes('signInWithRedirect'), false, 'services/firebase.ts must not use signInWithRedirect');
    assert.ok(fbSvcSrc.includes('export async function checkFacebookLoginState'), 'services/firebase.ts must export checkFacebookLoginState');
    assert.ok(fbSvcSrc.includes('FB?.getLoginStatus') && fbSvcSrc.includes('FacebookAuthProvider.credential'), 'checkFacebookLoginState must exchange connected FB token via credential');
    assert.ok(fbSvcSrc.includes("provider: 'facebook'"), 'services/firebase.ts must persist provider: facebook');

    const rules = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
    assert.ok(rules.includes("'facebook'"), 'firestore.rules must allow facebook authProvider/provider');

    const loginSrc = fs.readFileSync(path.join(root, 'pages', 'Login.tsx'), 'utf8');
    assert.ok(loginSrc.includes('#1877F2'), 'Login.tsx must style Facebook button with #1877F2');
    assert.ok(loginSrc.includes('Lanjutkan dengan Facebook') && loginSrc.includes('Sign in with Facebook'), 'Login.tsx must display localized Facebook button copy');
    assert.equal(loginSrc.includes('fb:login-button'), false, 'Login.tsx must keep custom Facebook button instead of raw <fb:login-button>');
    assert.ok(loginSrc.includes('aria-busy={isFirebaseFacebookSigningIn}'), 'Login.tsx must expose loading state on Facebook button');

    console.log('✓ 31. Clean BrowserRouter URLs, dynamic SEO/robots/sitemap, Facebook SDK v21.0 + Auth rules & Login button verified');
    passed++;
  }

  // 32. Bengali (বাংলা) Support for Bangladesh (bn-BD) & India (bn-IN)
  {
    const {
      getQuranEditionForLanguage,
      needsDynamicMeaningTranslation,
      isRtlLanguage,
      getLanguageDisplayName,
    } = await import('../utils/quranTranslations.js');

    assert.equal(getQuranEditionForLanguage('bn'), 'bn.bengali');
    assert.equal(getQuranEditionForLanguage('bn-BD'), 'bn.bengali');
    assert.equal(getQuranEditionForLanguage('bn-IN'), 'bn.bengali');
    assert.equal(isRtlLanguage('bn'), false);
    assert.equal(isRtlLanguage('bn-BD'), false);
    assert.equal(isRtlLanguage('bn-IN'), false);
    assert.equal(
      needsDynamicMeaningTranslation('bn'),
      false,
      'Must NEVER use AI/Gemini to translate official Bengali Quran text'
    );
    assert.equal(needsDynamicMeaningTranslation('bn-BD'), false);
    assert.equal(needsDynamicMeaningTranslation('bn-IN'), false);
    assert.ok(getLanguageDisplayName('bn').includes('বাংলা'));

    const quranSvc = await import('../services/quranService.js');
    assert.deepEqual(
      quranSvc.getQuranEncKeysForEdition('bn.bengali'),
      ['bengali_zakaria', 'bengali_mokhtasar'],
      'bn.bengali must prioritize QuranEnc bengali_zakaria with bengali_mokhtasar fallback'
    );

    const apiQuranSrc = fs.readFileSync(path.join(root, 'api', 'quran.ts'), 'utf8');
    assert.ok(apiQuranSrc.includes("bengali_zakaria: 'translation'"), 'api/quran.ts proxy must allow bengali_zakaria');
    assert.ok(apiQuranSrc.includes("bengali_mokhtasar: 'translation'"), 'api/quran.ts proxy must allow bengali_mokhtasar');

    const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    assert.ok(indexHtml.includes('Noto+Sans+Bengali'), 'index.html must load Noto Sans Bengali font');

    const globalsCss = fs.readFileSync(path.join(root, 'styles', 'globals.css'), 'utf8');
    assert.ok(globalsCss.includes("'Noto Sans Bengali'"), 'styles/globals.css must declare Noto Sans Bengali fallback');

    const langCtxSrc = fs.readFileSync(path.join(root, 'contexts', 'LanguageContext.tsx'), 'utf8');
    assert.ok(langCtxSrc.includes("{ code: 'bn', name: 'বাংলা (Bengali)' }"), 'LanguageContext must list Bengali');
    assert.ok(langCtxSrc.includes('bn-BD') && langCtxSrc.includes('bn-IN'), 'LanguageContext must support bn-BD and bn-IN');
    assert.ok(langCtxSrc.includes("BD: 'bn'"), 'LanguageContext must map Bangladesh (BD) to bn');

    const settingsSrc = fs.readFileSync(path.join(root, 'components', 'SettingsDropdown.tsx'), 'utf8');
    assert.ok(settingsSrc.includes('বাংলাদেশ (bn-BD)') && settingsSrc.includes('ভারত (bn-IN)'), 'SettingsDropdown must offer compact bn-BD / bn-IN toggle');

    const routeSeoSrc = fs.readFileSync(path.join(root, 'components', 'RouteSEO.tsx'), 'utf8');
    assert.ok(routeSeoSrc.includes('resolveBengaliRouteSeo') && routeSeoSrc.includes('ডিজিটাল কুরআন মুসহাফ'), 'RouteSEO must serve Bengali meta tags');

    const bnLocale = await import('../locales/bn.js');
    assert.ok(bnLocale.bnStrings.mushaf && bnLocale.bnStrings.seoTitle && bnLocale.bnStrings.home);

    console.log('✓ 32. Bengali (বাংলা) bn/bn-BD/bn-IN, Noto Sans Bengali, QuranEnc/AlQuran.cloud mapping, static dict & SEO verified');
    passed++;
  }

  // 33. QuranEnc.com / IslamHouse / MP3Quran.net v4 API Migration & Translation Audio Service
  {
    const backupDir = path.join(root, 'backup_pre_api_migration');
    assert.ok(fs.existsSync(backupDir), 'backup_pre_api_migration/ must exist');
    assert.ok(fs.existsSync(path.join(backupDir, 'README.md')), 'backup_pre_api_migration/README.md must exist');
    assert.ok(fs.existsSync(path.join(backupDir, 'services', 'quranService.ts.bak')), 'quranService.ts.bak must exist');
    assert.ok(fs.existsSync(path.join(backupDir, 'pages', 'Murotal.tsx.bak')), 'Murotal.tsx.bak must exist');
    assert.ok(fs.existsSync(path.join(backupDir, 'components', 'mushaf', 'AyahDetailModal.tsx.bak')), 'AyahDetailModal.tsx.bak must exist');

    const transAudioSvc = await import('../services/translationAudioService.js');
    assert.equal(
      transAudioSvc.getTranslationAudioUrl('indonesian_complex', 2, 255),
      'https://d.quranenc.com/data/audio/indonesian_complex/002255.mp3',
      'getTranslationAudioUrl must produce strict HTTPS 3-digit zero-padded MP3 URL'
    );
    assert.equal(
      transAudioSvc.getTranslationAudioUrl('english_rwwad', 1, 1),
      'https://d.quranenc.com/data/audio/english_rwwad/001001.mp3'
    );
    assert.equal(transAudioSvc.SLOW_TRANSLATION_TTS_RATE, 0.78, 'Web Speech fallback rate must be 0.78');
    assert.equal(transAudioSvc.TRANSLATION_TTS_PITCH, 1.0, 'Web Speech fallback pitch must be 1.0');
    assert.equal(transAudioSvc.resolveTranslationAudioKey('id'), 'indonesian_complex');
    assert.equal(transAudioSvc.resolveTranslationAudioKey('bn-BD'), 'bengali_zakaria');
    assert.equal(transAudioSvc.resolveTranslationAudioKey('xx'), null);

    const quranSvc = await import('../services/quranService.js');
    assert.equal(typeof quranSvc.fetchIslamHouseServices, 'function');
    assert.equal(typeof quranSvc.fetchQuranEncTranslationsList, 'function');
    assert.equal(typeof quranSvc.fetchMp3QuranV4Reciters, 'function');

    const quranSvcSrc = fs.readFileSync(path.join(root, 'services', 'quranService.ts'), 'utf8');
    assert.ok(quranSvcSrc.includes('https://s.islamhouse.com/api/v1/services'));
    assert.ok(quranSvcSrc.includes('https://api.mp3quran.net/v4'));
    assert.ok(quranSvcSrc.includes('stripLeadingBismillah'));
    assert.ok(quranSvcSrc.includes("'QuranEnc.com (Uthmani)'"));

    const vercelJson = fs.readFileSync(path.join(root, 'vercel.json'), 'utf8');
    assert.ok(vercelJson.includes('https://s.islamhouse.com'), 'vercel.json CSP must allow https://s.islamhouse.com');

    const reflectionSrc = fs.readFileSync(path.join(root, 'components', 'dashboard', 'ReflectionOfTheDay.tsx'), 'utf8');
    assert.ok(!reflectionSrc.includes('translateQuranMeaning'), 'ReflectionOfTheDay must NOT use AI/Gemini for Quran translations');
    assert.ok(reflectionSrc.includes('playTranslationAudioWithFallback'));
    assert.ok(reflectionSrc.includes('QuranEnc.com / IslamHouse') && reflectionSrc.includes('MP3Quran.net v4'));

    const murotalSrc = fs.readFileSync(path.join(root, 'pages', 'Murotal.tsx'), 'utf8');
    assert.ok(murotalSrc.includes('fetchMp3QuranV4Reciters'), 'Murotal.tsx must use MP3Quran v4 adapter');
    assert.ok(murotalSrc.includes('MP3Quran.net v4'));

    const surahDetailSrc = fs.readFileSync(path.join(root, 'pages', 'SurahDetail.tsx'), 'utf8');
    assert.ok(surahDetailSrc.includes('playTranslationAudioWithFallback'));
    assert.ok(surahDetailSrc.includes('QuranEnc.com / IslamHouse') && surahDetailSrc.includes('MP3Quran.net v4'));

    const ayahModalSrc = fs.readFileSync(path.join(root, 'components', 'mushaf', 'AyahDetailModal.tsx'), 'utf8');
    assert.ok(ayahModalSrc.includes('playTranslationAudioWithFallback'));
    assert.ok(!ayahModalSrc.includes('.mp3u'), 'AyahDetailModal must use clean .mp3 URL helper without .mp3u');

    const doaSrc = fs.readFileSync(path.join(root, 'components', 'DoaModule.tsx'), 'utf8');
    assert.ok(doaSrc.includes('rate: 0.78') && doaSrc.includes('pitch: 1.0'));
    assert.ok(doaSrc.includes('QuranEnc.com / IslamHouse') && doaSrc.includes('MP3Quran.net v4'));

    console.log('✓ 33. QuranEnc.com / IslamHouse / MP3Quran.net v4 API migration, translation audio (0.78 TTS fallback), backups, CSP & attribution verified');
    passed++;
  }

  console.log(`\nALL ${passed} SECURITY & MULTI-DEVICE SYNC VERIFICATIONS PASSED.`);
}

runTests().catch((err) => {
  console.error('Security & Sync verification failed:', err);
  process.exit(1);
});
