import { getApplicationDocRef, getAuthClient } from './firebaseClient.js';
import { getDoc, updateDoc } from 'firebase/firestore';

export async function fetchCurrentStudentApplication(studentId) {
  if (!studentId) {
    throw new Error('studentId is required to fetch application data');
  }

  const ref = getApplicationDocRef(studentId);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) {
    throw new Error(`Application not found for studentId: ${studentId}`);
  }

  return { id: snapshot.id, ...snapshot.data() };
}

export async function updateRequiredDocument(studentId, documentKey, payload) {
  if (!studentId || !documentKey) {
    throw new Error('studentId and documentKey are required');
  }

  const ref = getApplicationDocRef(studentId);
  await updateDoc(ref, {
    [`requiredDocuments.${documentKey}`]: payload
  });
}

export async function ensureStudentAuth() {
  await getAuthClient();
}
