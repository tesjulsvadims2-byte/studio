"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const admin = require("firebase-admin");
const fs = require("fs");
const path = require("path");
// Initialize Firebase Admin SDK
admin.initializeApp();
const db = admin.firestore();
const seedCollection = async (collectionName, fileName) => {
    const filePath = path.resolve(__dirname, `../${fileName}`);
    console.log(`Reading seed file from: ${filePath}`);
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
    for (const doc of data) {
        if (doc.id) {
            await db.collection(collectionName).doc(doc.id).set(doc);
        }
        else {
            await db.collection(collectionName).add(doc);
        }
    }
    console.log(`Seeded ${collectionName} with ${data.length} documents.`);
};
const seedSettings = async () => {
    const filePath = path.resolve(__dirname, "../settings.json");
    console.log(`Reading seed file from: ${filePath}`);
    const settings = JSON.parse(fs.readFileSync(filePath, "utf8"));
    for (const key in settings) {
        await db.collection("settings").doc(key).set(settings[key]);
    }
    console.log(`Seeded settings.`);
};
const seed = async () => {
    try {
        await seedCollection("profiles", "profiles.json");
        await seedCollection("accessories", "accessories.json");
        await seedSettings();
        console.log("Seeding complete!");
        process.exit(0);
    }
    catch (error) {
        console.error("Seeding failed:", error);
        process.exit(1);
    }
};
seed();
//# sourceMappingURL=seed.js.map