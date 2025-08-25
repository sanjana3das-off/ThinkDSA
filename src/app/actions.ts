'use server';

import { generateHints, GenerateHintsInput } from '@/ai/flows/generate-hints';
import { evaluateCode, EvaluateCodeInput } from '@/ai/flows/evaluate-code';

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
