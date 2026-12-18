import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
} from 'firebase/auth';
import {
  doc,
  collection,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  effectiveFirebaseConfig,
  OperationType,
  handleFirestoreError,
} from '../lib/firebase';
import {
  getConfiguredGoogleClientId,
  signInWithGoogleIdentityServices,
} from '../lib/googleIdentity';
import {
  localRegisterAccount,
  localLoginWithCredentials,
  localSignInWithGoogleProfile,
  localUpdateProfile,
  localRecordLearningEvent,
  localManageAlert,
} from '../lib/localAccountFallback';
import { UnitId } from '../types/digitalElectronics';

export type CoreUnitId = 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4' | 'unit-5';

export interface StudentProfileData {
  uid: string;
  displayName: string;
  identifier?: string;
  identifierType?: 'email' | 'mobile';
  photoUrl?: string;
  role: 'student' | 'admin';
  branch: string;
  targetExam: string;
  xpPoints: number;
  streakDays: number;
  lastActiveDate: string;
  browserAlertsEnabled: boolean;
}

export interface UnitProgressData {
  unitId: UnitId;
  notesPagesViewed: number[];
  videosCompleted: string[];
  circuitsTested: string[];
  pyqsReviewed: string[];
  quizBestScore: number;
  quizAttempts: number;
  masteryPercent: number;
}

export interface ActivityLogItem {
  id: string;
  type: 'quiz' | 'video' | 'notes' | 'circuit' | 'pyq' | 'ai';
  title: string;
  unitId: UnitId;
  detail: string;
  xpEarned: number;
  createdAtMs: number;
}

export interface StudentAlertItem {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'success' | 'warning' | 'urgent';
  category: 'milestone' | 'quiz' | 'streak' | 'reminder' | 'system';
  isRead: boolean;
  actionView?: string;
  createdAtMs: number;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  message: string;
  priority: 'info' | 'exam' | 'urgent';
  targetUnit: string;
  authorName: string;
  active: boolean;
  createdAtMs: number;
}

export interface ToastNotification {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'success' | 'warning' | 'urgent';
  actionView?: string;
}

export interface AiTutorContextPayload {
  activeView?: string;
  unitTitle?: string;
  topic?: string;
  circuitName?: string;
  prefillQuestion?: string;
}

interface RegisterParams {
  displayName: string;
  identifier: string;
  password: string;
  branch?: string;
  targetExam?: string;
}

interface LoginParams {
  identifier: string;
  password: string;
}

interface LearningContextValue {
  authReady: boolean;
  isAuthenticated: boolean;
  authMode: 'none' | 'credentials' | 'google';
  authBusy: boolean;
  user: User | null;
  isAdmin: boolean;
  profile: StudentProfileData;
  unitProgress: Record<CoreUnitId, UnitProgressData>;
  activityLogs: ActivityLogItem[];
  personalAlerts: StudentAlertItem[];
  announcements: AnnouncementItem[];
  unreadAlertsCount: number;
  toasts: ToastNotification[];
  overallReadinessPercent: number;
  totalVideosCompleted: number;
  totalCircuitsTested: number;
  averageQuizScore: number;
  // AI Tutor Drawer Global Controls
  isAiTutorOpen: boolean;
  aiTutorContext: AiTutorContextPayload;
  openAiTutor: (ctx?: AiTutorContextPayload) => void;
  closeAiTutor: () => void;
  // Notification Drawer Controls
  isNotificationsOpen: boolean;
  setIsNotificationsOpen: (open: boolean) => void;
  dismissToast: (id: string) => void;
  // Auth & Profile Actions
  registerWithCredentials: (params: RegisterParams) => Promise<{ ok: boolean; error?: string }>;
  loginWithCredentials: (params: LoginParams) => Promise<{ ok: boolean; error?: string }>;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  authError: string | null;
  authErrorKind: 'none' | 'unauthorized-domain' | 'not-found' | 'generic';
  firebaseConsoleAuthUrl: string;
  clearAuthError: () => void;
  updateProfilePreferences: (updates: {
    displayName?: string;
    branch?: string;
    targetExam?: string;
  }) => Promise<void>;
  toggleBrowserAlerts: () => Promise<boolean>;
  // Tracking Actions
  recordNotePageView: (unitId: UnitId, pageNumber: number) => Promise<void>;
  recordVideoCompleted: (unitId: UnitId, videoId: string, title: string) => Promise<void>;
  recordCircuitTested: (unitId: UnitId, circuitId: string, circuitName: string) => Promise<void>;
  recordQuizCompleted: (
    unitId: UnitId,
    scorePercent: number,
    correctCount: number,
    totalQuestions: number
  ) => Promise<void>;
  recordPyqReviewed: (unitId: UnitId, pyqKey: string, title: string) => Promise<void>;
  recordAiQuestionAsked: (unitId: UnitId, questionSnippet: string) => Promise<void>;
  // Alert Actions
  sendPersonalAlert: (payload: {
    title: string;
    message: string;
    severity: 'info' | 'success' | 'warning' | 'urgent';
    category: 'milestone' | 'quiz' | 'streak' | 'reminder' | 'system';
    actionView?: string;
  }) => Promise<void>;
  sendBroadcastAnnouncement: (payload: {
    title: string;
    message: string;
    priority: 'info' | 'exam' | 'urgent';
    targetUnit: string;
  }) => Promise<void>;
  markAlertRead: (alertId: string) => Promise<void>;
  markAllAlertsRead: () => Promise<void>;
  deleteAlert: (alertId: string) => Promise<void>;
}

const CORE_UNITS: CoreUnitId[] = ['unit-1', 'unit-2', 'unit-3', 'unit-4', 'unit-5'];

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function createEmptyUnitProgress(unitId: CoreUnitId): UnitProgressData {
  return {
    unitId,
    notesPagesViewed: [],
    videosCompleted: [],
    circuitsTested: [],
    pyqsReviewed: [],
    quizBestScore: 0,
    quizAttempts: 0,
    masteryPercent: 0,
  };
}

function createDefaultProgressMap(): Record<CoreUnitId, UnitProgressData> {
  return {
    'unit-1': createEmptyUnitProgress('unit-1'),
    'unit-2': createEmptyUnitProgress('unit-2'),
    'unit-3': createEmptyUnitProgress('unit-3'),
    'unit-4': createEmptyUnitProgress('unit-4'),
    'unit-5': createEmptyUnitProgress('unit-5'),
  };
}

