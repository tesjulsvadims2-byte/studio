"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
// IMPORTANT: Replace with your actual service account key JSON file
// You can download this from your Firebase project settings
const serviceAccount = require('../../serviceAccountKey.json');
(0, app_1.initializeApp)({
    credential: (0, app_1.cert)(serviceAccount)
});
const db = (0, firestore_1.getFirestore)();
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
            availableExteriorColors: ['balta', 'antracīts', 'koka imitācija'],
            availableInteriorColors: ['balta', 'antracīts', 'koka imitācija'],
            glassOptions: [
                { id: 'glass-4-16Ar-4Sel', name: '4-16Ar-4Sel', extraPricePerM2: 0, ug: 1.1 },
                { id: 'glass-triple', name: 'Triple Glass', extraPricePerM2: 20, ug: 0.8 }
            ],
            createdAt: new Date().toISOString()
        },
        {
            id: 'brillant-80',
            name: 'Brillant 80',
            description: 'Premium profile with excellent insulation',
            basePricePerM2: 340.00,
            uw: 1.3,
            depth: 80,
            availableExteriorColors: ['balta', 'antracīts', 'koka imitācija', 'melna'],
            availableInteriorColors: ['balta', 'antracīts', 'koka imitācija'],
            glassOptions: [
                { id: 'glass-4-16Ar-4Sel', name: '4-16Ar-4Sel', extraPricePerM2: 0, ug: 1.1 },
                { id: 'glass-triple', name: 'Triple Glass', extraPricePerM2: 18, ug: 0.8 },
                { id: 'glass-quad', name: 'Quadruple Glass', extraPricePerM2: 45, ug: 0.6 }
            ],
            createdAt: new Date().toISOString()
        },
        {
            id: 'bluenergy-t',
            name: 'BluEnergy T',
            description: 'Energy-efficient profile for modern homes',
            basePricePerM2: 395.50,
            uw: 0.9,
            depth: 90,
            availableExteriorColors: ['balta', 'antracīts'],
            availableInteriorColors: ['balta'],
            glassOptions: [
                { id: 'glass-triple', name: 'Triple Glass', extraPricePerM2: 0, ug: 0.8 }
            ],
            createdAt: new Date().toISOString()
        }
    ];
    const profilePromises = profiles.map(profile => profilesCollection.doc(profile.id).set(profile));
    await Promise.all(profilePromises);
    console.log('✅ Profiles seeded.');
    // --- Accessories ---
    const accessoriesCollection = db.collection('accessories');
    const accessories = [
        { id: 'palodze-ieks-300-koks', name: 'Palodze iekšēja 300mm koks', unit: 'm', pricePerUnit: 33.69, vatExempt: false, notes: 'Price per running meter' },
        { id: 'palodze-ar-300-skarda', name: 'Palodze ārējā 300mm skārda', unit: 'm', pricePerUnit: 25.50, vatExempt: false, notes: 'Price per running meter' },
        { id: 'zaluzijas', name: 'Žalūzijas', unit: 'gab', pricePerUnit: 75.00, vatExempt: false, notes: 'Price per piece' },
        { id: 'moskitu-tikls', name: 'Moskītu tīkls', unit: 'gab', pricePerUnit: 55.00, vatExempt: false, notes: 'Price per piece' },
        { id: 'montaza', name: 'Montāža', unit: 'gab', pricePerUnit: 120.00, vatExempt: false, notes: 'Standard installation per unit' },
        { id: 'utilizacija', name: 'Būvgružu utilizācija', unit: 'gab', pricePerUnit: 80.00, vatExempt: false, notes: 'Debris removal per job' }
    ];
    const accessoryPromises = accessories.map(acc => accessoriesCollection.doc(acc.id).set(acc));
    await Promise.all(accessoryPromises);
    console.log('✅ Accessories seeded.');
    console.log('Database seeding completed successfully!');
}
seedDatabase().catch(error => {
    console.error('Error seeding database:', error);
});
