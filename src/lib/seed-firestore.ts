
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
const serviceAccount = require('../../serviceAccountKey.json');

initializeApp({
  credential: cert(serviceAccount)
});

const db = getFirestore();

async function seedDatabase() {
  console.log('Starting to seed the database...');

  // --- Settings ---
  const settingsCollection = db.collection('settings');
  await settingsCollection.doc('global').set({
    vatPercent: 21,
    currency: 'EUR',
    minDimensionMm: 500
  });
  console.log('✅ Global settings seeded.');

  // --- Profiles ---
  const profilesCollection = db.collection('profiles');
  const profiles = [
    {
      id: 'aluplast-ideal-4000',
      name: 'Aluplast IDEAL 4000',
      description: 'Standard PVC profile',
      basePricePerM2: 279.46,
      uw: 1.54,
      depth: 70,
      chambers: 5,
      seals: 2,
      fittings: 'Maco',
      active: true,
      imageUrl: '', // Blank imageUrl
      createdAt: new Date().toISOString()
    },
    {
      id: 'brillant-80',
      name: 'Brillant 80',
      description: 'Premium profile with excellent insulation',
      basePricePerM2: 340.00,
      uw: 1.3,
      depth: 80,
      chambers: 6,
      seals: 2,
      fittings: 'Roto',
      active: true,
      imageUrl: '', // Blank imageUrl
      createdAt: new Date().toISOString()
    },
    {
      id: 'bluenergy-t',
      name: 'BluEnergy T',
      description: 'Energy-efficient profile for modern homes',
      basePricePerM2: 395.50,
      uw: 0.9,
      depth: 90,
      chambers: 7,
      seals: 3,
      fittings: 'Siegenia',
      active: true,
      imageUrl: '', // Blank imageUrl
      createdAt: new Date().toISOString()
    }
  ];

  const profilePromises = profiles.map(profile => profilesCollection.doc(profile.id).set(profile));
  await Promise.all(profilePromises);
  console.log('✅ Profiles seeded.');

  // --- Accessories ---
  const accessoriesCollection = db.collection('accessories');
  const accessories = [
    { id: 'palodze-ieks-300-koks', name: 'Palodze iekšēja 300mm koks', unit: 'm', pricePerUnit: 33.69, vatExempt: false, notes: 'Price per running meter', active: true },
    { id: 'palodze-ar-300-skarda', name: 'Palodze ārējā 300mm skārda', unit: 'm', pricePerUnit: 25.50, vatExempt: false, notes: 'Price per running meter', active: true },
    { id: 'zaluzijas', name: 'Žalūzijas', unit: 'gab', pricePerUnit: 75.00, vatExempt: false, notes: 'Price per piece', active: true },
    { id: 'moskitu-tikls', name: 'Moskītu tīkls', unit: 'gab', pricePerUnit: 55.00, vatExempt: false, notes: 'Price per piece', active: true },
    { id: 'montaza', name: 'Montāža', unit: 'gab', pricePerUnit: 120.00, vatExempt: false, notes: 'Standard installation per unit', active: true },
    { id: 'utilizacija', name: 'Būvgružu utilizācija', unit: 'gab', pricePerUnit: 80.00, vatExempt: false, notes: 'Debris removal per job', active: false }
  ];

  const accessoryPromises = accessories.map(acc => accessoriesCollection.doc(acc.id).set(acc));
  await Promise.all(accessoryPromises);
  console.log('✅ Accessories seeded.');

  console.log('Database seeding completed successfully!');
}

seedDatabase().catch(error => {
  console.error('Error seeding database:', error);
});
