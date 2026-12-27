import express from "express";
import http from "http";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import * as nodeModule from "node:module";

dotenv.config();

let tsExtensionHookRegistered = false;
function ensureTsExtensionHook(): void {
  if (tsExtensionHookRegistered) return;
  tsExtensionHookRegistered = true;

  const mod = nodeModule as unknown as {
    registerHooks?: (hooks: {
      resolve: (
        specifier: string,
        context: { parentURL?: string },
        nextResolve: (spec: string, ctx?: unknown) => unknown
      ) => unknown;
    }) => void;
    register?: (specifier: string, parentURL?: string | URL) => void;
  };

  if (typeof mod.registerHooks === "function") {
    mod.registerHooks({
      resolve(specifier, context, nextResolve) {
        if (
          (specifier.startsWith("./") || specifier.startsWith("../")) &&
          specifier.endsWith(".js") &&
          context.parentURL?.startsWith("file:")
        ) {
          const tsUrl = new URL(specifier.slice(0, -3) + ".ts", context.parentURL);
          const jsUrl = new URL(specifier, context.parentURL);
          if (!fs.existsSync(jsUrl) && fs.existsSync(tsUrl)) {
            return { url: tsUrl.href, shortCircuit: true };
          }
        }
        return nextResolve(specifier, context);
      },
    });
  } else if (typeof mod.register === "function") {
    const hookSource = `
      import fs from "node:fs";
      export async function resolve(specifier, context, nextResolve) {
        if (
          (specifier.startsWith("./") || specifier.startsWith("../")) &&
          specifier.endsWith(".js") &&
          context.parentURL && context.parentURL.startsWith("file:")
        ) {
          const tsUrl = new URL(specifier.slice(0, -3) + ".ts", context.parentURL);
          const jsUrl = new URL(specifier, context.parentURL);
          if (!fs.existsSync(jsUrl) && fs.existsSync(tsUrl)) {
            return { url: tsUrl.href, shortCircuit: true };
          }
        }
        return nextResolve(specifier, context);
      }
    `;
    mod.register(
      `data:text/javascript;base64,${Buffer.from(hookSource, "utf8").toString("base64")}`,
      import.meta.url
    );
  }
}

let SESSION_SECRET = "";

function getPiApiKey(): string | undefined {
  const key = process.env.PI_NETWORK_API_KEY?.trim();
  return key || undefined;
}

// Gemini helpers & quota-aware fallback handlers live in ./server/geminiFeatures.js

