import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/globals.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Could not find root element to mount to');
}

const currentBuildId =
  typeof __APP_BUILD_ID__ !== 'undefined' ? __APP_BUILD_ID__ : 'dev';

async function clearIqroCaches(): Promise<void> {
  if (!('caches' in window)) return;
  try {
    const names = await caches.keys();
    await Promise.all(
      names
        .filter((name) => name.startsWith('iqro-quran-'))
        .map((name) => caches.delete(name))
    );
  } catch {
    // Ignore CacheStorage cleanup errors
  }
}

function guardedReloadOnce(storageKey: string): void {
  try {
    if (sessionStorage.getItem(storageKey) === '1') {
      return;
    }
    sessionStorage.setItem(storageKey, '1');
  } catch {
    // Fallback if sessionStorage is unavailable
  }
  window.location.reload();
}

// Recover cleanly if an older cached tab attempts to load a deleted hashed chunk after redeploy
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  void clearIqroCaches().finally(() => {
    guardedReloadOnce(`iqro_preload_reload_${currentBuildId}`);
  });
});

const root = createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const isDevOrPreview =
      import.meta.env.DEV ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname.startsWith('ais-dev-');

    if (isDevOrPreview) {
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => Promise.all(registrations.map((reg) => reg.unregister())))
        .catch(() => undefined);
      if ('caches' in window) {
        caches
          .keys()
          .then((names) => Promise.all(names.map((n) => caches.delete(n))))
          .catch(() => undefined);
      }
      return;
    }

    const hadController = Boolean(navigator.serviceWorker.controller);

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController) return;
      guardedReloadOnce(`iqro_sw_reloaded_${currentBuildId}`);
    });

    const activateWaitingWorker = (worker: ServiceWorker | null) => {
      if (!worker) return;
      worker.postMessage({ type: 'SKIP_WAITING' });
    };

    const checkLatestDeploymentVersion = async (
      registration?: ServiceWorkerRegistration
    ) => {
      if (!navigator.onLine || currentBuildId === 'dev') return;
      try {
        const res = await fetch(`/version.json?t=${Date.now()}`, {
          cache: 'no-store',
          headers: { 'Cache-Control': 'no-cache' },
        });
        if (!res.ok) return;
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) return;
        const data = (await res.json()) as { buildId?: string } | null;
        const remoteBuildId = data?.buildId?.trim();
        if (!remoteBuildId || remoteBuildId === 'dev' || remoteBuildId === currentBuildId) {
          return;
        }
        await clearIqroCaches();
        if (registration) {
          await registration.update().catch(() => undefined);
          activateWaitingWorker(registration.waiting);
        }
        guardedReloadOnce(`iqro_version_reloaded_${remoteBuildId}`);
      } catch {
        // Offline or network hiccup — ignore silently
      }
    };

    navigator.serviceWorker
      .register('/sw.js', { updateViaCache: 'none' })
      .then((registration) => {
        if (registration.waiting) {
          activateWaitingWorker(registration.waiting);
        }

        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              activateWaitingWorker(registration.waiting || installing);
            }
          });
        });

        registration.update().catch(() => undefined);
        void checkLatestDeploymentVersion(registration);

        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            registration.update().catch(() => undefined);
            void checkLatestDeploymentVersion(registration);
          }
        });
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError);
        void checkLatestDeploymentVersion();
      });
  });
}
