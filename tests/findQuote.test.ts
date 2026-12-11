import { describe, expect, it } from 'vitest';
import { findQuote } from '../shared/trust/findQuote';

describe('findQuote', () => {
  const text =
    'We need a   website.\nBudget is $2,000 \u2013 "firm". It\u2019s urgent. Budget is $2,000 again.';

  it('returns the exact original slice and offsets', () => {
    const m = findQuote(text, 'budget IS $2,000');
    expect(m).not.toBeNull();
    expect(text.slice(m!.start, m!.end)).toBe(m!.text);
    expect(m!.text).toBe('Budget is $2,000');
  });

  it('ignores extra whitespace', () => {
    const m = findQuote(text, 'need a website.');
    expect(m?.text).toBe('need a   website.');
  });

  it('treats curly and straight quotes as equal', () => {
    expect(findQuote(text, "It's urgent")?.text).toBe('It\u2019s urgent');
    expect(findQuote(text, '\u201Cfirm\u201D')?.text).toBe('"firm"');
  });

  it('uses the first occurrence of a repeated phrase', () => {
    const m = findQuote(text, 'Budget is $2,000');
    expect(m?.start).toBe(text.indexOf('Budget'));
  });

  it('does not forgive other changes', () => {
    expect(findQuote(text, 'Budget is $2,500')).toBeNull();
    expect(findQuote(text, 'budget is 2000')).toBeNull();
    expect(findQuote(text, '   ')).toBeNull();
  });
});
