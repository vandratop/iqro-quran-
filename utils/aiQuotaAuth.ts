import type { User } from 'firebase/auth';
import type { AccountUser } from '../services/accountAuthService';
import type { TranslationKeys } from '../contexts/LanguageContext';

export interface AiServiceError extends Error {
  status?: number;
  code?: string;
  quotaExceeded?: boolean;
  requiresGoogleLogin?: boolean;
}

export function isGoogleOrGmailUser(
  firebaseUser?: Pick<User, 'email'> | null,
  currentAccount?: Pick<AccountUser, 'authProvider' | 'email'> | null
): boolean {
  if (firebaseUser) return true;
  if (currentAccount?.authProvider === 'google') return true;
  const email = (currentAccount?.email || '').trim().toLowerCase();
  return email.endsWith('@gmail.com') || email.endsWith('@googlemail.com');
}

export function isQuotaErrorLike(input: unknown): boolean {
  if (!input) return false;
  if (typeof input === 'object') {
    const obj = input as {
      status?: number;
      code?: string;
      quotaExceeded?: boolean;
      requiresGoogleLogin?: boolean;
      message?: string;
      error?: string;
    };
    if (
      obj.status === 429 ||
      obj.quotaExceeded === true ||
      obj.requiresGoogleLogin === true ||
      obj.code === 'QUOTA_EXCEEDED' ||
      obj.code === 'QUOTA_EXCEEDED_GUEST' ||
      obj.code === 'RESOURCE_EXHAUSTED'
    ) {
      return true;
    }
    const text = obj.message || obj.error || '';
    if (text && isQuotaErrorLike(text)) return true;
  }
  if (typeof input === 'string') {
    return /(?:\b429\b|RESOURCE_EXHAUSTED|exceeded.*quota|rate[-_ ]?limit|QuotaFailure|generativelanguage\.googleapis\.com|check your plan and billing)/i.test(
      input
    );
  }
  return false;
}

export function extractSafeErrorText(raw: unknown, fallback: string): string {
  if (!raw) return fallback;
  const text = raw instanceof Error ? raw.message : typeof raw === 'string' ? raw : '';
  const trimmed = text.trim();
  if (!trimmed || trimmed.startsWith('<')) return fallback;
  if (isQuotaErrorLike(raw) || isQuotaErrorLike(trimmed)) return fallback;
  if (trimmed.startsWith('{') && /"error"\s*:/.test(trimmed)) {
    try {
      const parsed = JSON.parse(trimmed);
      const inner = parsed?.error?.message || parsed?.error || parsed?.message;
      if (typeof inner === 'string' && inner.trim() && !isQuotaErrorLike(inner)) {
        return inner.trim();
      }
    } catch {
      // Ignore malformed JSON and fall back cleanly
    }
    return fallback;
  }
  return trimmed;
}

export function resolveAiErrorPresentation(params: {
  error: unknown;
  isGoogleUser: boolean;
  t: (key: TranslationKeys, options?: Record<string, string | number>) => string;
  fallbackKey: TranslationKeys;
}): {
  message: string;
  isQuota: boolean;
  requiresGoogleLogin: boolean;
} {
  const { error, isGoogleUser, t, fallbackKey } = params;
  const errObj = error as Partial<AiServiceError> | null;
  const quotaHit = isQuotaErrorLike(error);
  const needsGoogle =
    Boolean(errObj?.requiresGoogleLogin) ||
    errObj?.code === 'QUOTA_EXCEEDED_GUEST' ||
    (quotaHit && !isGoogleUser);

  if (needsGoogle) {
    return {
      message: t('aiQuotaGoogleLoginRequired'),
      isQuota: true,
      requiresGoogleLogin: true,
    };
  }

  if (quotaHit) {
    return {
      message: t('aiQuotaTemporarilyBusy'),
      isQuota: true,
      requiresGoogleLogin: false,
    };
  }

  return {
    message: extractSafeErrorText(error, t(fallbackKey)),
    isQuota: false,
    requiresGoogleLogin: false,
  };
}
