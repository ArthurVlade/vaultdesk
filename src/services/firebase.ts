import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { AgentProfile, LiveNote, QuickReply } from '../types/helpdesk';
import { BLUEPRINT_LIMITS, generateSafeDocId } from '../utils/validation';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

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

/**
 * Startup connectivity validation required by Firebase Integration Skill.
 */
export async function testFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function signInAgentWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutAgent() {
  return signOut(auth);
}

/**
 * Ensures the signed-in verified agent has a minimal non-PII profile document at `/agents/{uid}`
 * so team-shared Firestore rules recognize them as a verified team member.
 */
export async function ensureAgentProfile(params: {
  uid: string;
  displayName: string;
  email?: string | null;
}): Promise<AgentProfile> {
  const path = `agents/${params.uid}`;
  const ref = doc(db, 'agents', params.uid);
  const safeDisplayName = (params.displayName.trim() || 'Support Agent').slice(
    0,
    BLUEPRINT_LIMITS.DISPLAY_NAME_MAX
  );

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: params.uid,
        displayName: String(data.displayName || safeDisplayName),
        role: data.role === 'admin' ? 'admin' : 'agent',
        email: params.email,
      };
    }

    const role: 'agent' | 'admin' =
      params.email === 'harismian21@gmail.com' ? 'admin' : 'agent';

    await setDoc(ref, {
      uid: params.uid,
      displayName: safeDisplayName,
      role,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      uid: params.uid,
      displayName: safeDisplayName,
      role,
      email: params.email,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeTeamLiveNotes(
  onData: (notes: LiveNote[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'liveNotes';
  const q = query(
    collection(db, path),
    where('visibility', '==', 'team'),
    orderBy('updatedAt', 'desc'),
    limit(60)
  );
  return onSnapshot(
    q,
    (snap) => {
      const notes: LiveNote[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          date: String(data.date || ''),
          topic: String(data.topic || ''),
          issue: String(data.issue || ''),
          fix: String(data.fix || ''),
          status: data.status === 'Archived' ? 'Archived' : 'Active',
          authorName: String(data.authorName || 'Agent'),
          ownerId: String(data.ownerId || ''),
          visibility: 'team',
          createdAt: data.createdAt?.toDate?.()?.toISOString?.(),
          updatedAt: data.updatedAt?.toDate?.()?.toISOString?.(),
        };
      });
      onData(notes);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createFirestoreLiveNote(input: {
  date: string;
  topic: string;
  issue: string;
  fix: string;
  authorName: string;
  ownerId: string;
}): Promise<string> {
  const id = generateSafeDocId('note');
  const path = `liveNotes/${id}`;
  try {
    await setDoc(doc(db, 'liveNotes', id), {
      id,
      date: input.date.slice(0, 10),
      topic: input.topic.trim().slice(0, BLUEPRINT_LIMITS.NOTE_TOPIC_MAX),
      issue: input.issue.trim().slice(0, BLUEPRINT_LIMITS.NOTE_ISSUE_MAX),
      fix: input.fix.trim().slice(0, BLUEPRINT_LIMITS.NOTE_FIX_MAX),
      status: 'Active',
      authorName: (input.authorName.trim() || 'Support Agent').slice(
        0,
        BLUEPRINT_LIMITS.DISPLAY_NAME_MAX
      ),
      ownerId: input.ownerId,
      visibility: 'team',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFirestoreLiveNote(
  noteId: string,
  updates: Partial<Pick<LiveNote, 'date' | 'topic' | 'issue' | 'fix' | 'status'>>
): Promise<void> {
  const path = `liveNotes/${noteId}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (updates.date !== undefined) payload.date = updates.date.slice(0, 10);
  if (updates.topic !== undefined) payload.topic = updates.topic.trim().slice(0, BLUEPRINT_LIMITS.NOTE_TOPIC_MAX);
  if (updates.issue !== undefined) payload.issue = updates.issue.trim().slice(0, BLUEPRINT_LIMITS.NOTE_ISSUE_MAX);
  if (updates.fix !== undefined) payload.fix = updates.fix.trim().slice(0, BLUEPRINT_LIMITS.NOTE_FIX_MAX);
  if (updates.status !== undefined) payload.status = updates.status;

  try {
    await updateDoc(doc(db, 'liveNotes', noteId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFirestoreLiveNote(noteId: string): Promise<void> {
  const path = `liveNotes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'liveNotes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeTeamQuickReplies(
  onData: (replies: QuickReply[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'quickReplies';
  const q = query(
    collection(db, path),
    where('visibility', '==', 'team'),
    orderBy('updatedAt', 'desc'),
    limit(60)
  );
  return onSnapshot(
    q,
    (snap) => {
      const replies: QuickReply[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          category: data.category,
          scenario: String(data.scenario || ''),
          subtitle: String(data.subtitle || ''),
          reply: String(data.reply || ''),
          source: 'Team Quick Replies (Cloud Sync)',
          ownerId: String(data.ownerId || ''),
          visibility: 'team',
          isBuiltIn: false,
        };
      });
      onData(replies);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createFirestoreQuickReply(input: {
  category: QuickReply['category'];
  scenario: string;
  subtitle: string;
  reply: string;
  ownerId: string;
}): Promise<string> {
  const id = generateSafeDocId('qr');
  const path = `quickReplies/${id}`;
  try {
    await setDoc(doc(db, 'quickReplies', id), {
      id,
      category: input.category,
      scenario: input.scenario.trim().slice(0, BLUEPRINT_LIMITS.REPLY_SCENARIO_MAX),
      subtitle: input.subtitle.trim().slice(0, BLUEPRINT_LIMITS.REPLY_SUBTITLE_MAX),
      reply: input.reply.trim().slice(0, BLUEPRINT_LIMITS.REPLY_BODY_MAX),
      ownerId: input.ownerId,
      visibility: 'team',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteFirestoreQuickReply(replyId: string): Promise<void> {
  const path = `quickReplies/${replyId}`;
  try {
    await deleteDoc(doc(db, 'quickReplies', replyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
