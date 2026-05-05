import "server-only";
import { cert, getApps, initializeApp, applicationDefault, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getStorage, type Storage } from "firebase-admin/storage";

let adminApp: App | null = null;

function resolveProjectId(): string | undefined {
  return (
    process.env.APP_PROJECT_ID ??
    process.env.GCLOUD_PROJECT ??
    process.env.GOOGLE_CLOUD_PROJECT ??
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  );
}

function resolveStorageBucket(): string | undefined {
  return (
    process.env.APP_STORAGE_BUCKET ??
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
  );
}

function initAdmin(): App {
  if (adminApp) return adminApp;
  const existing = getApps();
  if (existing.length > 0) {
    adminApp = existing[0]!;
    return adminApp;
  }

  const projectId = resolveProjectId();
  const storageBucket = resolveStorageBucket();
  const saJson = process.env.APP_SERVICE_ACCOUNT_JSON;

  if (saJson && saJson.trim().length > 0) {
    const parsed = JSON.parse(saJson) as {
      project_id: string;
      client_email: string;
      private_key: string;
    };
    adminApp = initializeApp({
      credential: cert({
        projectId: parsed.project_id,
        clientEmail: parsed.client_email,
        privateKey: parsed.private_key.replace(/\\n/g, "\n"),
      }),
      projectId: projectId ?? parsed.project_id,
      storageBucket,
    });
  } else {
    adminApp = initializeApp({
      credential: applicationDefault(),
      projectId,
      storageBucket,
    });
  }
  return adminApp;
}

export function adminAuth(): Auth {
  return getAuth(initAdmin());
}

export function adminDb(): Firestore {
  return getFirestore(initAdmin());
}

export function adminStorage(): Storage {
  return getStorage(initAdmin());
}
