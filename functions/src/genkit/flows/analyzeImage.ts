
import { defineFlow, configureGenkit } from '@genkit-ai/core';
import { vertexAI } from '@genkit-ai/vertexai';
import { z } from 'zod';

configureGenkit({
  plugins: [
    vertexAI({
      location: 'us-central1',
    }),
  ],
  logLevel: 'debug',
  enableTracingAndMetrics: true,
});

export const analyzeImageFlow = defineFlow(
  {
    name: 'analyzeImageFlow',
    inputSchema: z.object({ imageUrl: z.string() }),
    outputSchema: z.object({
      suggestions: z.any(),
      confidence: z.number(),
    }),
  },
  async ({ imageUrl }) => {
    const llm = vertexAI('gemini-1.5-pro-preview-0409');

    const prompt = `Analyze the provided window sketch image. Extract the total width and height, any sub-dimensions, and suggest a division type from 1 to 7. Provide the output in JSON format.

    Image URL: ${imageUrl}

    The JSON output should look like this:
    {
      "totalWidth": <number>,
      "totalHeight": <number>,
      "divisionType": <number>,
      "subDims": [
        { "id": "<section_id>", "value": <number> }
      ]
    }
    `;

    const result = await llm.generate({
      prompt: prompt,
      config: {
        temperature: 0.1,
      },
    });

    const suggestions = JSON.parse(result.text());

    return {
      suggestions,
      confidence: 0.9, // Replace with actual confidence logic if possible
    };
  }
);
