'use server';
/**
 * @fileOverview An AI agent for generating Mermaid.js diagrams from problem statements.
 *
 * - generateDiagram - A function that generates a Mermaid.js diagram.
 * - GenerateDiagramInput - The input type for the generateDiagram function.
 * - GenerateDiagramOutput - The return type for the generateDiagram function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDiagramInputSchema = z.object({
  problemStatement: z.string().describe('The DSA problem statement.'),
});
export type GenerateDiagramInput = z.infer<typeof GenerateDiagramInputSchema>;

const GenerateDiagramOutputSchema = z.object({
  diagram: z.string().describe('A Mermaid.js graph diagram representing the flow of the problem.'),
});
export type GenerateDiagramOutput = z.infer<typeof GenerateDiagramOutputSchema>;

export async function generateDiagram(
  input: GenerateDiagramInput
): Promise<GenerateDiagramOutput> {
  return generateDiagramFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDiagramPrompt',
  input: {schema: GenerateDiagramInputSchema},
  output: {schema: GenerateDiagramOutputSchema},
  prompt: `You are an expert at creating visual flowcharts. Your task is to create a Mermaid.js flowchart diagram that illustrates the logic and flow of the given problem statement. The diagram should be simple and easy to understand.

Use 'graph TD' for a top-down flowchart. Use clear and concise labels for each node.

Problem Statement:
{{{problemStatement}}}

Generate the Mermaid.js code for the flowchart.
`,
});

const generateDiagramFlow = ai.defineFlow(
  {
    name: 'generateDiagramFlow',
    inputSchema: GenerateDiagramInputSchema,
    outputSchema: GenerateDiagramOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
