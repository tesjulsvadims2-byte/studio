"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateInvoice = void 0;
const functions = require("firebase-functions");
const admin = require("firebase-admin");
const puppeteer_1 = require("puppeteer");
// Ensure db is initialized
if (!admin.apps.length) {
    admin.initializeApp();
}
const db = admin.firestore();
const storage = admin.storage();
// A simple HTML template for the invoice
const getInvoiceHtml = (order) => {
    // In a real app, you'd use a more robust templating engine
    // and fetch full customer/order details
    const itemsHtml = (order.calculationResult.accessoriesBreakdown || []).map((item) => `
    <tr>
      <td>${item.name}</td>
      <td>${item.qty} ${item.unit}</td>
      <td>€${item.pricePerUnit.toFixed(2)}</td>
      <td>€${item.line.toFixed(2)}</td>
    </tr>
  `).join('');
    return `
    <html>
      <head>
        <style>
          body { font-family: sans-serif; margin: 40px; }
          h1 { color: #333; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; }
          .total { font-weight: bold; }
        </style>
      </head>
      <body>
        <h1>Invoice #${order.id}</h1>
        <p>Date: ${new Date(order.createdAt).toLocaleDateString()}</p>
        <p>Status: ${order.status}</p>

        <h2>Order for: ${order.customer.name}</h2>

        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Quantity</th>
              <th>Unit Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${order.calculationResult.profile.name} (${order.width}x${order.height}mm)</td>
              <td>1 gab</td>
              <td>€${order.calculationResult.basePrice.toFixed(2)}</td>
              <td>€${order.calculation_result.basePrice.toFixed(2)}</td>
            </tr>
            ${itemsHtml}
          </tbody>
        </table>

        <div style="margin-top: 20px; text-align: right;">
            <p>Subtotal: €${order.calculationResult.subtotal.toFixed(2)}</p>
            <p>VAT (21%): €${order.calculationResult.vat.toFixed(2)}</p>
            <p class="total">Total: €${order.calculationResult.totalWithVat.toFixed(2)}</p>
        </div>

      </body>
    </html>
  `;
};
exports.generateInvoice = functions.https.onCall(async (data, context) => {
    const { orderId } = data;
    if (!orderId) {
        throw new functions.https.HttpsError('invalid-argument', 'Missing orderId');
    }
    // 1. Fetch the order from Firestore
    const orderSnap = await db.collection('orders').doc(orderId).get();
    if (!orderSnap.exists) {
        throw new functions.https.HttpsError('not-found', 'Order not found');
    }
    const order = orderSnap.data();
    // 2. Generate PDF from HTML template
    const browser = await puppeteer_1.default.launch();
    const page = await browser.newPage();
    const htmlContent = getInvoiceHtml(order);
    await page.setContent(htmlContent);
    const pdfBuffer = await page.pdf({ format: 'A4' });
    await browser.close();
    // 3. Upload PDF to Cloud Storage
    const bucket = storage.bucket(); // Default bucket
    const filePath = `invoices/${orderId}.pdf`;
    const file = bucket.file(filePath);
    await file.save(pdfBuffer, {
        metadata: {
            contentType: 'application/pdf'
        },
    });
    console.log(`Invoice ${orderId}.pdf uploaded to ${filePath}`);
    // 4. Get a signed URL for the file (valid for 1 hour)
    const [url] = await file.getSignedUrl({
        action: 'read',
        expires: Date.now() + 60 * 60 * 1000, // 1 hour
    });
    // 5. (Optional) Save the URL back to the order document
    await orderSnap.ref.update({ invoiceUrl: url });
    return { invoiceUrl: url };
});
//# sourceMappingURL=generate-invoice.js.map