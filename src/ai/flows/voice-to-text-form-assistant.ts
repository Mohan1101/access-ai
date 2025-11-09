'use server';
/**
 * @fileOverview Implements the VoiceToTextFormAssistant flow, enabling users to fill out forms using voice input.
 *
 * - voiceToTextFormAssistant - A function that orchestrates the voice-to-text form filling process.
 * - VoiceToTextFormAssistantInput - The input type for the voiceToTextFormAssistant function.
 * - VoiceToTextFormAssistantOutput - The return type for the voiceToTextFormAssistant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VoiceToTextFormAssistantInputSchema = z.object({
  fieldLabel: z.string().describe('The label of the form field to be filled.'),
  voiceInput: z.string().describe('The voice input from the user.'),
});

export type VoiceToTextFormAssistantInput = z.infer<
  typeof VoiceToTextFormAssistantInputSchema
>;

const VoiceToTextFormAssistantOutputSchema = z.object({
  fieldValue: z.string().describe('The extracted value from the voice input.'),
  confirmationPrompt: z
    .string()
    .describe('A prompt to confirm the extracted value with the user.'),
});

export type VoiceToTextFormAssistantOutput = z.infer<
  typeof VoiceToTextFormAssistantOutputSchema
>;

export async function voiceToTextFormAssistant(
  input: VoiceToTextFormAssistantInput
): Promise<VoiceToTextFormAssistantOutput> {
  return voiceToTextFormAssistantFlow(input);
}

const voiceToTextFormAssistantPrompt = ai.definePrompt({
  name: 'voiceToTextFormAssistantPrompt',
  input: {schema: VoiceToTextFormAssistantInputSchema},
  output: {schema: VoiceToTextFormAssistantOutputSchema},
  prompt: `You are an AI assistant designed to help users fill out forms using their voice. The user has provided voice input for the field labeled "{{fieldLabel}}". Your task is to extract the relevant information from the voice input and provide a value for the field, along with a confirmation prompt for the user.\n\nVoice Input: {{voiceInput}}\nField Label: {{fieldLabel}}\n\nExtract the field value from the voice input and provide a confirmation prompt to the user. Return the extracted value and the confirmation prompt in the following format:\n\n{
  "fieldValue": "extracted value",
  "confirmationPrompt": "prompt to confirm the value with the user"
}
`,
});

const voiceToTextFormAssistantFlow = ai.defineFlow(
  {
    name: 'voiceToTextFormAssistantFlow',
    inputSchema: VoiceToTextFormAssistantInputSchema,
    outputSchema: VoiceToTextFormAssistantOutputSchema,
  },
  async input => {
    const {output} = await voiceToTextFormAssistantPrompt(input);
    return output!;
  }
);
