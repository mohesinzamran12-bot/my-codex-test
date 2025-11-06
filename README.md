# Scholarship Agency Management System Kickoff

This repository contains the kickoff documentation and starter Firebase integration code for the Scholarship Agency Management System. The backend services rely on your personal Firebase project for authentication and data storage.

## Firebase Initialization Contract

All Firebase services are initialized from globals injected by the runtime environment:

```js
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const firebaseConfig = JSON.parse(__firebase_config);
const auth = getAuth(app);
if (typeof __initial_auth_token !== 'undefined') {
  await signInWithCustomToken(auth, __initial_auth_token);
} else {
  await signInAnonymously(auth);
}
```

The Firestore hierarchy is standardized to keep every student document under a single public collection:

| Element | Value/Path | Description |
|---------|------------|-------------|
| Collection Name | `applications` | Holds all student application documents. |
| Firestore Path | `/artifacts/{__app_id}/public/data/applications` | Shared location for the CRM and student portal. |
| Document ID | Student ID/Email | Unique identifier for each student (e.g., `YassirElmentaoui@gmail.com`). |

Each application document follows this schema:

| Field | Type | Description |
|-------|------|-------------|
| `studentId` | `string` | Unique user ID used for secure lookups. |
| `name` | `string` | Full name of the applicant. |
| `applicationStatus` | `string` | Current application state (e.g., `Documents Pending`, `Reviewing`, `University Accepted`, `Visa Prep`). |
| `advisorId` | `string` | Agency employee assigned to the student. |
| `personalData` | `map` | Core demographic fields gathered from the intake form. |
| `requiredDocuments` | `map` | Tracks required document progress. |
| `requiredDocuments.passport` | `object` | `{ url: '...', status: 'Pending' }` – document location and review status. |
| `requiredDocuments.transcripts` | `object` | `{ url: '...', status: 'Approved' }` – document location and review status. |
| `messages` | `array<map>` | Timeline of advisor/student communications. |

## Repository Layout

```
src/
  crmService.js              # Agency CRM helpers for listing and updating applications
  firebaseClient.js          # Firebase bootstrapping anchored to the environment globals
  index.js                   # Demo entry point stitching CRM and student portal flows
  studentPortalService.js    # Student portal helpers for secure reads and uploads
```

### Phase 1 – Data Foundation (Schema Design)
1. Bootstrap Firebase using the globals above to ensure each deployment reuses the correct project/app ID.
2. Persist all student records in the `/artifacts/{__app_id}/public/data/applications` collection.
3. Maintain the shared schema so both the CRM and student portal can consume the same document.

### Phase 2 – Agency CRM (Internal App)
1. List all applications with filters by `applicationStatus` and `advisorId` (supported by `listApplications`).
2. Surface a detail view that allows advisors to edit `applicationStatus` and core `personalData`.
3. Use `appendMessage` and `upsertApplication` to manage notes and document updates.

### Phase 3 – Student Portal (External App)
1. Query the student’s document via `fetchCurrentStudentApplication(studentId)`.
2. Visualize their `applicationStatus` as a progress tracker.
3. Allow secure uploads via `updateRequiredDocument(studentId, documentKey, payload)`.

### Phase 4 – Integration and Polish
1. Wire real-time listeners for the messaging center once basic CRUD flows are stable.
2. Harden validation and add analytics/monitoring hooks.
3. Finalize UI/UX polish, responsive layouts, and accessibility.

## Getting Started

Install dependencies (Firebase SDK) and run the demo script to verify environment wiring:

```bash
npm install
npm start
```

The demo script authenticates with Firebase using the provided globals, lists existing applications, seeds a demo record if none is present, and exercises both CRM and student portal helpers.
