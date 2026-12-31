import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Loader2,
  LogIn,
  Languages,
  Check,
  Search,
  ChevronDown,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  CheckCircle2,
  AlertCircle,
  X,
  Shield,
  FileText,
  UserPlus,
  KeyRound,
  Eye,
  EyeOff,
  ArrowLeft,
  Mail,
  User as UserIcon,
  Lock,
  MapPin,
  Globe,
  Phone,
  GraduationCap,
} from 'lucide-react';
import { useTranslation, languages, TranslationKeys } from '../contexts/LanguageContext';
import { usePiAuth } from '../contexts/PiAuthContext';
import { useFirebase } from '../contexts/FirebaseContext';
import { useUserAccount } from '../contexts/UserAccountContext';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { auth as firebaseAuth } from '../services/firebase';
import {
  AccountApiError,
  getInMemoryUserToken,
  syncUserProfileViaBackend,
} from '../services/accountAuthService';
import {
  queueRegistrationEmail,
  REGISTRATION_EMAIL_SENDER,
} from '../services/registrationEmailService';
import {
  COUNTRY_OPTIONS,
  createUserProfile,
  UserGender,
  validateWhatsappForRole,
} from '../services/userProfileService';
import { triggerHaptic } from '../utils/haptics';
import {
  detectNativeTtsEngine,
  isAutoSpeechEnabled,
  setAutoSpeechEnabled,
  startAutoSpeak,
  stopWebSpeech,
} from '../utils/webSpeech';
import { PrivacyPolicyContent, TermsOfServiceContent } from '../components/LegalPages';

const BISMILLAH_ARABIC = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const MIC_AUTO_STORAGE_KEY = 'iqro_auto_mic_permission_v1';

type MicPermissionState = 'prompt' | 'granted' | 'denied' | 'unsupported';
type AuthViewMode = 'login' | 'register' | 'reset';

interface LoginProps {
  onLogin: () => void;
}

const GoogleLogoSvg: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 48 48"
    className="w-5 h-5 shrink-0"
    aria-hidden="true"
  >
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
    <path fill="none" d="M0 0h48v48H0z" />
  </svg>
);

