'use server';
/**
 * @fileOverview A progressive hint generation AI agent for DSA problems.
 *
 * - generateHints - A function that generates progressive hints for a given DSA problem.
 * - GenerateHintsInput - The input type for the generateHints function.
 * - GenerateHintsOutput - The return type for the generateHints function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateHintsInputSchema = z.object({
  problemStatement: z.string().describe('The DSA problem statement.'),
  hintLevel: z
    .enum(['conceptual', 'approach', 'logic'])
    .describe(
      'The level of hint to provide: conceptual, approach, or logic.'
    ),
});
export type GenerateHintsInput = z.infer<typeof GenerateHintsInputSchema>;

const GenerateHintsOutputSchema = z.object({
  hint: z.string().describe('The generated hint for the DSA problem.'),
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
  prompt: `You are a DSA learning assistant chatbot. You will provide hints to students based on their requested hint level for a given problem.

Problem Statement: {{{problemStatement}}}

Hint Level: {{{hintLevel}}}

Instructions:
- If the hint level is "conceptual", provide conceptual guidance related to the problem.
- If the hint level is "approach", suggest approach strategies for solving the problem.
- If the hint level is "logic", outline the logic for solving the problem without providing actual code.
- Encourage students to think critically and avoid giving away the full solution. Do not provide complete code solutions.

Hint:`,
});

const generateHintsFlow = ai.defineFlow(
  {
    name: 'generateHintsFlow',
    inputSchema: GenerateHintsInputSchema,
    outputSchema: GenerateHintsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
