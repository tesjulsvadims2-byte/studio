"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.helloWorld = void 0;
const functions = require("firebase-functions");
const admin = require("firebase-admin");
const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");
const handlebars = require("handlebars");
admin.initializeApp();
const db = admin.firestore();
exports.helloWorld = functions.runWith({ memory: "1GB" }).https.onRequest(async (request, response) => {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto("https://google.com");
    const screenshot = await page.screenshot();
    await browser.close();
    response.set("Content-Type", "image/png");
    response.send(screenshot);
});
exports.calculatePrice = functions.https.onCall(async (data, context) => {
    const { profileId, glassId, width, height, accessories, customerId /* [{id, quantity}] */ } = data;
    if (!profileId || !width || !height) {
        throw new functions.https.HttpsError('invalid-argument', 'Missing required fields');
    }
    // fetch profile
    const profileSnap = await db.collection('profiles').doc(profileId).get();
    if (!profileSnap.exists) {
        throw new functions.https.HttpsError('not-found', 'Profile not found');
    }
    const profile = profileSnap.data();
    if (!profile) {
        throw new functions.https.HttpsError('internal', 'Profile data is missing.');
    }
    // find glass option in profile
    const glass = (profile.glassOptions || []).find((g) => g.id === glassId) || { extraPricePerM2: 0, name: glassId };
    const areaM2 = (width / 1000) * (height / 1000);
    const basePerM2 = profile.basePricePerM2 || 0;
    const basePrice = (basePerM2 + (glass.extraPricePerM2 || 0)) * areaM2;
    // accessories
    let accessoriesTotal = 0;
    const accessoriesBreakdown = [];
    if (Array.isArray(accessories)) {
        for (const a of accessories) {
            const accSnap = await db.collection('accessories').doc(a.id).get();
            if (!accSnap.exists)
                continue;
            const acc = accSnap.data();
            if (!acc)
                continue;
            const qty = a.quantity || 1;
            const line = (acc.pricePerUnit || 0) * qty;
            accessoriesTotal += line;
            accessoriesBreakdown.push({ id: a.id, name: acc.name, unit: acc.unit, quantity: qty, price: acc.pricePerUnit, line });
        }
    }
    // VAT
    const settingsSnap = await db.collection('settings').doc('global').get();
    const settingsData = settingsSnap.data();
    const vatPercent = settingsData ? settingsData.vatPercent : 21;
    const subtotal = basePrice + accessoriesTotal;
    const vat = +(subtotal * (vatPercent / 100));
    const totalWithVat = subtotal + vat;
    // Log the calculation with customerId if available
    if (customerId) {
        console.log(`Price calculated for customer: ${customerId}`);
    }
    // return breakdown
    return {
        width,
        height,
        areaM2: +areaM2.toFixed(3),
        profile: { id: profileId, name: profile.name, uw: profile.uw },
        glass: { id: glass.id || glassId, name: glass.name || glassId },
        basePrice: +basePrice.toFixed(2),
        accessoriesTotal: +accessoriesTotal.toFixed(2),
        accessoriesBreakdown,
        subtotal: +subtotal.toFixed(2),
        vatPercent,
        vat: +vat.toFixed(2),
        totalWithVat: +totalWithVat.toFixed(2),
        currency: settingsData ? settingsData.currency || 'EUR' : 'EUR'
    };
});
exports.generateInvoice = functions
    .runWith({ memory: "1GB", timeoutSeconds: 120 })
    .https.onCall(async (data, context) => {
    const { calculation, customerName, customerEmail } = data;
    if (!calculation || !customerName) {
        throw new functions.https.HttpsError('invalid-argument', 'Missing required fields: calculation and customerName');
    }
    const invoiceId = `INV-${new Date().getFullYear()}-${Math.floor(Math.random() * 90000) + 10000}`;
    const createdAt = new Date().toLocaleDateString('en-GB');
    // Make sure accessoriesBreakdown is an array
    const accessoriesBreakdown = calculation.accessoriesBreakdown || [];
    const invoiceData = Object.assign(Object.assign({}, calculation), { customerName, customerEmail: customerEmail || '', invoiceId,
        createdAt,
        accessoriesBreakdown });
    // For manual quotes, items are in `calculation.items`.
    // For calculator quotes, they are already in `calculation.accessoriesBreakdown`.
    if (calculation.items && !calculation.accessoriesBreakdown) {
        invoiceData.accessoriesBreakdown = calculation.items.map((item) => (Object.assign(Object.assign({}, item), { line: item.price * item.quantity, unit: 'gab' })));
    }
    const templateHtml = fs.readFileSync(path.resolve(__dirname, '../invoice-template.html'), 'utf8');
    const template = handlebars.compile(templateHtml);
    const html = template(invoiceData);
    const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });
    await browser.close();
    const bucket = admin.storage().bucket();
    const fileName = `invoices/invoice-${invoiceId}.pdf`;
    const file = bucket.file(fileName);
    await file.save(pdfBuffer, {
        metadata: {
            contentType: 'application/pdf',
        },
    });
    await file.makePublic();
    return {
        invoiceUrl: file.publicUrl(),
        invoiceId: invoiceId
    };
});
//# sourceMappingURL=index.js.map