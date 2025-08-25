'use server';
/**
 * @fileOverview An AI agent for evaluating code solutions.
 *
 * - evaluateCode - A function that evaluates a user's code against a problem statement.
 * - EvaluateCodeInput - The input type for the evaluateCode function.
 * - EvaluateCodeOutput - The return type for the evaluateCode function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EvaluateCodeInputSchema = z.object({
  problemStatement: z.string().describe('The DSA problem statement.'),
  code: z.string().describe('The code solution provided by the user.'),
  language: z.string().describe('The programming language of the code (e.g., "java", "python", "cpp").'),
});
export type EvaluateCodeInput = z.infer<typeof EvaluateCodeInputSchema>;

const EvaluateCodeOutputSchema = z.object({
  compilationSuccess: z.boolean().describe('Whether the code appears to be valid and would compile.'),
  compilationErrors: z.string().optional().describe('Any compilation errors found in the code. Only present if compilationSuccess is false.'),
  output: z.string().describe('The simulated output of the code when run.'),
  feedback: z.string().describe('Detailed feedback on the code\'s correctness, efficiency, and style.'),
});
export type EvaluateCodeOutput = z.infer<typeof EvaluateCodeOutputSchema>;

export async function evaluateCode(
  input: EvaluateCodeInput
): Promise<EvaluateCodeOutput> {
  return evaluateCodeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'evaluateCodePrompt',
  input: {schema: EvaluateCodeInputSchema},
  output: {schema: EvaluateCodeOutputSchema},
  prompt: `You are an expert {{language}} developer and code reviewer. Your task is to evaluate a user's {{language}} code for a given problem statement.

Problem Statement:
{{{problemStatement}}}

User's {{language}} Code:
\`\`\`{{language}}
{{{code}}}
\`\`\`

Please perform the following steps:
1.  Analyze the code for any syntax errors that would prevent compilation. Set 'compilationSuccess' accordingly. If there are errors, describe them in 'compilationErrors'.
2.  If the code is valid, simulate its execution based on the problem statement. If the main method/function has test cases, use them. If not, create some reasonable test cases. Describe the result in the 'output' field.
3.  Provide constructive feedback on the solution in the 'feedback' field. Comment on its correctness, efficiency (Big O notation if applicable), and adherence to {{language}} best practices.
`,
});

const evaluateCodeFlow = ai.defineFlow(
  {
    name: 'evaluateCodeFlow',
    inputSchema: EvaluateCodeInputSchema,
    outputSchema: EvaluateCodeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
