import { writeFileSync } from 'node:fs';
import { trustCheck } from '../shared/trust/trustCheck';
import type { AnalyzeResult } from '../shared/types';
import { EXAMPLE_SOURCES } from './exampleData';

for (const ex of EXAMPLE_SOURCES) {
  const result: AnalyzeResult = { ...trustCheck(ex.text, ex.ai), mode: 'example', cached: false };
  const { id, label, description, text } = ex;
  writeFileSync(
    `src/examples/${id}.json`,
    `${JSON.stringify({ id, label, description, text, result }, null, 2)}\n`,
  );
  const counts = result.items.reduce<Record<string, number>>(
    (a, i) => ({ ...a, [i.status]: (a[i.status] ?? 0) + 1 }),
    {},
  );
  console.log(
    id,
    `${ex.text.length} chars`,
    JSON.stringify(counts),
    JSON.stringify(result.trust),
    `${result.questions.length} questions`,
  );
}
