import { MAX_INPUT_CHARS } from './categories';
import type { ValidationResult } from './types';

export const MIN_INPUT_CHARS = 30;

export function validateInput(text: unknown): ValidationResult {
  const trimmed = typeof text === 'string' ? text.trim() : '';
  if (trimmed.length === 0) {
    return { ok: false, error: 'Please paste the client message you want to review.' };
  }
  if (trimmed.length < MIN_INPUT_CHARS) {
    return {
      ok: false,
      error: `That message is very short. Please paste at least ${MIN_INPUT_CHARS} characters so there is enough to review.`,
    };
  }
  if (trimmed.length > MAX_INPUT_CHARS) {
    return {
      ok: false,
      error: `That message is too long. Please keep it under ${MAX_INPUT_CHARS.toLocaleString('en-US')} characters (yours is ${trimmed.length.toLocaleString('en-US')}).`,
    };
  }
  return { ok: true, text: trimmed };
}
