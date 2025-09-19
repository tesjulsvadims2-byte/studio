
'use server';

/**
 * @fileOverview Generates an image of a window with specified accessories.
 *
 * This flow takes a base window image and a list of accessories, and
 * uses a generative AI model to create a new image showing the window
 * with those accessories installed.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AccessoryInfoSchema = z.object({
    id: z.string().describe("The unique ID of the accessory, e.g., 'mosquito-net' or 'blinds-standard'."),
    name: z.string().describe("The user-facing name of the accessory, e.g., 'Moskītu tīkls'."),
});

const GenerateAccessoryImageInputSchema = z.object({
  baseImageUri: z
    .string()
    .describe(
      "A data URI of the base window image without accessories. Must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  accessories: z.array(AccessoryInfoSchema).describe("A list of accessories to add to the window."),
   openingTypeName: z.string().describe("The name of the opening type, e.g., 'Atvāžams' or 'Tilt-and-turn'."),
});
export type GenerateAccessoryImageInput = z.infer<typeof GenerateAccessoryImageInputSchema>;

const GenerateAccessoryImageOutputSchema = z.object({
  imageUri: z.string().describe("A data URI of the generated window image with accessories. Format: 'data:image/png;base64,<encoded_data>'."),
});
export type GenerateAccessoryImageOutput = z.infer<typeof GenerateAccessoryImageOutputSchema>;

/**
 * Generates an image of a window with specified accessories.
 * @param input The input containing the base image and accessories.
 * @returns A promise that resolves to the output with the new image URI.
 */
export async function generateAccessoryImage(input: GenerateAccessoryImageInput): Promise<GenerateAccessoryImageOutput> {
  return generateAccessoryImageFlow(input);
}


const buildPromptText = (accessories: z.infer<typeof AccessoryInfoSchema>[], openingTypeName: string) => {
    const accessoryNames = accessories.map(acc => acc.name).join(', ');
    
    let prompt = `This is a technical drawing or photo of a PVC window. The window's opening type is "${openingTypeName}". Please realistically overlay the following accessories onto the image: ${accessoryNames}.

Key requirements:
1.  **Maintain Realism:** The accessories should look like they belong on the window, matching the perspective, lighting, and style.
2.  **Accurate Placement:**
    *   **Blinds (Žalūzijas):** Should be placed inside the glass area, appearing as if they are mounted internally.
    *   **Sills (Palodzes):** The exterior sill should be at the bottom outside edge, and the interior sill at the bottom inside edge. Assume a standard residential context.
    *   **Mosquito Net (Moskītu tīkls):** Should cover the opening part of the window frame.
3.  **Preserve Window Integrity:** Do not change the window frame, glass, or background. Only add the specified accessories.
4.  **Output:** Return only the modified image. Do not add any text, watermarks, or other artifacts. The output must be a clean image of the window with the requested items.
`;
    return prompt;
}

const generateAccessoryImageFlow = ai.defineFlow(
  {
    name: 'generateAccessoryImageFlow',
    inputSchema: GenerateAccessoryImageInputSchema,
    outputSchema: GenerateAccessoryImageOutputSchema,
  },
  async ({ baseImageUri, accessories, openingTypeName }) => {
    
    const promptText = buildPromptText(accessories, openingTypeName);

    const {media} = await ai.generate({
        model: 'gemini-pro-vision',
        prompt: [
            {media: {url: baseImageUri}},
            {text: promptText}
        ],
        config: {
            responseModalities: ['IMAGE'],
        },
    });

    if (!media.url) {
      throw new Error('Image generation failed: no media URL was returned.');
    }
    
    return { imageUri: media.url };
  }
);
