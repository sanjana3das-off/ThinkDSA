'use server';

import { generateHints, GenerateHintsInput } from '@/ai/flows/generate-hints';

export async function getHintAction(input: GenerateHintsInput) {
  try {
    const { hint } = await generateHints(input);
    return { hint };
  } catch (error) {
    console.error('Error in getHintAction:', error);
    return { error: 'Failed to generate a hint. Please try again.' };
  }
}
