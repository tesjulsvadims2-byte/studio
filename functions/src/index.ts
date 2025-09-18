
const functions = require('firebase-functions');
const admin = require('firebase-admin');
try {
  admin.initializeApp();
} catch (e) {
  // do nothing
}
const { PDFDocument, rgb } = require('pdf-lib');
const fontkit = require('@pdf-lib/fontkit');
const fs = require('fs');
const path = require('path');
const { VertexAI } = require('@google-cloud/vertexai');

// Initialize Vertex AI
const vertexAI = new VertexAI({
  project: process.env.GCLOUD_PROJECT,
  location: 'us-central1'
});

// Initialize models
const generativeModel = vertexAI.getGenerativeModel({
  model: 'gemini-pro-vision',
});

exports.analyzeWindowDesign = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
  }

  try {
    const { design, imageBase64 } = data;
    
    let prompt = '';
    if (imageBase64) {
      prompt = `Analyze this window/door image and provide design specifications including:
      1. Type (window, door, or sliding door)
      2. Approximate dimensions (width and height in mm)
      3. Number of sashes/panels
      4. Opening mechanisms (fixed, tilt, turn, sliding)
      5. Frame color
      6. Any visible accessories
      
      Return the response as a JSON object with the following structure:
      {
        "type": "window" | "door" | "sliding-door",
        "width": number,
        "height": number,
        "sashes": number,
        "openingTypes": string[],
        "frameColor": string,
        "accessories": string[]
      }`;
      
      const result = await generativeModel.generateContent({
        contents: [{
          role: 'user',
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: imageBase64
              }
            }
          ]
        }]
      });
      
      return JSON.parse(result.response.text());
    } else {
      prompt = `Analyze this PVC window design and provide optimization suggestions:
      Design: ${JSON.stringify(design)}
      
      Consider:
      1. Cost optimization opportunities
      2. Energy efficiency improvements
      3. Structural integrity
      4. Aesthetic enhancements
      5. Functional improvements
      
      Return the response as a JSON array of suggestions with this structure:
      [{
        "id": string,
        "title": string,
        "description": string,
        "changes": object (partial design),
        "estimatedSavings": number (optional),
        "estimatedEfficiencyImprovement": number (optional),
        "complexity": "low" | "medium" | "high"
      }]`;
      
      const result = await generativeModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }]
      });
      
      return JSON.parse(result.response.text());
    }
  } catch (error) {
    console.error('Vertex AI error:', error);
    throw new functions.https.HttpsError('internal', 'AI analysis failed');
  }
});

exports.calculateThermalProperties = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
  }

  try {
    const { design } = data;
    
    const prompt = `Calculate thermal properties for this PVC window design:
    Design: ${JSON.stringify(design)}
    
    Return the response as a JSON object with the following structure:
    {
      "uValue": number (in W/m²K),
      "soundReduction": number (in dB),
      "lightTransmittance": number (0-1),
      "energyEfficiency": "A" | "B" | "C" | "D" | "E"
    }
    
    Consider:
    - Glass type (single, double, triple glazing)
    - Gas fills (argon, krypton)
    - Frame material and construction
    - Spacer type
    - Overall dimensions`;
    
    const result = await generativeModel.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }]
    });
    
    return JSON.parse(result.response.text());
  } catch (error) {
    console.error('Vertex AI error:', error);
    throw new functions.https.HttpsError('internal', 'Thermal calculation failed');
  }
});

// The existing Cloud Functions are below. It's safe to have them in the same file.
// ... (calculatePrice, generateInvoice, etc.)
