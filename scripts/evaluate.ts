import 'dotenv/config';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basicAnalyze } from '../server/basicAnalyze';
import { analyzeWithAi, hasApiKey } from '../server/openrouter';
import { EvalCaseSchema } from './evalTypes';
import { findQuote } from '../shared/trust/findQuote';
import { trustCheck } from '../shared/trust/trustCheck';
import type { AiResponse, AnalyzeResult } from '../shared/types';

const DIR = 'eval/requests';

interface CaseResult {
  name: string;
  mode: 'ai' | 'basic';
  quotesChecked: number;
  claimsBlocked: number;
  confirmed: number;
  confirmedWithQuotes: number;
  expected: number;
  agreed: number;
  extras: number;
}

async function review(text: string): Promise<{ mode: 'ai' | 'basic'; ai: AiResponse }> {
  if (hasApiKey()) {
    try {
      return { mode: 'ai', ai: await analyzeWithAi(text) };
    } catch {
      // Same fallback as the live handler.
    }
  }
  return { mode: 'basic', ai: basicAnalyze(text) };
}

function overlaps(a: { start: number; end: number }, b: { start: number; end: number }): boolean {
  return a.start < b.end && b.start < a.end;
}

async function run(file: string): Promise<CaseResult> {
  const c = EvalCaseSchema.parse(JSON.parse(readFileSync(`${DIR}/${file}`, 'utf8')));
  const { mode, ai } = await review(c.text);
  const result: AnalyzeResult = { ...trustCheck(c.text, ai), mode, cached: false };

  const confirmed = result.items.filter((i) => i.status === 'confirmed');
  let agreed = 0;
  const matchedItems = new Set<string>();
  for (const exp of c.expected) {
    const span = findQuote(c.text, exp.quote);
    if (!span) {
      console.warn(`  expected quote not found in ${c.name}: "${exp.quote}"`);
      continue;
    }
    const hits = result.items.filter((i) => i.quotes.some((q) => overlaps(q, span)));
    hits.forEach((h) => matchedItems.add(h.id));
    if (hits.some((h) => h.status === exp.status)) agreed += 1;
  }
  const extras = result.items.filter((i) => i.quotes.length > 0 && !matchedItems.has(i.id)).length;
  return {
    name: c.name,
    mode,
    quotesChecked: result.trust.quotesChecked,
    claimsBlocked: result.trust.claimsBlocked,
    confirmed: confirmed.length,
    confirmedWithQuotes: confirmed.filter((i) => i.quotes.length > 0).length,
    expected: c.expected.length,
    agreed,
    extras,
  };
}

const pct = (n: number, d: number): string => (d === 0 ? 'n/a' : `${Math.round((n / d) * 100)}%`);

async function main(): Promise<void> {
  const files = readdirSync(DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();
  const rows: CaseResult[] = [];
  for (const f of files) rows.push(await run(f));

  const sum = (pick: (r: CaseResult) => number): number => rows.reduce((a, r) => a + pick(r), 0);
  const totals = {
    cases: rows.length,
    quotesChecked: sum((r) => r.quotesChecked),
    claimsBlocked: sum((r) => r.claimsBlocked),
    confirmedWithQuotesPct: pct(
      sum((r) => r.confirmedWithQuotes),
      sum((r) => r.confirmed),
    ),
    agreementPct: pct(
      sum((r) => r.agreed),
      sum((r) => r.expected),
    ),
    extraPoints: sum((r) => r.extras),
  };

  const header =
    '| Case | Mode | Quotes checked | Blocked | Confirmed with real quote | Agreement | Extra points |\n|---|---|---|---|---|---|---|';
  const lines = rows.map(
    (r) =>
      `| ${r.name} | ${r.mode} | ${r.quotesChecked} | ${r.claimsBlocked} | ${pct(r.confirmedWithQuotes, r.confirmed)} | ${pct(r.agreed, r.expected)} (${r.agreed}/${r.expected}) | ${r.extras} |`,
  );
  const total = `| **All ${totals.cases} cases** | | ${totals.quotesChecked} | ${totals.claimsBlocked} | ${totals.confirmedWithQuotesPct} | ${totals.agreementPct} | ${totals.extraPoints} |`;
  const md = `# Evaluation results\n\n${header}\n${[...lines, total].join('\n')}\n\nAgreement counts an expected label as matched when a reviewed point quoting the same words has the same status. Extra points are quoted points that match no expected label.\n`;

  mkdirSync('eval', { recursive: true });
  writeFileSync('eval/results.json', `${JSON.stringify({ totals, cases: rows }, null, 2)}\n`);
  writeFileSync('eval/results.md', md);
  console.log(md);
}

void main();
