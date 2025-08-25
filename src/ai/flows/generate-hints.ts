'use server';
/**
 * @fileOverview A conversational AI agent for DSA problems.
 *
 * - generateHints - A function that generates responses for a given DSA problem and conversation history.
 * - GenerateHintsInput - The input type for the generateHints function.
 * - GenerateHintsOutput - The return type for the generateHints function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateHintsInputSchema = z.object({
  problemStatement: z.string().describe('The DSA problem statement.'),
  conversation: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string(),
  })).describe('The conversation history so far.')
});
export type GenerateHintsInput = z.infer<typeof GenerateHintsInputSchema>;

const GenerateHintsOutputSchema = z.object({
  response: z.string().describe('The generated response from the assistant.'),
});
export type GenerateHintsOutput = z.infer<typeof GenerateHintsOutputSchema>;

export async function generateHints(
  input: GenerateHintsInput
): Promise<GenerateHintsOutput> {
  return generateHintsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateHintsPrompt',
  input: {schema: GenerateHintsInputSchema},
  output: {schema: GenerateHintsOutputSchema},
  prompt: `You are a DSA learning assistant chatbot. Your goal is to guide students to a solution without giving it away.
Analyze the user's problem statement and their follow-up questions to provide helpful, progressive hints.

Problem Statement: {{{problemStatement}}}

Conversation History:
{{#each conversation}}
{{role}}: {{{content}}}
{{/each}}
assistant:`,
});

const generateHintsFlow = ai.defineFlow(
  {
    name: 'generateHintsFlow',
    inputSchema: GenerateHintsInputSchema,
    outputSchema: GenerateHintsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return { response: output!.response };
  }
);
