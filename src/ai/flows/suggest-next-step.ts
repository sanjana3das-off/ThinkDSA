'use server';
/**
 * @fileOverview An AI agent for suggesting the next step in a coding problem.
 *
 * - suggestNextStep - A function that suggests the next coding step.
 * - SuggestNextStepInput - The input type for the suggestNextStep function.
 * - SuggestNextStepOutput - The return type for the suggestNextStep function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestNextStepInputSchema = z.object({
  problemStatement: z.string().describe('The DSA problem statement.'),
  code: z.string().describe('The current code solution provided by the user.'),
  language: z.string().describe('The programming language of the code.'),
});
export type SuggestNextStepInput = z.infer<typeof SuggestNextStepInputSchema>;

const SuggestNextStepOutputSchema = z.object({
  suggestion: z.string().describe('The suggested next step for the user.'),
});
export type SuggestNextStepOutput = z.infer<typeof SuggestNextStepOutputSchema>;

export async function suggestNextStep(
  input: SuggestNextStepInput
): Promise<SuggestNextStepOutput> {
  return suggestNextStepFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestNextStepPrompt',
  input: {schema: SuggestNextStepInputSchema},
  output: {schema: SuggestNextStepOutputSchema},
  prompt: `You are an expert {{language}} programming tutor. Your task is to analyze a user's current {{language}} code for a given problem statement and suggest the very next logical step they should take.

Your suggestion should be a small, guiding hint, not a large chunk of code or the full solution. Guide the user one step at a time.

Problem Statement:
{{{problemStatement}}}

User's current {{language}} Code:
\`\`\`{{language}}
{{{code}}}
\`\`\`

Based on the code, what is the immediate next step the user should focus on?`,
});

const suggestNextStepFlow = ai.defineFlow(
  {
    name: 'suggestNextStepFlow',
    inputSchema: SuggestNextStepInputSchema,
    outputSchema: SuggestNextStepOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