async function startServer() {
  ensureTsExtensionHook();
  const [
    { registerAccountAndAdminRoutes },
    { getSharedSessionSecret },
    geminiFeatures,
    { default: healthHandler },
    { default: piHandler },
    { default: quranHandler },
    { default: sendWelcomeEmailHandler },
  ] = await Promise.all([
    import("./server/accountAuth.js"),
    import("./api/_accountCore.js"),
    import("./server/geminiFeatures.js"),
    import("./api/health.js"),
    import("./api/pi.js"),
    import("./api/quran.js"),
    import("./api/send-welcome-email.js"),
  ]);

  const {
    getEnvGeminiKey,
    handleAnalyzeRecitationRequest,
    handleChatRequest,
    handleDecisionsRequest,
    handleEmbedSearchRequest,
    handleSpeechRequest,
    handleTranscribeRequest,
    handleTranslateRequest,
    isCurrentGeminiKeyRejected,
    markGeminiKeyRejectedIfApplicable,
    setupLiveAudioWebSockets,
  } = geminiFeatures;

  SESSION_SECRET = getSharedSessionSecret();

  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.set("trust proxy", 1);

  const ALLOWED_APP_ORIGINS = [
    "https://ais-dev-ta2o5ktyg7fohr4re762dm-121152400361.asia-east1.run.app",
    "https://ais-pre-ta2o5ktyg7fohr4re762dm-121152400361.asia-east1.run.app",
    "https://iqroquran.online",
    "https://www.iqroquran.online",
  ];
  const ALLOWED_APP_ORIGINS_STR = ALLOWED_APP_ORIGINS.join(" ");

  // Pi Network Sandbox / PiNet & AI Studio iframe + CSP + Google Workspace rules
  app.use((req, res, next) => {
    const requestOrigin = req.headers.origin;
    if (requestOrigin && ALLOWED_APP_ORIGINS.includes(requestOrigin)) {
      res.setHeader("Access-Control-Allow-Origin", requestOrigin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
      res.setHeader("Vary", "Origin");
      if (req.method === "OPTIONS") {
        res.status(204).end();
        return;
      }
    }

    res.removeHeader("X-Frame-Options");
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
    res.setHeader(
      "Content-Security-Policy",
      [
        `frame-ancestors 'self' https://*.pinet.com https://*.minepi.com https://aistudio.google.com https://*.google.com https://*.googleusercontent.com ${ALLOWED_APP_ORIGINS_STR}`,
        `connect-src 'self' ws: wss: https://socialchain.app https://sdk.minepi.com https://*.minepi.com https://*.pinet.com https://*.googleapis.com https://googleapis.com https://apis.google.com https://accounts.google.com https://www.google.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.gstatic.com https://*.firebaseapp.com https://*.firebaseio.com https://*.firebase.com https://*.firebasestorage.app https://firebasestorage.googleapis.com ${ALLOWED_APP_ORIGINS_STR} https://api.alquran.cloud https://api.quran.com https://quranenc.com https://d.quranenc.com https://cdn.islamic.network https://everyayah.com https://api.mp3quran.net https://www.mp3quran.net https://mp3quran.net https://*.mp3quran.net https://win.holol.com https://esm.sh https://raw.githubusercontent.com https://github.com https://fonts.googleapis.com https://fonts.gstatic.com`,
      ].join("; ")
    );
    if (
      req.path === "/sw.js" ||
      req.path === "/" ||
      req.path === "/index.html" ||
      req.path === "/page.html" ||
      req.path === "/privacy.html" ||
      req.path === "/terms.html"
    ) {
      res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    }
    next();
  });

  app.use(express.json({ limit: "25mb" }));

  // Unified ESM API routes (shared with Vercel serverless handlers in /api/*)
  app.get("/api/health", (req, res) => {
    const geminiConfigured = Boolean(getEnvGeminiKey());
    res.json({
      status: "ok",
      geminiConfigured,
      geminiAvailable: geminiConfigured && !isCurrentGeminiKeyRejected(),
      piPaymentsConfigured: Boolean(getPiApiKey()),
    });
  });

  app.get("/api/device-locale", (req, res, next) => {
    healthHandler(req, res).catch(next);
  });

  app.get("/api/client-ip", (req, res, next) => {
    healthHandler(req, res).catch(next);
  });

  // User accounts, Google sign-in directory sync, password reset, and private "iqro sign-in" admin routes
  registerAccountAndAdminRoutes(app, SESSION_SECRET);

  // Welcome email via Resend API (shared with Vercel serverless handler in api/send-welcome-email.ts)
  app.post("/api/send-welcome-email", (req, res, next) => {
    sendWelcomeEmailHandler(req, res).catch(next);
  });

  // Pi Network Authentication & Payments (unified ESM handler)
  app.all(/^\/api\/pi(\/.*)?$/, (req, res, next) => {
    piHandler(req, res).catch(next);
  });

  // Server-side Gemini endpoints (shared with Vercel serverless handler in api/gemini.ts)
  app.post("/api/gemini/speech", handleSpeechRequest);
  app.post("/api/gemini/translate", handleTranslateRequest);
  app.post("/api/gemini/analyze-recitation", handleAnalyzeRecitationRequest);
  app.post("/api/gemini/transcribe", handleTranscribeRequest);
  app.post("/api/gemini/decisions", handleDecisionsRequest);
  app.post("/api/gemini/embed-search", handleEmbedSearchRequest);
  app.post("/api/gemini/chat", handleChatRequest);

  // Quran Foundation OAuth2, audio, AlQuran Cloud & QuranEnc proxy (unified ESM handler)
  app.all(/^\/api\/(?:quran|quran-audio|alquran|tafsir-enc)(?:\/.*)?$/, (req, res, next) => {
    quranHandler(req, res).catch(next);
  });

  // Ensure unmatched /api/* routes and API middleware errors always return JSON (never HTML)
  app.use("/api", (req, res) => {
    res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
  });

  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.path.startsWith("/api/")) {
      const status = err?.status && Number.isInteger(err.status) ? err.status : 500;
      res.status(status).json({ error: err?.message || "Internal server error." });
      return;
    }
    next(err);
  });

  // Vite middleware for development or static serving for production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") {
        next();
        return;
      }
      res.sendFile(path.resolve("dist", "index.html"));
    });
  }

  const server = http.createServer(app);
  setupLiveAudioWebSockets(
    server,
    isCurrentGeminiKeyRejected,
    markGeminiKeyRejectedIfApplicable
  );

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
