import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const serviceAccount = require('../gen-lang-client-0943819644-firebase-adminsdk-fbsvc-eb7ca501e8.json');
const firebaseConfig = require('../firebase-applet-config.json');

const app = initializeApp({ credential: cert(serviceAccount) });
const auth = getAuth(app);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

const COACH_EMAIL = 'thobanisgabuzam@gmail.com';
const TEMP_PASSWORD = 'Coach@DUT2025';

async function seedCoach() {
  let uid;

  // Create or fetch the Firebase Auth user
  try {
    console.log(`Looking up auth user for ${COACH_EMAIL}...`);
    const existing = await auth.getUserByEmail(COACH_EMAIL);
    uid = existing.uid;
    console.log(`Auth user already exists. UID: ${uid}`);
  } catch (err) {
    if (err.code === 'auth/user-not-found') {
      console.log('Creating auth user...');
      const newUser = await auth.createUser({
        email: COACH_EMAIL,
        password: TEMP_PASSWORD,
        displayName: 'Thobani Sgabuzam',
        emailVerified: true,
      });
      uid = newUser.uid;
      console.log(`Auth user created. UID: ${uid}`);
    } else {
      console.error('Error looking up user:', err.message);
      process.exit(1);
    }
  }

  // Write Firestore coach profile (Admin SDK bypasses security rules)
  console.log('Writing Firestore coach profile...');
  await db.collection('users').doc(uid).set({
    name: 'Thobani Sgabuzam',
    email: COACH_EMAIL,
    role: 'coach',
    approved: true,
    createdAt: FieldValue.serverTimestamp(),
  });

  console.log('');
  console.log('Coach account seeded successfully!');
  console.log(`  Email:    ${COACH_EMAIL}`);
  console.log(`  Password: ${TEMP_PASSWORD}`);
  console.log(`  UID:      ${uid}`);
  console.log('');
  console.log('Please change the password after first login.');

  process.exit(0);
}

seedCoach().catch((err) => {
  console.error('Unexpected error:', err.message);
  process.exit(1);
});
