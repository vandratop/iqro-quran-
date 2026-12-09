import React, { useState, useContext, useEffect, ReactNode, useCallback, useRef } from 'react';
import { getSingletonContext } from '../utils/singletonContext';

interface ApiHealthContextType {
  isVocalStudioApiHealthy: boolean;
  setVocalStudioApiHealthy: (isHealthy: boolean) => void;
  triggerApiHealthCheck: () => void;
}

const ApiHealthContext = getSingletonContext<ApiHealthContextType | undefined>('api_health', undefined);

const API_HEALTH_CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes
const TRANSIENT_RETRY_DELAY = 1500;

export const ApiHealthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isVocalStudioApiHealthy, setIsVocalStudioApiHealthy] = useState(true);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(true);

  const checkApiStatus = useCallback(async (attempt: number = 0) => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      if (isMountedRef.current) setIsVocalStudioApiHealthy(false);
      return;
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller
      ? setTimeout(() => controller.abort(), 5000)
      : null;

    try {
      const response = await fetch('/api/health', {
        cache: 'no-store',
        ...(controller ? { signal: controller.signal } : {}),
      });
      if (timeoutId) clearTimeout(timeoutId);

      if (!isMountedRef.current) return;

      if (response.ok) {
        const data = await response.json().catch(() => ({}));
        const isHealthy =
          data.status === 'ok' &&
          data.geminiConfigured !== false &&
          data.geminiAvailable !== false;
        setIsVocalStudioApiHealthy(isHealthy);
      } else {
        console.warn(`Vocal Studio API health check returned status: ${response.status}`);
        setIsVocalStudioApiHealthy(false);
      }
    } catch (error: any) {
      if (timeoutId) clearTimeout(timeoutId);
      if (!isMountedRef.current) return;

      // Retry once after a short delay in case the dev server was restarting
      if (attempt === 0) {
        if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
        retryTimerRef.current = setTimeout(() => {
          void checkApiStatus(1);
        }, TRANSIENT_RETRY_DELAY);
        return;
      }

      if (error?.name !== 'AbortError') {
        console.warn('Vocal Studio API health check unreachable:', error?.message || error);
      }
      setIsVocalStudioApiHealthy(false);
    }
  }, []);

  const setVocalStudioApiHealthyWrapper = useCallback((isHealthy: boolean) => {
    setIsVocalStudioApiHealthy(isHealthy);
    if (!isHealthy) {
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
      retryTimerRef.current = setTimeout(() => {
        void checkApiStatus(0);
      }, API_HEALTH_CHECK_INTERVAL);
    } else if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  }, [checkApiStatus]);

  useEffect(() => {
    isMountedRef.current = true;
    void checkApiStatus(0);
    const interval = setInterval(() => {
      void checkApiStatus(0);
    }, API_HEALTH_CHECK_INTERVAL);

    const handleOnline = () => {
      void checkApiStatus(0);
    };
    window.addEventListener('online', handleOnline);

    return () => {
      isMountedRef.current = false;
      clearInterval(interval);
      window.removeEventListener('online', handleOnline);
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
    };
  }, [checkApiStatus]);

  const triggerApiHealthCheck = useCallback(() => {
    void checkApiStatus(0);
  }, [checkApiStatus]);

  return (
    <ApiHealthContext.Provider
      value={{
        isVocalStudioApiHealthy,
        setVocalStudioApiHealthy: setVocalStudioApiHealthyWrapper,
        triggerApiHealthCheck,
      }}
    >
      {children}
    </ApiHealthContext.Provider>
  );
};

export const useApiHealth = (): ApiHealthContextType => {
  const context = useContext(ApiHealthContext);
  if (context === undefined) {
    throw new Error('useApiHealth must be used within an ApiHealthProvider');
  }
  return context;
};
