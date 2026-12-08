import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PRIMARY_DATA_DIR = path.resolve(__dirname, '.data');
const FALLBACK_DATA_DIR = path.resolve(os.tmpdir(), 'digital-electronics-auth-store');
let memoryStoreFallback: StoreSchema | null = null;

function resolveWritableDataDir(): string {
  for (const candidate of [PRIMARY_DATA_DIR, FALLBACK_DATA_DIR]) {
    try {
      if (!fs.existsSync(candidate)) {
        fs.mkdirSync(candidate, { recursive: true, mode: 0o700 });
      }
      fs.accessSync(candidate, fs.constants.R_OK | fs.constants.W_OK);
      const probeFile = path.resolve(candidate, 'accounts-store.json');
      if (!probeFile.startsWith(candidate + path.sep)) {
        continue;
      }
      if (fs.existsSync(probeFile)) {
        fs.accessSync(probeFile, fs.constants.R_OK | fs.constants.W_OK);
      }
      return candidate;
    } catch {
      // Try next writable candidate directory
    }
  }
  return FALLBACK_DATA_DIR;
}

// Per-process cryptographic fallback when SESSION_SECRET env var is unset
const EPHEMERAL_SESSION_KEY = crypto.randomBytes(32);

function getSessionSecretKey(): Buffer | string {
  const envSecret = process.env.SESSION_SECRET;
  if (envSecret && envSecret.trim().length >= 16) {
    return envSecret.trim();
  }
  return EPHEMERAL_SESSION_KEY;
}

export type CoreUnitKey = 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4' | 'unit-5';
const CORE_UNITS: CoreUnitKey[] = ['unit-1', 'unit-2', 'unit-3', 'unit-4', 'unit-5'];

export interface StoredUnitProgress {
  unitId: CoreUnitKey;
  notesPagesViewed: number[];
  videosCompleted: string[];
  circuitsTested: string[];
  pyqsReviewed: string[];
  quizBestScore: number;
  quizAttempts: number;
  masteryPercent: number;
}

export interface StoredActivityItem {
  id: string;
  type: 'quiz' | 'video' | 'notes' | 'circuit' | 'pyq' | 'ai';
  title: string;
  unitId: string;
  detail: string;
  xpEarned: number;
  createdAtMs: number;
}

export interface StoredAlertItem {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'success' | 'warning' | 'urgent';
  category: 'milestone' | 'quiz' | 'streak' | 'reminder' | 'system';
  isRead: boolean;
  actionView?: string;
  createdAtMs: number;
}

export interface StoredUserProfile {
  uid: string;
  displayName: string;
  identifier: string;
  identifierType: 'email' | 'mobile';
  role: 'student' | 'admin';
  branch: string;
  targetExam: string;
  xpPoints: number;
  streakDays: number;
  lastActiveDate: string;
  browserAlertsEnabled: boolean;
}

export interface StoredAccountRecord {
  id: string;
  identifier: string;
  identifierType: 'email' | 'mobile';
  passwordSalt: string;
  passwordHash: string;
  createdAtMs: number;
  profile: StoredUserProfile;
  unitProgress: Record<CoreUnitKey, StoredUnitProgress>;
  activityLogs: StoredActivityItem[];
  personalAlerts: StoredAlertItem[];
}

