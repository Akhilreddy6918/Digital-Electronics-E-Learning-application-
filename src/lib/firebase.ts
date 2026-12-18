import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  doc,
  getDocFromServer,
  Firestore,
} from 'firebase/firestore';
import defaultFirebaseConfig from '../../firebase-applet-config.json';

function isPlaceholderValue(val: string): boolean {
  const lower = val.toLowerCase();
  return (
    !val.trim() ||
    lower.includes('1234567890') ||
    lower.includes('abcdef') ||
    lower.includes('fghij') ||
    lower.includes('my_') ||
    lower.includes('your-') ||
    lower.includes('your_') ||
    lower.includes('placeholder') ||
    lower === 'digital-electronics-app'
  );
}

function cleanEnv(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim() : '';
}

function isAiStudioOrLocalHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.endsWith('.run.app')
  );
}

function resolveFirebaseConfig() {
  if (isAiStudioOrLocalHost()) {
    return defaultFirebaseConfig;
  }

  const customApiKey = cleanEnv(import.meta.env.VITE_FIREBASE_API_KEY);
  const customAuthDomain = cleanEnv(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN);
  const customProjectId = cleanEnv(import.meta.env.VITE_FIREBASE_PROJECT_ID);
  const customAppId = cleanEnv(import.meta.env.VITE_FIREBASE_APP_ID);
  const customDbId = cleanEnv(import.meta.env.VITE_FIREBASE_DATABASE_ID);
  const customStorageBucket = cleanEnv(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET);
  const customSenderId = cleanEnv(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID);

  const hasValidCompleteOverride =
    customApiKey.startsWith('AIza') &&
    !isPlaceholderValue(customApiKey) &&
    customAuthDomain.includes('.') &&
    !customAuthDomain.endsWith('.apps.googleusercontent.com') &&
    !isPlaceholderValue(customAuthDomain) &&
    customProjectId.length >= 4 &&
    !isPlaceholderValue(customProjectId) &&
    customAppId.includes(':') &&
    !isPlaceholderValue(customAppId);

  if (!hasValidCompleteOverride) {
    return defaultFirebaseConfig;
  }

  return {
    ...defaultFirebaseConfig,
    apiKey: customApiKey,
    authDomain: customAuthDomain,
    projectId: customProjectId,
    appId: customAppId,
    firestoreDatabaseId:
      customDbId && !isPlaceholderValue(customDbId) ? customDbId : '',
    storageBucket:
      customStorageBucket && !isPlaceholderValue(customStorageBucket)
        ? customStorageBucket
        : `${customProjectId}.firebasestorage.app`,
    messagingSenderId:
      customSenderId && !isPlaceholderValue(customSenderId)
        ? customSenderId
        : defaultFirebaseConfig.messagingSenderId,
  };
}

export const effectiveFirebaseConfig = resolveFirebaseConfig();

const app = getApps().length > 0 ? getApp() : initializeApp(effectiveFirebaseConfig);

function createFirestoreClient(): Firestore {
  const dbId = effectiveFirebaseConfig.firestoreDatabaseId || undefined;
  try {
    return initializeFirestore(
      app,
      { experimentalAutoDetectLongPolling: true },
      dbId
    );
  } catch {
    return dbId ? getFirestore(app, dbId) : getFirestore(app);
  }
}

export const db = createFirestoreClient();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return;
  }
  const probe = () => getDocFromServer(doc(db, 'test', 'connection'));
  try {
    await probe();
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      // Allow experimentalAutoDetectLongPolling to finish negotiating transport and retry once
      await new Promise((resolve) => setTimeout(resolve, 1200));
      try {
        await probe();
      } catch (retryError) {
        if (
          retryError instanceof Error &&
          retryError.message.includes('the client is offline')
        ) {
          console.warn('Firestore connection probe is temporarily offline; continuing with auth fallback.');
        }
      }
    }
  }
}

void testConnection();
