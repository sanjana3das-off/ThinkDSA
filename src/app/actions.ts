'use server';

import { generateHints, GenerateHintsInput } from '@/ai/flows/generate-hints';

export async function getHintAction(input: GenerateHintsInput) {
  try {
    const { response } = await generateHints(input);
    return { response };
  } catch (error) {
    console.error('Error in getHintAction:', error);
    return { error: 'Failed to generate a response. Please try again.' };
  }
}
