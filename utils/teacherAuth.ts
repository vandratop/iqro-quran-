import { doc, getDoc, getDocFromServer } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from '../services/firebase';

export const TEACHER_ROLES = new Set([
  'guru',
  'teacher',
  'guru_admin',
  'admin',
  'kepala_sekolah',
  'ustadz',
  'ustadzah',
]);

export interface TeacherCheckResult {
  isActiveTeacher: boolean;
  emailVerified: boolean;
  role: string;
  status: string;
  reason?: 'EMAIL_NOT_VERIFIED' | 'NOT_TEACHER' | 'INACTIVE';
}

export function evaluateTeacherStatus(params: {
  role?: string | null;
  status?: string | null;
  emailVerified: boolean;
}): TeacherCheckResult {
  const role = String(params.role || '').trim().toLowerCase();
  const status = String(params.status || '').trim().toLowerCase();
  const isTeacherRole = TEACHER_ROLES.has(role);
  const isActive = status === 'active' || status === 'aktif';

  if (!isTeacherRole) {
    return {
      isActiveTeacher: false,
      emailVerified: params.emailVerified,
      role,
      status,
      reason: 'NOT_TEACHER',
    };
  }

  if (!isActive) {
    return {
      isActiveTeacher: false,
      emailVerified: params.emailVerified,
      role,
      status,
      reason: 'INACTIVE',
    };
  }

  if (!params.emailVerified) {
    return {
      isActiveTeacher: false,
      emailVerified: false,
      role,
      status,
      reason: 'EMAIL_NOT_VERIFIED',
    };
  }

  return {
    isActiveTeacher: true,
    emailVerified: params.emailVerified,
    role,
    status,
  };
}

/**
 * Checks whether a Firebase Auth user is an active verified teacher by reading
 * `userRoles/{uid}` first and falling back to `users/{uid}`.
 * Pass `forceServer = true` on Reload/Refresh to bypass local Firestore cache.
 */
export async function checkIsActiveTeacher(
  user: User | null,
  forceServer = false
): Promise<TeacherCheckResult> {
  if (!user) {
    return {
      isActiveTeacher: false,
      emailVerified: false,
      role: 'guest',
      status: 'inactive',
      reason: 'NOT_TEACHER',
    };
  }

  let emailVerified = Boolean(user.emailVerified);
  if (forceServer || !emailVerified) {
    try {
      await user.getIdToken(true);
      emailVerified = Boolean(user.emailVerified);
    } catch {
      // Keep current emailVerified value if token refresh fails offline
    }
  }

  const readDoc = forceServer ? getDocFromServer : getDoc;
  let role = '';
  let status = '';

  try {
    const roleSnap = await readDoc(doc(db, 'userRoles', user.uid));
    if (roleSnap.exists()) {
      const data = roleSnap.data();
      role = String(data.role || '').trim().toLowerCase();
      status = String(data.status || '').trim().toLowerCase();
    }
  } catch {
    // Fall back cleanly to users/{uid}
  }

  const roleSnapIsActiveTeacher =
    TEACHER_ROLES.has(role) && (status === 'active' || status === 'aktif');

  if (!roleSnapIsActiveTeacher) {
    try {
      const userSnap = await readDoc(doc(db, 'users', user.uid));
      if (userSnap.exists()) {
        const data = userSnap.data();
        const uRole = String(data.role || '').trim().toLowerCase();
        const uStatus = String(data.status || '').trim().toLowerCase();
        const uIsActiveTeacher =
          TEACHER_ROLES.has(uRole) && (uStatus === 'active' || uStatus === 'aktif');
        if (uIsActiveTeacher || !role) role = uRole;
        if (uIsActiveTeacher || !status) status = uStatus;
      }
    } catch {
      // Leave existing role/status values
    }
  }

  return evaluateTeacherStatus({
    role,
    status,
    emailVerified,
  });
}
