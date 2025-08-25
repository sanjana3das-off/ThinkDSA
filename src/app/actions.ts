'use server';

import { generateHints, GenerateHintsInput } from '@/ai/flows/generate-hints';
import { evaluateCode, EvaluateCodeInput } from '@/ai/flows/evaluate-code';
import { suggestNextStep, SuggestNextStepInput } from '@/ai/flows/suggest-next-step';
import { generateDiagram } from '@/ai/flows/generate-diagram';

export async function getHintAction(input: GenerateHintsInput) {
  try {
    const { response } = await generateHints(input);
    return { response };
  } catch (error) {
    console.error('Error in getHintAction:', error);
    return { error: 'Failed to generate a response. Please try again.' };
  }
}

export async function evaluateCodeAction(input: EvaluateCodeInput) {
    if (!input.problemStatement) {
        return { error: 'Please provide a problem statement first.' };
    }
  try {
    const result = await evaluateCode(input);
    return { result };
  } catch (error) {
    console.error('Error in evaluateCodeAction:', error);
    return { error: 'Failed to evaluate the code. Please try again.' };
  }
}

export async function getSuggestionAction(input: SuggestNextStepInput) {
  if (!input.problemStatement) {
    return { error: 'Please provide a problem statement first.' };
  }
  try {
    const result = await suggestNextStep(input);
    return { suggestion: result.suggestion };
  } catch (error) {
    console.error('Error in getSuggestionAction:', error);
    return { error: 'Failed to get a suggestion. Please try again.' };
  }
}

export async function generateDiagramAction(problemStatement: string) {
  if (!problemStatement) {
    return { error: 'Please provide a problem statement first.' };
  }
  try {
    const { diagram } = await generateDiagram({ problemStatement });
    return { diagram };
  } catch (error) {
    console.error('Error in generateDiagramAction:', error);
    return { error: 'Failed to generate the diagram. Please try again.' };
  }
}
