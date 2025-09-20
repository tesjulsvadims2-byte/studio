
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as puppeteer from "puppeteer";
import * as fs from "fs";
import * as path from "path";
import * as handlebars from "handlebars";

try {
  admin.initializeApp();
} catch (e) {
  // do nothing if already initialized
}
const db = admin.firestore();


exports.calculatePrice = functions.https.onCall(async (data, context) => {
    const { profileId, glassId, width, height, accessories, customerId /* [{id, quantity}] */ } = data;

    if (!profileId || !width || !height) {
        throw new functions.https.HttpsError('invalid-argument', 'Missing required fields');
    }

    const profileSnap = await db.collection('profiles').doc(profileId).get();
    if (!profileSnap.exists) {
        throw new functions.https.HttpsError('not-found', 'Profile not found');
    }
    const profile = profileSnap.data();
    if (!profile) {
        throw new functions.https.HttpsError('internal', 'Profile data is missing.');
    }

    const glass = (profile.glassOptions || []).find((g: any) => g.id === glassId) || { extraPricePerM2: 0, name: glassId };
    const areaM2 = (width / 1000) * (height / 1000);
    const basePerM2 = profile.basePricePerM2 || 0;
    const basePrice = (basePerM2 + (glass.extraPricePerM2 || 0)) * areaM2;

    let accessoriesTotal = 0;
    const accessoriesBreakdown: any[] = [];
    if (Array.isArray(accessories)) {
        for (const a of accessories) {
            const accSnap = await db.collection('accessories').doc(a.id).get();
            if (!accSnap.exists) continue;
            const acc = accSnap.data();
            if (!acc) continue;
            
            const qty = a.quantity || 1;
            const line = (acc.pricePerUnit || 0) * qty;
            accessoriesTotal += line;
            accessoriesBreakdown.push({ id: a.id, name: acc.name, unit: acc.unit, quantity: qty, price: acc.pricePerUnit, line });
        }
    }

    const settingsSnap = await db.collection('settings').doc('global').get();
    const settingsData = settingsSnap.data();
    const vatPercent = settingsData ? settingsData.vatPercent : 21;
    const subtotal = basePrice + accessoriesTotal;
    const vat = +(subtotal * (vatPercent / 100));
    const totalWithVat = subtotal + vat;

    if (customerId) {
        console.log(`Price calculated for customer: ${customerId}`);
    }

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

    const invoiceId = `Q-${Date.now()}`;
    const createdAt = new Date().toLocaleDateString('lv-LV');

    // Ensure items array is correctly formatted
    const items = (calculation.items || []).map((item: any) => ({
        description: item.description,
        quantity: item.quantity,
        price: item.price.toFixed(2),
        line: (item.price * item.quantity).toFixed(2),
    }));

    const invoiceData = {
        customerName,
        customerEmail: customerEmail || '',
        invoiceId,
        createdAt,
        items,
        subtotal: calculation.subtotal.toFixed(2),
        vatPercent: calculation.vatPercent,
        vat: calculation.vat.toFixed(2),
        totalWithVat: calculation.totalWithVat.toFixed(2),
        currency: calculation.currency || 'EUR'
    };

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
