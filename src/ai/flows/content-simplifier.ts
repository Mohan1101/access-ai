'use server';

/**
 * @fileOverview A content simplification AI agent.
 *
 * - simplifyContent - A function that handles the content simplification process.
 * - SimplifyContentInput - The input type for the simplifyContent function.
 * - SimplifyContentOutput - The return type for the simplifyContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SimplifyContentInputSchema = z.object({
  content: z.string().describe('The content to be simplified.'),
});
export type SimplifyContentInput = z.infer<typeof SimplifyContentInputSchema>;

const SimplifyContentOutputSchema = z.object({
  summary: z.string().describe('A short summary of the content.'),
  simplifiedContent: z.string().describe('The simplified content with improved visual clarity.'),
});
export type SimplifyContentOutput = z.infer<typeof SimplifyContentOutputSchema>;

export async function simplifyContent(input: SimplifyContentInput): Promise<SimplifyContentOutput> {
  return simplifyContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'simplifyContentPrompt',
  input: {schema: SimplifyContentInputSchema},
  output: {schema: SimplifyContentOutputSchema},
  prompt: `You are an AI content simplification expert.

You will receive content and simplify it by creating a short summary and improving the visual clarity of the content.

Content: {{{content}}}`,
});

const simplifyContentFlow = ai.defineFlow(
  {
    name: 'simplifyContentFlow',
    inputSchema: SimplifyContentInputSchema,
    outputSchema: SimplifyContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
