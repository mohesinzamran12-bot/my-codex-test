import {
  ensureAuth,
  listApplications,
  updateApplicationStatus,
  upsertApplication,
  appendMessage
} from './crmService.js';
import {
  ensureStudentAuth,
  fetchCurrentStudentApplication,
  updateRequiredDocument
} from './studentPortalService.js';

async function demo() {
  await ensureAuth();
  await ensureStudentAuth();

  console.log('CRM :: listing applications...');
  const applications = await listApplications();
  console.log(applications);

  if (!applications.length) {
    await upsertApplication({
      studentId: 'demo@student.com',
      name: 'Demo Student',
      applicationStatus: 'Documents Pending',
      advisorId: 'advisor-001',
      personalData: {
        passportNumber: 'AA1234567'
      },
      requiredDocuments: {
        passport: { url: '', status: 'Pending' },
        transcripts: { url: '', status: 'Pending' }
      },
      messages: []
    });
  }

  await updateApplicationStatus('demo@student.com', 'Reviewing');
  await appendMessage('demo@student.com', {
    sender: 'advisor-001',
    body: 'Thanks for submitting your documents. We are reviewing them now.'
  });

  const studentApp = await fetchCurrentStudentApplication('demo@student.com');
  console.log('Student :: application snapshot');
  console.log(studentApp);

  await updateRequiredDocument('demo@student.com', 'passport', {
    url: 'https://storage.googleapis.com/demo-bucket/passport.pdf',
    status: 'Approved'
  });

  console.log('All operations completed');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  demo().catch((error) => {
    console.error('Demo failed', error);
    process.exitCode = 1;
  });
}