const FacebookLogoSvg: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    className="w-5 h-5 shrink-0 fill-current"
    aria-hidden="true"
  >
    <path d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24h11.495v-9.294H9.691V11.08h3.129V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.626h-3.12V24h6.116c.73 0 1.323-.593 1.323-1.325V1.325C24 .593 23.407 0 22.675 0z" />
  </svg>
);

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const navigate = useNavigate();
  const {
    t,
    currentLanguage,
    isRTL,
    changeLanguage,
    isLoading: isTranslating,
    translationError,
  } = useTranslation();
  const { signInAsGuest, clearAuthError } = usePiAuth();
  const {
    firebaseUser,
    signInWithGoogleWithResult,
    isSigningIn: isFirebaseGoogleSigningIn,
    signInWithFacebookWithResult,
    isFacebookSigningIn: isFirebaseFacebookSigningIn,
  } = useFirebase();
  const {
    loginWithUsername,
    registerAccount,
    syncFirebaseGoogleUser,
    resetPassword,
  } = useUserAccount();

  const [isLangOpen, setIsLangOpen] = useState(false);
  const [langFilter, setLangFilter] = useState('');
  const [pendingLang, setPendingLang] = useState<string | null>(null);
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);

  // Auth form view & state
  const [authMode, setAuthMode] = useState<AuthViewMode>('login');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authErrorKey, setAuthErrorKey] = useState<TranslationKeys | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [authSuccessKey, setAuthSuccessKey] = useState<TranslationKeys | null>(null);
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);

  const showAuthErrorMessage = (message: string) => {
    setAuthErrorKey(null);
    setAuthError(message);
  };
  const showAuthErrorKey = (key: TranslationKeys) => {
    setAuthError(null);
    setAuthErrorKey(key);
  };
  const clearAuthAlerts = () => {
    setAuthError(null);
    setAuthErrorKey(null);
    setAuthSuccess(null);
    setAuthSuccessKey(null);
  };
  const displayedAuthError = authErrorKey ? t(authErrorKey) : authError;
  const displayedAuthSuccess = authSuccessKey ? t(authSuccessKey) : authSuccess;

  // Username login fields
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Registration fields
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword1, setRegPassword1] = useState('');
  const [regPassword2, setRegPassword2] = useState('');
  const [showRegPasswords, setShowRegPasswords] = useState(false);
  const [regGender, setRegGender] = useState<UserGender>('');
  const [regCity, setRegCity] = useState('');
  const [regCountry, setRegCountry] = useState('Indonesia');
  const [regRole, setRegRole] = useState<'siswa' | 'guru_admin'>('siswa');
  const [regWhatsapp, setRegWhatsapp] = useState('');

  // Reset password fields
  const [resetUsername, setResetUsername] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [resetPassword1, setResetPassword1] = useState('');
  const [resetPassword2, setResetPassword2] = useState('');
  const [showResetPasswords, setShowResetPasswords] = useState(false);

  const [autoMicEnabled, setAutoMicEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(MIC_AUTO_STORAGE_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [micPermission, setMicPermission] = useState<MicPermissionState>('prompt');
  const [isRequestingMic, setIsRequestingMic] = useState(false);
  const [autoTtsEnabled, setAutoTtsEnabled] = useState<boolean>(() => isAutoSpeechEnabled());

  const langMenuRef = useRef<HTMLDivElement>(null);
  const currentYear = new Date().getFullYear();
  const activeEngine = useMemo(() => detectNativeTtsEngine(), []);

  useEffect(() => {
    const stopAuto = startAutoSpeak({
      text: BISMILLAH_ARABIC,
      isArabic: true,
      lang: 'ar-SA',
      rate: 0.88,
      forceEvenIfDisabled: true,
    });

    return () => {
      stopAuto();
      stopWebSpeech();
    };
  }, []);

  useEffect(() => {
    if (!firebaseUser) return;
    let isRedirectCompletion = false;
    try {
      isRedirectCompletion =
        sessionStorage.getItem('iqro_google_redirect_completed_v1') === '1';
      if (isRedirectCompletion) {
        sessionStorage.removeItem('iqro_google_redirect_completed_v1');
      }
    } catch {
      // Ignore storage errors
    }
    if (!isRedirectCompletion) return;

    let active = true;
    setIsSubmittingAuth(true);
    void syncFirebaseGoogleUser(firebaseUser)
      .then(() => {
        if (!active) return;
        triggerHaptic('success');
        stopWebSpeech();
        clearAuthError();
        onLogin();
        navigate('/');
      })
      .catch((err) => {
        if (!active) return;
        setAuthError(
          err instanceof AccountApiError
            ? mapAccountError(err)
            : t('authErrGoogleFailed' as TranslationKeys)
        );
      })
      .finally(() => {
        if (active) setIsSubmittingAuth(false);
      });

    return () => {
      active = false;
    };
  }, [firebaseUser]);

  useEffect(() => {
    if (!legalModal) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLegalModal(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [legalModal]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicPermission('unsupported');
      return;
    }

    let permStatus: PermissionStatus | null = null;
    const handlePermChange = () => {
      if (!permStatus) return;
      if (
        permStatus.state === 'granted' ||
        permStatus.state === 'denied' ||
        permStatus.state === 'prompt'
      ) {
        setMicPermission(permStatus.state);
      }
    };

    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'microphone' as PermissionName })
        .then((status) => {
          permStatus = status;
          handlePermChange();
          status.addEventListener?.('change', handlePermChange);
        })
        .catch(() => {
          // Some mobile browsers (iOS Safari) do not support permissions.query('microphone')
        });
    }

    return () => {
      permStatus?.removeEventListener?.('change', handlePermChange);
    };
  }, []);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
    };
    if (isLangOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isLangOpen]);

  const filteredLanguages = languages.filter(
    (lang) =>
      lang.name.toLowerCase().includes(langFilter.toLowerCase()) ||
      lang.code.toLowerCase().includes(langFilter.toLowerCase())
  );

  const handleSelectLanguage = async (langCode: string) => {
    if (isTranslating) return;
    triggerHaptic('tap');
    setPendingLang(langCode);
    await changeLanguage(langCode);
    setPendingLang(null);
    setIsLangOpen(false);
    triggerHaptic('success');
  };

  const requestMicrophonePermission = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicPermission('unsupported');
      return;
    }
    setIsRequestingMic(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      setMicPermission('granted');
      triggerHaptic('success');
    } catch (err: any) {
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setMicPermission('denied');
      }
    } finally {
      setIsRequestingMic(false);
    }
  };

  const handleToggleMicAuto = async () => {
    triggerHaptic('tap');
    const next = !autoMicEnabled;
    setAutoMicEnabled(next);
    try {
      localStorage.setItem(MIC_AUTO_STORAGE_KEY, next ? 'true' : 'false');
    } catch {
      // Ignore storage errors
    }
    if (next && micPermission !== 'granted') {
      await requestMicrophonePermission();
    }
  };

  const handleToggleTtsAuto = () => {
    triggerHaptic('tap');
    const next = !autoTtsEnabled;
    setAutoTtsEnabled(next);
    setAutoSpeechEnabled(next);
    if (!next) {
      stopWebSpeech();
    }
  };

  const mapAccountError = (err: unknown): string => {
    if (err instanceof AccountApiError) {
      switch (err.code) {
        case 'USERNAME_TAKEN':
          return t('authErrUsernameTaken' as TranslationKeys);
        case 'EMAIL_TAKEN':
          return t('authErrEmailTaken' as TranslationKeys);
        case 'PASSWORD_MISMATCH':
          return t('authErrPasswordMismatch' as TranslationKeys);
        case 'PASSWORD_WEAK':
          return t('authErrPasswordWeak' as TranslationKeys);
        case 'INVALID_USERNAME':
          return t('authErrInvalidUsername' as TranslationKeys);
        case 'INVALID_EMAIL':
          return t('authErrInvalidEmail' as TranslationKeys);
        case 'INVALID_CREDENTIALS':
        case 'MISSING_CREDENTIALS':
          return t('authErrInvalidCredentials' as TranslationKeys);
        case 'USER_OR_EMAIL_NOT_FOUND':
          return t('authErrUserOrEmailNotFound' as TranslationKeys);
        case 'TOO_MANY_ATTEMPTS':
          return t('authErrTooManyAttempts' as TranslationKeys);
        default:
          return err.message;
      }
    }
    return err instanceof Error ? err.message : t('authErrInvalidCredentials' as TranslationKeys);
  };

  const evaluatePasswordChecks = (pw1: string, pw2: string) => ({
    minLength: pw1.length >= 8,
    hasUpper: /[A-Z]/.test(pw1),
    hasDigit: /[0-9]/.test(pw1),
    hasSymbol: /[^A-Za-z0-9]/.test(pw1),
    matches: pw1.length > 0 && pw1 === pw2,
  });

  const regChecks = useMemo(
    () => evaluatePasswordChecks(regPassword1, regPassword2),
    [regPassword1, regPassword2]
  );

  const resetChecks = useMemo(
    () => evaluatePasswordChecks(resetPassword1, resetPassword2),
    [resetPassword1, resetPassword2]
  );

  const switchAuthMode = (mode: AuthViewMode) => {
    triggerHaptic('tap');
    clearAuthAlerts();
    setAuthMode(mode);
  };

  const completeSignIn = () => {
    stopWebSpeech();
    clearAuthError();
    onLogin();
    navigate('/');
  };

  const handleGuestSignIn = () => {
    triggerHaptic('tap');
    signInAsGuest();
    completeSignIn();
  };

  const handleGoogleSignIn = async () => {
    triggerHaptic('tap');
    setAuthError(null);
    setAuthSuccess(null);
    setIsSubmittingAuth(true);
    try {
      const result = await signInWithGoogleWithResult();
      if (!result.user) {
        if (
          result.errorCode !== 'auth/popup-closed-by-user' &&
          result.errorCode !== 'auth/cancelled-popup-request' &&
          result.errorCode !== 'auth/redirect-initiated'
        ) {
          setAuthError(result.errorMessage || t('authErrGoogleFailed' as TranslationKeys));
        }
        return;
      }

      try {
        if (!localStorage.getItem('user_name_for_certificate')) {
          const fallbackName =
            result.user.displayName?.trim() ||
            result.user.email?.split('@')[0]?.trim() ||
            '';
          if (fallbackName) {
            localStorage.setItem('user_name_for_certificate', fallbackName.slice(0, 120));
          }
        }
      } catch {
        // Ignore storage errors
      }

      await syncFirebaseGoogleUser(result.user);
      triggerHaptic('success');
      completeSignIn();
    } catch (err) {
      setAuthError(
        err instanceof AccountApiError
          ? mapAccountError(err)
          : t('authErrGoogleFailed' as TranslationKeys)
      );
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleFacebookSignIn = async () => {
    if (isSubmittingAuth || isFirebaseGoogleSigningIn || isFirebaseFacebookSigningIn) {
      return;
    }
    triggerHaptic('tap');
    setAuthError(null);
    setAuthSuccess(null);
    setIsSubmittingAuth(true);
    try {
      const result = await signInWithFacebookWithResult(currentLanguage);
      if (!result.user) {
        if (
          result.errorCode !== 'auth/popup-closed-by-user' &&
          result.errorCode !== 'auth/cancelled-popup-request'
        ) {
          setAuthError(
            result.errorMessage ||
              (currentLanguage === 'id'
                ? 'Login dengan Facebook gagal. Silakan coba lagi.'
                : 'Facebook sign-in failed. Please try again.')
          );
        }
        return;
      }

      try {
        if (!localStorage.getItem('user_name_for_certificate')) {
          const fallbackName =
            result.user.displayName?.trim() ||
            result.user.email?.split('@')[0]?.trim() ||
            '';
          if (fallbackName) {
            localStorage.setItem('user_name_for_certificate', fallbackName.slice(0, 120));
          }
        }
      } catch {
        // Ignore storage errors
      }

      if (result.user.email) {
        await syncFirebaseGoogleUser(result.user).catch(() => undefined);
      }
      triggerHaptic('success');
      completeSignIn();
    } catch (err) {
      setAuthError(
        err instanceof AccountApiError
          ? mapAccountError(err)
          : currentLanguage === 'id'
          ? 'Login dengan Facebook gagal. Silakan coba lagi.'
          : 'Facebook sign-in failed. Please try again.'
      );
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleUsernameLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic('tap');
    clearAuthAlerts();

    if (!loginUsername.trim() || !loginPassword) {
      showAuthErrorKey('authErrInvalidCredentials' as TranslationKeys);
      return;
    }

    setIsSubmittingAuth(true);
    try {
      await loginWithUsername(loginUsername.trim(), loginPassword);
      triggerHaptic('success');
      completeSignIn();
    } catch (err) {
      showAuthErrorMessage(mapAccountError(err));
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic('tap');
    clearAuthAlerts();

    const trimmedUser = regUsername.trim();
    const trimmedEmail = regEmail.trim();
    const trimmedCity = regCity.trim();
    const trimmedCountry = regCountry.trim() || 'Indonesia';
    const trimmedWhatsapp = regWhatsapp.trim();

    if (!/^[a-zA-Z0-9._-]{3,32}$/.test(trimmedUser)) {
      showAuthErrorKey('authErrInvalidUsername' as TranslationKeys);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      showAuthErrorKey('authErrInvalidEmail' as TranslationKeys);
      return;
    }
    if (!regGender) {
      showAuthErrorKey('regGenderRequiredError' as TranslationKeys);
      return;
    }
    if (!trimmedCity) {
      showAuthErrorKey('regCityRequiredError' as TranslationKeys);
      return;
    }
    if (!validateWhatsappForRole(regRole, trimmedWhatsapp)) {
      showAuthErrorKey('regWhatsappRequiredError' as TranslationKeys);
      return;
    }
    if (regPassword1 !== regPassword2) {
      showAuthErrorKey('authErrPasswordMismatch' as TranslationKeys);
      return;
    }
    if (!regChecks.minLength || !regChecks.hasUpper || !regChecks.hasDigit || !regChecks.hasSymbol) {
      showAuthErrorKey('authErrPasswordWeak' as TranslationKeys);
      return;
    }

    setIsSubmittingAuth(true);
    try {
      await registerAccount({
        username: trimmedUser,
        email: trimmedEmail,
        password1: regPassword1,
        password2: regPassword2,
      });

      let firebaseIdToken: string | null = null;
      let profileSaved = false;
      let profileSaveFailed = false;
      try {
        const userCredential = await createUserWithEmailAndPassword(
          firebaseAuth,
          trimmedEmail,
          regPassword1
        );
        firebaseIdToken = await userCredential.user.getIdToken().catch(() => null);
        // Save full biodata profile to Cloud Firestore /users/{uid} (ZERO plaintext password!)
        try {
          await createUserProfile({
            uid: userCredential.user.uid,
            username: trimmedUser,
            email: trimmedEmail,
            displayName: trimmedUser,
            photoURL: userCredential.user.photoURL || '',
            gender: regGender,
            city: trimmedCity,
            country: trimmedCountry,
            whatsapp: trimmedWhatsapp,
            role: regRole,
          });
          profileSaved = true;
        } catch (profileErr) {
          console.warn('[Register] Direct Firestore profile save failed, trying verified backend fallback:', profileErr);
        }

        try {
          await sendEmailVerification(userCredential.user, {
            url: 'https://www.iqroquran.online/',
          });
        } catch (verifyErr) {
          console.warn('[Register] sendEmailVerification skipped (non-blocking):', verifyErr);
        }
        // Keep session clean until the user verifies their email address
        await firebaseSignOut(firebaseAuth).catch(() => undefined);
      } catch (fbErr) {
        console.warn('[Register] Firebase Auth email user sync skipped (non-blocking):', fbErr);
      }

      // Guaranteed server-side biodata persistence fallback (uses Admin SDK, ZERO plaintext password)
      if (!profileSaved) {
        try {
          await syncUserProfileViaBackend(
            {
              username: trimmedUser,
              displayName: trimmedUser,
              gender: regGender,
              city: trimmedCity,
              country: trimmedCountry,
              whatsapp: trimmedWhatsapp,
              role: regRole,
              firebaseIdToken,
            },
            getInMemoryUserToken() || firebaseIdToken
          );
          profileSaved = true;
        } catch (backendProfileErr) {
          profileSaveFailed = true;
          console.warn('[Register] Backend profile sync fallback failed:', backendProfileErr);
        }
      }

      const emailSubject = t('regEmailSubject' as TranslationKeys);
      const emailBody = t('regEmailBody' as TranslationKeys)
        .replace(/\{\{username\}\}/g, trimmedUser)
        .replace(/\{\{email\}\}/g, trimmedEmail)
        .replace(/\{\{sender\}\}/g, REGISTRATION_EMAIL_SENDER);

      await queueRegistrationEmail({
        toEmail: trimmedEmail,
        username: trimmedUser,
        language: currentLanguage,
        subject: emailSubject,
        body: emailBody,
      });

      const welcomeRoleLabel =
        regRole === 'guru_admin'
          ? currentLanguage === 'id'
            ? 'Guru / Ustadz (Menunggu Validasi)'
            : 'Teacher / Ustadz (Pending Validation)'
          : currentLanguage === 'id'
          ? 'Siswa / Santri'
          : 'Student';

      try {
        const bearerToken = getInMemoryUserToken() || firebaseIdToken;
        await fetch('/api/send-welcome-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(bearerToken ? { Authorization: `Bearer ${bearerToken}` } : {}),
          },
          body: JSON.stringify({
            username: trimmedUser,
            email: trimmedEmail,
            role: welcomeRoleLabel,
            language: currentLanguage,
            locale: currentLanguage,
          }),
        });
      } catch (mailErr) {
        console.warn('[Register] Welcome email request failed (non-blocking):', mailErr);
      }

      triggerHaptic('success');
      const wasTeacher = regRole === 'guru_admin';
      setLoginUsername(trimmedUser);
      setLoginPassword('');
      setRegUsername('');
      setRegEmail('');
      setRegPassword1('');
      setRegPassword2('');
      setRegGender('');
      setRegCity('');
      setRegCountry('Indonesia');
      setRegRole('siswa');
      setRegWhatsapp('');
      setAuthMode('login');
      setAuthError(null);
      setAuthErrorKey(null);
      setAuthSuccess(null);
      setAuthSuccessKey(
        profileSaveFailed
          ? ('regProfileSaveError' as TranslationKeys)
          : wasTeacher
          ? ('regTeacherPendingSuccess' as TranslationKeys)
          : ('authRegisterVerifyEmailSuccess' as TranslationKeys)
      );
    } catch (err) {
      showAuthErrorMessage(mapAccountError(err));
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic('tap');
    setAuthError(null);
    setAuthSuccess(null);

    const trimmedUser = resetUsername.trim();
    const trimmedEmail = resetEmail.trim();

    if (!trimmedUser || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setAuthError(t('authErrUserOrEmailNotFound' as TranslationKeys));
      return;
    }
    if (resetPassword1 !== resetPassword2) {
      setAuthError(t('authErrPasswordMismatch' as TranslationKeys));
      return;
    }
    if (
      !resetChecks.minLength ||
      !resetChecks.hasUpper ||
      !resetChecks.hasDigit ||
      !resetChecks.hasSymbol
    ) {
      setAuthError(t('authErrPasswordWeak' as TranslationKeys));
      return;
    }

    setIsSubmittingAuth(true);
    try {
      await resetPassword({
        username: trimmedUser,
        email: trimmedEmail,
        password1: resetPassword1,
        password2: resetPassword2,
      });
      triggerHaptic('success');
      setLoginUsername(trimmedUser);
      setLoginPassword('');
      setResetPassword1('');
      setResetPassword2('');
      setAuthMode('login');
      setAuthSuccess(t('authResetSuccessMsg' as TranslationKeys));
    } catch (err) {
      setAuthError(mapAccountError(err));
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const renderPasswordStrengthChecklist = (
    checks: ReturnType<typeof evaluatePasswordChecks>
  ) => {
    const items = [
      { ok: checks.minLength, label: t('authRuleMinLength' as TranslationKeys) },
      { ok: checks.hasUpper, label: t('authRuleUppercase' as TranslationKeys) },
      { ok: checks.hasDigit, label: t('authRuleNumber' as TranslationKeys) },
      { ok: checks.hasSymbol, label: t('authRuleSymbol' as TranslationKeys) },
      { ok: checks.matches, label: t('authRuleMatch' as TranslationKeys) },
    ];
    return (
      <ul className="space-y-1 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-700/70 p-2.5 text-[11px] text-start">
        {items.map((item) => (
          <li
            key={item.label}
            className={`flex items-center gap-1.5 ${
              item.ok
                ? 'text-emerald-700 dark:text-emerald-300 font-semibold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <CheckCircle2
              className={`w-3.5 h-3.5 shrink-0 ${
                item.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
              }`}
            />
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative flex flex-col items-center justify-between min-h-[calc(100vh-8rem)] bg-soft-white dark:bg-dark-blue px-2 sm:px-6 py-4"
    >
      {/* Top-Right Translate Language Dropdown */}
      <div className="w-full max-w-md flex justify-end mb-2">
      <div ref={langMenuRef} className="relative z-30">
        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            setIsLangOpen((prev) => !prev);
          }}
          aria-expanded={isLangOpen}
          aria-haspopup="listbox"
          aria-label={t('selectTranslationLanguage')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-dark-blue-card border border-gray-200 dark:border-gray-700 shadow-sm hover:bg-gray-50 dark:hover:bg-slate-800 text-emerald-dark dark:text-emerald-light text-xs font-semibold transition min-h-[40px]"
        >
          {isTranslating ? (
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          ) : (
            <Languages className="w-4 h-4 shrink-0" />
          )}
          <span className="uppercase tracking-wide">{currentLanguage}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${isLangOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {isLangOpen && (
          <div className="absolute right-0 mt-2 w-[min(18rem,calc(100vw-2rem))] bg-white dark:bg-dark-blue-card rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 p-3 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-gray-600 dark:text-gray-300 px-1">
              <span className="flex items-center gap-1.5">
                <Languages className="w-3.5 h-3.5 text-emerald-dark dark:text-emerald-light" />
                {t('language')}
              </span>
              <span className="text-[11px] font-bold text-emerald-dark dark:text-emerald-light truncate max-w-[130px]">
                {languages.find((l) => l.code === currentLanguage)?.name || currentLanguage}
              </span>
            </div>

            <div className="relative">
              <Search
                size={14}
                className={`absolute ${isRTL ? 'right-2.5' : 'left-2.5'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
              />
              <input
                type="text"
                value={langFilter}
                onChange={(e) => setLangFilter(e.target.value)}
                placeholder={t('searchLanguage')}
                aria-label={t('searchLanguage')}
                className={`w-full ${isRTL ? 'pr-8 pl-3' : 'pl-8 pr-3'} py-1.5 bg-gray-100 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 rounded-lg text-xs text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-dark`}
              />
            </div>

            <div
              role="listbox"
              aria-label={t('language')}
              className="max-h-56 overflow-y-auto space-y-1 pe-1"
            >
              {filteredLanguages.map((lang) => {
                const isSelected = currentLanguage === lang.code;
                const isTranslatingThis = isTranslating && pendingLang === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={isTranslating}
                    onClick={() => void handleSelectLanguage(lang.code)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-start transition ${
                      isSelected
                        ? 'bg-emerald-dark text-white shadow-sm'
                        : 'bg-gray-100/80 dark:bg-dark-blue text-gray-700 dark:text-gray-200 hover:bg-emerald-50 dark:hover:bg-slate-700'
                    } disabled:opacity-60`}
                  >
                    <span className="truncate">{lang.name}</span>
                    {isTranslatingThis ? (
                      <Loader2 size={14} className="animate-spin shrink-0" />
                    ) : isSelected ? (
                      <Check size={14} className="shrink-0" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {isTranslating && (
              <p className="text-[11px] text-emerald-dark dark:text-emerald-light animate-pulse px-1">
                {t('translating')}...
              </p>
            )}
            {translationError && !isTranslating && (
              <p className="text-[11px] text-red-600 dark:text-red-400 px-1">
                {translationError}
              </p>
            )}
          </div>
        )}
      </div>
      </div>

      {/* Main Login Card */}
      <div className="w-full max-w-md text-center my-auto py-4">
        <div className="flex flex-col items-center justify-center mb-3">
          <p
            dir="rtl"
            className="font-arabic text-2xl sm:text-3xl text-emerald-dark dark:text-emerald-light leading-relaxed"
          >
            {BISMILLAH_ARABIC}
          </p>
        </div>

        <div className="flex flex-col items-center justify-center gap-2 mb-5">
          <div className="flex items-center justify-center gap-3">
            <img
              src="/assets/aistudio/IQRO_Quran_logo_1848fd23.jpg"
              alt="IQRO Quran Logo"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover shadow-md border-2 border-emerald-dark/20 dark:border-emerald-light/30 shrink-0"
            />
            <h1 className="text-3xl sm:text-4xl font-bold text-emerald-dark dark:text-emerald-light">
              IQRO Quran
            </h1>
          </div>
          <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-300 leading-snug max-w-xs px-2">
            {t('appSlogan')}
          </p>
        </div>

        <div className="bg-white dark:bg-dark-blue-card p-5 sm:p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700/60 space-y-4">
          {/* Translate Hint positioned cleanly above Login / Register tabs */}
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            {t('loginTranslateHint')}
          </p>

          {/* Mode Tabs (Login / Register) */}
          {authMode !== 'reset' && (
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/70">
              <button
                type="button"
                onClick={() => switchAuthMode('login')}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition min-h-[38px] ${
                  authMode === 'login'
                    ? 'bg-emerald-dark text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800'
                }`}
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span>{t('authTabLogin' as TranslationKeys)}</span>
              </button>
              <button
                type="button"
                onClick={() => switchAuthMode('register')}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition min-h-[38px] ${
                  authMode === 'register'
                    ? 'bg-emerald-dark text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5 shrink-0" />
                <span>{t('authTabRegister' as TranslationKeys)}</span>
              </button>
            </div>
          )}

          {/* Feedback Banners */}
          {displayedAuthError && (
            <div
              role="alert"
              className="flex items-start gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-900/25 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs text-start"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-snug">{displayedAuthError}</span>
            </div>
          )}

          {displayedAuthSuccess && (
            <div
              role="status"
              className="flex items-start gap-2 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/25 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs text-start"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-snug">{displayedAuthSuccess}</span>
            </div>
          )}

          {/* VIEW 1: LOGIN (Guest + Google Alternative + Username/Password + Forgot Password) */}
          {authMode === 'login' && (
            <div className="space-y-4">
              <div className="space-y-2.5">
                {/* Continue as Guest (Top Button) */}
                <button
                  type="button"
                  onClick={handleGuestSignIn}
                  disabled={isSubmittingAuth || isFirebaseGoogleSigningIn || isFirebaseFacebookSigningIn}
                  className="w-full flex items-center justify-center gap-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold py-2.5 px-4 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 text-xs sm:text-sm shadow-sm transition min-h-[44px] disabled:opacity-60"
                >
                  <UserIcon className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-300" />
                  <span>{t('authGuestContinueBtn' as TranslationKeys)}</span>
                </button>

                {/* Login with Google / Gmail (Firebase Auth) */}
                <button
                  type="button"
                  onClick={() => void handleGoogleSignIn()}
                  disabled={isSubmittingAuth || isFirebaseGoogleSigningIn || isFirebaseFacebookSigningIn}
                  className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 font-semibold text-sm shadow-sm transition min-h-[46px] disabled:opacity-60"
                >
                  {isFirebaseGoogleSigningIn || (isSubmittingAuth && !isFirebaseFacebookSigningIn) ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <GoogleLogoSvg />
                  )}
                  <span>
                    {isFirebaseGoogleSigningIn
                      ? t('authGoogleSigningIn' as TranslationKeys)
                      : t('authGoogleLoginBtn' as TranslationKeys)}
                  </span>
                </button>

                {/* Login with Facebook (Firebase Auth) */}
                <button
                  type="button"
                  onClick={() => void handleFacebookSignIn()}
                  disabled={isSubmittingAuth || isFirebaseGoogleSigningIn || isFirebaseFacebookSigningIn}
                  aria-busy={isFirebaseFacebookSigningIn}
                  className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] active:bg-[#1565D8] text-white font-semibold text-sm shadow-sm transition min-h-[46px] disabled:opacity-60"
                >
                  {isFirebaseFacebookSigningIn ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <FacebookLogoSvg />
                  )}
                  <span>
                    {isFirebaseFacebookSigningIn
                      ? currentLanguage === 'id'
                        ? 'Menghubungkan Facebook...'
                        : 'Signing in with Facebook...'
                      : currentLanguage === 'id'
                      ? 'Lanjutkan dengan Facebook'
                      : 'Sign in with Facebook'}
                  </span>
                </button>
              </div>

              <div className="relative flex items-center justify-center">
                <div className="border-t border-slate-200 dark:border-slate-700 w-full" />
                <span className="px-3 bg-white dark:bg-dark-blue-card text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {t('authDividerOr' as TranslationKeys)}
                </span>
                <div className="border-t border-slate-200 dark:border-slate-700 w-full" />
              </div>

              {/* Username + Password Form */}
              <form onSubmit={handleUsernameLoginSubmit} className="space-y-3 text-start">
                <div>
                  <label
                    htmlFor="login-username"
                    className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1"
                  >
                    {t('authUsernameLabel' as TranslationKeys)}
                  </label>
                  <div className="relative">
                    <UserIcon
                      size={15}
                      className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
                    />
                    <input
                      id="login-username"
                      type="text"
                      autoComplete="username"
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      placeholder={t('authUsernamePlaceholder' as TranslationKeys)}
                      className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl bg-gray-50 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark`}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {currentLanguage === 'id'
                      ? 'Masukkan username (dengan atau tanpa @) atau email terdaftar.'
                      : 'Enter your username (with or without @) or registered email.'}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1"
                  >
                    {t('authPasswordLabel' as TranslationKeys)}
                  </label>
                  <div className="relative">
                    <Lock
                      size={15}
                      className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
                    />
                    <input
                      id="login-password"
                      type={showLoginPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`w-full ${isRTL ? 'pr-9 pl-10' : 'pl-9 pr-10'} py-2.5 rounded-xl bg-gray-50 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      aria-label={t('authPasswordLabel' as TranslationKeys)}
                      className={`absolute ${isRTL ? 'left-2.5' : 'right-2.5'} top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200`}
                    >
                      {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingAuth}
                  className="w-full flex items-center justify-center gap-2 bg-emerald-dark text-white font-semibold py-3 px-4 rounded-xl hover:bg-opacity-90 shadow-md transition min-h-[46px] disabled:opacity-60"
                >
                  {isSubmittingAuth ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <LogIn className="w-4 h-4 shrink-0" />
                  )}
                  <span>{t('authLoginSubmitBtn' as TranslationKeys)}</span>
                </button>
              </form>

              {/* Lupa Password + Register Link directly below username login form */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setResetUsername(loginUsername);
                    switchAuthMode('reset');
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400 hover:underline focus:outline-none"
                >
                  <KeyRound className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('authForgotPasswordLink' as TranslationKeys)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchAuthMode('register')}
                  className="inline-flex items-center gap-1 font-semibold text-emerald-dark dark:text-emerald-light hover:underline focus:outline-none"
                >
                  <UserPlus className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('authNoAccountPrompt' as TranslationKeys)}</span>
                </button>
              </div>
            </div>
          )}

          {/* VIEW 2: REGISTER NEW ACCOUNT */}
          {authMode === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3 text-start">
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-gray-900 dark:text-white">
                  {t('authRegisterTitle' as TranslationKeys)}
                </h2>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-snug">
                  {t('authRegisterSubtitle' as TranslationKeys)}
                </p>
              </div>

              <div>
                <label
                  htmlFor="reg-username"
                  className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1"
                >
                  {t('authUsernameLabel' as TranslationKeys)}
                </label>
                <div className="relative">
                  <UserIcon
                    size={15}
                    className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
                  />
                  <input
                    id="reg-username"
                    type="text"
                    required
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder={t('authUsernamePlaceholder' as TranslationKeys)}
                    className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl bg-gray-50 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1"
                >
                  {t('authEmailLabel' as TranslationKeys)}
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
                  />
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder={t('authEmailPlaceholder' as TranslationKeys)}
                    className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl bg-gray-50 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark`}
                  />
                </div>
              </div>

              {/* Role selector: Siswa / Santri vs Guru / Ustadz */}
              <div>
                <span className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1">
                  {t('regRoleLabel' as TranslationKeys)} *
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRegRole('siswa')}
                    className={`p-2.5 rounded-xl border text-start transition ${
                      regRole === 'siswa'
                        ? 'border-emerald-dark bg-emerald-50 dark:bg-emerald-900/30 text-emerald-900 dark:text-emerald-100 ring-1 ring-emerald-dark'
                        : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-dark-blue text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      <UserIcon size={14} className="shrink-0" />
                      <span className="truncate">{t('regRoleStudent' as TranslationKeys)}</span>
                    </div>
                    <p className="text-[10px] opacity-75 mt-0.5 leading-snug">
                      {t('regRoleStudentDesc' as TranslationKeys)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegRole('guru_admin')}
                    className={`p-2.5 rounded-xl border text-start transition ${
                      regRole === 'guru_admin'
                        ? 'border-emerald-dark bg-emerald-50 dark:bg-emerald-900/30 text-emerald-900 dark:text-emerald-100 ring-1 ring-emerald-dark'
                        : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-dark-blue text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      <GraduationCap size={14} className="shrink-0" />
                      <span className="truncate">{t('regRoleTeacher' as TranslationKeys)}</span>
                    </div>
                    <p className="text-[10px] opacity-75 mt-0.5 leading-snug">
                      {t('regRoleTeacherDesc' as TranslationKeys)}
                    </p>
                  </button>
                </div>
              </div>

              {/* Gender selector */}
              <div>
                <span className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1">
                  {t('regGenderLabel' as TranslationKeys)} *
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(['Laki-laki', 'Perempuan'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setRegGender(g)}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold transition ${
                        regGender === g
                          ? 'border-emerald-dark bg-emerald-dark text-white'
                          : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-dark-blue text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {g === 'Laki-laki'
                        ? t('regGenderMale' as TranslationKeys)
                        : t('regGenderFemale' as TranslationKeys)}
                    </button>
                  ))}
                </div>
              </div>

              {/* City & Country */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="reg-city"
                    className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1"
                  >
                    {t('regCityLabel' as TranslationKeys)} *
                  </label>
                  <div className="relative">
                    <MapPin
                      size={15}
                      className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
                    />
                    <input
                      id="reg-city"
                      type="text"
                      required
                      maxLength={100}
                      value={regCity}
                      onChange={(e) => setRegCity(e.target.value)}
                      placeholder={t('regCityPlaceholder' as TranslationKeys)}
                      className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl bg-gray-50 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark`}
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="reg-country"
                    className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1"
                  >
                    {t('regCountryLabel' as TranslationKeys)} *
                  </label>
                  <div className="relative">
                    <Globe
                      size={15}
                      className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
                    />
                    <select
                      id="reg-country"
                      required
                      value={regCountry}
                      onChange={(e) => setRegCountry(e.target.value)}
                      className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl bg-gray-50 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark`}
                    >
                      {COUNTRY_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* WhatsApp (Optional for Siswa, REQUIRED for Guru / Ustadz) */}
              <div>
                <label
                  htmlFor="reg-whatsapp"
                  className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1"
                >
                  {t('regWhatsappLabel' as TranslationKeys)}{' '}
                  <span
                    className={`font-normal ${
                      regRole === 'guru_admin'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-gray-400'
                    }`}
                  >
                    {regRole === 'guru_admin'
                      ? t('regWhatsappRequired' as TranslationKeys)
                      : t('regWhatsappOptional' as TranslationKeys)}
                  </span>
                </label>
                <div className="relative">
                  <Phone
                    size={15}
                    className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
                  />
                  <input
                    id="reg-whatsapp"
                    type="tel"
                    required={regRole === 'guru_admin'}
                    maxLength={32}
                    value={regWhatsapp}
                    onChange={(e) => setRegWhatsapp(e.target.value)}
                    placeholder={t('regWhatsappPlaceholder' as TranslationKeys)}
                    className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl bg-gray-50 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-password1"
                  className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1"
                >
                  {t('authPassword1Label' as TranslationKeys)}
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
                  />
                  <input
                    id="reg-password1"
                    type={showRegPasswords ? 'text' : 'password'}
                    required
                    value={regPassword1}
                    onChange={(e) => setRegPassword1(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full ${isRTL ? 'pr-9 pl-10' : 'pl-9 pr-10'} py-2.5 rounded-xl bg-gray-50 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPasswords((prev) => !prev)}
                    aria-label={t('authPassword1Label' as TranslationKeys)}
                    className={`absolute ${isRTL ? 'left-2.5' : 'right-2.5'} top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200`}
                  >
                    {showRegPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-password2"
                  className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1"
                >
                  {t('authPassword2Label' as TranslationKeys)}
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
                  />
                  <input
                    id="reg-password2"
                    type={showRegPasswords ? 'text' : 'password'}
                    required
                    value={regPassword2}
                    onChange={(e) => setRegPassword2(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl bg-gray-50 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark`}
                  />
                </div>
              </div>

              {renderPasswordStrengthChecklist(regChecks)}

              <button
                type="submit"
                disabled={isSubmittingAuth}
                className="w-full flex items-center justify-center gap-2 bg-emerald-dark text-white font-semibold py-3 px-4 rounded-xl hover:bg-opacity-90 shadow-md transition min-h-[46px] disabled:opacity-60"
              >
                {isSubmittingAuth ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                ) : (
                  <UserPlus className="w-4 h-4 shrink-0" />
                )}
                <span>{t('authRegisterSubmitBtn' as TranslationKeys)}</span>
              </button>

              <button
                type="button"
                onClick={() => switchAuthMode('login')}
                className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-dark dark:hover:text-emerald-light py-1.5"
              >
                <ArrowLeft className={`w-3.5 h-3.5 ${isRTL ? 'rotate-180' : ''}`} />
                <span>{t('authBackToLoginBtn' as TranslationKeys)}</span>
              </button>
            </form>
          )}

          {/* VIEW 3: FORGOT PASSWORD / RESET PASSWORD */}
          {authMode === 'reset' && (
            <form onSubmit={handleResetPasswordSubmit} className="space-y-3 text-start">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>{t('authResetTitle' as TranslationKeys)}</span>
                </h2>
                <button
                  type="button"
                  onClick={() => switchAuthMode('login')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-dark dark:text-emerald-light hover:underline"
                >
                  <ArrowLeft className={`w-3.5 h-3.5 ${isRTL ? 'rotate-180' : ''}`} />
                  <span>{t('authBackToLoginBtn' as TranslationKeys)}</span>
                </button>
              </div>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-snug">
                {t('authResetSubtitle' as TranslationKeys)}
              </p>

              <div>
                <label
                  htmlFor="reset-username"
                  className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1"
                >
                  {t('authUsernameLabel' as TranslationKeys)}
                </label>
                <div className="relative">
                  <UserIcon
                    size={15}
                    className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
                  />
                  <input
                    id="reset-username"
                    type="text"
                    required
                    value={resetUsername}
                    onChange={(e) => setResetUsername(e.target.value)}
                    placeholder={t('authUsernamePlaceholder' as TranslationKeys)}
                    className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl bg-gray-50 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reset-email"
                  className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1"
                >
                  {t('authEmailLabel' as TranslationKeys)}
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
                  />
                  <input
                    id="reset-email"
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder={t('authEmailPlaceholder' as TranslationKeys)}
                    className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl bg-gray-50 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reset-password1"
                  className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1"
                >
                  {t('authNewPassword1Label' as TranslationKeys)}
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
                  />
                  <input
                    id="reset-password1"
                    type={showResetPasswords ? 'text' : 'password'}
                    required
                    value={resetPassword1}
                    onChange={(e) => setResetPassword1(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full ${isRTL ? 'pr-9 pl-10' : 'pl-9 pr-10'} py-2.5 rounded-xl bg-gray-50 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPasswords((prev) => !prev)}
                    aria-label={t('authNewPassword1Label' as TranslationKeys)}
                    className={`absolute ${isRTL ? 'left-2.5' : 'right-2.5'} top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200`}
                  >
                    {showResetPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reset-password2"
                  className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1"
                >
                  {t('authNewPassword2Label' as TranslationKeys)}
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
                  />
                  <input
                    id="reset-password2"
                    type={showResetPasswords ? 'text' : 'password'}
                    required
                    value={resetPassword2}
                    onChange={(e) => setResetPassword2(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl bg-gray-50 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark`}
                  />
                </div>
              </div>

              {renderPasswordStrengthChecklist(resetChecks)}

              <button
                type="submit"
                disabled={isSubmittingAuth}
                className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 px-4 rounded-xl shadow-md transition min-h-[46px] disabled:opacity-60"
              >
                {isSubmittingAuth ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                ) : (
                  <KeyRound className="w-4 h-4 shrink-0" />
                )}
                <span>{t('authResetSubmitBtn' as TranslationKeys)}</span>
              </button>
            </form>
          )}
        </div>

        <p className="mt-5 text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
          {t('loginAgreementPrefix')}{' '}
          <button
            type="button"
            onClick={() => {
              triggerHaptic('tap');
              setLegalModal('terms');
            }}
            className="text-emerald-dark dark:text-emerald-light font-semibold underline hover:opacity-80 focus:outline-none"
          >
            {t('termsOfService')}
          </button>{' '}
          {t('loginAgreementAnd')}{' '}
          <button
            type="button"
            onClick={() => {
              triggerHaptic('tap');
              setLegalModal('privacy');
            }}
            className="text-emerald-dark dark:text-emerald-light font-semibold underline hover:opacity-80 focus:outline-none"
          >
            {t('privacyPolicy')}
          </button>
          {t('loginAgreementSuffix') && ` ${t('loginAgreementSuffix')}`}
        </p>

        {/* Device Permissions (Microphone Auto & TTS Auto) */}
        <div className="mt-4 space-y-2.5 text-start">
          {/* 1. Microphone Permission (Auto Option) */}
          <div className="bg-white dark:bg-dark-blue-card border border-gray-200 dark:border-gray-700/80 rounded-xl p-3 shadow-sm flex items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => void requestMicrophonePermission()}
              disabled={isRequestingMic}
              className="flex items-start gap-2.5 min-w-0 flex-1 text-start"
              aria-label={t('loginMicPermissionTitle')}
            >
              <div
                className={`p-2 rounded-lg shrink-0 ${
                  micPermission === 'granted'
                    ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                    : micPermission === 'denied'
                    ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                    : 'bg-emerald-50 dark:bg-slate-800 text-emerald-dark dark:text-emerald-light'
                }`}
              >
                {isRequestingMic ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : micPermission === 'denied' ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-100 leading-tight">
                    {t('loginMicPermissionTitle')}
                  </span>
                  {micPermission === 'granted' && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                      {t('loginPermissionGranted')}
                    </span>
                  )}
                  {micPermission === 'denied' && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-red-600 dark:text-red-400">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {t('loginPermissionDenied')}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-snug mt-0.5">
                  {t('loginMicPermissionDesc')}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => void handleToggleMicAuto()}
              aria-pressed={autoMicEnabled}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition shrink-0 min-h-[34px] ${
                autoMicEnabled
                  ? 'bg-emerald-dark text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <span>
                {t('loginPermissionAuto')}: {autoMicEnabled ? t('onLabel') : t('offLabel')}
              </span>
            </button>
          </div>

          {/* 2. TTS Auto for Device Icon Permission (Auto Option) */}
          <div className="bg-white dark:bg-dark-blue-card border border-gray-200 dark:border-gray-700/80 rounded-xl p-3 shadow-sm flex items-center justify-between gap-2.5">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <div
                className={`p-2 rounded-lg shrink-0 ${
                  autoTtsEnabled
                    ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                {autoTtsEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-100 leading-tight">
                    {t('loginTtsPermissionTitle')}
                  </span>
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-dark/10 dark:bg-emerald-light/15 text-emerald-dark dark:text-emerald-light">
                    {activeEngine.label}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-snug mt-0.5">
                  {t('loginTtsPermissionDesc')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggleTtsAuto}
              aria-pressed={autoTtsEnabled}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition shrink-0 min-h-[34px] ${
                autoTtsEnabled
                  ? 'bg-gold-dark text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <span>
                {t('loginPermissionAuto')}: {autoTtsEnabled ? t('onLabel') : t('offLabel')}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer with Highlight & Blink-Blink Animation */}
      <footer className="w-full text-center pt-4 pb-2">
        <div className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-gradient-to-r from-amber-300/35 via-emerald-300/30 to-amber-300/35 dark:from-amber-400/20 dark:via-emerald-500/20 dark:to-amber-400/20 border border-gold-dark/50 dark:border-gold-light/50 animate-highlight-blink">
          <span className="text-xs sm:text-sm font-bold tracking-wide text-emerald-dark dark:text-gold-light">
            Develop by Te_eR Inovative @{currentYear}
          </span>
        </div>
      </footer>

      {/* Scrollable Legal Pop-up Modal (Terms / Privacy) */}
      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-legal-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] bg-white dark:bg-dark-blue-card rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden text-start"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-soft-white dark:bg-slate-900/70 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                {legalModal === 'privacy' ? (
                  <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <FileText className="w-5 h-5 text-amber-500 shrink-0" />
                )}
                <h2
                  id="login-legal-modal-title"
                  className="text-base sm:text-lg font-bold text-gray-900 dark:text-white truncate"
                >
                  {legalModal === 'privacy' ? t('privacyTitle') : t('termsTitle')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  setLegalModal(null);
                }}
                aria-label={t('close')}
                className="p-2 rounded-full text-gray-500 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white hover:bg-gray-200/70 dark:hover:bg-slate-700 transition min-h-[40px] min-w-[40px] flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto flex-1">
              {legalModal === 'privacy' ? (
                <PrivacyPolicyContent />
              ) : (
                <TermsOfServiceContent />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;