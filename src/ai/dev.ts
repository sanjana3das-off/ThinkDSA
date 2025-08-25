import { config } from 'dotenv';
config();

import '@/ai/flows/generate-hints.ts';
import '@/ai/flows/evaluate-code.ts';
import '@/ai/flows/suggest-next-step.ts';
import '@/ai/flows/generate-diagram.ts';
