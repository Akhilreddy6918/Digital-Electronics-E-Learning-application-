export interface VerifiedGoogleProfile {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

interface GoogleTokenClient {
  requestAccessToken: (opts?: { prompt?: string }) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (resp: GoogleTokenResponse) => void;
            error_callback?: (err: { type?: string; message?: string }) => void;
          }) => GoogleTokenClient;
        };
      };
    };
  }
}

let gsiScriptPromise: Promise<void> | null = null;

export function getConfiguredGoogleClientId(): string {
  const raw = (import.meta as { env?: Record<string, string | undefined> }).env
    ?.VITE_GOOGLE_CLIENT_ID;
  const val = typeof raw === 'string' ? raw.trim() : '';
  if (!val) return '';
  const lower = val.toLowerCase();
  if (
    lower.includes('1234567890') ||
    lower.includes('abcdef') ||
    lower.includes('fghij') ||
    lower.includes('your-') ||
    lower.includes('placeholder') ||
    !val.endsWith('.apps.googleusercontent.com')
  ) {
    return '';
  }
  return val;
}

function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Sign-In requires a browser environment.'));
  }
  if (window.google?.accounts?.oauth2) {
    return Promise.resolve();
  }
  if (gsiScriptPromise) {
    return gsiScriptPromise;
  }

  gsiScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Failed to load Google Sign-In script.')),
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gsiScriptPromise = null;
      reject(new Error('Unable to reach Google Sign-In service. Check your network connection.'));
    };
    document.head.appendChild(script);
  });

  return gsiScriptPromise;
}

export async function signInWithGoogleIdentityServices(
  clientId: string
): Promise<VerifiedGoogleProfile> {
  await loadGoogleIdentityScript();
  const oauth2 = window.google?.accounts?.oauth2;
  if (!oauth2) {
    throw new Error('Google Sign-In SDK did not initialize cleanly.');
  }

  const accessToken = await new Promise<string>((resolve, reject) => {
    const client = oauth2.initTokenClient({
      client_id: clientId,
      scope: 'openid email profile',
      callback: (resp: GoogleTokenResponse) => {
        if (resp.error || !resp.access_token) {
          reject(
            new Error(
              resp.error_description ||
                resp.error ||
                'Google Sign-In was cancelled before completion.'
            )
          );
          return;
        }
        resolve(resp.access_token);
      },
      error_callback: (err) => {
        reject(new Error(err.message || err.type || 'Google Sign-In popup could not open.'));
      },
    });
    client.requestAccessToken({ prompt: 'select_account' });
  });

  const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!userInfoRes.ok) {
    throw new Error('Unable to verify your Google account profile.');
  }

  const info = (await userInfoRes.json()) as {
    sub?: string;
    email?: string;
    email_verified?: boolean;
    name?: string;
    picture?: string;
  };

  if (!info.email || !info.sub) {
    throw new Error('Google account email could not be verified.');
  }

  return {
    sub: info.sub,
    email: info.email.toLowerCase(),
    name: (info.name || info.email.split('@')[0] || 'Engineering Student').slice(0, 100),
    picture: typeof info.picture === 'string' ? info.picture : undefined,
  };
}
