import crypto from "crypto";
import fs from "fs";
import path from "path";
import type express from "express";

export type IqroUserRole = "siswa" | "guru_admin" | "kepala_sekolah";

export interface StoredUserAccount {
  id: string;
  username: string;
  usernameLower: string;
  email: string;
  emailLower: string;
  displayName?: string;
  authProvider: "local" | "google";
  firebaseUid?: string;
  passwordHash?: string;
  passwordSalt?: string;
  role: IqroUserRole;
  createdAt: string;
  updatedAt: string;
}

export interface PublicUserAccount {
  id: string;
  username: string;
  email: string;
  displayName?: string;
  authProvider: "local" | "google";
  role: IqroUserRole;
  createdAt: string;
  updatedAt: string;
}

interface StoredAdminDeveloper {
  username: string;
  usernameLower: string;
  passwordHash: string;
  passwordSalt: string;
  claimedAt: string;
}

interface AccountStoreData {
  version: 1;
  users: StoredUserAccount[];
  adminDeveloper: StoredAdminDeveloper | null;
}

interface UserSessionPayload {
  type: "user";
  sub: string;
  username: string;
  iat: number;
  exp: number;
}

interface AdminDevSessionPayload {
  type: "admin_dev";
  sub: string;
  iat: number;
  exp: number;
}

const DATA_DIR = path.resolve(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "iqro-accounts.json");
const FIREBASE_PROJECT_ID = "gen-lang-client-0034257006";
const GOOGLE_CERTS_URL =
  "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";

const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,32}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const VALID_ROLES: ReadonlyArray<IqroUserRole> = [
  "siswa",
  "guru_admin",
  "kepala_sekolah",
];

let cachedStore: AccountStoreData | null = null;
let googleCertsCache: { certs: Record<string, string>; expiresAt: number } | null =
  null;

function loadStore(): AccountStoreData {
  if (cachedStore) return cachedStore;
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, "utf8");
      const parsed = JSON.parse(raw) as Partial<AccountStoreData>;
      cachedStore = {
        version: 1,
        users: Array.isArray(parsed.users) ? parsed.users : [],
        adminDeveloper: parsed.adminDeveloper || null,
      };
      return cachedStore;
    }
  } catch (err) {
    console.warn("[AccountStore] Could not read existing store, initializing fresh:", err);
  }
  cachedStore = { version: 1, users: [], adminDeveloper: null };
  return cachedStore;
}

function saveStore(store: AccountStoreData): void {
  cachedStore = store;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempPath = `${STORE_PATH}.tmp.${process.pid}`;
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), {
    encoding: "utf8",
    mode: 0o600,
  });
  fs.renameSync(tempPath, STORE_PATH);
}

function hashPassword(password: string, existingSalt?: string): {
  hash: string;
  salt: string;
} {
  const salt = existingSalt || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash: derived, salt };
}

function verifyPasswordHash(
  password: string,
  storedHash: string | undefined,
  storedSalt: string | undefined
): boolean {
  if (!storedHash || !storedSalt) return false;
  try {
    const derived = crypto.scryptSync(password, storedSalt, 64);
    const storedBuf = Buffer.from(storedHash, "hex");
    if (derived.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derived, storedBuf);
  } catch {
    return false;
  }
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const digestA = crypto.createHash("sha256").update(a, "utf8").digest();
  const digestB = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function validatePasswordStrength(password: string): {
  valid: boolean;
  reason?: string;
} {
  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    return {
      valid: false,
      reason: "Password must be 8–128 characters with uppercase letters, numbers, and symbols.",
    };
  }
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  if (!hasUpper || !hasDigit || !hasSymbol) {
    return {
      valid: false,
      reason: "Password must include at least one uppercase letter, one number, and one symbol character.",
    };
  }
  return { valid: true };
}