interface StoreSchema {
  accounts: Record<string, StoredAccountRecord>;
  identifierIndex: Record<string, string>;
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function createEmptyUnitProgress(unitId: CoreUnitKey): StoredUnitProgress {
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

function createDefaultProgressMap(): Record<CoreUnitKey, StoredUnitProgress> {
  return {
    'unit-1': createEmptyUnitProgress('unit-1'),
    'unit-2': createEmptyUnitProgress('unit-2'),
    'unit-3': createEmptyUnitProgress('unit-3'),
    'unit-4': createEmptyUnitProgress('unit-4'),
    'unit-5': createEmptyUnitProgress('unit-5'),
  };
}

export function normalizeUnitKey(raw: string): CoreUnitKey {
  if (CORE_UNITS.includes(raw as CoreUnitKey)) {
    return raw as CoreUnitKey;
  }
  return 'unit-1';
}

export function computeUnitMastery(u: StoredUnitProgress): number {
  const notesScore = Math.min(u.notesPagesViewed.length / 8, 1) * 20;
  const videosScore = Math.min(u.videosCompleted.length / 8, 1) * 25;
  const circuitsScore = Math.min(u.circuitsTested.length / 2, 1) * 20;
  const quizScore = (Math.min(Math.max(u.quizBestScore, 0), 100) / 100) * 25;
  const pyqScore = Math.min(u.pyqsReviewed.length / 2, 1) * 10;
  return Math.min(100, Math.round(notesScore + videosScore + circuitsScore + quizScore + pyqScore));
}

function loadStore(): StoreSchema {
  try {
    const dataDir = resolveWritableDataDir();
    const storePath = path.resolve(dataDir, 'accounts-store.json');
    if (storePath.startsWith(dataDir + path.sep) && fs.existsSync(storePath)) {
      const raw = fs.readFileSync(storePath, 'utf8');
      const parsed = JSON.parse(raw) as StoreSchema;
      if (parsed && typeof parsed === 'object' && parsed.accounts && parsed.identifierIndex) {
        memoryStoreFallback = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed to read auth store:', err);
  }
  if (memoryStoreFallback) {
    return memoryStoreFallback;
  }
  return { accounts: {}, identifierIndex: {} };
}

function saveStore(store: StoreSchema): void {
  memoryStoreFallback = store;
  const dataDir = resolveWritableDataDir();
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true, mode: 0o700 });
  }
  const storePath = path.resolve(dataDir, 'accounts-store.json');
  const tmpPath = path.resolve(dataDir, `accounts-store.${crypto.randomBytes(6).toString('hex')}.tmp`);
  if (!storePath.startsWith(dataDir + path.sep) || !tmpPath.startsWith(dataDir + path.sep)) {
    throw new Error('Invalid temp store path.');
  }
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpPath, storePath);
}

export function parseIdentifier(rawInput: unknown):
  | { valid: true; normalized: string; type: 'email' | 'mobile' }
  | { valid: false; error: string } {
  if (typeof rawInput !== 'string') {
    return { valid: false, error: 'Please enter an email address or mobile number.' };
  }
  const trimmed = rawInput.trim();
  if (!trimmed || trimmed.length > 254) {
    return { valid: false, error: 'Please enter a valid email address or mobile number.' };
  }

  if (trimmed.includes('@')) {
    const email = trimmed.toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email)) {
      return { valid: false, error: 'Please enter a valid email address (e.g. name@college.edu).' };
    }
    return { valid: true, normalized: email, type: 'email' };
  }

  // Normalize phone/mobile number (strip spaces, hyphens, parentheses)
  const stripped = trimmed.replace(/[\s\-().]/g, '');
  if (/^\+?[0-9]{10,15}$/.test(stripped)) {
    return { valid: true, normalized: stripped, type: 'mobile' };
  }

  return {
    valid: false,
    error: 'Enter a valid email address or 10 to 15 digit mobile number (e.g. 9876543210).',
  };
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasswordHash(password: string, saltHex: string, storedHashHex: string): boolean {
  try {
    const computed = crypto.scryptSync(password, saltHex, 64);
    const stored = Buffer.from(storedHashHex, 'hex');
    if (computed.length !== stored.length) return false;
    return crypto.timingSafeEqual(computed, stored);
  } catch {
    return false;
  }
}

export function issueSessionToken(accountId: string): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload = {
    sub: accountId,
    iat: nowSec,
    exp: nowSec + 12 * 60 * 60, // 12 hours
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sigHex = crypto
    .createHmac('sha256', getSessionSecretKey())
    .update(payloadB64)
    .digest('hex');
  return `${payloadB64}.${sigHex}`;
}

