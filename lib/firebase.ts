'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  Firestore,
} from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';
import appletConfig from '../firebase-applet-config.json';

const firebaseConfig = {
  ...appletConfig,
  apiKey: appletConfig.apiKey || 'AIzaSyCd2g5LUTqkm7f0Vk9WbdgzEKVgCWom_YA',
  authDomain: appletConfig.authDomain || 'talallavilla.firebaseapp.com',
  projectId: appletConfig.projectId || 'talallavilla',
  storageBucket: appletConfig.storageBucket || 'talallavilla.firebasestorage.app',
  messagingSenderId: appletConfig.messagingSenderId || '622290605918',
  appId: appletConfig.appId || '1:622290605918:web:e0ef1d6d4c82a7b2bf21cf',
  measurementId: appletConfig.measurementId || 'G-FQY12VEYPR',
};

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

const configuredDbId =
  (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_FIRESTORE_DATABASE_ID) ||
  appletConfig.firestoreDatabaseId ||
  '(default)';

export const db: Firestore = getFirestore(app, configuredDbId);

export const defaultDb: Firestore | null =
  configuredDbId !== '(default)' ? getFirestore(app, '(default)') : null;

export const auth = getAuth(app);

// Initialize Firebase Analytics in browser when supported
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        getAnalytics(app);
      }
    })
    .catch(() => {
      // Ignore analytics blocked by adblockers or non-browser environments
    });
}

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

let connectionTested = false;

export async function testConnection() {
  if (typeof window === 'undefined' || connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined') {
  testConnection();
}
