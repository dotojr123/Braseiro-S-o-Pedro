import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import {
  Reservation,
  ReservationDraft,
  WorkspaceAppName,
  WorkspaceLogEntry,
} from '../types';
import { BLUEPRINT_LIMITS, clampText, validateReservationDraft } from '../utils/validation';
import { db, handleFirestoreError, OperationType } from './firebase';

function generateDocId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${randomPart}`;
}

export async function upsertUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const displayName = clampText(
    user.displayName || user.email?.split('@')[0] || 'Convidado',
    BLUEPRINT_LIMITS.DISPLAY_NAME_MAX
  );
  const email = clampText(user.email || '', BLUEPRINT_LIMITS.EMAIL_MAX);
  const photoURL = clampText(user.photoURL || '', BLUEPRINT_LIMITS.PHOTO_URL_MAX);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        displayName,
        email,
        photoURL,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid: user.uid,
        displayName,
        email,
        photoURL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listReservationsForPanel(uid: string): Promise<Reservation[]> {
  // Admin enxerga todas (inclusive as de visitantes); os demais só as próprias.
  try {
    const snap = await getDocs(
      query(collection(db, 'reservations'), orderBy('createdAt', 'desc'), limit(100))
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Reservation, 'id'>) }));
  } catch {
    return listUserReservations(uid);
  }
}

export async function listUserReservations(uid: string): Promise<Reservation[]> {
  const path = 'reservations';
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Reservation, 'id'>),
    }));
  } catch (error) {
    // Fallback without composite index requirement if index is still building
    try {
      const qFallback = query(
        collection(db, path),
        where('ownerId', '==', uid),
        limit(30)
      );
      const snap = await getDocs(qFallback);
      return snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Reservation, 'id'>),
      }));
    } catch (innerError) {
      handleFirestoreError(innerError, OperationType.LIST, path);
    }
  }
}

export async function createReservation(
  uid: string,
  draft: ReservationDraft
): Promise<Reservation> {
  const validation = validateReservationDraft(draft);
  if (!validation.valid) {
    const firstMsg = Object.values(validation.errors)[0] || 'Dados da reserva inválidos.';
    throw new Error(firstMsg);
  }

  const resId = generateDocId('res');
  const path = `reservations/${resId}`;
  const clean = validation.sanitized;

  const payload = {
    ownerId: uid,
    guestName: clean.guestName,
    guestEmail: clean.guestEmail,
    guestPhone: clean.guestPhone,
    date: clean.date,
    time: clean.time,
    partySize: clean.partySize,
    seating: clean.seating,
    notes: clean.notes,
    status: 'pendente' as const,
    calendarEventId: '',
    gmailMessageId: '',
    sheetSynced: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'reservations', resId), payload);
    return {
      id: resId,
      ...payload,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateReservationSync(
  reservationId: string,
  patch: Partial<Pick<Reservation, 'calendarEventId' | 'gmailMessageId' | 'sheetSynced' | 'notes'>>
): Promise<void> {
  const path = `reservations/${reservationId}`;
  const safePatch: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (typeof patch.calendarEventId === 'string') {
    safePatch.calendarEventId = clampText(patch.calendarEventId, BLUEPRINT_LIMITS.WORKSPACE_ID_MAX);
  }
  if (typeof patch.gmailMessageId === 'string') {
    safePatch.gmailMessageId = clampText(patch.gmailMessageId, BLUEPRINT_LIMITS.WORKSPACE_ID_MAX);
  }
  if (typeof patch.sheetSynced === 'boolean') {
    safePatch.sheetSynced = patch.sheetSynced;
  }
  if (typeof patch.notes === 'string') {
    safePatch.notes = clampText(patch.notes, BLUEPRINT_LIMITS.NOTES_MAX);
  }

  try {
    await updateDoc(doc(db, 'reservations', reservationId), safePatch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function cancelReservation(reservationId: string): Promise<void> {
  const path = `reservations/${reservationId}`;
  try {
    await updateDoc(doc(db, 'reservations', reservationId), {
      status: 'cancelada',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function logWorkspaceAction(
  uid: string,
  workspaceApp: WorkspaceAppName,
  summary: string
): Promise<WorkspaceLogEntry> {
  const logId = generateDocId('log');
  const path = `workspaceLogs/${logId}`;
  const safeSummary = clampText(summary, BLUEPRINT_LIMITS.LOG_SUMMARY_MAX);

  const payload = {
    ownerId: uid,
    workspaceApp,
    summary: safeSummary,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'workspaceLogs', logId), payload);
    return {
      id: logId,
      ...payload,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listWorkspaceLogs(uid: string): Promise<WorkspaceLogEntry[]> {
  const path = 'workspaceLogs';
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(15)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<WorkspaceLogEntry, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