export function verifySessionToken(authHeader?: string): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;

  const payloadB64 = token.slice(0, dotIdx);
  const providedSigHex = token.slice(dotIdx + 1);
  if (!/^[a-f0-9]{64}$/i.test(providedSigHex)) return null;

  const expectedSigHex = crypto
    .createHmac('sha256', getSessionSecretKey())
    .update(payloadB64)
    .digest('hex');

  try {
    const a = Buffer.from(providedSigHex, 'hex');
    const b = Buffer.from(expectedSigHex, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      sub?: unknown;
      exp?: unknown;
    };
    if (typeof decoded.sub !== 'string' || typeof decoded.exp !== 'number') return null;
    if (Math.floor(Date.now() / 1000) > decoded.exp) return null;
    return decoded.sub;
  } catch {
    return null;
  }
}

// Simple in-memory rate limiter against repeated credential guessing
const loginAttempts = new Map<string, { count: number; resetAtMs: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now > entry.resetAtMs) {
    loginAttempts.set(key, { count: 1, resetAtMs: now + 5 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 12) {
    return false;
  }
  entry.count += 1;
  return true;
}

function clearRateLimit(key: string): void {
  loginAttempts.delete(key);
}

export function sanitizeAccountView(record: StoredAccountRecord) {
  return {
    profile: record.profile,
    unitProgress: record.unitProgress,
    activityLogs: record.activityLogs,
    personalAlerts: record.personalAlerts,
  };
}

export function registerAccount(params: {
  displayName: unknown;
  identifier: unknown;
  password: unknown;
  branch?: unknown;
  targetExam?: unknown;
}):
  | { ok: true; token: string; account: StoredAccountRecord }
  | { ok: false; status: number; error: string } {
  const parsedId = parseIdentifier(params.identifier);
  if (!parsedId.valid) {
    return { ok: false, status: 400, error: parsedId.error };
  }

  if (typeof params.password !== 'string' || params.password.length < 6 || params.password.length > 128) {
    return {
      ok: false,
      status: 400,
      error: 'Password must be between 6 and 128 characters long.',
    };
  }

  const rawName = typeof params.displayName === 'string' ? params.displayName.trim() : '';
  if (!rawName || rawName.length < 2 || rawName.length > 100) {
    return {
      ok: false,
      status: 400,
      error: 'Please enter your full name (2 to 100 characters).',
    };
  }

  const branch =
    typeof params.branch === 'string' && params.branch.trim()
      ? params.branch.trim().slice(0, 60)
      : 'ECE / CSE';
  const targetExam =
    typeof params.targetExam === 'string' && params.targetExam.trim()
      ? params.targetExam.trim().slice(0, 60)
      : 'JNTUH R22';

  const store = loadStore();
  if (store.identifierIndex[parsedId.normalized]) {
    return {
      ok: false,
      status: 409,
      error: `An account with this ${parsedId.type === 'email' ? 'email' : 'mobile number'} already exists. Please sign in instead.`,
    };
  }

  const accountId = `acct_${crypto.randomBytes(12).toString('hex')}`;
  const { salt, hash } = hashPassword(params.password);
  const today = todayIsoDate();
  const nowMs = Date.now();

  const record: StoredAccountRecord = {
    id: accountId,
    identifier: parsedId.normalized,
    identifierType: parsedId.type,
    passwordSalt: salt,
    passwordHash: hash,
    createdAtMs: nowMs,
    profile: {
      uid: accountId,
      displayName: rawName,
      identifier: parsedId.normalized,
      identifierType: parsedId.type,
      role: 'student',
      branch,
      targetExam,
      xpPoints: 0,
      streakDays: 1,
      lastActiveDate: today,
      browserAlertsEnabled: false,
    },
    unitProgress: createDefaultProgressMap(),
    activityLogs: [],
    personalAlerts: [
      {
        id: `alt_${crypto.randomBytes(6).toString('hex')}`,
        title: `Welcome, ${rawName}`,
        message:
          'Your student account is active and all progress across HandWritten Notes, Videos, Circuits, and Quizzes is saved automatically. Tap the AI Bitmoji helper anytime with questions!',
        severity: 'info',
        category: 'system',
        isRead: false,
        actionView: 'progress',
        createdAtMs: nowMs,
      },
    ],
  };

  store.accounts[accountId] = record;
  store.identifierIndex[parsedId.normalized] = accountId;
  saveStore(store);

  const token = issueSessionToken(accountId);
  return { ok: true, token, account: record };
}

export function loginWithCredentials(params: {
  identifier: unknown;
  password: unknown;
}):
  | { ok: true; token: string; account: StoredAccountRecord }
  | { ok: false; status: number; error: string } {
  const parsedId = parseIdentifier(params.identifier);
  if (!parsedId.valid) {
    return { ok: false, status: 400, error: parsedId.error };
  }

  if (typeof params.password !== 'string' || !params.password) {
    return { ok: false, status: 400, error: 'Please enter your password.' };
  }

  if (!checkRateLimit(parsedId.normalized)) {
    return {
      ok: false,
      status: 429,
      error: 'Too many login attempts. Please wait a few minutes and try again.',
    };
  }

  const store = loadStore();
  const accountId = store.identifierIndex[parsedId.normalized];
  if (!accountId || !store.accounts[accountId]) {
    return {
      ok: false,
      status: 401,
      error: 'Invalid email / mobile number or password.',
    };
  }

  const record = store.accounts[accountId];
  const validPass = verifyPasswordHash(params.password, record.passwordSalt, record.passwordHash);
  if (!validPass) {
    return {
      ok: false,
      status: 401,
      error: 'Invalid email / mobile number or password.',
    };
  }

  clearRateLimit(parsedId.normalized);

  // Update consecutive streak date on verified login
  const today = todayIsoDate();
  if (record.profile.lastActiveDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    record.profile.streakDays =
      record.profile.lastActiveDate === yesterday
        ? Math.min(3650, record.profile.streakDays + 1)
        : 1;
    record.profile.lastActiveDate = today;
    saveStore(store);
  }

  const token = issueSessionToken(accountId);
  return { ok: true, token, account: record };
}

export function getAccountById(accountId: string): StoredAccountRecord | null {
  const store = loadStore();
  return store.accounts[accountId] ?? null;
}

export function updateAccountProfile(
  accountId: string,
  updates: {
    displayName?: unknown;
    branch?: unknown;
    targetExam?: unknown;
    browserAlertsEnabled?: unknown;
  }
): StoredAccountRecord | null {
  const store = loadStore();
  const record = store.accounts[accountId];
  if (!record) return null;

  if (typeof updates.displayName === 'string' && updates.displayName.trim().length >= 2) {
    record.profile.displayName = updates.displayName.trim().slice(0, 100);
  }
  if (typeof updates.branch === 'string' && updates.branch.trim()) {
    record.profile.branch = updates.branch.trim().slice(0, 60);
  }
  if (typeof updates.targetExam === 'string' && updates.targetExam.trim()) {
    record.profile.targetExam = updates.targetExam.trim().slice(0, 60);
  }
  if (typeof updates.browserAlertsEnabled === 'boolean') {
    record.profile.browserAlertsEnabled = updates.browserAlertsEnabled;
  }

  saveStore(store);
  return record;
}

export function recordAccountLearningEvent(
  accountId: string,
  payload: {
    eventType?: unknown;
    unitId?: unknown;
    pageNumber?: unknown;
    videoId?: unknown;
    circuitId?: unknown;
    pyqKey?: unknown;
    title?: unknown;
    scorePercent?: unknown;
    correctCount?: unknown;
    totalQuestions?: unknown;
    questionSnippet?: unknown;
  }
): {
  account: StoredAccountRecord;
  generatedAlerts: StoredAlertItem[];
} | null {
  const store = loadStore();
  const record = store.accounts[accountId];
  if (!record) return null;

  const eventType = typeof payload.eventType === 'string' ? payload.eventType : '';
  const unitKey = normalizeUnitKey(typeof payload.unitId === 'string' ? payload.unitId : 'unit-1');
  const currentUnit = record.unitProgress[unitKey] ?? createEmptyUnitProgress(unitKey);
  const prevMastery = currentUnit.masteryPercent;
  const generatedAlerts: StoredAlertItem[] = [];
  const unitNum = unitKey.replace('unit-', '');

  const pushXpAndActivity = (
    xp: number,
    act: {
      type: StoredActivityItem['type'];
      title: string;
      detail: string;
    }
  ) => {
    const today = todayIsoDate();
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (record.profile.lastActiveDate !== today) {
      record.profile.streakDays =
        record.profile.lastActiveDate === yesterday
          ? Math.min(3650, record.profile.streakDays + 1)
          : 1;
      record.profile.lastActiveDate = today;
    }
    record.profile.xpPoints = Math.min(1000000, record.profile.xpPoints + xp);

    const logItem: StoredActivityItem = {
      id: `act_${crypto.randomBytes(6).toString('hex')}`,
      type: act.type,
      title: act.title.slice(0, 160),
      unitId: unitKey,
      detail: act.detail.slice(0, 300),
      xpEarned: xp,
      createdAtMs: Date.now(),
    };
    record.activityLogs = [logItem, ...record.activityLogs].slice(0, 50);
  };

  const pushAlert = (alert: Omit<StoredAlertItem, 'id' | 'isRead' | 'createdAtMs'>) => {
    const item: StoredAlertItem = {
      id: `alt_${crypto.randomBytes(6).toString('hex')}`,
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
    const pageNum = typeof payload.pageNumber === 'number' && Number.isFinite(payload.pageNumber)
      ? Math.max(1, Math.min(500, Math.round(payload.pageNumber)))
      : 1;
    if (!currentUnit.notesPagesViewed.includes(pageNum)) {
      currentUnit.notesPagesViewed = [...currentUnit.notesPagesViewed, pageNum].slice(0, 100);
      currentUnit.masteryPercent = computeUnitMastery(currentUnit);
      pushXpAndActivity(5, {
        type: 'notes',
        title: `Studied Unit ${unitNum} HandWritten Page ${pageNum}`,
        detail: `Completed page ${pageNum} review.`,
      });
    }
  } else if (eventType === 'video') {
    const vid = typeof payload.videoId === 'string' ? payload.videoId.trim().slice(0, 64) : '';
    const vidTitle = typeof payload.title === 'string' ? payload.title.trim().slice(0, 120) : vid;
    if (vid && !currentUnit.videosCompleted.includes(vid)) {
      currentUnit.videosCompleted = [...currentUnit.videosCompleted, vid].slice(0, 100);
      currentUnit.masteryPercent = computeUnitMastery(currentUnit);
      pushXpAndActivity(15, {
        type: 'video',
        title: `Completed Lecture: ${vidTitle}`,
        detail: `Marked video ${vid} complete.`,
      });
    }
  } else if (eventType === 'circuit') {
    const cid = typeof payload.circuitId === 'string' ? payload.circuitId.trim().slice(0, 64) : '';
    const cName = typeof payload.title === 'string' ? payload.title.trim().slice(0, 120) : cid;
    if (cid && !currentUnit.circuitsTested.includes(cid)) {
      currentUnit.circuitsTested = [...currentUnit.circuitsTested, cid].slice(0, 50);
      currentUnit.masteryPercent = computeUnitMastery(currentUnit);
      pushXpAndActivity(20, {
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
      pushXpAndActivity(15, {
        type: 'pyq',
        title: `Reviewed PYQ Solution: ${pTitle}`,
        detail: 'Exam question and solution steps studied.',
      });
    }
  } else if (eventType === 'quiz') {
    const scorePct = typeof payload.scorePercent === 'number' && Number.isFinite(payload.scorePercent)
      ? Math.min(100, Math.max(0, Math.round(payload.scorePercent)))
      : 0;
    const correct = typeof payload.correctCount === 'number' ? Math.max(0, Math.round(payload.correctCount)) : 0;
    const total = typeof payload.totalQuestions === 'number' ? Math.max(1, Math.round(payload.totalQuestions)) : 20;

    currentUnit.quizBestScore = Math.max(currentUnit.quizBestScore, scorePct);
    currentUnit.quizAttempts = Math.min(10000, currentUnit.quizAttempts + 1);
    currentUnit.masteryPercent = computeUnitMastery(currentUnit);

    pushXpAndActivity(50, {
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
        message: `You scored ${scorePct}%. Tap the AI Bitmoji helper to walk through the missed concepts or review HandWritten Notes.`,
        severity: 'warning',
        category: 'quiz',
        actionView: 'handwritten',
      });
    }
  } else if (eventType === 'ai') {
    const snippet =
      typeof payload.questionSnippet === 'string' && payload.questionSnippet.trim()
        ? payload.questionSnippet.trim().slice(0, 120)
        : 'Asked AI Tutor';
    pushXpAndActivity(10, {
      type: 'ai',
      title: `AI Helper: ${snippet}`,
      detail: 'Resolved conceptual doubt with AI Helper.',
    });
  }

  record.unitProgress[unitKey] = currentUnit;

  // Check unit mastery milestones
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

  saveStore(store);
  return { account: record, generatedAlerts };
}

export function createAccountPersonalAlert(
  accountId: string,
  payload: {
    title: unknown;
    message: unknown;
    severity: unknown;
    category: unknown;
    actionView?: unknown;
  }
): { account: StoredAccountRecord; alert: StoredAlertItem } | null {
  const store = loadStore();
  const record = store.accounts[accountId];
  if (!record) return null;

  const title = typeof payload.title === 'string' ? payload.title.trim().slice(0, 140) : '';
  const message = typeof payload.message === 'string' ? payload.message.trim().slice(0, 600) : '';
  if (!title || !message) return null;

  const sev = ['info', 'success', 'warning', 'urgent'].includes(String(payload.severity))
    ? (payload.severity as StoredAlertItem['severity'])
    : 'info';
  const cat = ['milestone', 'quiz', 'streak', 'reminder', 'system'].includes(String(payload.category))
    ? (payload.category as StoredAlertItem['category'])
    : 'reminder';
  const actionView =
    typeof payload.actionView === 'string' && payload.actionView.trim()
      ? payload.actionView.trim().slice(0, 40)
      : undefined;

  const alert: StoredAlertItem = {
    id: `alt_${crypto.randomBytes(6).toString('hex')}`,
    title,
    message,
    severity: sev,
    category: cat,
    isRead: false,
    actionView,
    createdAtMs: Date.now(),
  };

  record.personalAlerts = [alert, ...record.personalAlerts].slice(0, 50);
  saveStore(store);
  return { account: record, alert };
}

export function markAccountAlertRead(accountId: string, alertId: string): boolean {
  const store = loadStore();
  const record = store.accounts[accountId];
  if (!record) return false;
  record.personalAlerts = record.personalAlerts.map((a) =>
    a.id === alertId ? { ...a, isRead: true } : a
  );
  saveStore(store);
  return true;
}

export function markAllAccountAlertsRead(accountId: string): boolean {
  const store = loadStore();
  const record = store.accounts[accountId];
  if (!record) return false;
  record.personalAlerts = record.personalAlerts.map((a) => ({ ...a, isRead: true }));
  saveStore(store);
  return true;
}

export function deleteAccountAlert(accountId: string, alertId: string): boolean {
  const store = loadStore();
  const record = store.accounts[accountId];
  if (!record) return false;
  record.personalAlerts = record.personalAlerts.filter((a) => a.id !== alertId);
  saveStore(store);
  return true;
}
