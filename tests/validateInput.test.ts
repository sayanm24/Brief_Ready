import { describe, expect, it } from 'vitest';
import { validateInput } from '../shared/validateInput';

describe('validateInput', () => {
  it('rejects empty and non-string', () => {
    for (const v of ['', '   \n', undefined, 42]) {
      const r = validateInput(v);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error).toMatch(/paste/i);
    }
  });
  it('rejects under 30 chars', () => {
    const r = validateInput('Need a website please');
    expect(r).toMatchObject({ ok: false });
    if (!r.ok) expect(r.error).toContain('30');
  });
  it('rejects over 10,000 chars', () => {
    const r = validateInput('a'.repeat(10_001));
    if (r.ok) throw new Error('expected failure');
    expect(r.error).toContain('10,000');
  });
  it('accepts and trims valid text', () => {
    const r = validateInput(`  ${'We need a website for our bakery.'}  `);
    expect(r).toEqual({ ok: true, text: 'We need a website for our bakery.' });
  });
  it('accepts exactly 30 and 10,000 chars', () => {
    expect(validateInput('a'.repeat(30)).ok).toBe(true);
    expect(validateInput('a'.repeat(10_000)).ok).toBe(true);
  });
});