function computeUnitMastery(u: UnitProgressData): number {
  const notesScore = Math.min(u.notesPagesViewed.length / 8, 1) * 20;
  const videosScore = Math.min(u.videosCompleted.length / 8, 1) * 25;
  const circuitsScore = Math.min(u.circuitsTested.length / 2, 1) * 20;
  const quizScore = (Math.min(Math.max(u.quizBestScore, 0), 100) / 100) * 25;
  const pyqScore = Math.min(u.pyqsReviewed.length / 2, 1) * 10;
  return Math.min(100, Math.round(notesScore + videosScore + circuitsScore + quizScore + pyqScore));
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  if (val && typeof val === 'object' && 'seconds' in val) {
    return Number((val as { seconds: number }).seconds) * 1000;
  }
  return Date.now();
}

function normalizeUnitId(unitId: UnitId): CoreUnitId {
  if (CORE_UNITS.includes(unitId as CoreUnitId)) {
    return unitId as CoreUnitId;
  }
  return 'unit-1';
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

const DEFAULT_PROFILE: StudentProfileData = {
  uid: 'student',
  displayName: 'Engineering Student',
  role: 'student',
  branch: 'B.Tech ECE / CSE',
  targetExam: 'JNTUH R22 Digital Electronics',
  xpPoints: 0,
  streakDays: 1,
  lastActiveDate: todayIsoDate(),
  browserAlertsEnabled: false,
};

const LearningContext = createContext<LearningContextValue | null>(null);

export const LearningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authBusy, setAuthBusy] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  // Short-lived Bearer token held strictly in memory (never in localStorage/sessionStorage)
  const [serverToken, setServerToken] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authErrorKind, setAuthErrorKind] = useState<'none' | 'unauthorized-domain' | 'not-found' | 'generic'>('none');
  const firebaseConsoleAuthUrl = `https://console.firebase.google.com/project/${effectiveFirebaseConfig.projectId}/authentication/settings`;

  const [profile, setProfile] = useState<StudentProfileData>(DEFAULT_PROFILE);
  const [unitProgress, setUnitProgress] = useState<Record<CoreUnitId, UnitProgressData>>(
    createDefaultProgressMap()
  );
  const [activityLogs, setActivityLogs] = useState<ActivityLogItem[]>([]);
  const [personalAlerts, setPersonalAlerts] = useState<StudentAlertItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [isAiTutorOpen, setIsAiTutorOpen] = useState<boolean>(false);
  const [aiTutorContext, setAiTutorContext] = useState<AiTutorContextPayload>({});
  const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false);

  const seenAlertIdsRef = useRef<Set<string>>(new Set());
  const initialAlertsLoadedRef = useRef<boolean>(false);

  const authMode: 'none' | 'credentials' | 'google' = user
    ? 'google'
    : serverToken
    ? 'credentials'
    : 'none';
  const isAuthenticated = authMode !== 'none';

  const isAdmin = Boolean(
    user && (user.email === 'drakshayanitanneru4@gmail.com' || profile.role === 'admin')
  );

  const pushToast = useCallback(
    (toast: Omit<ToastNotification, 'id'>, triggerBrowserPush = true) => {
      const id = makeDocId('toast');
      setToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 4));

      if (
        triggerBrowserPush &&
        profile.browserAlertsEnabled &&
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(toast.title, { body: toast.message });
        } catch {
          // ignore browser notification failures
        }
      }

      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 6500);
    },
    [profile.browserAlertsEnabled]
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
    setAuthErrorKind('none');
  }, []);

  const applyServerAccountSnapshot = useCallback(
    (data: {
      profile?: StudentProfileData;
      unitProgress?: Record<CoreUnitId, UnitProgressData>;
      activityLogs?: ActivityLogItem[];
      personalAlerts?: StudentAlertItem[];
      generatedAlerts?: StudentAlertItem[];
    }) => {
      if (data.profile) setProfile({ ...DEFAULT_PROFILE, ...data.profile });
      if (data.unitProgress) {
        setUnitProgress({ ...createDefaultProgressMap(), ...data.unitProgress });
      }
      if (Array.isArray(data.activityLogs)) setActivityLogs(data.activityLogs);
      if (Array.isArray(data.personalAlerts)) setPersonalAlerts(data.personalAlerts);
      if (Array.isArray(data.generatedAlerts)) {
        data.generatedAlerts.forEach((alt) => {
          pushToast({
            title: alt.title,
            message: alt.message,
            severity: alt.severity,
            actionView: alt.actionView,
          });
        });
      }
    },
    [pushToast]
  );

  // Firebase Google Auth Subscription
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      initialAlertsLoadedRef.current = false;
      seenAlertIdsRef.current = new Set();

      try {
        if (firebaseUser) {
          setServerToken(null);
          const uid = firebaseUser.uid;
          const userDocPath = `users/${uid}`;
          try {
            const userRef = doc(db, 'users', uid);
            const snap = await getDoc(userRef);
            const isRootAdmin =
              firebaseUser.email === 'drakshayanitanneru4@gmail.com' &&
              firebaseUser.emailVerified;

            if (!snap.exists()) {
              const firestoreProfile = {
                uid,
                displayName: (firebaseUser.displayName || 'Engineering Student').slice(0, 100),
                role: isRootAdmin ? ('admin' as const) : ('student' as const),
                branch: 'B.Tech ECE / CSE',
                targetExam: 'JNTUH R22 Digital Electronics',
                xpPoints: 0,
                streakDays: 1,
                lastActiveDate: todayIsoDate(),
                browserAlertsEnabled: false,
              };

              await setDoc(userRef, {
                ...firestoreProfile,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });

              if (firebaseUser.email) {
                await setDoc(doc(db, 'users', uid, 'private', 'info'), {
                  uid,
                  email: firebaseUser.email.slice(0, 254),
                  updatedAt: serverTimestamp(),
                });
              }

              const welcomeId = makeDocId('welcome');
              await setDoc(doc(db, 'users', uid, 'alerts', welcomeId), {
                userId: uid,
                title: 'Cloud Tracking & Alerts Activated',
                message:
                  'Your progress across Units 1–5, AI Q&A, and quiz analytics are now synced to your account.',
                severity: 'success',
                category: 'system',
                isRead: false,
                actionView: 'progress',
                createdAt: serverTimestamp(),
              });

              setProfile({
                ...firestoreProfile,
                identifier: firebaseUser.email || undefined,
                identifierType: firebaseUser.email ? 'email' : undefined,
                photoUrl: firebaseUser.photoURL || undefined,
              });
            } else {
              const data = snap.data();
              setProfile({
                uid,
                displayName: String(data.displayName || 'Engineering Student'),
                identifier: firebaseUser.email || undefined,
                identifierType: firebaseUser.email ? 'email' : undefined,
                photoUrl: firebaseUser.photoURL || undefined,
                role: data.role === 'admin' ? 'admin' : 'student',
                branch: String(data.branch || 'B.Tech ECE / CSE'),
                targetExam: String(data.targetExam || 'JNTUH R22 Digital Electronics'),
                xpPoints: Number(data.xpPoints || 0),
                streakDays: Number(data.streakDays || 1),
                lastActiveDate: String(data.lastActiveDate || todayIsoDate()),
                browserAlertsEnabled: Boolean(data.browserAlertsEnabled),
              });
            }

            const progSnap = await getDocs(
              query(collection(db, 'users', uid, 'progress'), limit(10))
            );
            const nextMap = createDefaultProgressMap();
            progSnap.forEach((d) => {
              const p = d.data();
              const uId = d.id as CoreUnitId;
              if (CORE_UNITS.includes(uId)) {
                nextMap[uId] = {
                  unitId: uId,
                  notesPagesViewed: Array.isArray(p.notesPagesViewed) ? p.notesPagesViewed : [],
                  videosCompleted: Array.isArray(p.videosCompleted) ? p.videosCompleted : [],
                  circuitsTested: Array.isArray(p.circuitsTested) ? p.circuitsTested : [],
                  pyqsReviewed: Array.isArray(p.pyqsReviewed) ? p.pyqsReviewed : [],
                  quizBestScore: Number(p.quizBestScore || 0),
                  quizAttempts: Number(p.quizAttempts || 0),
                  masteryPercent: Number(p.masteryPercent || 0),
                };
              }
            });
            setUnitProgress(nextMap);
          } catch (error) {
            try {
              handleFirestoreError(error, OperationType.GET, userDocPath);
            } catch {
              // Fall back cleanly to Google auth profile if Firestore rules/network reject read
              setProfile({
                uid,
                displayName: (firebaseUser.displayName || 'Engineering Student').slice(0, 100),
                identifier: firebaseUser.email || undefined,
                identifierType: firebaseUser.email ? 'email' : undefined,
                photoUrl: firebaseUser.photoURL || undefined,
                role: firebaseUser.email === 'drakshayanitanneru4@gmail.com' ? 'admin' : 'student',
                branch: 'B.Tech ECE / CSE',
                targetExam: 'JNTUH R22 Digital Electronics',
                xpPoints: 0,
                streakDays: 1,
                lastActiveDate: todayIsoDate(),
                browserAlertsEnabled: false,
              });
            }
          }
        }
      } finally {
        setAuthReady(true);
      }
    });

    // Also resolve any pending Google OAuth redirect result if popup fell back to redirect
    getRedirectResult(auth).catch((error: unknown) => {
      const errCode = (error as { code?: string })?.code || '';
      if (errCode === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        setAuthErrorKind('unauthorized-domain');
        setAuthError(
          `Google Sign-In requires "${host}" to be added under Firebase Console -> Authentication -> Settings -> Authorized domains.`
        );
      } else if (errCode && errCode !== 'auth/no-auth-event') {
        setAuthErrorKind('generic');
        setAuthError(error instanceof Error ? error.message : 'Google sign-in redirect did not complete.');
      }
    });

    return () => unsub();
  }, []);

  // Real-time Listeners for Google-authenticated users
  useEffect(() => {
    if (!authReady || !user) return;
    const uid = user.uid;

    const alertsPath = `users/${uid}/alerts`;
    const alertsQuery = query(
      collection(db, alertsPath),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const unsubAlerts = onSnapshot(
      alertsQuery,
      (snapshot) => {
        const list: StudentAlertItem[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          const item: StudentAlertItem = {
            id: docSnap.id,
            title: String(d.title || ''),
            message: String(d.message || ''),
            severity: (d.severity as StudentAlertItem['severity']) || 'info',
            category: (d.category as StudentAlertItem['category']) || 'system',
            isRead: Boolean(d.isRead),
            actionView: typeof d.actionView === 'string' ? d.actionView : undefined,
            createdAtMs: toMillis(d.createdAt),
          };
          list.push(item);

          if (
            initialAlertsLoadedRef.current &&
            !seenAlertIdsRef.current.has(docSnap.id) &&
            !item.isRead
          ) {
            pushToast({
              title: item.title,
              message: item.message,
              severity: item.severity,
              actionView: item.actionView,
            });
          }
          seenAlertIdsRef.current.add(docSnap.id);
        });
        initialAlertsLoadedRef.current = true;
        setPersonalAlerts(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, alertsPath);
      }
    );

    const announcementsPath = 'announcements';
    const annQuery = query(
      collection(db, announcementsPath),
      where('active', '==', true),
      limit(25)
    );
    const unsubAnn = onSnapshot(
      annQuery,
      (snapshot) => {
        const list: AnnouncementItem[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          list.push({
            id: docSnap.id,
            title: String(d.title || ''),
            message: String(d.message || ''),
            priority: (d.priority as AnnouncementItem['priority']) || 'info',
            targetUnit: String(d.targetUnit || 'All Units'),
            authorName: String(d.authorName || 'Instructor'),
            active: Boolean(d.active),
            createdAtMs: toMillis(d.createdAt),
          });
        });
        list.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setAnnouncements(list);
      },
      (error) => {
        console.warn('Announcements listener notice:', error);
      }
    );

    const activityPath = `users/${uid}/activity`;
    const actQuery = query(
      collection(db, activityPath),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const unsubActivity = onSnapshot(
      actQuery,
      (snapshot) => {
        const list: ActivityLogItem[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          list.push({
            id: docSnap.id,
            type: (d.type as ActivityLogItem['type']) || 'notes',
            title: String(d.title || ''),
            unitId: (d.unitId as UnitId) || 'unit-1',
            detail: String(d.detail || ''),
            xpEarned: Number(d.xpEarned || 0),
            createdAtMs: toMillis(d.createdAt),
          });
        });
        setActivityLogs(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, activityPath);
      }
    );

    return () => {
      unsubAlerts();
      unsubAnn();
      unsubActivity();
    };
  }, [authReady, user, pushToast]);

  // Email or Mobile Account Registration
  const registerWithCredentials = useCallback(
    async (params: RegisterParams): Promise<{ ok: boolean; error?: string }> => {
      setAuthError(null);
      setAuthBusy(true);
      try {
        let useLocalFallback = false;
        let res: Response | null = null;
        try {
          res = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(params),
          });
          if (res.status === 404 || res.status === 405) {
            useLocalFallback = true;
          }
        } catch {
          useLocalFallback = true;
        }

        if (useLocalFallback) {
          const localRes = await localRegisterAccount(params);
          if (!localRes.ok) {
            const msg = 'error' in localRes ? localRes.error : 'Could not create account.';
            setAuthError(msg);
            return { ok: false, error: msg };
          }
          setServerToken(localRes.token);
          applyServerAccountSnapshot(localRes);
          pushToast(
            {
              title: 'Account Created',
              message: `Welcome ${localRes.profile.displayName}! Your study progress will be saved on this device.`,
              severity: 'success',
              actionView: 'progress',
            },
            false
          );
          return { ok: true };
        }

        const rawText = res ? await res.text() : '';
        let data: Record<string, unknown> | null = null;
        try {
          data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : null;
        } catch {
          data = null;
        }

        if (!res || !res.ok || !data || !data.token) {
          const msg =
            (data && typeof data.error === 'string' && data.error) ||
            `Registration service unavailable (HTTP ${res?.status ?? 'network'}). Please retry.`;
          setAuthError(msg);
          return { ok: false, error: msg };
        }
        setServerToken(String(data.token));
        applyServerAccountSnapshot(data as Parameters<typeof applyServerAccountSnapshot>[0]);
        const prof = data.profile as StudentProfileData | undefined;
        pushToast(
          {
            title: 'Account Created',
            message: `Welcome ${prof?.displayName || 'Student'}! Your progress tracking is live.`,
            severity: 'success',
            actionView: 'progress',
          },
          false
        );
        return { ok: true };
      } catch {
        const msg = 'Unable to connect to authentication service. Please retry.';
        setAuthError(msg);
        return { ok: false, error: msg };
      } finally {
        setAuthBusy(false);
      }
    },
    [applyServerAccountSnapshot, pushToast]
  );

  // Email or Mobile Credential Validation Login
  const loginWithCredentials = useCallback(
    async (params: LoginParams): Promise<{ ok: boolean; error?: string }> => {
      setAuthError(null);
      setAuthBusy(true);
      try {
        let useLocalFallback = false;
        let res: Response | null = null;
        try {
          res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(params),
          });
          if (res.status === 404 || res.status === 405) {
            useLocalFallback = true;
          }
        } catch {
          useLocalFallback = true;
        }

        if (useLocalFallback) {
          const localRes = await localLoginWithCredentials(params);
          if (!localRes.ok) {
            const msg = 'error' in localRes ? localRes.error : 'Invalid email / mobile number or password.';
            setAuthErrorKind(msg.includes('Create Account') ? 'not-found' : 'generic');
            setAuthError(msg);
            return { ok: false, error: msg };
          }
          setServerToken(localRes.token);
          applyServerAccountSnapshot(localRes);
          pushToast(
            {
              title: 'Credentials Verified',
              message: `Welcome back, ${localRes.profile.displayName}! Saved progress restored.`,
              severity: 'success',
              actionView: 'progress',
            },
            false
          );
          return { ok: true };
        }

        const rawText = res ? await res.text() : '';
        let data: Record<string, unknown> | null = null;
        try {
          data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : null;
        } catch {
          data = null;
        }

        if (!res || !res.ok || !data || !data.token) {
          const msg =
            (data && typeof data.error === 'string' && data.error) ||
            `Login service unavailable (HTTP ${res?.status ?? 'network'}). Please retry.`;
          setAuthErrorKind(msg.includes('No account') ? 'not-found' : 'generic');
          setAuthError(msg);
          return { ok: false, error: msg };
        }
        setServerToken(String(data.token));
        applyServerAccountSnapshot(data as Parameters<typeof applyServerAccountSnapshot>[0]);
        const prof = data.profile as StudentProfileData | undefined;
        pushToast(
          {
            title: 'Credentials Verified',
            message: `Welcome back, ${prof?.displayName || 'Student'}! Saved progress restored.`,
            severity: 'success',
            actionView: 'progress',
          },
          false
        );
        return { ok: true };
      } catch {
        const msg = 'Unable to reach login service. Please retry.';
        setAuthErrorKind('generic');
        setAuthError(msg);
        return { ok: false, error: msg };
      } finally {
        setAuthBusy(false);
      }
    },
    [applyServerAccountSnapshot, pushToast]
  );

  const completeGoogleIdentityLogin = useCallback(
    async (clientId: string) => {
      const gProfile = await signInWithGoogleIdentityServices(clientId);
      const localRes = localSignInWithGoogleProfile(gProfile);
      setServerToken(localRes.token);
      applyServerAccountSnapshot(localRes);
      pushToast(
        {
          title: 'Signed In with Google',
          message: `Welcome, ${localRes.profile.displayName}! Your study progress is saved.`,
          severity: 'success',
          actionView: 'progress',
        },
        false
      );
    },
    [applyServerAccountSnapshot, pushToast]
  );

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setAuthErrorKind('none');
    setAuthBusy(true);
    const configuredGoogleClientId = getConfiguredGoogleClientId();
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: unknown) {
      const errCode = (error as { code?: string })?.code || '';
      const rawMsg = error instanceof Error ? error.message : 'Google sign-in failed.';
      const host = typeof window !== 'undefined' ? window.location.hostname : '';

      if (errCode === 'auth/unauthorized-domain' || rawMsg.includes('unauthorized-domain')) {
        if (configuredGoogleClientId) {
          try {
            await completeGoogleIdentityLogin(configuredGoogleClientId);
            return;
          } catch (gisErr: unknown) {
            const gisMsg =
              gisErr instanceof Error ? gisErr.message : 'Google Sign-In could not be completed.';
            setAuthErrorKind('generic');
            setAuthError(gisMsg);
            return;
          }
        }

        setAuthErrorKind('unauthorized-domain');
        const msg = `Google Sign-In on "${host}" is blocked by Firebase until "${host}" is added to Authorized Domains (in Firebase Console) or VITE_GOOGLE_CLIENT_ID is configured on Vercel. You can also sign in immediately with Email / Mobile above.`;
        setAuthError(msg);
        pushToast(
          {
            title: 'Google Sign-In Domain Authorization Needed',
            message: `Authorize "${host}" in Firebase Console or configure VITE_GOOGLE_CLIENT_ID.`,
            severity: 'warning',
          },
          false
        );
        return;
      }

      if (errCode === 'auth/popup-blocked') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr: unknown) {
          const redCode = (redirectErr as { code?: string })?.code || '';
          if (redCode === 'auth/unauthorized-domain') {
            if (configuredGoogleClientId) {
              try {
                await completeGoogleIdentityLogin(configuredGoogleClientId);
                return;
              } catch (gisErr: unknown) {
                setAuthErrorKind('generic');
                setAuthError(
                  gisErr instanceof Error ? gisErr.message : 'Google Sign-In failed.'
                );
                return;
              }
            }
            setAuthErrorKind('unauthorized-domain');
            setAuthError(
              `Google Sign-In on "${host}" is blocked by Firebase until "${host}" is added to Authorized Domains (or VITE_GOOGLE_CLIENT_ID is configured).`
            );
          } else {
            setAuthErrorKind('generic');
            setAuthError('Popup was blocked by your browser. Please allow popups for this site or sign in with Email / Mobile above.');
          }
          return;
        }
      }

      if (errCode === 'auth/popup-closed-by-user' || errCode === 'auth/cancelled-popup-request') {
        setAuthErrorKind('generic');
        setAuthError('Google sign-in window was closed before completing. Click Continue with Google Account to try again.');
        return;
      }

      setAuthErrorKind('generic');
      setAuthError(rawMsg);
      pushToast(
        {
          title: 'Google Sign-In Notice',
          message: rawMsg,
          severity: 'warning',
        },
        false
      );
    } finally {
      setAuthBusy(false);
    }
  }, [completeGoogleIdentityLogin, pushToast]);

  const signOutUser = useCallback(async () => {
    setServerToken(null);
    if (auth.currentUser) {
      await signOut(auth);
    }
    setUser(null);
    setProfile(DEFAULT_PROFILE);
    setUnitProgress(createDefaultProgressMap());
    setActivityLogs([]);
    setPersonalAlerts([]);
    setAnnouncements([]);
    setIsAiTutorOpen(false);
    setIsNotificationsOpen(false);
  }, []);

  // Server helper for credential-authenticated progress mutations
  const postServerEvent = useCallback(
    async (payload: Record<string, unknown>) => {
      if (!serverToken) return;
      if (serverToken.startsWith('local:')) {
        const localId = serverToken.slice(6);
        const updated = localRecordLearningEvent(localId, payload);
        if (updated) {
          applyServerAccountSnapshot(updated);
        }
        return;
      }
      try {
        const res = await fetch('/api/learning/progress-event', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${serverToken}`,
          },
          body: JSON.stringify(payload),
        });
        if (res.status === 401) {
          setServerToken(null);
          setAuthError('Your session expired. Please validate your credentials again.');
          return;
        }
        if (res.ok) {
          const data = await res.json();
          applyServerAccountSnapshot(data);
        }
      } catch {
        // silent retry on next interaction
      }
    },
    [serverToken, applyServerAccountSnapshot]
  );

  const sendPersonalAlert = useCallback(
    async (payload: {
      title: string;
      message: string;
      severity: 'info' | 'success' | 'warning' | 'urgent';
      category: 'milestone' | 'quiz' | 'streak' | 'reminder' | 'system';
      actionView?: string;
    }) => {
      const safeTitle = payload.title.trim().slice(0, 140);
      const safeMessage = payload.message.trim().slice(0, 600);
      if (!safeTitle || !safeMessage) return;

      if (serverToken) {
        if (serverToken.startsWith('local:')) {
          const localId = serverToken.slice(6);
          localManageAlert(localId, {
            type: 'create',
            title: safeTitle,
            message: safeMessage,
            severity: payload.severity,
            category: payload.category,
            actionView: payload.actionView,
          });
          setPersonalAlerts((prev) => [
            {
              id: makeDocId('alt'),
              title: safeTitle,
              message: safeMessage,
              severity: payload.severity,
              category: payload.category,
              isRead: false,
              actionView: payload.actionView,
              createdAtMs: Date.now(),
            },
            ...prev,
          ].slice(0, 50));
          pushToast({
            title: safeTitle,
            message: safeMessage,
            severity: payload.severity,
            actionView: payload.actionView,
          });
          return;
        }
        try {
          const res = await fetch('/api/learning/alerts', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${serverToken}`,
            },
            body: JSON.stringify(payload),
          });
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.personalAlerts)) {
              setPersonalAlerts(data.personalAlerts);
            }
            pushToast({
              title: safeTitle,
              message: safeMessage,
              severity: payload.severity,
              actionView: payload.actionView,
            });
          }
        } catch {
          // ignore
        }
        return;
      }

      if (!user) return;

      const uid = user.uid;
      const alertId = makeDocId('alert');
      const alertPath = `users/${uid}/alerts/${alertId}`;
      try {
        await setDoc(doc(db, 'users', uid, 'alerts', alertId), {
          userId: uid,
          title: safeTitle,
          message: safeMessage,
          severity: payload.severity,
          category: payload.category,
          isRead: false,
          ...(payload.actionView ? { actionView: payload.actionView.slice(0, 40) } : {}),
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, alertPath);
      }
    },
    [serverToken, user, pushToast]
  );

  const sendBroadcastAnnouncement = useCallback(
    async (payload: {
      title: string;
      message: string;
      priority: 'info' | 'exam' | 'urgent';
      targetUnit: string;
    }) => {
      if (!user || !isAdmin) {
        throw new Error('Only signed-in administrators can broadcast platform announcements.');
      }

      const annId = makeDocId('ann');
      const annPath = `announcements/${annId}`;
      try {
        await setDoc(doc(db, 'announcements', annId), {
          title: payload.title.trim().slice(0, 140),
          message: payload.message.trim().slice(0, 1000),
          priority: payload.priority,
          targetUnit: (payload.targetUnit || 'All Units').slice(0, 32),
          authorId: user.uid,
          authorName: (profile.displayName || 'Instructor').slice(0, 100),
          active: true,
          createdAt: serverTimestamp(),
        });
        pushToast({
          title: 'Broadcast Sent',
          message: `"${payload.title}" pushed live to students.`,
          severity: 'success',
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, annPath);
      }
    },
    [user, isAdmin, profile.displayName, pushToast]
  );

  const addXpAndActivity = useCallback(
    async (
      xpEarned: number,
      act: {
        type: ActivityLogItem['type'];
        title: string;
        unitId: UnitId;
        detail: string;
      }
    ) => {
      if (!user) return;
      const today = todayIsoDate();
      const safeXp = Math.min(Math.max(0, Math.round(xpEarned)), 1000);
      const nextXp = Math.min(1000000, profile.xpPoints + safeXp);
      const nextStreak =
        profile.lastActiveDate === today ? profile.streakDays : profile.streakDays + 1;

      setProfile((prev) => ({
        ...prev,
        xpPoints: nextXp,
        streakDays: nextStreak,
        lastActiveDate: today,
      }));

      const uid = user.uid;
      const actId = makeDocId('act');
      try {
        await setDoc(doc(db, 'users', uid, 'activity', actId), {
          userId: uid,
          type: act.type,
          title: act.title.slice(0, 160),
          unitId: normalizeUnitId(act.unitId),
          detail: act.detail.slice(0, 300),
          xpEarned: safeXp,
          createdAt: serverTimestamp(),
        });

        await updateDoc(doc(db, 'users', uid), {
          xpPoints: nextXp,
          streakDays: nextStreak,
          lastActiveDate: today,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
      }
    },
    [user, profile.xpPoints, profile.streakDays, profile.lastActiveDate]
  );

  const saveUnitProgressDoc = useCallback(
    async (uId: CoreUnitId, updated: UnitProgressData, prevMastery: number) => {
      setUnitProgress((prev) => ({ ...prev, [uId]: updated }));

      if (user) {
        const uid = user.uid;
        const progPath = `users/${uid}/progress/${uId}`;
        try {
          const ref = doc(db, 'users', uid, 'progress', uId);
          const snap = await getDoc(ref);
          const payload = {
            userId: uid,
            unitId: uId,
            notesPagesViewed: updated.notesPagesViewed.slice(0, 100),
            videosCompleted: updated.videosCompleted.slice(0, 100),
            circuitsTested: updated.circuitsTested.slice(0, 50),
            pyqsReviewed: updated.pyqsReviewed.slice(0, 50),
            quizBestScore: updated.quizBestScore,
            quizAttempts: updated.quizAttempts,
            masteryPercent: updated.masteryPercent,
            updatedAt: serverTimestamp(),
          };
          if (!snap.exists()) {
            await setDoc(ref, payload);
          } else {
            await updateDoc(ref, {
              notesPagesViewed: payload.notesPagesViewed,
              videosCompleted: payload.videosCompleted,
              circuitsTested: payload.circuitsTested,
              pyqsReviewed: payload.pyqsReviewed,
              quizBestScore: payload.quizBestScore,
              quizAttempts: payload.quizAttempts,
              masteryPercent: payload.masteryPercent,
              updatedAt: serverTimestamp(),
            });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, progPath);
        }

        const unitNum = uId.replace('unit-', '');
        if (prevMastery < 50 && updated.masteryPercent >= 50) {
          await sendPersonalAlert({
            title: `Unit ${unitNum} Halfway Milestone`,
            message: `You reached ${updated.masteryPercent}% mastery in Unit ${unitNum}. Keep going!`,
            severity: 'success',
            category: 'milestone',
            actionView: 'progress',
          });
        } else if (prevMastery < 90 && updated.masteryPercent >= 90) {
          await sendPersonalAlert({
            title: `Unit ${unitNum} Mastered`,
            message: `Outstanding! You achieved ${updated.masteryPercent}% readiness in Unit ${unitNum}.`,
            severity: 'success',
            category: 'milestone',
            actionView: 'progress',
          });
        }
      }
    },
    [user, sendPersonalAlert]
  );

  const recordNotePageView = useCallback(
    async (unitId: UnitId, pageNumber: number) => {
      const uId = normalizeUnitId(unitId);
      const current = unitProgress[uId] || createEmptyUnitProgress(uId);
      if (current.notesPagesViewed.includes(pageNumber)) return;

      if (serverToken) {
        await postServerEvent({ eventType: 'notes', unitId: uId, pageNumber });
        return;
      }

      const nextPages = [...current.notesPagesViewed, pageNumber].slice(0, 100);
      const next: UnitProgressData = { ...current, notesPagesViewed: nextPages };
      next.masteryPercent = computeUnitMastery(next);

      await saveUnitProgressDoc(uId, next, current.masteryPercent);
      await addXpAndActivity(5, {
        type: 'notes',
        title: `Studied Unit ${uId.replace('unit-', '')} HandWritten Page ${pageNumber}`,
        unitId: uId,
        detail: `Completed page ${pageNumber} review.`,
      });
    },
    [unitProgress, serverToken, postServerEvent, saveUnitProgressDoc, addXpAndActivity]
  );

  const recordVideoCompleted = useCallback(
    async (unitId: UnitId, videoId: string, title: string) => {
      const uId = normalizeUnitId(unitId);
      const current = unitProgress[uId] || createEmptyUnitProgress(uId);
      if (current.videosCompleted.includes(videoId)) return;

      if (serverToken) {
        await postServerEvent({ eventType: 'video', unitId: uId, videoId, title });
        return;
      }

      const nextVideos = [...current.videosCompleted, videoId].slice(0, 100);
      const next: UnitProgressData = { ...current, videosCompleted: nextVideos };
      next.masteryPercent = computeUnitMastery(next);

      await saveUnitProgressDoc(uId, next, current.masteryPercent);
      await addXpAndActivity(15, {
        type: 'video',
        title: `Completed Lecture: ${title.slice(0, 120)}`,
        unitId: uId,
        detail: `Marked video ${videoId} complete.`,
      });
    },
    [unitProgress, serverToken, postServerEvent, saveUnitProgressDoc, addXpAndActivity]
  );

  const recordCircuitTested = useCallback(
    async (unitId: UnitId, circuitId: string, circuitName: string) => {
      const uId = normalizeUnitId(unitId);
      const current = unitProgress[uId] || createEmptyUnitProgress(uId);
      if (current.circuitsTested.includes(circuitId)) return;

      if (serverToken) {
        await postServerEvent({
          eventType: 'circuit',
          unitId: uId,
          circuitId,
          title: circuitName,
        });
        return;
      }

      const nextCircuits = [...current.circuitsTested, circuitId].slice(0, 50);
      const next: UnitProgressData = { ...current, circuitsTested: nextCircuits };
      next.masteryPercent = computeUnitMastery(next);

      await saveUnitProgressDoc(uId, next, current.masteryPercent);
      await addXpAndActivity(20, {
        type: 'circuit',
        title: `Simulated ${circuitName}`,
        unitId: uId,
        detail: 'Tested truth table and live gate signals.',
      });
    },
    [unitProgress, serverToken, postServerEvent, saveUnitProgressDoc, addXpAndActivity]
  );

  const recordQuizCompleted = useCallback(
    async (
      unitId: UnitId,
      scorePercent: number,
      correctCount: number,
      totalQuestions: number
    ) => {
      const uId = normalizeUnitId(unitId);

      if (serverToken) {
        await postServerEvent({
          eventType: 'quiz',
          unitId: uId,
          scorePercent,
          correctCount,
          totalQuestions,
        });
        return;
      }

      const current = unitProgress[uId] || createEmptyUnitProgress(uId);
      const cleanScore = Math.min(100, Math.max(0, Math.round(scorePercent)));

      const next: UnitProgressData = {
        ...current,
        quizBestScore: Math.max(current.quizBestScore, cleanScore),
        quizAttempts: current.quizAttempts + 1,
      };
      next.masteryPercent = computeUnitMastery(next);

      await saveUnitProgressDoc(uId, next, current.masteryPercent);
      await addXpAndActivity(50, {
        type: 'quiz',
        title: `Chapter ${uId.replace('unit-', '')} Quiz: ${cleanScore}% (${correctCount}/${totalQuestions})`,
        unitId: uId,
        detail: `Attempt #${next.quizAttempts} recorded.`,
      });

      if (cleanScore >= 80) {
        await sendPersonalAlert({
          title: `Quiz Distinction: ${cleanScore}%`,
          message: `Great work on Chapter ${uId.replace('unit-', '')}! You answered ${correctCount} of ${totalQuestions} correctly.`,
          severity: 'success',
          category: 'quiz',
          actionView: 'progress',
        });
      } else if (cleanScore < 60) {
        await sendPersonalAlert({
          title: `Revision Recommended: Chapter ${uId.replace('unit-', '')}`,
          message: `You scored ${cleanScore}%. Ask the AI Helper Bitmoji to walk through the missed concepts or review HandWritten Notes.`,
          severity: 'warning',
          category: 'quiz',
          actionView: 'handwritten',
        });
      }
    },
    [
      serverToken,
      postServerEvent,
      unitProgress,
      saveUnitProgressDoc,
      addXpAndActivity,
      sendPersonalAlert,
    ]
  );

  const recordPyqReviewed = useCallback(
    async (unitId: UnitId, pyqKey: string, title: string) => {
      const uId = normalizeUnitId(unitId);
      const current = unitProgress[uId] || createEmptyUnitProgress(uId);
      if (current.pyqsReviewed.includes(pyqKey)) return;

      if (serverToken) {
        await postServerEvent({ eventType: 'pyq', unitId: uId, pyqKey, title });
        return;
      }

      const nextPyqs = [...current.pyqsReviewed, pyqKey].slice(0, 50);
      const next: UnitProgressData = { ...current, pyqsReviewed: nextPyqs };
      next.masteryPercent = computeUnitMastery(next);

      await saveUnitProgressDoc(uId, next, current.masteryPercent);
      await addXpAndActivity(15, {
        type: 'pyq',
        title: `Reviewed PYQ Solution: ${title.slice(0, 120)}`,
        unitId: uId,
        detail: 'Exam question and solution steps studied.',
      });
    },
    [unitProgress, serverToken, postServerEvent, saveUnitProgressDoc, addXpAndActivity]
  );

  const recordAiQuestionAsked = useCallback(
    async (unitId: UnitId, questionSnippet: string) => {
      const uId = normalizeUnitId(unitId);
      if (serverToken) {
        await postServerEvent({ eventType: 'ai', unitId: uId, questionSnippet });
        return;
      }

      await addXpAndActivity(10, {
        type: 'ai',
        title: `AI Helper: ${questionSnippet.slice(0, 120)}`,
        unitId: uId,
        detail: 'Resolved conceptual doubt with AI Helper.',
      });
    },
    [serverToken, postServerEvent, addXpAndActivity]
  );

  const markAlertRead = useCallback(
    async (alertId: string) => {
      setPersonalAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, isRead: true } : a))
      );
      if (serverToken) {
        if (serverToken.startsWith('local:')) {
          localManageAlert(serverToken.slice(6), { type: 'read', alertId });
          return;
        }
        try {
          await fetch(`/api/learning/alerts/${encodeURIComponent(alertId)}/read`, {
            method: 'PATCH',
            headers: { Authorization: `Bearer ${serverToken}` },
          });
        } catch {
          // ignore
        }
        return;
      }
      if (user) {
        try {
          await updateDoc(doc(db, 'users', user.uid, 'alerts', alertId), {
            isRead: true,
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}/alerts/${alertId}`);
        }
      }
    },
    [serverToken, user]
  );

  const markAllAlertsRead = useCallback(async () => {
    const unread = personalAlerts.filter((a) => !a.isRead);
    setPersonalAlerts((prev) => prev.map((a) => ({ ...a, isRead: true })));
    if (serverToken && unread.length > 0) {
      if (serverToken.startsWith('local:')) {
        localManageAlert(serverToken.slice(6), { type: 'readAll' });
        return;
      }
      try {
        await fetch('/api/learning/alerts/read-all', {
          method: 'POST',
          headers: { Authorization: `Bearer ${serverToken}` },
        });
      } catch {
        // ignore
      }
      return;
    }
    if (user && unread.length > 0) {
      await Promise.all(
        unread.slice(0, 20).map((a) =>
          updateDoc(doc(db, 'users', user.uid, 'alerts', a.id), { isRead: true }).catch((err) =>
            handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/alerts/${a.id}`)
          )
        )
      );
    }
  }, [serverToken, user, personalAlerts]);

  const deleteAlert = useCallback(
    async (alertId: string) => {
      setPersonalAlerts((prev) => prev.filter((a) => a.id !== alertId));
      if (serverToken) {
        if (serverToken.startsWith('local:')) {
          localManageAlert(serverToken.slice(6), { type: 'delete', alertId });
          return;
        }
        try {
          await fetch(`/api/learning/alerts/${encodeURIComponent(alertId)}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${serverToken}` },
          });
        } catch {
          // ignore
        }
        return;
      }
      if (user) {
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'alerts', alertId));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/alerts/${alertId}`);
        }
      }
    },
    [serverToken, user]
  );

  const updateProfilePreferences = useCallback(
    async (updates: { displayName?: string; branch?: string; targetExam?: string }) => {
      const next = {
        ...profile,
        ...(updates.displayName ? { displayName: updates.displayName.trim().slice(0, 100) } : {}),
        ...(updates.branch ? { branch: updates.branch.trim().slice(0, 60) } : {}),
        ...(updates.targetExam ? { targetExam: updates.targetExam.trim().slice(0, 60) } : {}),
      };
      setProfile(next);

      if (serverToken) {
        if (serverToken.startsWith('local:')) {
          const updatedProf = localUpdateProfile(serverToken.slice(6), updates);
          if (updatedProf) setProfile(updatedProf);
          return;
        }
        try {
          const res = await fetch('/api/learning/profile', {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${serverToken}`,
            },
            body: JSON.stringify(updates),
          });
          if (res.ok) {
            const data = await res.json();
            if (data.profile) setProfile(data.profile);
          }
        } catch {
          // ignore
        }
        return;
      }

      if (user) {
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            displayName: next.displayName,
            branch: next.branch,
            targetExam: next.targetExam,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
        }
      }
    },
    [serverToken, user, profile]
  );

  const toggleBrowserAlerts = useCallback(async () => {
    let nextEnabled = !profile.browserAlertsEnabled;
    if (nextEnabled && typeof window !== 'undefined' && 'Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        nextEnabled = false;
        pushToast(
          {
            title: 'Browser Alerts Blocked',
            message:
              'Please allow notifications in your browser site settings to receive desktop alerts.',
            severity: 'warning',
          },
          false
        );
      } else {
        new Notification('Digital Electronics Alerts Active', {
          body: 'You will now receive instant study reminders and exam alerts.',
        });
      }
    }

    setProfile((prev) => ({ ...prev, browserAlertsEnabled: nextEnabled }));
    if (serverToken) {
      if (serverToken.startsWith('local:')) {
        localUpdateProfile(serverToken.slice(6), { browserAlertsEnabled: nextEnabled });
        return nextEnabled;
      }
      try {
        await fetch('/api/learning/profile', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${serverToken}`,
          },
          body: JSON.stringify({ browserAlertsEnabled: nextEnabled }),
        });
      } catch {
        // ignore
      }
      return nextEnabled;
    }

    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          browserAlertsEnabled: nextEnabled,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
      }
    }
    return nextEnabled;
  }, [serverToken, user, profile.browserAlertsEnabled, pushToast]);

  const openAiTutor = useCallback((ctx?: AiTutorContextPayload) => {
    if (ctx) setAiTutorContext(ctx);
    setIsAiTutorOpen(true);
  }, []);

  const closeAiTutor = useCallback(() => {
    setIsAiTutorOpen(false);
  }, []);

  const overallReadinessPercent = Math.round(
    CORE_UNITS.reduce((sum, u) => sum + (unitProgress[u]?.masteryPercent || 0), 0) /
      CORE_UNITS.length
  );

  const totalVideosCompleted = CORE_UNITS.reduce(
    (sum, u) => sum + (unitProgress[u]?.videosCompleted.length || 0),
    0
  );

  const totalCircuitsTested = CORE_UNITS.reduce(
    (sum, u) => sum + (unitProgress[u]?.circuitsTested.length || 0),
    0
  );

  const attemptedUnits = CORE_UNITS.filter((u) => (unitProgress[u]?.quizAttempts || 0) > 0);
  const averageQuizScore =
    attemptedUnits.length > 0
      ? Math.round(
          attemptedUnits.reduce((sum, u) => sum + (unitProgress[u]?.quizBestScore || 0), 0) /
            attemptedUnits.length
        )
      : 0;

  const unreadAlertsCount = personalAlerts.filter((a) => !a.isRead).length;

  return (
    <LearningContext.Provider
      value={{
        authReady,
        isAuthenticated,
        authMode,
        authBusy,
        user,
        isAdmin,
        profile,
        unitProgress,
        activityLogs,
        personalAlerts,
        announcements,
        unreadAlertsCount,
        toasts,
        overallReadinessPercent,
        totalVideosCompleted,
        totalCircuitsTested,
        averageQuizScore,
        isAiTutorOpen,
        aiTutorContext,
        openAiTutor,
        closeAiTutor,
        isNotificationsOpen,
        setIsNotificationsOpen,
        dismissToast,
        registerWithCredentials,
        loginWithCredentials,
        signInWithGoogle,
        signOutUser,
        authError,
        authErrorKind,
        firebaseConsoleAuthUrl,
        clearAuthError,
        updateProfilePreferences,
        toggleBrowserAlerts,
        recordNotePageView,
        recordVideoCompleted,
        recordCircuitTested,
        recordQuizCompleted,
        recordPyqReviewed,
        recordAiQuestionAsked,
        sendPersonalAlert,
        sendBroadcastAnnouncement,
        markAlertRead,
        markAllAlertsRead,
        deleteAlert,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
};

export function useLearning(): LearningContextValue {
  const ctx = useContext(LearningContext);
  if (!ctx) {
    throw new Error('useLearning must be used inside LearningProvider');
  }
  return ctx;
}
