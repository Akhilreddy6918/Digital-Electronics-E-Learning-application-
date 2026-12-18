import type {
  CoreUnitId,
  StudentProfileData,
  UnitProgressData,
  ActivityLogItem,
  StudentAlertItem,
} from '../contexts/LearningContext';

const LOCAL_ACCOUNTS_STORAGE_KEY = 'de_student_accounts_v1';
const CORE_UNITS: CoreUnitId[] = ['unit-1', 'unit-2', 'unit-3', 'unit-4', 'unit-5'];

interface LocalStoredAccount {
  id: string;
  identifier: string;
  identifierType: 'email' | 'mobile';
  saltHex: string;
  hashHex: string;
  profile: StudentProfileData;
  unitProgress: Record<CoreUnitId, UnitProgressData>;
  activityLogs: ActivityLogItem[];
  personalAlerts: StudentAlertItem[];
}

interface LocalAccountsStore {
  accounts: Record<string, LocalStoredAccount>;
  identifierIndex: Record<string, string>;
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function createEmptyUnit(unitId: CoreUnitId): UnitProgressData {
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
    'unit-1': createEmptyUnit('unit-1'),
    'unit-2': createEmptyUnit('unit-2'),
    'unit-3': createEmptyUnit('unit-3'),
    'unit-4': createEmptyUnit('unit-4'),
    'unit-5': createEmptyUnit('unit-5'),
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

function normalizeUnit(raw: unknown): CoreUnitId {
  if (typeof raw === 'string' && CORE_UNITS.includes(raw as CoreUnitId)) {
    return raw as CoreUnitId;
  }
  return 'unit-1';
}

function parseIdentifier(rawInput: string):
  | { valid: true; normalized: string; type: 'email' | 'mobile' }
  | { valid: false; error: string } {
  const trimmed = rawInput.trim();
  if (!trimmed || trimmed.length > 254) {
    return { valid: false, error: 'Please enter a valid email address or mobile number.' };
  }
  if (trimmed.includes('@')) {
    const email = trimmed.toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return { valid: false, error: 'Please enter a valid email address (e.g. name@college.edu).' };
    }
    return { valid: true, normalized: email, type: 'email' };
  }
  const stripped = trimmed.replace(/[\s\-().]/g, '');
  if (/^\+?[0-9]{10,15}$/.test(stripped)) {
    return { valid: true, normalized: stripped, type: 'mobile' };
  }
  return {
    valid: false,
    error: 'Enter a valid email address or 10 to 15 digit mobile number (e.g. 9876543210).',
  };
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.length % 2 === 0 ? hex : '0' + hex;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function timingSafeEqualHex(aHex: string, bHex: string): boolean {
  if (aHex.length !== bHex.length) return false;
  let diff = 0;
  for (let i = 0; i < aHex.length; i++) {
    diff |= aHex.charCodeAt(i) ^ bHex.charCodeAt(i);
  }
  return diff === 0;
}

async function derivePasswordHashHex(password: string, saltHex?: string): Promise<{ saltHex: string; hashHex: string }> {
  const saltBytes = saltHex
    ? hexToBytes(saltHex)
    : window.crypto.getRandomValues(new Uint8Array(16));
  const usedSaltHex = saltHex || bytesToHex(saltBytes);
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes.buffer as ArrayBuffer,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return {
    saltHex: usedSaltHex,
    hashHex: bytesToHex(new Uint8Array(derivedBits)),
  };
}

function loadLocalStore(): LocalAccountsStore {
  try {
    const raw = window.localStorage.getItem(LOCAL_ACCOUNTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LocalAccountsStore;
      if (parsed && typeof parsed === 'object' && parsed.accounts && parsed.identifierIndex) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted local store
  }
  return { accounts: {}, identifierIndex: {} };
}

function saveLocalStore(store: LocalAccountsStore): void {
  try {
    window.localStorage.setItem(LOCAL_ACCOUNTS_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota errors
  }
}

export async function localRegisterAccount(params: {
  displayName: string;
  identifier: string;
  password: string;
  branch?: string;
  targetExam?: string;
}): Promise<
  | {
      ok: true;
      token: string;
      profile: StudentProfileData;
      unitProgress: Record<CoreUnitId, UnitProgressData>;
      activityLogs: ActivityLogItem[];
      personalAlerts: StudentAlertItem[];
    }
  | { ok: false; error: string }
> {
  const parsed = parseIdentifier(params.identifier);
  if (!parsed.valid) return { ok: false, error: parsed.error };
  if (!params.password || params.password.length < 6 || params.password.length > 128) {
    return { ok: false, error: 'Password must be between 6 and 128 characters long.' };
  }
  const cleanName = params.displayName.trim().slice(0, 100);
  if (cleanName.length < 2) {
    return { ok: false, error: 'Please enter your full name (2 to 100 characters).' };
  }

  const store = loadLocalStore();
  if (store.identifierIndex[parsed.normalized]) {
    return {
      ok: false,
      error: `An account with this ${parsed.type === 'email' ? 'email' : 'mobile number'} already exists. Please sign in instead.`,
    };
  }

  const { saltHex, hashHex } = await derivePasswordHashHex(params.password);
  const randBytes = window.crypto.getRandomValues(new Uint8Array(10));
  const accountId = `local_${bytesToHex(randBytes)}`;
  const today = todayIsoDate();

  const record: LocalStoredAccount = {
    id: accountId,
    identifier: parsed.normalized,
    identifierType: parsed.type,
    saltHex,
    hashHex,
    profile: {
      uid: accountId,
      displayName: cleanName,
      identifier: parsed.normalized,
      identifierType: parsed.type,
      role: 'student',
      branch: (params.branch || 'B.Tech ECE').trim().slice(0, 60),
      targetExam: (params.targetExam || 'JNTUH R22').trim().slice(0, 60),
      xpPoints: 0,
      streakDays: 1,
      lastActiveDate: today,
      browserAlertsEnabled: false,
    },
    unitProgress: createDefaultProgressMap(),
    activityLogs: [],
    personalAlerts: [
      {
        id: `alt_${Date.now()}`,
        title: `Welcome, ${cleanName}`,
        message:
          'Your student account is active on this browser and your learning progress is saved automatically. Tap the AI Bitmoji helper anytime with questions!',
        severity: 'info',
        category: 'system',
        isRead: false,
        actionView: 'progress',
        createdAtMs: Date.now(),
      },
    ],
  };

  store.accounts[accountId] = record;
  store.identifierIndex[parsed.normalized] = accountId;
  saveLocalStore(store);

  return {
    ok: true,
    token: `local:${accountId}`,
    profile: record.profile,
    unitProgress: record.unitProgress,
    activityLogs: record.activityLogs,
    personalAlerts: record.personalAlerts,
  };
}

export async function localLoginWithCredentials(params: {
  identifier: string;
  password: string;
}): Promise<
  | {
      ok: true;
      token: string;
      profile: StudentProfileData;
      unitProgress: Record<CoreUnitId, UnitProgressData>;
      activityLogs: ActivityLogItem[];
      personalAlerts: StudentAlertItem[];
    }
  | { ok: false; error: string }
> {
  const parsed = parseIdentifier(params.identifier);
  if (!parsed.valid) return { ok: false, error: parsed.error };
  if (!params.password) return { ok: false, error: 'Please enter your password.' };

  const store = loadLocalStore();
  const accountId = store.identifierIndex[parsed.normalized];
  const record = accountId ? store.accounts[accountId] : undefined;
  if (!record) {
    return {
      ok: false,
      error: 'No student account found for this email or mobile on this browser yet. Switch to "Create Account" above to register in seconds.',
    };
  }

  const derived = await derivePasswordHashHex(params.password, record.saltHex);
  if (!timingSafeEqualHex(derived.hashHex, record.hashHex)) {
    return { ok: false, error: 'Incorrect password. Please check your password and try again.' };
  }

  const today = todayIsoDate();
  if (record.profile.lastActiveDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    record.profile.streakDays =
      record.profile.lastActiveDate === yesterday
        ? Math.min(3650, record.profile.streakDays + 1)
        : 1;
    record.profile.lastActiveDate = today;
    saveLocalStore(store);
  }

  return {
    ok: true,
    token: `local:${accountId}`,
    profile: record.profile,
    unitProgress: record.unitProgress,
    activityLogs: record.activityLogs,
    personalAlerts: record.personalAlerts,
  };
}

export function localSignInWithGoogleProfile(googleProfile: {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}): {
  token: string;
  profile: StudentProfileData;
  unitProgress: Record<CoreUnitId, UnitProgressData>;
  activityLogs: ActivityLogItem[];
  personalAlerts: StudentAlertItem[];
} {
  const normalizedEmail = googleProfile.email.trim().toLowerCase();
  const store = loadLocalStore();
  let accountId = store.identifierIndex[normalizedEmail];
  let record = accountId ? store.accounts[accountId] : undefined;
  const today = todayIsoDate();

  if (!record) {
    accountId = `google_${googleProfile.sub.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32)}`;
    const cleanName = googleProfile.name.trim().slice(0, 100) || 'Engineering Student';
    record = {
      id: accountId,
      identifier: normalizedEmail,
      identifierType: 'email',
      saltHex: 'google_oauth',
      hashHex: googleProfile.sub,
      profile: {
        uid: accountId,
        displayName: cleanName,
        identifier: normalizedEmail,
        identifierType: 'email',
        photoUrl: googleProfile.picture,
        role: normalizedEmail === 'drakshayanitanneru4@gmail.com' ? 'admin' : 'student',
        branch: 'B.Tech ECE / CSE',
        targetExam: 'JNTUH R22 Digital Electronics',
        xpPoints: 0,
        streakDays: 1,
        lastActiveDate: today,
        browserAlertsEnabled: false,
      },
      unitProgress: createDefaultProgressMap(),
      activityLogs: [],
      personalAlerts: [
        {
          id: `alt_${Date.now()}`,
          title: `Google Sign-In Active (${cleanName})`,
          message:
            'Your student workspace is linked to your Google account and learning progress is saved automatically.',
          severity: 'success',
          category: 'system',
          isRead: false,
          actionView: 'progress',
          createdAtMs: Date.now(),
        },
      ],
    };
    store.accounts[accountId] = record;
    store.identifierIndex[normalizedEmail] = accountId;
    saveLocalStore(store);
  } else {
    if (googleProfile.picture) {
      record.profile.photoUrl = googleProfile.picture;
    }
    if (record.profile.lastActiveDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      record.profile.streakDays =
        record.profile.lastActiveDate === yesterday
          ? Math.min(3650, record.profile.streakDays + 1)
          : 1;
      record.profile.lastActiveDate = today;
    }
    saveLocalStore(store);
  }

  return {
    token: `local:${accountId}`,
    profile: record.profile,
    unitProgress: record.unitProgress,
    activityLogs: record.activityLogs,
    personalAlerts: record.personalAlerts,
  };
}

export function localUpdateProfile(
  accountId: string,
  updates: {
    displayName?: string;
    branch?: string;
    targetExam?: string;
    browserAlertsEnabled?: boolean;
  }
) {
  const store = loadLocalStore();
  const record = store.accounts[accountId];
  if (!record) return null;
  if (updates.displayName && updates.displayName.trim().length >= 2) {
    record.profile.displayName = updates.displayName.trim().slice(0, 100);
  }
  if (updates.branch && updates.branch.trim()) {
    record.profile.branch = updates.branch.trim().slice(0, 60);
  }
  if (updates.targetExam && updates.targetExam.trim()) {
    record.profile.targetExam = updates.targetExam.trim().slice(0, 60);
  }
  if (typeof updates.browserAlertsEnabled === 'boolean') {
    record.profile.browserAlertsEnabled = updates.browserAlertsEnabled;
  }
  saveLocalStore(store);
  return record.profile;
}

export function localRecordLearningEvent(
  accountId: string,
  payload: Record<string, unknown>
): {
  profile: StudentProfileData;
  unitProgress: Record<CoreUnitId, UnitProgressData>;
  activityLogs: ActivityLogItem[];
  personalAlerts: StudentAlertItem[];
  generatedAlerts: StudentAlertItem[];
} | null {
  const store = loadLocalStore();
  const record = store.accounts[accountId];
  if (!record) return null;

  const eventType = typeof payload.eventType === 'string' ? payload.eventType : '';
  const unitKey = normalizeUnit(payload.unitId);
  const currentUnit = record.unitProgress[unitKey] ?? createEmptyUnit(unitKey);
  const prevMastery = currentUnit.masteryPercent;
  const unitNum = unitKey.replace('unit-', '');
  const generatedAlerts: StudentAlertItem[] = [];

  const pushXp = (xp: number, act: Omit<ActivityLogItem, 'id' | 'unitId' | 'xpEarned' | 'createdAtMs'>) => {
    record.profile.xpPoints = Math.min(1000000, record.profile.xpPoints + xp);
    const item: ActivityLogItem = {
      id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: act.type,
      title: act.title.slice(0, 160),
      unitId: unitKey,
      detail: act.detail.slice(0, 300),
      xpEarned: xp,
      createdAtMs: Date.now(),
    };
    record.activityLogs = [item, ...record.activityLogs].slice(0, 50);
  };

  const pushAlert = (alert: Omit<StudentAlertItem, 'id' | 'isRead' | 'createdAtMs'>) => {
    const item: StudentAlertItem = {
      id: `alt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: alert.title.slice(0, 140),
      message: alert.message.slice(0, 600),
      severity: alert.severity,
      category: alert.category,
      isRead: false,
      actionView: alert.actionView,
      createdAtMs: Date.now(),
    };
    record.personalAlerts = [item, ...record.personalAlerts].slice(0, 50);
    generatedAlerts.push(item);
  };

  if (eventType === 'notes') {
    const pageNum = typeof payload.pageNumber === 'number' ? Math.max(1, Math.min(500, Math.round(payload.pageNumber))) : 1;
    if (!currentUnit.notesPagesViewed.includes(pageNum)) {
      currentUnit.notesPagesViewed = [...currentUnit.notesPagesViewed, pageNum].slice(0, 100);
      currentUnit.masteryPercent = computeUnitMastery(currentUnit);
      pushXp(5, {
        type: 'notes',
        title: `Studied Unit ${unitNum} HandWritten Page ${pageNum}`,
        detail: `Completed page ${pageNum} review.`,
      });
    }
  } else if (eventType === 'video') {
    const vid = typeof payload.videoId === 'string' ? payload.videoId.trim().slice(0, 64) : '';
    const vTitle = typeof payload.title === 'string' ? payload.title.trim().slice(0, 120) : vid;
    if (vid && !currentUnit.videosCompleted.includes(vid)) {
      currentUnit.videosCompleted = [...currentUnit.videosCompleted, vid].slice(0, 100);
      currentUnit.masteryPercent = computeUnitMastery(currentUnit);
      pushXp(15, {
        type: 'video',
        title: `Completed Lecture: ${vTitle}`,
        detail: `Marked video ${vid} complete.`,
      });
    }
  } else if (eventType === 'circuit') {
    const cid = typeof payload.circuitId === 'string' ? payload.circuitId.trim().slice(0, 64) : '';
    const cName = typeof payload.title === 'string' ? payload.title.trim().slice(0, 120) : cid;
    if (cid && !currentUnit.circuitsTested.includes(cid)) {
      currentUnit.circuitsTested = [...currentUnit.circuitsTested, cid].slice(0, 50);
      currentUnit.masteryPercent = computeUnitMastery(currentUnit);
      pushXp(20, {
        type: 'circuit',
        title: `Simulated ${cName}`,
        detail: 'Tested truth table and live gate signals.',
      });
    }
  } else if (eventType === 'pyq') {
    const pKey = typeof payload.pyqKey === 'string' ? payload.pyqKey.trim().slice(0, 64) : '';
    const pTitle = typeof payload.title === 'string' ? payload.title.trim().slice(0, 120) : pKey;
    if (pKey && !currentUnit.pyqsReviewed.includes(pKey)) {
      currentUnit.pyqsReviewed = [...currentUnit.pyqsReviewed, pKey].slice(0, 50);
      currentUnit.masteryPercent = computeUnitMastery(currentUnit);
      pushXp(15, {
        type: 'pyq',
        title: `Reviewed PYQ Solution: ${pTitle}`,
        detail: 'Exam question and solution steps studied.',
      });
    }
  } else if (eventType === 'quiz') {
    const scorePct = typeof payload.scorePercent === 'number' ? Math.min(100, Math.max(0, Math.round(payload.scorePercent))) : 0;
    const correct = typeof payload.correctCount === 'number' ? Math.max(0, Math.round(payload.correctCount)) : 0;
    const total = typeof payload.totalQuestions === 'number' ? Math.max(1, Math.round(payload.totalQuestions)) : 20;
    currentUnit.quizBestScore = Math.max(currentUnit.quizBestScore, scorePct);
    currentUnit.quizAttempts = Math.min(10000, currentUnit.quizAttempts + 1);
    currentUnit.masteryPercent = computeUnitMastery(currentUnit);
    pushXp(50, {
      type: 'quiz',
      title: `Chapter ${unitNum} Quiz: ${scorePct}% (${correct}/${total})`,
      detail: `Attempt #${currentUnit.quizAttempts} saved.`,
    });
    if (scorePct >= 80) {
      pushAlert({
        title: `Quiz Distinction: ${scorePct}%`,
        message: `Great work on Chapter ${unitNum}! You answered ${correct} of ${total} correctly.`,
        severity: 'success',
        category: 'quiz',
        actionView: 'progress',
      });
    } else if (scorePct < 60) {
      pushAlert({
        title: `Revision Recommended: Chapter ${unitNum}`,
        message: `You scored ${scorePct}%. Tap the AI Bitmoji helper to review missed concepts.`,
        severity: 'warning',
        category: 'quiz',
        actionView: 'handwritten',
      });
    }
  } else if (eventType === 'ai') {
    const snippet = typeof payload.questionSnippet === 'string' ? payload.questionSnippet.trim().slice(0, 120) : 'Asked AI Tutor';
    pushXp(10, {
      type: 'ai',
      title: `AI Helper: ${snippet}`,
      detail: 'Resolved conceptual doubt with AI Helper.',
    });
  }

  record.unitProgress[unitKey] = currentUnit;
  if (prevMastery < 50 && currentUnit.masteryPercent >= 50) {
    pushAlert({
      title: `Unit ${unitNum} Halfway Milestone`,
      message: `You reached ${currentUnit.masteryPercent}% mastery in Unit ${unitNum}. Keep going!`,
      severity: 'success',
      category: 'milestone',
      actionView: 'progress',
    });
  } else if (prevMastery < 90 && currentUnit.masteryPercent >= 90) {
    pushAlert({
      title: `Unit ${unitNum} Mastered`,
      message: `Outstanding! You achieved ${currentUnit.masteryPercent}% readiness in Unit ${unitNum}.`,
      severity: 'success',
      category: 'milestone',
      actionView: 'progress',
    });
  }

  saveLocalStore(store);
  return {
    profile: record.profile,
    unitProgress: record.unitProgress,
    activityLogs: record.activityLogs,
    personalAlerts: record.personalAlerts,
    generatedAlerts,
  };
}

export function localManageAlert(
  accountId: string,
  action:
    | { type: 'create'; title: string; message: string; severity: StudentAlertItem['severity']; category: StudentAlertItem['category']; actionView?: string }
    | { type: 'read'; alertId: string }
    | { type: 'readAll' }
    | { type: 'delete'; alertId: string }
) {
  const store = loadLocalStore();
  const record = store.accounts[accountId];
  if (!record) return;
  if (action.type === 'create') {
    const item: StudentAlertItem = {
      id: `alt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: action.title.slice(0, 140),
      message: action.message.slice(0, 600),
      severity: action.severity,
      category: action.category,
      isRead: false,
      actionView: action.actionView,
      createdAtMs: Date.now(),
    };
    record.personalAlerts = [item, ...record.personalAlerts].slice(0, 50);
  } else if (action.type === 'read') {
    record.personalAlerts = record.personalAlerts.map((a) =>
      a.id === action.alertId ? { ...a, isRead: true } : a
    );
  } else if (action.type === 'readAll') {
    record.personalAlerts = record.personalAlerts.map((a) => ({ ...a, isRead: true }));
  } else if (action.type === 'delete') {
    record.personalAlerts = record.personalAlerts.filter((a) => a.id !== action.alertId);
  }
  saveLocalStore(store);
}
