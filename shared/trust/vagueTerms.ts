interface VagueEntry {
  term: string;
  reason: string;
}

const ENTRIES: VagueEntry[] = [
  { term: 'modern', reason: '"Modern" means different things to different people.' },
  { term: 'simple', reason: '"Simple" is not specific enough to build from.' },
  { term: 'asap', reason: '"ASAP" does not give a real date.' },
  { term: 'as soon as possible', reason: '"As soon as possible" does not give a real date.' },
  { term: 'soon', reason: '"Soon" does not give a real date.' },
  { term: 'user-friendly', reason: '"User-friendly" is a goal, not a requirement.' },
  { term: 'easy to use', reason: '"Easy to use" is a goal, not a requirement.' },
  { term: 'affordable', reason: '"Affordable" does not say what the budget is.' },
  { term: 'cheap', reason: '"Cheap" does not say what the budget is.' },
  { term: 'around', reason: '"Around" means the figure or date is not firm.' },
  { term: 'roughly', reason: '"Roughly" means the figure or date is not firm.' },
  { term: 'approximately', reason: '"Approximately" means the figure or date is not firm.' },
  { term: 'nice', reason: '"Nice" is a matter of taste and needs an example.' },
  { term: 'clean', reason: '"Clean" is a matter of taste and needs an example.' },
  { term: 'quick', reason: '"Quick" does not say how fast.' },
  { term: 'fast', reason: '"Fast" does not say how fast.' },
  { term: 'some', reason: '"Some" does not say how many or which.' },
  { term: 'etc', reason: '"Etc." leaves the rest of the list unstated.' },
  { term: 'something like', reason: '"Something like" is not an exact requirement.' },
  { term: 'professional', reason: '"Professional" is a matter of taste and needs an example.' },
];

export interface VagueHit {
  term: string;
  reason: string;
}

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const MATCHERS = ENTRIES.map((e) => ({
  entry: e,
  re: new RegExp(`(?<![\\p{L}\\p{N}])${escape(e.term)}(?![\\p{L}\\p{N}])`, 'iu'),
}));

export function findVagueTerm(text: string): VagueHit | null {
  for (const m of MATCHERS) {
    if (m.re.test(text)) return { term: m.entry.term, reason: m.entry.reason };
  }
  return null;
}
