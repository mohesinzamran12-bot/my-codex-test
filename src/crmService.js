import { getApplicationsCollection, getApplicationDocRef, getAuthClient, getDatabase } from './firebaseClient.js';
import { arrayUnion, getDocs, updateDoc, setDoc, query, where } from 'firebase/firestore';

export async function listApplications({ advisorId, applicationStatus } = {}) {
  const db = getDatabase();
  let applicationsQuery = getApplicationsCollection(db);

  const constraints = [];
  if (advisorId) {
    constraints.push(where('advisorId', '==', advisorId));
  }
  if (applicationStatus) {
    constraints.push(where('applicationStatus', '==', applicationStatus));
  }

  if (constraints.length) {
    applicationsQuery = query(applicationsQuery, ...constraints);
  }

  const snapshot = await getDocs(applicationsQuery);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

export async function upsertApplication(application) {
  if (!application || !application.studentId) {
    throw new Error('Application must include a studentId');
  }

  const ref = getApplicationDocRef(application.studentId);
  await setDoc(ref, application, { merge: true });
  return application.studentId;
}

export async function updateApplicationStatus(studentId, status) {
  if (!studentId || !status) {
    throw new Error('Both studentId and status are required');
  }

  const ref = getApplicationDocRef(studentId);
  await updateDoc(ref, { applicationStatus: status });
}

export async function appendMessage(studentId, message) {
  if (!studentId || !message) {
    throw new Error('studentId and message are required');
  }

  const normalizedMessages = normalizeMessages(message);
  const ref = getApplicationDocRef(studentId);
  await updateDoc(ref, {
    messages: arrayUnion(...normalizedMessages)
  });
}

function normalizeMessages(message) {
  const now = new Date().toISOString();
  if (Array.isArray(message)) {
    return message.map((entry) => ({
      ...entry,
      createdAt: entry.createdAt || now
    }));
  }

  return [
    {
      ...message,
      createdAt: message.createdAt || now
    }
  ];
}

export async function ensureAuth() {
  await getAuthClient();
}