function sanitizeUser(user: StoredUserAccount): PublicUserAccount {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    ...(user.displayName ? { displayName: user.displayName } : {}),
    authProvider: user.authProvider,
    role: VALID_ROLES.includes(user.role) ? user.role : "siswa",
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function signToken(
  payload: UserSessionPayload | AdminDevSessionPayload,
  secret: string
): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken<T extends UserSessionPayload | AdminDevSessionPayload>(
  token: string | undefined,
  secret: string,
  expectedType: T["type"]
): T | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as T;
    const now = Math.floor(Date.now() / 1000);
    if (
      !parsed ||
      parsed.type !== expectedType ||
      typeof parsed.sub !== "string" ||
      typeof parsed.exp !== "number" ||
      parsed.exp < now
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function extractBearerToken(req: express.Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || typeof header !== "string" || !header.startsWith("Bearer ")) {
    return undefined;
  }
  return header.slice("Bearer ".length).trim();
}

async function fetchGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (googleCertsCache && googleCertsCache.expiresAt > now) {
    return googleCertsCache.certs;
  }
  const res = await fetch(GOOGLE_CERTS_URL, {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch Google signing certificates (${res.status})`);
  }
  const certs = (await res.json()) as Record<string, string>;
  const cacheControl = res.headers.get("cache-control") || "";
  const maxAgeMatch = /max-age=(\d+)/i.exec(cacheControl);
  const ttlSec = maxAgeMatch ? Math.max(60, Number(maxAgeMatch[1])) : 3600;
  googleCertsCache = {
    certs,
    expiresAt: now + ttlSec * 1000,
  };
  return certs;
}

interface VerifiedFirebaseTokenClaims {
  sub: string;
  email: string;
  email_verified?: boolean;
  name?: string;
}

async function verifyFirebaseIdToken(
  idToken: string
): Promise<VerifiedFirebaseTokenClaims> {
  const segments = idToken.split(".");
  if (segments.length !== 3) {
    throw new Error("Invalid Firebase ID token format.");
  }
  const [headerB64, payloadB64, signatureB64] = segments;
  const header = JSON.parse(
    Buffer.from(headerB64, "base64url").toString("utf8")
  ) as { alg?: string; kid?: string };

  if (header.alg !== "RS256" || !header.kid) {
    throw new Error("Unsupported Firebase token signing algorithm.");
  }

  let certs = await fetchGooglePublicCerts();
  let certPem = certs[header.kid];
  if (!certPem) {
    googleCertsCache = null;
    certs = await fetchGooglePublicCerts();
    certPem = certs[header.kid];
  }
  if (!certPem) {
    throw new Error("Matching Google public certificate not found.");
  }

  const verifier = crypto.createVerify("RSA-SHA256");
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const sigBuf = Buffer.from(signatureB64, "base64url");
  if (!verifier.verify(certPem, sigBuf)) {
    throw new Error("Firebase ID token signature verification failed.");
  }

  const payload = JSON.parse(
    Buffer.from(payloadB64, "base64url").toString("utf8")
  ) as Record<string, unknown>;

  const now = Math.floor(Date.now() / 1000);
  if (payload.aud !== FIREBASE_PROJECT_ID) {
    throw new Error("Firebase ID token audience mismatch.");
  }
  if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) {
    throw new Error("Firebase ID token issuer mismatch.");
  }
  if (typeof payload.exp !== "number" || payload.exp <= now) {
    throw new Error("Firebase ID token expired.");
  }
  if (typeof payload.iat !== "number" || payload.iat > now + 300) {
    throw new Error("Firebase ID token issued-at time is invalid.");
  }
  if (typeof payload.sub !== "string" || !payload.sub) {
    throw new Error("Firebase ID token subject missing.");
  }
  if (typeof payload.email !== "string" || !EMAIL_REGEX.test(payload.email)) {
    throw new Error("Google account email is required.");
  }

  return {
    sub: payload.sub,
    email: payload.email.trim(),
    email_verified: Boolean(payload.email_verified),
    name: typeof payload.name === "string" ? payload.name.trim() : undefined,
  };
}

function generateUniqueUsernameFromEmail(
  email: string,
  displayName: string | undefined,
  users: StoredUserAccount[]
): string {
  const existingSet = new Set(users.map((u) => u.usernameLower));
  const rawSeed =
    (email.split("@")[0] || displayName || "iqro_user")
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 24) || "iqro_user";
  const base = rawSeed.length >= 3 ? rawSeed : `${rawSeed}_user`.slice(0, 24);
  if (!existingSet.has(base.toLowerCase())) return base;
  for (let i = 2; i < 10000; i++) {
    const candidate = `${base.slice(0, 26)}_${i}`;
    if (!existingSet.has(candidate.toLowerCase())) return candidate;
  }
  return `user_${crypto.randomBytes(4).toString("hex")}`;
}

function createRateLimiter(maxAttempts: number, windowMs: number) {
  const buckets = new Map<string, { count: number; resetAt: number }>();
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const rawFwd = String(req.headers["x-forwarded-for"] || "");
    const ip = (rawFwd.split(",")[0] || req.ip || "local").trim();
    const now = Date.now();
    const existing = buckets.get(ip);
    if (!existing || existing.resetAt <= now) {
      buckets.set(ip, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (existing.count >= maxAttempts) {
      res.status(429).json({
        code: "TOO_MANY_ATTEMPTS",
        error: "Too many attempts. Please wait a few minutes and try again.",
      });
      return;
    }
    existing.count += 1;
    next();
  };
}

function getEnvAdminCredentials(): {
  username: string;
  password: string;
} | null {
  const u = process.env.ADMIN_USERNAME?.trim();
  const p = process.env.ADMIN_PASSWORD?.trim();
  if (u && p) {
    return { username: u, password: p };
  }
  return null;
}

export function registerAccountAndAdminRoutes(
  app: express.Express,
  sessionSecret: string
): void {
  const authLimiter = createRateLimiter(25, 15 * 60 * 1000);
  const adminLimiter = createRateLimiter(15, 15 * 60 * 1000);

  // 1. User Registration (username + email + password1 + password2)
  app.post("/api/auth/register", authLimiter, (req, res) => {
    const body = req.body || {};
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const password1 = typeof body.password1 === "string" ? body.password1 : "";
    const password2 = typeof body.password2 === "string" ? body.password2 : "";

    if (!USERNAME_REGEX.test(username)) {
      res.status(400).json({
        code: "INVALID_USERNAME",
        error:
          "Username must be 3–32 characters using only letters, numbers, dots, underscores, or hyphens.",
      });
      return;
    }

    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({
        code: "INVALID_EMAIL",
        error: "Please enter a valid email address.",
      });
      return;
    }

    if (password1 !== password2) {
      res.status(400).json({
        code: "PASSWORD_MISMATCH",
        error: "Password 1 and Password 2 do not match.",
      });
      return;
    }

    const strength = validatePasswordStrength(password1);
    if (!strength.valid) {
      res.status(400).json({
        code: "PASSWORD_WEAK",
        error: strength.reason,
      });
      return;
    }

    const store = loadStore();
    const usernameLower = username.toLowerCase();
    const emailLower = email.toLowerCase();

    if (store.users.some((u) => u.usernameLower === usernameLower)) {
      res.status(409).json({
        code: "USERNAME_TAKEN",
        error: "Username is already taken. Please create a different username.",
      });
      return;
    }

    if (store.users.some((u) => u.emailLower === emailLower)) {
      res.status(409).json({
        code: "EMAIL_TAKEN",
        error: "Email address is already registered. Please sign in or reset your password.",
      });
      return;
    }

    const { hash, salt } = hashPassword(password1);
    const nowIso = new Date().toISOString();
    const newUser: StoredUserAccount = {
      id: crypto.randomUUID(),
      username,
      usernameLower,
      email,
      emailLower,
      authProvider: "local",
      passwordHash: hash,
      passwordSalt: salt,
      role: "siswa",
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    store.users.push(newUser);
    saveStore(store);

    const nowSec = Math.floor(Date.now() / 1000);
    const token = signToken(
      {
        type: "user",
        sub: newUser.id,
        username: newUser.username,
        iat: nowSec,
        exp: nowSec + 60 * 60 * 24 * 7,
      },
      sessionSecret
    );

    res.status(201).json({
      token,
      user: sanitizeUser(newUser),
    });
  });

  // 2. Username + Password Login
  app.post("/api/auth/login", authLimiter, (req, res) => {
    const body = req.body || {};
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!username || !password) {
      res.status(400).json({
        code: "MISSING_CREDENTIALS",
        error: "Username and password are required.",
      });
      return;
    }

    const store = loadStore();
    const usernameLower = username.toLowerCase();
    const found = store.users.find((u) => u.usernameLower === usernameLower);

    if (
      !found ||
      !verifyPasswordHash(password, found.passwordHash, found.passwordSalt)
    ) {
      res.status(401).json({
        code: "INVALID_CREDENTIALS",
        error: "Invalid username or password.",
      });
      return;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    const token = signToken(
      {
        type: "user",
        sub: found.id,
        username: found.username,
        iat: nowSec,
        exp: nowSec + 60 * 60 * 24 * 7,
      },
      sessionSecret
    );

    res.json({
      token,
      user: sanitizeUser(found),
    });
  });

  // 3. Forgot Password / Reset Password (locked strictly to registered username + email)
  app.post("/api/auth/reset-password", authLimiter, (req, res) => {
    const body = req.body || {};
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const password1 = typeof body.password1 === "string" ? body.password1 : "";
    const password2 = typeof body.password2 === "string" ? body.password2 : "";

    if (!username || !EMAIL_REGEX.test(email)) {
      res.status(400).json({
        code: "USER_OR_EMAIL_NOT_FOUND",
        error: "Username or email was not found.",
      });
      return;
    }

    const store = loadStore();
    const usernameLower = username.toLowerCase();
    const emailLower = email.toLowerCase();
    const found = store.users.find(
      (u) => u.usernameLower === usernameLower && u.emailLower === emailLower
    );

    if (!found) {
      res.status(404).json({
        code: "USER_OR_EMAIL_NOT_FOUND",
        error: "Username or email was not found.",
      });
      return;
    }

    if (password1 !== password2) {
      res.status(400).json({
        code: "PASSWORD_MISMATCH",
        error: "Password 1 and Password 2 do not match.",
      });
      return;
    }

    const strength = validatePasswordStrength(password1);
    if (!strength.valid) {
      res.status(400).json({
        code: "PASSWORD_WEAK",
        error: strength.reason,
      });
      return;
    }

    const { hash, salt } = hashPassword(password1);
    found.passwordHash = hash;
    found.passwordSalt = salt;
    found.updatedAt = new Date().toISOString();
    saveStore(store);

    res.json({
      success: true,
      message: "Password has been reset successfully. Please sign in with your new password.",
    });
  });

  // 4. Alternative Login via Google (Firebase ID Token verification + user directory upsert)
  app.post("/api/auth/google-login", authLimiter, async (req, res) => {
    const idToken = typeof req.body?.idToken === "string" ? req.body.idToken.trim() : "";
    if (!idToken || idToken.length > 8192) {
      res.status(400).json({
        code: "INVALID_GOOGLE_TOKEN",
        error: "Missing or invalid Google sign-in token.",
      });
      return;
    }

    try {
      const claims = await verifyFirebaseIdToken(idToken);
      const store = loadStore();
      const emailLower = claims.email.toLowerCase();
      const nowIso = new Date().toISOString();

      let account = store.users.find(
        (u) => u.firebaseUid === claims.sub || u.emailLower === emailLower
      );

      if (account) {
        account.firebaseUid = claims.sub;
        if (claims.name && !account.displayName) {
          account.displayName = claims.name;
        }
        account.updatedAt = nowIso;
      } else {
        const username = generateUniqueUsernameFromEmail(
          claims.email,
          claims.name,
          store.users
        );
        account = {
          id: crypto.randomUUID(),
          username,
          usernameLower: username.toLowerCase(),
          email: claims.email,
          emailLower,
          ...(claims.name ? { displayName: claims.name } : {}),
          authProvider: "google",
          firebaseUid: claims.sub,
          role: "siswa",
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        store.users.push(account);
      }

      saveStore(store);

      const nowSec = Math.floor(Date.now() / 1000);
      const token = signToken(
        {
          type: "user",
          sub: account.id,
          username: account.username,
          iat: nowSec,
          exp: nowSec + 60 * 60 * 24 * 7,
        },
        sessionSecret
      );

      res.json({
        token,
        user: sanitizeUser(account),
      });
    } catch (err: any) {
      console.warn("[auth/google-login] Verification failed:", err?.message || err);
      res.status(401).json({
        code: "GOOGLE_TOKEN_INVALID",
        error: "Google sign-in verification failed. Please try signing in again.",
      });
    }
  });

  // 5. Current authenticated user + latest role
  app.get("/api/auth/me", (req, res) => {
    const token = extractBearerToken(req);
    const verified = verifyToken<UserSessionPayload>(token, sessionSecret, "user");
    if (!verified) {
      res.status(401).json({ authenticated: false });
      return;
    }
    const store = loadStore();
    const user = store.users.find((u) => u.id === verified.sub);
    if (!user) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({
      authenticated: true,
      user: sanitizeUser(user),
    });
  });

  // --- PRIVATE ADMIN DEVELOPER ("iqro sign-in") ROUTES ---

  // 6. Check whether Admin Developer is configured by env vars or first-run setup
  app.get("/api/admin-dev/status", (_req, res) => {
    const envCreds = getEnvAdminCredentials();
    const store = loadStore();
    const configuredByEnv = Boolean(envCreds);
    const setupRequired = !configuredByEnv && !store.adminDeveloper;
    res.json({
      configuredByEnv,
      setupRequired,
    });
  });

  // 7. First-run one-time Admin Developer setup (permanently locked once claimed or env configured)
  app.post("/api/admin-dev/setup", adminLimiter, (req, res) => {
    const envCreds = getEnvAdminCredentials();
    const store = loadStore();

    if (envCreds || store.adminDeveloper) {
      res.status(403).json({
        code: "ADMIN_ALREADY_CONFIGURED",
        error: "Admin developer credentials are already configured.",
      });
      return;
    }

    const body = req.body || {};
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const passwordConfirm =
      typeof body.passwordConfirm === "string" ? body.passwordConfirm : "";

    if (!USERNAME_REGEX.test(username)) {
      res.status(400).json({
        code: "INVALID_USERNAME",
        error:
          "Admin username must be 3–32 characters using letters, numbers, dots, underscores, or hyphens.",
      });
      return;
    }

    if (password !== passwordConfirm) {
      res.status(400).json({
        code: "PASSWORD_MISMATCH",
        error: "Passwords do not match.",
      });
      return;
    }

    const strength = validatePasswordStrength(password);
    if (!strength.valid) {
      res.status(400).json({
        code: "PASSWORD_WEAK",
        error: strength.reason,
      });
      return;
    }

    const { hash, salt } = hashPassword(password);
    store.adminDeveloper = {
      username,
      usernameLower: username.toLowerCase(),
      passwordHash: hash,
      passwordSalt: salt,
      claimedAt: new Date().toISOString(),
    };
    saveStore(store);

    const nowSec = Math.floor(Date.now() / 1000);
    const token = signToken(
      {
        type: "admin_dev",
        sub: username,
        iat: nowSec,
        exp: nowSec + 60 * 60 * 12,
      },
      sessionSecret
    );

    res.status(201).json({
      token,
      admin: { username },
    });
  });

  // 8. Admin Developer Login ("iqro sign-in")
  app.post("/api/admin-dev/login", adminLimiter, (req, res) => {
    const envCreds = getEnvAdminCredentials();
    const store = loadStore();

    if (!envCreds && !store.adminDeveloper) {
      res.status(403).json({
        code: "ADMIN_SETUP_REQUIRED",
        error: "Initial admin developer setup is required before signing in.",
      });
      return;
    }

    const body = req.body || {};
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!username || !password) {
      res.status(400).json({
        code: "MISSING_CREDENTIALS",
        error: "Admin username and password are required.",
      });
      return;
    }

    let valid = false;
    let resolvedUsername = username;

    if (envCreds) {
      const userOk = timingSafeStringEqual(username, envCreds.username);
      const passOk = timingSafeStringEqual(password, envCreds.password);
      valid = userOk && passOk;
      resolvedUsername = envCreds.username;
    } else if (store.adminDeveloper) {
      const userOk = timingSafeStringEqual(
        username.toLowerCase(),
        store.adminDeveloper.usernameLower
      );
      const passOk = verifyPasswordHash(
        password,
        store.adminDeveloper.passwordHash,
        store.adminDeveloper.passwordSalt
      );
      valid = userOk && passOk;
      resolvedUsername = store.adminDeveloper.username;
    }

    if (!valid) {
      res.status(401).json({
        code: "INVALID_ADMIN_CREDENTIALS",
        error: "Invalid admin developer credentials.",
      });
      return;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    const token = signToken(
      {
        type: "admin_dev",
        sub: resolvedUsername,
        iat: nowSec,
        exp: nowSec + 60 * 60 * 12,
      },
      sessionSecret
    );

    res.json({
      token,
      admin: { username: resolvedUsername },
    });
  });

  // Helper middleware for private admin-dev routes
  const requireAdminDev: express.RequestHandler = (req, res, next) => {
    const token = extractBearerToken(req);
    const verified = verifyToken<AdminDevSessionPayload>(
      token,
      sessionSecret,
      "admin_dev"
    );
    if (!verified) {
      res.status(401).json({
        code: "ADMIN_UNAUTHORIZED",
        error: "Admin developer authentication required.",
      });
      return;
    }
    next();
  };

  // 9. Verify current admin session
  app.get("/api/admin-dev/me", requireAdminDev, (req, res) => {
    const token = extractBearerToken(req);
    const verified = verifyToken<AdminDevSessionPayload>(
      token,
      sessionSecret,
      "admin_dev"
    );
    res.json({
      authenticated: true,
      admin: { username: verified?.sub || "admin" },
    });
  });

  // 10. List all registered IQRO QURAN users (Admin Developer only)
  app.get("/api/admin-dev/users", requireAdminDev, (_req, res) => {
    const store = loadStore();
    const sorted = [...store.users]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .map(sanitizeUser);

    const summary = {
      total: sorted.length,
      kepala_sekolah: sorted.filter((u) => u.role === "kepala_sekolah").length,
      guru_admin: sorted.filter((u) => u.role === "guru_admin").length,
      siswa: sorted.filter((u) => u.role === "siswa").length,
    };

    res.json({
      users: sorted,
      summary,
    });
  });

  // 11. Assign user role for "Guru Ngaji" (Admin Developer only)
  app.patch("/api/admin-dev/users/:id/role", requireAdminDev, (req, res) => {
    const targetId = String(req.params.id || "").trim();
    const role = req.body?.role as IqroUserRole;

    if (!targetId || !VALID_ROLES.includes(role)) {
      res.status(400).json({
        code: "INVALID_ROLE",
        error: "Role must be one of: siswa, guru_admin, kepala_sekolah.",
      });
      return;
    }

    const store = loadStore();
    const user = store.users.find((u) => u.id === targetId);
    if (!user) {
      res.status(404).json({
        code: "USER_NOT_FOUND",
        error: "User account not found.",
      });
      return;
    }

    user.role = role;
    user.updatedAt = new Date().toISOString();
    saveStore(store);

    res.json({
      user: sanitizeUser(user),
    });
  });
}
