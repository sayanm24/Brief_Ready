const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];
const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

// Numbers, months and weekdays: the facts a paraphrase is most likely to get wrong.
export function extractFacts(text: string): Set<string> {
  const facts = new Set<string>();
  const lower = text.toLowerCase();
  for (const m of lower.matchAll(/(\d[\d,]*(?:\.\d+)?)(\s?k\b)?/g)) {
    const n = Number((m[1] ?? '').replace(/,/g, ''));
    if (!Number.isNaN(n)) facts.add(String(m[2] ? n * 1000 : n));
  }
  // "may" is also a common verb, so it only counts next to a day number.
  if (/\bmay\s+\d|\d(?:st|nd|rd|th)?\s+(?:of\s+)?may\b/.test(lower)) facts.add('may');
  for (const word of lower.match(/[a-z]+/g) ?? []) {
    if (word === 'may') continue;
    const month = MONTHS.find((n) => n === word || (word.length === 3 && n.startsWith(word)));
    if (month) facts.add(month);
    if (WEEKDAYS.includes(word)) facts.add(word);
  }
  return facts;
}

export function unsupportedFacts(claim: string, evidence: string): string[] {
  const have = extractFacts(evidence);
  return [...extractFacts(claim)].filter((f) => !have.has(f));
}
