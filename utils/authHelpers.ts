import type { User } from 'firebase/auth';
import type { AccountUser } from '../services/accountAuthService';

export type GeminiAuthMode = 'google' | 'guest';

export function isGoogleOrGmailUser(
  firebaseUser: User | null | undefined,
  currentAccount: AccountUser | null | undefined
): boolean {
  const hasFirebaseGoogle = Boolean(
    firebaseUser &&
      !firebaseUser.isAnonymous &&
      (Boolean(firebaseUser.email) ||
        firebaseUser.providerData?.some((provider) => provider.providerId === 'google.com'))
  );
  const hasAccountGoogle = Boolean(
    currentAccount &&
      (currentAccount.authProvider === 'google' ||
        /@gmail\.com$/i.test(currentAccount.email || ''))
  );
  return hasFirebaseGoogle || hasAccountGoogle;
}

export function getGeminiAuthMode(
  firebaseUser: User | null | undefined,
  currentAccount: AccountUser | null | undefined
): GeminiAuthMode {
  return isGoogleOrGmailUser(firebaseUser, currentAccount) ? 'google' : 'guest';
}

export function isQuotaLimitError(err: unknown): boolean {
  if (!err) return false;
  if (typeof err === 'object') {
    const obj = err as {
      status?: number;
      code?: string;
      quotaExceeded?: boolean;
      requiresGoogleLogin?: boolean;
      message?: string;
      error?: string;
    };
    if (
      obj.quotaExceeded ||
      obj.requiresGoogleLogin ||
      obj.status === 429 ||
      obj.code === 'QUOTA_LIMITED' ||
      obj.code === 'RESOURCE_EXHAUSTED'
    ) {
      return true;
    }
    const text = String(obj.message || obj.error || '');
    return /\b429\b|quota|resource_exhausted|rate[\s_-]?limit|too many requests|exhausted/i.test(
      text
    );
  }
  const text = String(err);
  return /\b429\b|quota|resource_exhausted|rate[\s_-]?limit|too many requests|exhausted/i.test(
    text
  );
}

export function formatGeminiUiError(
  err: unknown,
  isGoogleUser: boolean,
  t: (key: any) => string,
  fallbackText: string
): string {
  const obj = typeof err === 'object' && err !== null
    ? (err as { requiresGoogleLogin?: boolean; message?: string; error?: string })
    : null;

  if (isQuotaLimitError(err)) {
    if (!isGoogleUser || obj?.requiresGoogleLogin) {
      return t('aiLabGoogleLoginRequired');
    }
    return t('aiLabQuotaBusyRetry');
  }

  const rawMsg =
    typeof err === 'string'
      ? err
      : String(obj?.message || obj?.error || '');
  const trimmed = rawMsg.trim();
  if (
    !trimmed ||
    trimmed.startsWith('{') ||
    trimmed.startsWith('[') ||
    /\b429\b/.test(trimmed) ||
    /resource_exhausted|quota/i.test(trimmed)
  ) {
    return fallbackText;
  }

  return trimmed;
}
