import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from 'firebase/auth';
import {
  doc,
  enableNetwork,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/contacts.readonly',
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
] as const;

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

function createFirestoreClient() {
  try {
    return initializeFirestore(
      app,
      {
        experimentalForceLongPolling: true,
        experimentalLongPollingOptions: { timeoutSeconds: 15 },
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreClient();
export const auth = getAuth(app);

const provider = new GoogleAuthProvider();
WORKSPACE_SCOPES.forEach((scope) => {
  provider.addScope(scope);
});
provider.setCustomParameters({ prompt: 'select_account' });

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
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionProbeDone = false;
let connectionProbeInFlight: Promise<boolean> | null = null;

function isTransientOfflineError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const msg = error.message.toLowerCase();
  const code = (error as { code?: string }).code?.toLowerCase() ?? '';
  return (
    msg.includes('the client is offline') ||
    msg.includes('could not reach cloud firestore backend') ||
    code === 'unavailable' ||
    code === 'deadline-exceeded'
  );
}

async function checkFirestoreRestReachable(timeoutMs = 4000): Promise<boolean> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const basePath = `projects/${encodeURIComponent(
      firebaseConfig.projectId
    )}/databases/${encodeURIComponent(firebaseConfig.firestoreDatabaseId)}/documents`;
    const url = `https://firestore.googleapis.com/v1/${basePath}:batchGet?key=${encodeURIComponent(
      firebaseConfig.apiKey
    )}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      signal: controller.signal,
      body: JSON.stringify({
        documents: [`projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/test/connection`],
      }),
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

async function runConnectionProbe(retriesLeft = 1, attempt = 0): Promise<boolean> {
  if (!firebaseConfig.projectId || !firebaseConfig.firestoreDatabaseId) {
    console.error('Verifique a configuração do Firebase: projectId ou firestoreDatabaseId ausente.');
    return false;
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return false;
  }

  const reachable = await checkFirestoreRestReachable(4000);
  if (!reachable) {
    return false;
  }

  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    connectionProbeDone = true;
    return true;
  } catch (error) {
    if (isTransientOfflineError(error) && retriesLeft > 0) {
      const delayMs = 2000 * Math.pow(2, attempt);
      await new Promise((resolve) => window.setTimeout(resolve, delayMs));
      try {
        await enableNetwork(db);
      } catch {
        // Ignora falha ao reabilitar rede em caso de troca de aba
      }
      return runConnectionProbe(retriesLeft - 1, attempt + 1);
    }

    if (isTransientOfflineError(error)) {
      console.error('Verifique a configuração do Firebase: cliente offline.');
    }
    return false;
  }
}

export function testConnection(force = false): Promise<boolean> {
  if (typeof window === 'undefined') {
    return Promise.resolve(false);
  }
  if (connectionProbeDone && !force) {
    return Promise.resolve(true);
  }
  if (connectionProbeInFlight && !force) {
    return connectionProbeInFlight;
  }
  const probe = runConnectionProbe().finally(() => {
    if (connectionProbeInFlight === probe) {
      connectionProbeInFlight = null;
    }
  });
  connectionProbeInFlight = probe;
  return probe;
}

// In-memory OAuth access token cache (never stored in localStorage/sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export function initAuth(
  onAuthChange: (state: { user: User | null; accessToken: string | null }) => void
) {
  return onAuthStateChanged(auth, (user) => {
    if (!user) {
      cachedAccessToken = null;
      onAuthChange({ user: null, accessToken: null });
      return;
    }
    if (!isSigningIn) {
      onAuthChange({ user, accessToken: cachedAccessToken });
    }
  });
}

export async function googleSignIn(): Promise<{ user: User; accessToken: string }> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Não foi possível obter o token de acesso do Google Workspace.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export async function getAccessToken(): Promise<string | null> {
  return cachedAccessToken;
}

export async function logout(): Promise<void> {
  cachedAccessToken = null;
  await auth.signOut();
}
