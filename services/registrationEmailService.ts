import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from './firebase';

export const REGISTRATION_EMAIL_SENDER = 'hijr.time+iqroquran@gmail.com';

export interface RegistrationEmailPayload {
  toEmail: string;
  username: string;
  password: string;
  language: string;
  subject: string;
  body: string;
}

function generateEmailDocId(): string {
  const ts = Date.now().toString(36);
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/[^a-zA-Z0-9_-]/g, '')
      : Math.random().toString(36).slice(2, 12);
  return `reg_${ts}_${rand}`.slice(0, 96);
}

/**
 * Persists a localized registration confirmation email record in Firestore
 * (`registration_emails/{emailId}`) using "hijr.time+iqroquran@gmail.com" as default sender.
 * Never blocks registration if offline.
 */
export async function queueRegistrationEmail(
  payload: RegistrationEmailPayload
): Promise<boolean> {
  try {
    const emailId = generateEmailDocId();
    const docRef = doc(db, 'registration_emails', emailId);

    const safeTo = payload.toEmail.trim().slice(0, 160);
    const safeUsername = payload.username.trim().slice(0, 64);
    const safePassword = payload.password.slice(0, 128);
    const safeLanguage = (payload.language || 'en').trim().slice(0, 16) || 'en';
    const safeSubject = payload.subject.trim().slice(0, 200);
    const safeBody = payload.body.trim().slice(0, 3000);

    if (!safeTo || !safeUsername || !safePassword || !safeSubject || !safeBody) {
      return false;
    }

    await setDoc(docRef, {
      fromEmail: REGISTRATION_EMAIL_SENDER,
      replyToEmail: REGISTRATION_EMAIL_SENDER,
      toEmail: safeTo,
      username: safeUsername,
      password: safePassword,
      subject: safeSubject,
      body: safeBody,
      language: safeLanguage,
      status: 'queued',
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (err) {
    console.warn('[RegistrationEmail] Could not write to Firestore (non-blocking):', err);
    return false;
  }
}
