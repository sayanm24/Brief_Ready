import { describe, expect, it } from 'vitest';
import { basicAnalyze } from '../server/basicAnalyze';
import { trustCheck } from '../shared/trust/trustCheck';

const TEXT =
  'Hi there! We need a modern website for our bakery. It should have an online order form. ' +
  'Our budget is around $2,000. Later: we can\u2019t go over $1,500. We open on 15 May.';

describe('basicAnalyze', () => {
  const ai = basicAnalyze(TEXT);
  const result = trustCheck(TEXT, ai);

  it('quotes only exact substrings so nothing is blocked', () => {
    expect(result.trust.claimsBlocked).toBe(0);
    for (const item of ai.items) for (const q of item.quotes) expect(TEXT).toContain(q);
  });

  it('files sentences by keyword', () => {
    const cat = (needle: string) => result.items.find((i) => i.text.includes(needle))?.category;
    expect(cat('order form')).toBe('features');
    expect(cat('15 May')).toBe('dates');
  });

  it('marks vague wording unclear', () => {
    const site = result.items.find((i) => i.text.includes('website'));
    expect(site).toMatchObject({ status: 'unclear', vagueTerm: 'modern' });
  });

  it('shows differing budget figures as one unclear item with both quotes', () => {
    const budget = result.items.find((i) => i.category === 'constraints');
    expect(budget?.status).toBe('unclear');
    expect(budget?.quotes).toHaveLength(2);
  });

  it('adds standard missing decisions only when absent', () => {
    const missing = result.items.filter((i) => i.status === 'missing').map((i) => i.text);
    expect(missing).toContain('Hosting not stated');
    expect(missing).not.toContain('Budget not stated');
    expect(missing).not.toContain('Deadline not stated');
  });

  it('asks a question for every unclear or missing item', () => {
    for (const item of result.items.filter((i) => i.status !== 'confirmed')) {
      expect(result.questions.some((q) => q.itemId === item.id)).toBe(true);
    }
  });
});

describe('basicAnalyze clauses', () => {
  const SMOKE =
    'Hi, we need a modern website for our bakery ASAP. It should have an online order form and show our menu. Budget around $500.';
  const result = trustCheck(SMOKE, basicAnalyze(SMOKE));
  const quotes = result.items.flatMap((i) => i.quotes.map((q) => q.text));

  it('quotes the shortest clause that carries the point', () => {
    expect(quotes).toEqual(
      expect.arrayContaining([
        'a modern website for our bakery',
        'an online order form',
        'show our menu',
        'ASAP',
        'Budget around $500',
      ]),
    );
    expect(quotes.some((q) => /^hi\b/i.test(q))).toBe(false);
  });

  it('keeps the budget as an unclear constraint with its vague term', () => {
    const budget = result.items.find((i) => i.quotes.some((q) => q.text === 'Budget around $500'));
    expect(budget).toMatchObject({
      category: 'constraints',
      status: 'unclear',
      vagueTerm: 'around',
    });
  });

  it('turns ASAP into an unclear date', () => {
    const asap = result.items.find((i) => i.quotes.some((q) => q.text === 'ASAP'));
    expect(asap).toMatchObject({ category: 'dates', status: 'unclear', vagueTerm: 'asap' });
  });

  it('gives every vague-word item a vagueTerm', () => {
    for (const i of result.items.filter((x) => x.status === 'unclear'))
      expect(i.vagueTerm).toBeTruthy();
  });

  it('does not split a point whose second half has no meaning alone', () => {
    const t = 'Customers must be able to pay by card and by PayPal.';
    const quotesOut = trustCheck(t, basicAnalyze(t)).items.flatMap((i) =>
      i.quotes.map((q) => q.text),
    );
    expect(quotesOut.some((q) => q.includes('by card and by PayPal'))).toBe(true);
  });
});
