import { AiResponseSchema } from '../shared/schemas';
import type { AiResponse } from '../shared/types';
import { SYSTEM_PROMPT, buildUserMessage } from './prompt';

const ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
const DEFAULT_MODEL = 'openai/gpt-4o-mini';
const TIMEOUT_MS = 25_000;

export function hasApiKey(): boolean {
  return Boolean(process.env.OPENROUTER_API_KEY);
}

function stripFences(raw: string): string {
  const m = raw.trim().match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return m?.[1] ?? raw.trim();
}

async function callOnce(text: string): Promise<AiResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY ?? ''}`,
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || DEFAULT_MODEL,
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: buildUserMessage(text) },
        ],
      }),
    });
    if (!res.ok) throw new Error(`OpenRouter responded with ${res.status}`);
    const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const content = body.choices?.[0]?.message?.content;
    if (!content) throw new Error('OpenRouter returned no content');
    return AiResponseSchema.parse(JSON.parse(stripFences(content)));
  } finally {
    clearTimeout(timer);
  }
}

// One retry covers transient failures and the occasional malformed JSON reply.
export async function analyzeWithAi(text: string): Promise<AiResponse> {
  try {
    return await callOnce(text);
  } catch {
    return callOnce(text);
  }
}
