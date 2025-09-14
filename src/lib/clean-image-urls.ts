
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
const serviceAccount = require('../../serviceAccountKey.json');

// Initialize Firebase Admin SDK
try {
  initializeApp({
    credential: cert(serviceAccount)
  });
} catch (error: any) {
  if (!/already exists/.test(error.message)) {
    console.error('Firebase initialization error:', error.stack);
  }
}

const db = getFirestore();

async function cleanImageUrls() {
  console.log('Connecting to the database to clean image URLs...');
  const profilesCollection = db.collection('profiles');
  const profileIdsToClean = ['brillant-80', 'bluenergy-t', 'aluplast-ideal-4000'];

  console.log('Fetching profiles to clean...');
  const promises = profileIdsToClean.map(async (id) => {
    const docRef = profilesCollection.doc(id);
    try {
      await docRef.update({
        imageUrl: '' // Set the imageUrl to a blank string
      });
      console.log(`✅ Successfully cleaned profile: ${id}`);
    } catch (error) {
      console.warn(`⚠️ Could not update profile with ID ${id}. It may not exist. Error:`, error);
    }
  });

  await Promise.all(promises);
  console.log('Database cleaning complete. All specified profiles have had their imageUrls cleared.');
}

cleanImageUrls().catch(error => {
  console.error('Error cleaning database:', error);
});
