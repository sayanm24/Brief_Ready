import type { AiResponse } from '../shared/types';

const MAX_ENTRIES = 200;
const store = new Map<string, AiResponse>();

export function normaliseForCache(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u2018\u2019\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201F]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function hashText(normalised: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(normalised));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
}

// The raw model reply is cached, not the checked result, so quote offsets are recomputed for each pasted text.
export function getCached(key: string): AiResponse | undefined {
  return store.get(key);
}

export function setCached(key: string, value: AiResponse): void {
  if (store.size >= MAX_ENTRIES) {
    const oldest = store.keys().next().value;
    if (oldest !== undefined) store.delete(oldest);
  }
  store.set(key, value);
}

export function clearCache(): void {
  store.clear();
}
