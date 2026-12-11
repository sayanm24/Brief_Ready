import { describe, expect, it } from 'vitest';
import { clearCache, getCached, hashText, normaliseForCache, setCached } from '../server/cache';

describe('cache', () => {
  it('normalises case, whitespace and quotes', () => {
    expect(normaliseForCache('  It\u2019s   A\nTEST  ')).toBe("it's a test");
  });
  it('hashes equal normalised text equally (SHA-256 hex)', async () => {
    const a = await hashText(normaliseForCache('Hello  World'));
    const b = await hashText(normaliseForCache('hello world'));
    expect(a).toBe(b);
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(await hashText('other')).not.toBe(a);
  });
  it('stores and clears values', () => {
    setCached('k', { title: null, items: [], questions: [] });
    expect(getCached('k')).toBeDefined();
    clearCache();
    expect(getCached('k')).toBeUndefined();
  });
});
