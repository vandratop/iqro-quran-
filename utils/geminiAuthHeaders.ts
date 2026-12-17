import { auth } from '../services/firebase';
import { getInMemoryUserToken } from '../services/accountAuthService';

/**
 * Resolves a verified Bearer token (Firebase ID token or in-memory backend session token)
 * for authenticated Gemini API and WebSocket requests. Never reads secrets from localStorage.
 */
export async function getVerifiedGeminiAuthToken(): Promise<string | null> {
  const currentUser = auth.currentUser;
  if (currentUser && !currentUser.isAnonymous) {
    try {
      const idToken = await currentUser.getIdToken();
      if (idToken) return idToken;
    } catch {
      // Fall back to in-memory account token below
    }
  }
  const userToken = getInMemoryUserToken();
  return userToken || null;
}

export async function buildGeminiRequestHeaders(): Promise<{
  headers: Record<string, string>;
  hasToken: boolean;
}> {
  const token = await getVerifiedGeminiAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return {
    headers,
    hasToken: Boolean(token),
  };
}
