import type { AnalyzeResult, ReviewItem } from '../shared/types';

const q = (start: number, end: number, text: string) => ({ text, start, end });

export const ITEMS: ReviewItem[] = [
  {
    id: 'i1',
    category: 'deliverables',
    status: 'confirmed',
    text: 'A website for their bakery',
    quotes: [q(0, 10, 'a website')],
    reason: 'Stated.',
  },
  {
    id: 'i2',
    category: 'features',
    status: 'confirmed',
    text: 'An online order form',
    quotes: [q(11, 20, 'order form')],
    reason: 'Stated.',
  },
  {
    id: 'i3',
    category: 'dates',
    status: 'confirmed',
    text: 'Ready before the spring opening',
    quotes: [q(21, 30, 'spring')],
    reason: 'Stated.',
  },
  {
    id: 'i4',
    category: 'constraints',
    status: 'unclear',
    text: 'Budget around $2,000',
    quotes: [q(31, 40, 'around')],
    reason: '"Around" means the figure is not firm.',
    vagueTerm: 'around',
  },
  {
    id: 'i5',
    category: 'open_decisions',
    status: 'missing',
    text: 'Hosting not stated',
    quotes: [],
    reason: "The request doesn't say.",
  },
];

export const RESULT: AnalyzeResult = {
  title: { text: 'Bakery website', quote: q(0, 10, 'a website') },
  items: ITEMS,
  questions: [
    {
      id: 'q1',
      itemId: 'i5',
      priority: 'medium',
      question: 'Who will host the site?',
      why: 'Hosting',
    },
    {
      id: 'q2',
      itemId: 'i4',
      priority: 'high',
      question: 'What is the firm budget?',
      why: 'Budget',
    },
  ],
  trust: { quotesChecked: 5, claimsBlocked: 0 },
  mode: 'basic',
  cached: false,
};
